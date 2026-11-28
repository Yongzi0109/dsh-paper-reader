/**
 * Host half of the paper reader bundle.
 *
 * The Client module owns rendering; this half exposes one same-origin route
 * that turns extracted PDF text blocks into Chinese using the DSH translator
 * service. The route is fenced by the composition's browser-auth connection
 * service, accepts bounded JSON, and never logs paper text.
 */

const ROUTE = '/paper-reader/translate';
const RECOMMEND_ROUTE = '/paper-reader/recommend';
const MAX_BODY_BYTES = 256 * 1024;
const MAX_BLOCKS = 24;
const CONCURRENCY = 1;
const FREE_PROVIDERS = new Set(['bing', 'google']);
const PAID_PROVIDERS = new Set(['deepseek-account', 'deepseek-official']);
const CJK = /[\u3400-\u9fff]/;

export const inject = ['webServer'];

function sendJson(res, status, payload) {
  res.statusCode = status;
  res.setHeader('content-type', 'application/json; charset=utf-8');
  res.setHeader('cache-control', 'no-store');
  res.end(JSON.stringify(payload));
}

async function readBoundedBody(req) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.byteLength;
    if (size > MAX_BODY_BYTES) {
      req.resume();
      return null;
    }
    chunks.push(chunk);
  }
  return Buffer.concat(chunks, size).toString('utf8');
}

function rejected(ctx, req, res) {
  const rejection = ctx.connection.requestRejection(req);
  if (rejection === undefined) return false;
  res.statusCode = rejection;
  res.end();
  return true;
}

export function apply(ctx) {
  ctx.effect(() => ctx.webServer.register({
    kind: 'exact',
    path: ROUTE,
    handler: async (req, res) => {
      if (req.method !== 'POST') {
        res.statusCode = 405;
        res.setHeader('allow', 'POST');
        res.end();
        return;
      }
      const essence = String(req.headers['content-type']).split(';', 1)[0]?.trim().toLowerCase();
      if (essence !== 'application/json') {
        sendJson(res, 415, { error: 'UNSUPPORTED_MEDIA_TYPE' });
        return;
      }
      let raw;
      try {
        raw = await readBoundedBody(req);
      } catch {
        sendJson(res, 400, { error: 'BAD_REQUEST' });
        return;
      }
      if (raw === null) {
        sendJson(res, 413, { error: 'PAYLOAD_TOO_LARGE' });
        return;
      }
      let body;
      try {
        body = JSON.parse(raw);
      } catch {
        sendJson(res, 400, { error: 'BAD_JSON' });
        return;
      }
      if (typeof body !== 'object' || body === null || !Array.isArray(body.texts)) {
        sendJson(res, 400, { error: 'BAD_BODY' });
        return;
      }
      if (body.texts.length < 1 || body.texts.length > MAX_BLOCKS) {
        sendJson(res, 400, { error: 'BAD_BLOCK_COUNT' });
        return;
      }
      const translator = ctx.get('translator');
      if (!translator) {
        sendJson(res, 503, { error: 'TRANSLATION_UNAVAILABLE' });
        return;
      }
      const limit = translator.maxTextChars;
      const texts = body.texts.map((text) => (typeof text === 'string' ? text.trim() : ''));
      if (texts.some((text) => text.length > limit)) {
        sendJson(res, 413, { error: 'TRANSLATION_TEXT_LIMIT' });
        return;
      }
      if (texts.some((text) => text.length === 0)) {
        sendJson(res, 400, { error: 'EMPTY_TEXT' });
        return;
      }
      if (body.targetLanguage !== undefined && body.targetLanguage !== 'zh-CN' && body.targetLanguage !== 'zh') {
        sendJson(res, 400, { error: 'UNSUPPORTED_TARGET' });
        return;
      }
      const provider = body.provider === undefined ? 'bing' : body.provider;
      if (typeof provider !== 'string' || (!FREE_PROVIDERS.has(provider) && !PAID_PROVIDERS.has(provider))) {
        sendJson(res, 400, { error: 'UNSUPPORTED_PROVIDER' });
        return;
      }
      const sessionId = typeof body.sessionId === 'string' && body.sessionId ? body.sessionId : undefined;
      if (PAID_PROVIDERS.has(provider) && !sessionId) {
        sendJson(res, 400, { error: 'SESSION_REQUIRED' });
        return;
      }
      const translations = new Array(texts.length);
      let next = 0;
      let failure;
      const worker = async () => {
        while (failure === undefined && next < texts.length) {
          const index = next;
          next += 1;
          try {
            const spec = translator.resolve({
              text: texts[index],
              targetLanguage: 'zh-CN',
              sourceLanguage: 'en',
              provider,
              ...(sessionId ? { sessionId } : {}),
            });
            translations[index] = await translator.translate(spec);
          } catch (error) {
            failure = error;
          }
        }
      };
      await Promise.all(Array.from({ length: Math.min(CONCURRENCY, texts.length) }, () => worker()));
      if (failure !== undefined) {
        const code = typeof failure?.code === 'string' ? failure.code : 'TRANSLATION_FAILED';
        sendJson(res, 502, { error: code });
        return;
      }
      sendJson(res, 200, { translations });
    },
  }), `paper-reader: POST ${ROUTE}`);

  ctx.effect(() => ctx.webServer.register({
    kind: 'exact',
    path: RECOMMEND_ROUTE,
    handler: async (req, res) => {
      const isGet = req.method === 'GET';
      if (!isGet && req.method !== 'POST') {
        res.statusCode = 405;
        res.setHeader('allow', 'GET, POST');
        res.end();
        return;
      }
      let body;
      if (isGet) {
        const requestUrl = new URL(req.url || '/', 'http://localhost');
        body = { query: requestUrl.searchParams.get('query') || '' };
      } else {
        const essence = String(req.headers['content-type']).split(';', 1)[0]?.trim().toLowerCase();
        if (essence !== 'application/json') {
          sendJson(res, 415, { error: 'UNSUPPORTED_MEDIA_TYPE' });
          return;
        }
        let raw;
        try {
          raw = await readBoundedBody(req);
        } catch {
          sendJson(res, 400, { error: 'BAD_REQUEST' });
          return;
        }
        if (raw === null) {
          sendJson(res, 413, { error: 'PAYLOAD_TOO_LARGE' });
          return;
        }
        try {
          body = JSON.parse(raw);
        } catch {
          sendJson(res, 400, { error: 'BAD_JSON' });
          return;
        }
      }
      let query = typeof body?.query === 'string' ? body.query.trim() : '';
      if (!query) {
        sendJson(res, 400, { error: 'BAD_QUERY' });
        return;
      }
      query = query.replace(/\.pdf$/i, '').replace(/[_]+/g, ' ').replace(/\s+/g, ' ').slice(0, 300);
      const translator = ctx.get('translator');
      if (translator && CJK.test(query)) {
        try {
          const spec = translator.resolve({
            text: query,
            targetLanguage: 'en',
            sourceLanguage: 'zh',
            provider: 'bing',
          });
          const translated = await translator.translate(spec);
          if (typeof translated === 'string' && translated.trim()) query = translated.trim();
        } catch {
          // Search the original query if the free translator is unavailable.
        }
      }
      const url = new URL('https://api.openalex.org/works');
      url.searchParams.set('search', query);
      url.searchParams.set('per-page', '6');
      url.searchParams.set('select', 'id,title,publication_year,authorships,doi,primary_location,cited_by_count');
      let payload;
      try {
        const response = await fetch(url, {
          headers: { accept: 'application/json', 'user-agent': 'dsh-paper-reader/1.0' },
          signal: AbortSignal.timeout(15000),
        });
        if (!response.ok) {
          sendJson(res, 502, { error: `RECOMMEND_HTTP_${response.status}` });
          return;
        }
        payload = await response.json();
      } catch (error) {
        const code = error?.name === 'TimeoutError' ? 'RECOMMEND_TIMEOUT' : 'RECOMMEND_UNAVAILABLE';
        sendJson(res, 502, { error: code });
        return;
      }
      const works = Array.isArray(payload?.results) ? payload.results : [];
      const results = works.flatMap((work) => {
        const title = typeof work?.title === 'string' ? work.title.trim() : '';
        if (!title) return [];
        const doi = typeof work?.doi === 'string' ? work.doi : '';
        const url = doi.startsWith('http')
          ? doi
          : (typeof work?.primary_location?.landing_page_url === 'string'
            ? work.primary_location.landing_page_url
            : (doi ? `https://doi.org/${doi.replace(/^https?:\/\/doi.org\//i, '')}` : work?.id));
        if (typeof url !== 'string' || !url.startsWith('http')) return [];
        const names = Array.isArray(work?.authorships)
          ? work.authorships.map((entry) => entry?.author?.display_name).filter((name) => typeof name === 'string' && name)
          : [];
        return [{
          id: String(work.id || url),
          title,
          authors: names.slice(0, 3).join(', ') + (names.length > 3 ? ' et al.' : ''),
          year: Number.isFinite(work?.publication_year) ? String(work.publication_year) : '',
          venue: typeof work?.primary_location?.source?.display_name === 'string'
            ? work.primary_location.source.display_name
            : '',
          cited: Number.isFinite(work?.cited_by_count) ? work.cited_by_count : 0,
          url,
        }];
      }).slice(0, 6);
      sendJson(res, 200, { query, results });
    },
  }), `paper-reader: POST ${RECOMMEND_ROUTE}`);
}
