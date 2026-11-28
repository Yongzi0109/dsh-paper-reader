/* Paper Reader — self-contained client plugin.
 * PDF.js engine, worker source, CMaps/std-font data, and UI are bundled into
 * this file by build_client.py. The module registers one page-type tab in the
 * built-in right sidebar and renders everything with React from the slot table.
 */
window.__ModuleLoader__.load({
  id: '@local/paper-reader',
  factory(require) {
    const React = require('react');
    const h = React.createElement;
    const {
      useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore,
    } = React;

    /*__PDFJS_API__*/

    const WORKER_SOURCE = __WORKER_LITERAL__;
    const PDF_ASSETS = __ASSETS_LITERAL__;
    const CSS = __CSS__;

    const TAB_ID = '@local/paper-reader';
    const TAB_KIND = 'paper-reader';
    const DB_NAME = 'dsh-paper-reader';
    const DB_VERSION = 1;
    const TRANSLATION_DB_NAME = 'dsh-paper-reader-translations';
    const MAX_FILE_BYTES = 200 * 1024 * 1024;
    
    const TEXT = {
      en: {
        tabTitle: 'Paper Reader',
        tabDescription: 'Read, annotate, and discuss papers without leaving the conversation',
        brand: 'Paper Reader',
        brandHint: 'Papers, notes, and questions in one place',
        library: 'Your library',
        libraryEmpty: 'Nothing here yet. Add your first paper above.',
        upload: 'Upload PDF',
        uploadShort: 'Upload',
        dropTitle: 'Drop a paper here',
        dropHint: 'PDF only · up to 200 MB · layout, fonts, and figures stay intact',
        browse: 'Choose a PDF',
        recommendations: 'Recommended for you',
        recommendationsHint: 'Open-access reviews and papers chosen for a mechanical engineering graduate student.',
        recommendationsForYou: 'Related to your paper',
        recommendationsLoading: 'Finding papers related to your upload…',
        basedOnPaper: 'Based on your paper',
        recommendationsFor: (name) => `Selected from OpenAlex using the title of “${name}”.`,
        citations: 'citations',
        retranslate: 'Translate again',
        openAccess: 'Open access',
        openPaper: 'Open paper',
        papers: 'papers',
        page: 'Page',
        of: 'of',
        prevPage: 'Previous page',
        nextPage: 'Next page',
        zoomIn: 'Zoom in',
        zoomOut: 'Zoom out',
        fitWidth: 'Fit to width',
        annotations: 'Annotations',
        noAnnotations: 'No highlights or notes yet. Select text on the page to begin.',
        highlight: 'Highlight',
        addNote: 'Add note',
        ask: 'Ask',
        askFull: 'Ask in conversation',
        note: 'Note',
        notePlaceholder: 'What do you want to remember about this passage?',
        save: 'Save',
        cancel: 'Cancel',
        delete: 'Delete',
        close: 'Close',
        back: 'Back',
        removePaper: 'Remove paper',
        confirmRemovePaper: 'Remove this paper and all of its highlights from this browser?',
        confirmDeleteNote: 'Delete this annotation?',
        invalidFile: 'Please choose a PDF file.',
        tooLarge: 'This PDF is larger than 200 MB.',
        notPdf: 'That file is not a valid PDF.',
        importFailed: 'Could not save this paper in the browser.',
        loadFailed: 'The PDF could not be opened.',
        retry: 'Try again',
        loading: 'Opening paper…',
        rendering: 'Rendering page…',
        openError: 'Something went wrong while opening the paper.',
        askAdded: 'Added to the conversation input',
        noInput: 'The conversation input is not available',
        selectionHint: 'Select text for actions',
        translate: 'Translate to Chinese',
        showOriginal: 'Show original',
        translating: 'Translating…',
        translated: 'Translated',
        translationHint: 'Chinese replaces the English text in place; images, formulas and layout stay exactly where they are.',
        translationFailed: 'Translation failed. Press the globe to retry.',
        translationUnavailable: 'Translation is temporarily unavailable.',
        translationTooLong: 'A passage is too long to translate.',
        translationProvider: 'Translation model',
        providerBing: 'Bing (free)',
        providerGoogle: 'Google (free)',
        providerDeepSeek: 'DeepSeek account (paid)',
        chooseProvider: 'Choose a translation model, then start.',
        startTranslation: 'Start',
        sessionRequired: 'Sign in to use DeepSeek account translation.',
        originalPane: 'Original',
        translatedPane: 'Chinese translation',
        translationChars: (n) => `Translated ~${n} chars`,
        billingHint: 'see DeepSeek usage page',
        translationProgress: (done, total) => `Translating ${done} / ${total}`,
        goToPage: 'Go to page',
        askPrompt: 'Please explain this passage and its role in the paper.',
        addedOn: 'Added',
        pagesCount: (n) => `${n} ${n === 1 ? 'page' : 'pages'}`,
        pageOf: (p, n) => `${p} / ${n}`,
        zoomValue: (n) => `${n}%`,
        notesCount: (n) => `${n}`,
        tags: ['Topology optimization', 'Additive manufacturing', 'Tribology', 'Robotics', 'Computational mechanics', 'Heat transfer', 'Compliant mechanisms'],
        fields: {
          topology: 'Topology optimization',
          am: 'Additive manufacturing',
          tribology: 'Tribology',
          robotics: 'Robotics',
          mechanics: 'Computational mechanics',
          heat: 'Heat transfer',
          compliant: 'Compliant mechanisms',
        },
      },
      zh: {
        tabTitle: '论文阅读',
        tabDescription: '不离开对话，阅读论文、标记重点并直接提问',
        brand: '论文阅读器',
        brandHint: '论文、笔记与提问，都在这里',
        library: '我的论文',
        libraryEmpty: '还没有论文，从上方添加第一篇吧。',
        upload: '上传 PDF',
        uploadShort: '上传',
        dropTitle: '把论文拖到这里',
        dropHint: '仅支持 PDF · 最大 200 MB · 版式、字体与图片完整保留',
        browse: '选择 PDF 文件',
        recommendations: '为你推荐',
        recommendationsHint: '面向机械工程研究生的开放获取综述与论文。',
        recommendationsForYou: '根据你的论文推荐',
        recommendationsLoading: '正在根据上传的论文查找相关文献…',
        basedOnPaper: '基于论文内容',
        recommendationsFor: (name) => `根据《${name}》的题目，从 OpenAlex 匹配相关文献。`,
        citations: '次引用',
        openAccess: '开放获取',
        openPaper: '打开论文',
        papers: '篇论文',
        page: '第',
        of: '/',
        prevPage: '上一页',
        nextPage: '下一页',
        zoomIn: '放大',
        zoomOut: '缩小',
        fitWidth: '适应宽度',
        annotations: '标注',
        noAnnotations: '还没有高亮或笔记。在页面上选择文字即可开始。',
        highlight: '高亮',
        addNote: '笔记',
        ask: '提问',
        askFull: '在对话中提问',
        note: '笔记',
        notePlaceholder: '想记住这段内容的什么？',
        save: '保存',
        cancel: '取消',
        delete: '删除',
        close: '关闭',
        back: '返回',
        removePaper: '移除论文',
        confirmRemovePaper: '从浏览器中移除这篇论文及其全部标注？',
        confirmDeleteNote: '删除这条标注？',
        invalidFile: '请选择 PDF 文件。',
        tooLarge: '这个 PDF 超过 200 MB。',
        notPdf: '这个文件不是有效的 PDF。',
        importFailed: '无法把这篇论文保存到浏览器。',
        loadFailed: '无法打开这个 PDF。',
        retry: '重试',
        loading: '正在打开论文…',
        rendering: '正在渲染页面…',
        openError: '打开论文时出现问题。',
        askAdded: '已加入对话输入框',
        noInput: '对话输入框当前不可用',
        selectionHint: '选中文字后可操作',
        translate: '翻译为中文',
        showOriginal: '显示原文',
        translating: '正在翻译…',
        translated: '已翻译',
        translationHint: '中文直接覆盖在原文位置上，图片、公式和版式保持不动。',
        translationFailed: '翻译失败，点击地球图标重试。',
        translationUnavailable: '翻译服务暂时不可用。',
        translationTooLong: '有一段内容过长，无法翻译。',
        translationProvider: '翻译模型',
        providerBing: '必应（免费）',
        providerGoogle: '谷歌（免费）',
        providerDeepSeek: 'DeepSeek 账号（付费）',
        chooseProvider: '先选择翻译模型，再开始翻译。',
        startTranslation: '开始翻译',
        retranslate: '重新翻译',
        sessionRequired: '使用 DeepSeek 账号翻译需要先登录当前会话。',
        originalPane: '原文',
        translatedPane: '中文译文',
        translationChars: (n) => `已翻译约 ${n} 字`,
        billingHint: '费用见 DeepSeek 平台用量页',
        translationProgress: (done, total) => `正在翻译 ${done} / ${total}`,
        goToPage: '跳转到页面',
        askPrompt: '请解释这段内容，并说明它在论文中的作用。',
        addedOn: '添加于',
        pagesCount: (n) => `${n} 页`,
        pageOf: (p, n) => `${p} / ${n}`,
        zoomValue: (n) => `${n}%`,
        notesCount: (n) => `${n}`,
        tags: ['结构优化', '增材制造', '摩擦学', '机器人', '计算力学', '传热', '柔顺机构'],
        fields: {
          topology: '结构优化',
          am: '增材制造',
          tribology: '摩擦学',
          robotics: '机器人',
          mechanics: '计算力学',
          heat: '传热',
          compliant: '柔顺机构',
        },
      },
    };

    const RECOMMENDATIONS = [
      {
        id: 'topology-connectivity',
        field: 'topology',
        year: '2025',
        title: 'A practical review on promoting connectivity in topology optimization',
        authors: 'Cool, van Keulen et al.',
        url: 'https://arxiv.org/abs/2501.09402',
        blurb: {
          en: 'A practical guide to manufacturable, connected topology-optimized designs — useful before touching a solver.',
          zh: '从可制造性与连通性约束出发梳理结构优化，适合在动手写求解器前建立整体判断。',
        },
      },
      {
        id: 'micro-am',
        field: 'am',
        year: '2019',
        title: 'Metals by micro-scale additive manufacturing: comparison of microstructure and mechanical properties',
        authors: 'Reiser et al.',
        url: 'https://arxiv.org/abs/1912.03581',
        blurb: {
          en: 'How micro-scale metal AM changes microstructure and mechanical behaviour across material systems.',
          zh: '比较微尺度金属增材制造在不同材料体系中的微观组织与力学性能。',
        },
      },
      {
        id: 'space-tribology',
        field: 'tribology',
        year: '2023',
        title: 'A Review of Space Tribology Experiments in Low Earth Orbit: Challenges and Opportunities',
        authors: 'Review authors',
        url: 'https://arxiv.org/abs/2308.09509',
        blurb: {
          en: 'What low-Earth-orbit tribology experiments reveal about friction, wear, and lubrication in space.',
          zh: '梳理低地球轨道摩擦学实验，讨论空间环境中的摩擦、磨损与润滑问题。',
        },
      },
      {
        id: 'modular-robots',
        field: 'robotics',
        year: '2023',
        title: 'Decoding Modular Reconfigurable Robots: A Survey on Mechanisms and Design',
        authors: 'Liang et al.',
        url: 'https://arxiv.org/abs/2310.09743',
        blurb: {
          en: 'A mechanism-centred survey of modular reconfigurable robots, from hardware building blocks to design trade-offs.',
          zh: '从机构与硬件模块出发系统梳理可重构机器人，适合做机构设计时建立分类框架。',
        },
      },
      {
        id: 'dl-mechanics',
        field: 'mechanics',
        year: '2023',
        title: 'Deep Learning in Deterministic Computational Mechanics',
        authors: 'Review authors',
        url: 'https://arxiv.org/abs/2309.15421',
        blurb: {
          en: 'A clear map of where neural networks fit into deterministic mechanics — discretizations, surrogates, and solvers.',
          zh: '厘清神经网络在确定性计算力学中的位置：离散化、代理模型与求解器。',
        },
      },
      {
        id: 'thermal-metamaterials',
        field: 'heat',
        year: '2020',
        title: 'Transforming heat transfer with thermal metamaterials and devices',
        authors: 'Review authors',
        url: 'https://arxiv.org/abs/2008.07964',
        blurb: {
          en: 'A unified view of heat-flow control with thermal metamaterials, from cloaking to thermal devices.',
          zh: '以统一视角讨论热超材料与热器件中的热流调控，从热隐身到功能器件。',
        },
      },
      {
        id: 'compliant-hard-stop',
        field: 'compliant',
        year: '2025',
        title: 'Hard-Stop Synthesis for Multi-DOF Compliant Mechanisms',
        authors: 'Design group',
        url: 'https://arxiv.org/abs/2507.13455',
        blurb: {
          en: 'A synthesis method that adds compact overload protection to multi-DOF compliant mechanisms.',
          zh: '为多自由度柔顺机构加入紧凑的过载保护结构，兼顾精度与可靠性。',
        },
      },
    ];

    function dictionary(locale) {
      return String(locale || 'en').toLowerCase().startsWith('zh') ? TEXT.zh : TEXT.en;
    }

    function uid() {
      if (globalThis.crypto && typeof globalThis.crypto.randomUUID === 'function') return globalThis.crypto.randomUUID();
      return `p-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
    }

    function formatBytes(n) {
      if (!Number.isFinite(n) || n <= 0) return '0 KB';
      if (n < 1024 * 1024) return `${Math.max(1, Math.round(n / 1024))} KB`;
      return `${(n / (1024 * 1024)).toFixed(n < 10 * 1024 * 1024 ? 1 : 0)} MB`;
    }

    function formatDate(ts, locale) {
      try {
        return new Intl.DateTimeFormat(String(locale).toLowerCase().startsWith('zh') ? 'zh-CN' : 'en', {
          year: 'numeric', month: 'short', day: 'numeric',
        }).format(new Date(ts));
      } catch {
        return new Date(ts).toLocaleDateString();
      }
    }

    function clamp(n, lo, hi) {
      return Math.min(hi, Math.max(lo, n));
    }

    function normalizeQuote(value) {
      const text = String(value || '').replace(/\s+/g, ' ').trim();
      return text.length > 8000 ? `${text.slice(0, 7990)}…` : text;
    }

    /* ---------- IndexedDB ---------- */

    let databasePromise;
    function database() {
      if (databasePromise) return databasePromise;
      databasePromise = new Promise((resolve, reject) => {
        const request = indexedDB.open(DB_NAME, DB_VERSION);
        request.onupgradeneeded = () => {
          const db = request.result;
          if (!db.objectStoreNames.contains('papers')) db.createObjectStore('papers', { keyPath: 'id' });
          if (!db.objectStoreNames.contains('files')) db.createObjectStore('files', { keyPath: 'id' });
          if (!db.objectStoreNames.contains('annotations')) {
            const annotations = db.createObjectStore('annotations', { keyPath: 'id' });
            annotations.createIndex('paperId', 'paperId', { unique: false });
          }
        };
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error || new Error('IndexedDB open failed'));
        request.onblocked = () => reject(new Error('IndexedDB is blocked by another tab'));
      });
      databasePromise.catch(() => { databasePromise = undefined; });
      return databasePromise;
    }

    async function storageGet(store, key) {
      const db = await database();
      return new Promise((resolve, reject) => {
        const request = db.transaction(store, 'readonly').objectStore(store).get(key);
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
      });
    }

    async function storageAll(store) {
      const db = await database();
      return new Promise((resolve, reject) => {
        const request = db.transaction(store, 'readonly').objectStore(store).getAll();
        request.onsuccess = () => resolve(request.result || []);
        request.onerror = () => reject(request.error);
      });
    }

    async function storagePut(store, value) {
      const db = await database();
      return new Promise((resolve, reject) => {
        const transaction = db.transaction(store, 'readwrite');
        transaction.objectStore(store).put(value);
        transaction.oncomplete = () => resolve();
        transaction.onerror = () => reject(transaction.error);
        transaction.onabort = () => reject(transaction.error || new Error('IndexedDB write aborted'));
      });
    }

    async function storageDelete(store, key) {
      const db = await database();
      return new Promise((resolve, reject) => {
        const transaction = db.transaction(store, 'readwrite');
        transaction.objectStore(store).delete(key);
        transaction.oncomplete = () => resolve();
        transaction.onerror = () => reject(transaction.error);
      });
    }

    async function storageAnnotationsFor(paperId) {
      const db = await database();
      return new Promise((resolve, reject) => {
        const index = db.transaction('annotations', 'readonly').objectStore('annotations').index('paperId');
        const request = index.getAll(paperId);
        request.onsuccess = () => resolve(request.result || []);
        request.onerror = () => reject(request.error);
      });
    }

    let translationDatabasePromise;
    function translationDatabase() {
      if (translationDatabasePromise) return translationDatabasePromise;
      translationDatabasePromise = new Promise((resolve, reject) => {
        const request = indexedDB.open(TRANSLATION_DB_NAME, 1);
        request.onupgradeneeded = () => {
          const db = request.result;
          if (!db.objectStoreNames.contains('pages')) {
            const pages = db.createObjectStore('pages', { keyPath: 'id' });
            pages.createIndex('paperId', 'paperId', { unique: false });
          }
        };
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error || new Error('Translation IndexedDB open failed'));
      });
      translationDatabasePromise.catch(() => { translationDatabasePromise = undefined; });
      return translationDatabasePromise;
    }

    async function translationGet(key) {
      const db = await translationDatabase();
      return new Promise((resolve, reject) => {
        const request = db.transaction('pages', 'readonly').objectStore('pages').get(key);
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
      });
    }

    async function translationPut(value) {
      const db = await translationDatabase();
      return new Promise((resolve, reject) => {
        const transaction = db.transaction('pages', 'readwrite');
        transaction.objectStore('pages').put(value);
        transaction.oncomplete = () => resolve();
        transaction.onerror = () => reject(transaction.error);
      });
    }

    async function translationDelete(key) {
      const db = await translationDatabase();
      return new Promise((resolve, reject) => {
        const transaction = db.transaction('pages', 'readwrite');
        transaction.objectStore('pages').delete(key);
        transaction.oncomplete = () => resolve();
        transaction.onerror = () => reject(transaction.error);
      });
    }

    async function storageDeleteTranslationsFor(paperId) {
      const db = await translationDatabase();
      return new Promise((resolve, reject) => {
        const transaction = db.transaction('pages', 'readwrite');
        const request = transaction.objectStore('pages').index('paperId').openKeyCursor(IDBKeyRange.only(paperId));
        request.onsuccess = () => {
          const cursor = request.result;
          if (!cursor) return;
          transaction.objectStore('pages').delete(cursor.primaryKey);
          cursor.continue();
        };
        transaction.oncomplete = () => resolve();
        transaction.onerror = () => reject(transaction.error);
      });
    }

    async function storageDeleteAnnotationsFor(paperId) {
      const db = await database();
      return new Promise((resolve, reject) => {
        const transaction = db.transaction('annotations', 'readwrite');
        const request = transaction.objectStore('annotations').index('paperId').openKeyCursor(IDBKeyRange.only(paperId));
        request.onsuccess = () => {
          const cursor = request.result;
          if (!cursor) return;
          transaction.objectStore('annotations').delete(cursor.primaryKey);
          cursor.continue();
        };
        transaction.oncomplete = () => resolve();
        transaction.onerror = () => reject(transaction.error);
      });
    }

    /* ---------- PDF ---------- */

    class LocalBinaryDataFactory {
      async fetch({ kind, filename }) {
        const files = PDF_ASSETS[kind];
        const encoded = files && files[filename];
        if (typeof encoded !== 'string') throw new Error(`Bundled PDF asset is missing: ${kind}/${filename}`);
        const binary = atob(encoded);
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
        return bytes;
      }
    }

    async function openPdfDocument(blob) {
      const pdfjs = globalThis.pdfjsLib;
      if (!pdfjs) throw new Error('PDF engine did not initialize');
      const workerUrl = URL.createObjectURL(new Blob([
        WORKER_SOURCE,
        '\nself.postMessage({type:"dsh-paper-reader-worker-ready"});\n',
      ], { type: 'text/javascript' }));
      let worker;
      let task;
      let bridge;
      try {
        worker = new Worker(workerUrl, { type: 'module', name: 'dsh-paper-reader-pdf' });
        await new Promise((resolve, reject) => {
          const timer = setTimeout(() => reject(new Error('PDF worker startup timed out')), 20000);
          const onMessage = (event) => {
            if (!event.data || event.data.type !== 'dsh-paper-reader-worker-ready') return;
            clearTimeout(timer);
            worker.removeEventListener('message', onMessage);
            worker.removeEventListener('error', onError);
            resolve();
          };
          const onError = (event) => {
            clearTimeout(timer);
            worker.removeEventListener('message', onMessage);
            worker.removeEventListener('error', onError);
            reject(event.error || new Error('PDF worker failed to start'));
          };
          worker.addEventListener('message', onMessage);
          worker.addEventListener('error', onError);
        });
        bridge = pdfjs.PDFWorker.create({ port: worker });
        task = pdfjs.getDocument({
          data: new Uint8Array(await blob.arrayBuffer()),
          worker: bridge,
          BinaryDataFactory: LocalBinaryDataFactory,
          cMapPacked: true,
          useWorkerFetch: false,
          enableXfa: false,
          stopAtErrors: true,
          isEvalSupported: false,
        });
        const document = await task.promise;
        let destroyed = false;
        return {
          document,
          async destroy() {
            if (destroyed) return;
            destroyed = true;
            try { await task.destroy(); } catch { /* already gone */ }
            try { bridge.destroy(); } catch { /* already gone */ }
            try { worker.terminate(); } catch { /* already gone */ }
            URL.revokeObjectURL(workerUrl);
          },
        };
      } catch (error) {
        try { if (task) await task.destroy(); } catch { /* ignore */ }
        try { if (bridge) bridge.destroy(); } catch { /* ignore */ }
        try { if (worker) worker.terminate(); } catch { /* ignore */ }
        URL.revokeObjectURL(workerUrl);
        throw error;
      }
    }


    /* ---------- Translation ---------- */

    const TRANSLATE_ROUTE = 'paper-reader/translate';
    const RECOMMEND_ROUTE = 'paper-reader/recommend';
    const translationMemory = new Map();
    const translationInflight = new Map();

    const TRANSLATION_CACHE_VERSION = 'v3';

    function translationKey(paperId, page, provider) {
      return `${TRANSLATION_CACHE_VERSION}:${paperId}:${page}:${provider || 'bing'}`;
    }

    function shouldTranslate(text) {
      if (!text || text.length < 3) return false;
      if (/[\u4e00-\u9fff]/.test(text)) return false;
      const letters = (text.match(/[A-Za-z]/g) || []).length;
      if (letters < 3) return false;
      const math = (text.match(/[=+\-−×÷∑∫√^_{}|<>]/g) || []).length;
      if (math > Math.max(4, letters * 0.35)) return false;
      if (/^\d+$/.test(text)) return false;
      return true;
    }

    function splitLongBlock(block) {
      if (block.text.length <= 3600) return [block];
      const parts = [];
      let rest = block.text;
      while (rest.length > 3600) {
        let cut = rest.lastIndexOf('. ', 3600);
        if (cut < 1800) cut = 3600;
        parts.push(rest.slice(0, cut + 1).trim());
        rest = rest.slice(cut + 1).trim();
      }
      if (rest) parts.push(rest);
      if (parts.length === 1) return [block];
      const total = parts.reduce((sum, part) => sum + part.length, 0) || 1;
      let consumed = 0;
      return parts.map((part) => {
        const share = part.length / total;
        const piece = { ...block, text: part, y: block.y + block.h * (consumed / total), h: block.h * share };
        consumed += part.length;
        return piece;
      });
    }

    function textBlocksFromContent(content, viewport) {
      const pageWidth = Math.max(1, viewport.width);
      const pageHeight = Math.max(1, viewport.height);
      const runs = [];
      for (const item of content.items) {
        if (!item || typeof item.str !== 'string' || !item.transform) continue;
        const raw = item.str.replace(/\s+/g, ' ').trim();
        if (!raw) continue;
        const [x, y] = viewport.convertToViewportPoint(item.transform[4], item.transform[5]);
        const height = Math.max(2, Math.abs(item.height || Math.hypot(item.transform[2], item.transform[3])) * viewport.scale);
        const width = Math.max(2, Math.abs(item.width || 0) * viewport.scale);
        runs.push({ text: raw, x, y, width, height });
      }
      if (runs.length === 0) return [];
      runs.sort((a, b) => (a.y - b.y) || (a.x - b.x));

      const lines = [];
      for (const run of runs) {
        let line = null;
        for (const candidate of lines) {
          const tolerance = Math.max(1.5, Math.min(candidate.height, run.height) * 0.45);
          const gapTolerance = Math.max(candidate.height, run.height) * 1.5;
          if (Math.abs(candidate.baseline - run.y) <= tolerance
            && run.x <= candidate.right + gapTolerance
            && run.x + run.width >= candidate.left - gapTolerance) {
            line = candidate;
            break;
          }
        }
        if (!line) {
          lines.push({
            runs: [run], left: run.x, right: run.x + run.width,
            top: run.y - run.height * 0.8, bottom: run.y + run.height * 0.25,
            baseline: run.y, height: run.height,
          });
        } else {
          line.runs.push(run);
          line.left = Math.min(line.left, run.x);
          line.right = Math.max(line.right, run.x + run.width);
          line.top = Math.min(line.top, run.y - run.height * 0.8);
          line.bottom = Math.max(line.bottom, run.y + run.height * 0.25);
          line.height = Math.max(line.height, run.height);
        }
      }

      for (const line of lines) {
        line.runs.sort((a, b) => a.x - b.x);
        let text = '';
        for (const run of line.runs) {
          if (!text) { text = run.text; continue; }
          if (text.endsWith('-') && /^[a-z]/.test(run.text)) text = text.slice(0, -1) + run.text;
          else if (/\s$/.test(text) || /^\s/.test(run.text)) text += run.text;
          else text += ` ${run.text}`;
        }
        line.text = text.replace(/\s+/g, ' ').trim();
      }

      const measured = lines.map((line) => line.height).filter((height) => height > 0).sort((a, b) => a - b);
      const medianHeight = measured.length ? measured[Math.floor(measured.length / 2)] : 10;
      lines.sort((a, b) => (a.top - b.top) || (a.left - b.left));

      const merged = [];
      for (const line of lines) {
        let target = null;
        for (let i = merged.length - 1; i >= Math.max(0, merged.length - 6); i -= 1) {
          const block = merged[i];
          const gap = line.top - block.bottom;
          const sameColumn = line.left < block.right - 2 && line.right > block.left + 2;
          const aligned = Math.abs(line.left - block.left) < Math.max(14, line.height * 2.2);
          const sizeRatio = line.height / Math.max(1, block.lineHeight);
          if (!sameColumn || !aligned) continue;
          if (gap < -line.height * 0.35 || gap > line.height * 1.35) continue;
          if (sizeRatio < 0.72 || sizeRatio > 1.45) continue;
          if (block.lines.length >= 8) continue;
          target = block;
          break;
        }
        if (!target) {
          merged.push({
            lines: [line], left: line.left, right: line.right, top: line.top,
            bottom: line.bottom, lineHeight: line.height, text: line.text,
          });
        } else {
          target.lines.push(line);
          target.left = Math.min(target.left, line.left);
          target.right = Math.max(target.right, line.right);
          target.top = Math.min(target.top, line.top);
          target.bottom = Math.max(target.bottom, line.bottom);
          target.lineHeight = (target.lineHeight * (target.lines.length - 1) + line.height) / target.lines.length;
          if (target.text.endsWith('-') && /^[a-z]/.test(line.text)) target.text = target.text.slice(0, -1) + line.text;
          else target.text += ` ${line.text}`;
        }
      }

      const blocks = [];
      for (const block of merged) {
        const text = block.text.replace(/\s+/g, ' ').trim();
        if (!shouldTranslate(text)) continue;
        const x = clamp(block.left / pageWidth, 0, 1);
        const y = clamp(block.top / pageHeight, 0, 1);
        const w = clamp((block.right - block.left) / pageWidth, 0, 1);
        const h = clamp((block.bottom - block.top) / pageHeight, 0, 1);
        if (w < 0.012 || h < 0.006) continue;
        const lineH = clamp(block.lineHeight / pageHeight, 0.005, 0.2);
        const heading = block.lineHeight >= medianHeight * 1.27 && block.lines.length <= 2;
        const candidate = {
          x, y, w, h, lineH, text, translated: '', heading,
          center: Math.abs(x + w / 2 - 0.5) < 0.085,
        };
        blocks.push(...splitLongBlock(candidate));
      }
      return blocks;
    }

    function chunkBlocks(blocks, limit = 3400) {
      const chunks = [];
      let current = [];
      let size = 0;
      for (const block of blocks) {
        if (!block.text) continue;
        if (current.length > 0 && (size + block.text.length + 1 > limit || current.length >= 12)) {
          chunks.push(current);
          current = [];
          size = 0;
        }
        current.push(block);
        size += block.text.length + 1;
      }
      if (current.length > 0) chunks.push(current);
      return chunks;
    }

    function translateEndpoint() {
      return TRANSLATE_ROUTE;
    }

    async function requestTranslations(texts, provider, sessionId) {
      let response;
      try {
        response = await fetch(translateEndpoint(), {
          method: 'POST',
          credentials: 'same-origin',
          cache: 'no-store',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({
            texts, targetLanguage: 'zh-CN', provider,
            ...(sessionId ? { sessionId } : {}),
          }),
        });
      } catch {
        throw new Error('TRANSLATION_UNAVAILABLE');
      }
      let payload = null;
      try { payload = await response.json(); } catch { /* non-JSON refusal */ }
      if (!response.ok) {
        const error = new Error(payload?.error || `TRANSLATION_HTTP_${response.status}`);
        error.code = payload?.error || `TRANSLATION_HTTP_${response.status}`;
        throw error;
      }
      if (!payload || !Array.isArray(payload.translations) || payload.translations.length !== texts.length) {
        throw new Error('TRANSLATION_INVALID_RESPONSE');
      }
      return payload.translations.map((value) => (typeof value === 'string' ? value : ''));
    }

    async function ensurePageTranslation(document, paperId, pageNumber, provider, sessionId) {
      const key = translationKey(paperId, pageNumber, provider);
      if (translationMemory.has(key)) return translationMemory.get(key);
      if (translationInflight.has(key)) return translationInflight.get(key);
      const promise = (async () => {
        const stored = await translationGet(key).catch(() => null);
        if (stored && Array.isArray(stored.blocks)) {
          translationMemory.set(key, stored.blocks);
          return stored.blocks;
        }
        const pdfPage = await document.getPage(pageNumber);
        try {
          const viewport = pdfPage.getViewport({ scale: 1 });
          const content = await pdfPage.getTextContent();
          const blocks = textBlocksFromContent(content, viewport);
          for (const chunk of chunkBlocks(blocks)) {
            const translations = await requestTranslations(chunk.map((block) => block.text), provider, sessionId);
            translations.forEach((translated, index) => {
              chunk[index].translated = String(translated || '').trim();
            });
          }
          const result = blocks.filter((block) => block.translated);
          await translationPut({
            id: key, paperId, page: pageNumber, blocks: result, createdAt: Date.now(),
          }).catch(() => {});
          translationMemory.set(key, result);
          return result;
        } finally {
          pdfPage.cleanup();
        }
      })();
      translationInflight.set(key, promise);
      try { return await promise; } finally { translationInflight.delete(key); }
    }

    /* ---------- Icons ---------- */

    function Icon({ name, size = 18 }) {
      const common = {
        viewBox: '0 0 24 24', width: size, height: size, fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true,
      };
      const paths = {
        book: [h('path', { key: 'a', d: 'M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15.5H6.5A2.5 2.5 0 0 0 4 21V5.5Z' }), h('path', { key: 'b', d: 'M4 18.5A2.5 2.5 0 0 1 6.5 16H20' }), h('path', { key: 'c', d: 'M8 7h8M8 10h6' })],
        upload: [h('path', { key: 'a', d: 'M12 16V4' }), h('path', { key: 'b', d: 'm7 9 5-5 5 5' }), h('path', { key: 'c', d: 'M4 20h16' })],
        arrowLeft: [h('path', { key: 'a', d: 'm15 18-6-6 6-6' })],
        chevronLeft: [h('path', { key: 'a', d: 'm14 18-6-6 6-6' })],
        chevronRight: [h('path', { key: 'a', d: 'm10 6 6 6-6 6' })],
        highlight: [h('path', { key: 'a', d: 'm9 11 4 4L20 8l-4-4-7 7Z' }), h('path', { key: 'b', d: 'M7 15 4 18v3h5l3-3' }), h('path', { key: 'c', d: 'M4 21h16' })],
        note: [h('path', { key: 'a', d: 'M5 4h14a1 1 0 0 1 1 1v10l-5 5H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1Z' }), h('path', { key: 'b', d: 'M15 20v-5h5M8 9h8M8 13h5' })],
        message: [h('path', { key: 'a', d: 'M21 12a8 8 0 0 1-8 8H7l-4 3v-6a8 8 0 0 1 8-8h2a8 8 0 0 1 8 8Z' }), h('path', { key: 'b', d: 'M8 11h8M8 15h5' })],
        notes: [h('path', { key: 'a', d: 'M6 3h12a1 1 0 0 1 1 1v16l-7-4-7 4V4a1 1 0 0 1 1-1Z' }), h('path', { key: 'b', d: 'M9 8h6M9 12h4' })],
        trash: [h('path', { key: 'a', d: 'M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 11v6M14 11v6' })],
        close: [h('path', { key: 'a', d: 'm6 6 12 12M18 6 6 18' })],
        external: [h('path', { key: 'a', d: 'M14 4h6v6M20 4l-9 9' }), h('path', { key: 'b', d: 'M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5' })],
        file: [h('path', { key: 'a', d: 'M6 3h8l4 4v14H6V3Z' }), h('path', { key: 'b', d: 'M14 3v5h5' })],
        fit: [h('path', { key: 'a', d: 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5' })],
        plus: [h('path', { key: 'a', d: 'M12 5v14M5 12h14' })],
        minus: [h('path', { key: 'a', d: 'M5 12h14' })],
        check: [h('path', { key: 'a', d: 'm5 12 4 4L19 6' })],
        alert: [h('path', { key: 'a', d: 'M12 9v4M12 17h.01' }), h('path', { key: 'b', d: 'M10.3 3.9 2.6 17.4A1.8 1.8 0 0 0 4.2 20h15.6a1.8 1.8 0 0 0 1.6-2.6L13.7 3.9a1.9 1.9 0 0 0-3.4 0Z' })],
        library: [h('path', { key: 'a', d: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z' })],
        arrowRight: [h('path', { key: 'a', d: 'm9 6 6 6-6 6' })],
        quote: [h('path', { key: 'a', d: 'M8 7H5v5h3v5H4M19 7h-3v5h3v5h-4' })],
        globe: [h('circle', { key: 'a', cx: 12, cy: 12, r: 9 }), h('path', { key: 'b', d: 'M3 12h18M12 3c2.6 2.6 4 5.7 4 9s-1.4 6.4-4 9c-2.6-2.6-4-5.7-4-9s1.4-6.4 4-9Z' })],
      };
      return h('svg', common, paths[name] || paths.book);
    }

    /* ---------- Small UI atoms ---------- */

    function IconButton({ icon, label, onClick, active, disabled, className }) {
      return h('button', {
        type: 'button', className: `dpr-icon-btn${active ? ' is-active' : ''}${className ? ` ${className}` : ''}`,
        onClick, title: label, 'aria-label': label, disabled,
      }, h(Icon, { name: icon, size: 17 }));
    }

    function Spinner({ label }) {
      return h('span', { className: 'dpr-spinner-wrap', role: 'status' },
        h('span', { className: 'dpr-spinner', 'aria-hidden': true }),
        label ? h('span', null, label) : null);
    }

    function MenuButton({ icon, label, onClick }) {
      return h('button', {
        type: 'button', className: 'dpr-menu-btn', onClick, title: label,
      }, h(Icon, { name: icon, size: 16 }), h('span', null, label));
    }

    /* ---------- Upload ---------- */

    function DropZone({ t, onPick, onFiles, busy }) {
      const [dragging, setDragging] = useState(false);
      return h('section', {
        className: `dpr-drop${dragging ? ' is-dragging' : ''}${busy ? ' is-busy' : ''}`,
        onClick: onPick,
        onDragOver: (event) => { event.preventDefault(); setDragging(true); },
        onDragLeave: () => setDragging(false),
        onDrop: (event) => {
          event.preventDefault();
          setDragging(false);
          onFiles(Array.from(event.dataTransfer.files || []));
        },
        role: 'button',
        tabIndex: 0,
        onKeyDown: (event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); onPick(); } },
      },
      h('span', { className: 'dpr-drop-icon' }, h(Icon, { name: 'upload', size: 22 })),
      h('strong', null, t.dropTitle),
      h('span', { className: 'dpr-drop-hint' }, t.dropHint),
      h('span', { className: 'dpr-drop-btn' }, h(Icon, { name: 'file', size: 15 }), t.browse));
    }

    /* ---------- Library ---------- */

    function Library({ t, papers, onOpen, onDelete, onPick, onFiles, busy, error, locale }) {
      const scroller = useRef(null);
      const [recommendationState, setRecommendationState] = useState({ status: 'idle', items: [], query: '' });
      const latestPaper = papers[0];
      const latestId = latestPaper?.id;
      useLayoutEffect(() => {
        if (scroller.current) scroller.current.scrollTop = 0;
      }, []);
      useEffect(() => {
        if (!latestId) {
          setRecommendationState({ status: 'idle', items: [], query: '' });
          return undefined;
        }
        const controller = new AbortController();
        setRecommendationState({ status: 'loading', items: [], query: latestPaper.name });
        fetch(`${RECOMMEND_ROUTE}?query=${encodeURIComponent(latestPaper.name)}`, {
          method: 'GET',
          credentials: 'same-origin',
          cache: 'no-store',
          signal: controller.signal,
        }).then(async (response) => {
          const payload = await response.json().catch(() => ({}));
          if (!response.ok) throw new Error(payload?.error || `RECOMMEND_HTTP_${response.status}`);
          return payload;
        }).then((payload) => {
          setRecommendationState({
            status: 'ready',
            items: Array.isArray(payload?.results) ? payload.results : [],
            query: typeof payload?.query === 'string' ? payload.query : latestPaper.name,
          });
        }).catch((fetchError) => {
          if (fetchError?.name === 'AbortError') return;
          setRecommendationState({ status: 'error', items: [], query: latestPaper.name });
        });
        return () => controller.abort();
      }, [latestId]);
      const dynamicRecommendations = recommendationState.status === 'ready' && recommendationState.items.length > 0;
      const recommendationItems = dynamicRecommendations ? recommendationState.items : RECOMMENDATIONS;
      const recommendationHint = dynamicRecommendations
        ? t.recommendationsFor(latestPaper.name)
        : recommendationState.status === 'loading'
          ? t.recommendationsLoading
          : t.recommendationsHint;
      return h('div', { className: 'dpr-scroll', ref: scroller },
        error ? h('div', { className: 'dpr-error', role: 'alert' }, h(Icon, { name: 'alert', size: 16 }), h('span', null, error)) : null,
        h(DropZone, { t, onPick, onFiles, busy }),
        h('section', { className: 'dpr-section' },
          h('div', { className: 'dpr-section-head' },
            h('h2', null, t.library),
            h('span', { className: 'dpr-count' }, `${papers.length} ${t.papers}`)),
          papers.length === 0
            ? h('div', { className: 'dpr-empty' }, h('p', { className: 'dpr-muted', style: { margin: 0 } }, t.libraryEmpty))
            : h('div', { className: 'dpr-paper-list' }, papers.map((paper) => h(PaperRow, {
              key: paper.id, paper, t, locale, onOpen, onDelete,
            })))),
        h('section', { className: 'dpr-section dpr-recos' },
          h('div', { className: 'dpr-section-head' },
            h('h2', null, dynamicRecommendations ? t.recommendationsForYou : t.recommendations),
            h('span', { className: 'dpr-kicker' }, dynamicRecommendations ? t.basedOnPaper : t.openAccess)),
          h('p', { className: 'dpr-muted dpr-reco-hint' }, recommendationHint),
          h('div', { className: 'dpr-reco-list' }, recommendationItems.map((item, index) => {
            const displayItem = dynamicRecommendations && !item.blurb
              ? {
                ...item,
                blurb: [item.venue, item.cited ? `${item.cited} ${t.citations}` : ''].filter(Boolean).join(' · '),
              }
              : item;
            return h(RecommendationCard, {
              key: displayItem.id, item: displayItem, index, t,
            });
          }))));
    }

    function PaperRow({ paper, t, onOpen, onDelete, locale }) {
      const meta = [
        paper.numPages ? t.pagesCount(paper.numPages) : null,
        formatBytes(paper.size),
        formatDate(paper.addedAt, locale),
      ].filter(Boolean).join(' · ');
      return h('div', { className: 'dpr-paper-row' },
        h('button', { type: 'button', className: 'dpr-paper-main', onClick: () => onOpen(paper) },
          h('span', { className: 'dpr-paper-glyph' }, h(Icon, { name: 'file', size: 19 })),
          h('span', { className: 'dpr-paper-text' },
            h('strong', null, paper.name),
            h('span', null, meta))),
        h(IconButton, { icon: 'trash', label: t.removePaper, onClick: () => onDelete(paper), className: 'dpr-danger-hover' }));
    }

    function RecommendationCard({ item, index, t }) {
      const field = item.field ? (t.fields[item.field] || item.field) : (item.venue || '');
      const blurb = typeof item.blurb === 'string'
        ? item.blurb
        : (item.blurb?.[t === TEXT.zh ? 'zh' : 'en'] || '');
      return h('a', {
        className: 'dpr-reco', href: item.url, target: '_blank', rel: 'noreferrer noopener',
      },
      h('span', { className: 'dpr-reco-index' }, String(index + 1).padStart(2, '0')),
      h('span', { className: 'dpr-reco-body' },
        h('span', { className: 'dpr-reco-top' },
          field ? h('span', { className: 'dpr-reco-field' }, field) : null,
          h('span', { className: 'dpr-reco-year' }, item.year)),
        h('strong', { className: 'dpr-reco-title' }, item.title),
        item.authors ? h('span', { className: 'dpr-reco-authors' }, item.authors) : null,
        blurb ? h('span', { className: 'dpr-reco-blurb' }, blurb) : null),
      h('span', { className: 'dpr-reco-open' }, h(Icon, { name: 'external', size: 15 })));
    }

    /* ---------- Reader ---------- */

    function matchTranslationBlocks(blocks, quote, rects) {
      if (Array.isArray(rects) && rects.length && blocks.length) {
        const scores = blocks.map((block) => {
          let score = 0;
          rects.forEach((rect) => {
            const width = Math.max(0, Math.min(block.x + block.w, rect.x + rect.w) - Math.max(block.x, rect.x));
            const height = Math.max(0, Math.min(block.y + block.h, rect.y + rect.h) - Math.max(block.y, rect.y));
            score += width * height;
          });
          return score;
        });
        const best = Math.max(...scores);
        if (best > 0.0008) {
          const hits = new Set();
          scores.forEach((score, index) => {
            if (score >= best * 0.35 && score > 0.0008) hits.add(index);
          });
          if (hits.size) return hits;
        }
        return new Set();
      }
      const normalize = (value) => String(value || '')
        .toLowerCase()
        .replace(/-\s*\n/g, '')
        .replace(/[^a-z0-9\u4e00-\u9fff]+/g, ' ')
        .trim();
      const selected = normalize(quote);
      if (!selected || !blocks.length) return new Set();
      const exact = new Set();
      blocks.forEach((block, index) => {
        const text = normalize(block.text);
        if (text && (text.includes(selected) || selected.includes(text))) exact.add(index);
      });
      if (exact.size) return exact;
      const words = new Set(selected.split(' ').filter((word) => word.length > 2));
      if (!words.size) return new Set();
      let bestIndex = -1;
      let bestScore = 0;
      blocks.forEach((block, index) => {
        const candidate = new Set(normalize(block.text).split(' ').filter((word) => word.length > 2));
        let score = 0;
        words.forEach((word) => { if (candidate.has(word)) score += 1; });
        if (score > bestScore) { bestScore = score; bestIndex = index; }
      });
      return bestScore >= Math.max(1, Math.ceil(words.size * 0.5)) && bestIndex >= 0
        ? new Set([bestIndex])
        : new Set();
    }

    function selectionRanges(blocks, matchIndices, rects) {
      const ranges = new Map();
      if (!matchIndices || !matchIndices.size || !Array.isArray(rects) || !rects.length) return ranges;
      matchIndices.forEach((index) => {
        const block = blocks[index];
        if (!block || !block.translated) return;
        const overlaps = rects.filter((rect) => (
          rect.x < block.x + block.w && rect.x + rect.w > block.x
          && rect.y < block.y + block.h && rect.y + rect.h > block.y
        ));
        if (!overlaps.length) return;
        const top = Math.max(block.y, Math.min(...overlaps.map((rect) => rect.y)));
        const bottom = Math.min(block.y + block.h, Math.max(...overlaps.map((rect) => rect.y + rect.h)));
        if (bottom <= top) return;
        const translated = block.translated;
        const startRatio = clamp((top - block.y) / Math.max(0.0001, block.h), 0, 1);
        const endRatio = clamp((bottom - block.y) / Math.max(0.0001, block.h), startRatio, 1);
        let start = Math.floor(startRatio * translated.length);
        let end = Math.ceil(endRatio * translated.length);
        start = clamp(start, 0, Math.max(0, translated.length - 1));
        end = clamp(end, start + 1, translated.length);
        while (start > 0 && !/[。！？；\n]/.test(translated[start - 1])) start -= 1;
        while (end < translated.length && !/[。！？；\n]/.test(translated[end - 1])) end += 1;
        ranges.set(index, { start, end });
      });
      return ranges;
    }

    function TranslationOverlay({ blocks, surface, t, matchIndices, ranges }) {
      if (!surface || !blocks.length) return null;
      const pageHeight = surface.height || 700;
      const hasMatch = matchIndices && matchIndices.size > 0;
      return h('div', { className: 'dpr-tr-overlay', 'aria-hidden': true },
        blocks.map((block, index) => {
          const fontSize = Math.max(7, Math.min(
            block.heading ? block.lineH * pageHeight * 0.96 : block.lineH * pageHeight * 0.9,
            (block.h * pageHeight) / 1.2,
          ));
          const matched = hasMatch && matchIndices.has(index);
          const range = ranges && ranges.get(index);
          const text = String(block.translated || '');
          const body = range
            ? [
              text.slice(0, range.start),
              h('mark', { key: 'pick', className: 'dpr-tr-pick' }, text.slice(range.start, range.end)),
              text.slice(range.end),
            ]
            : text;
          return h('div', {
            key: `tr-${index}`,
            className: `dpr-tr-box${block.heading ? ' is-heading' : ''}${block.center ? ' is-center' : ''}${matched ? ' is-match' : ''}`,
            style: {
              left: `${block.x * 100}%`, top: `${block.y * 100}%`,
              width: `${block.w * 100}%`, height: `${block.h * 100}%`,
              fontSize: `${fontSize}px`,
            },
            title: block.text,
          }, body);
        }));
    }

    function Reader({
      paper, blob, annotations, t, locale, inputActions, sessionId,
      onBack, onPick, onMeta, onAddAnnotation, onUpdateAnnotation, onRemoveAnnotation, notify,
    }) {
      const [load, setLoad] = useState({ status: 'loading' });
      const [attempt, setAttempt] = useState(0);
      const [page, setPage] = useState(() => Math.max(1, Number(paper.lastPage) || 1));
      const [zoom, setZoom] = useState(1);
      const [viewportWidth, setViewportWidth] = useState(0);
      const [surface, setSurface] = useState(null);
      const [rendering, setRendering] = useState(false);
      const [renderError, setRenderError] = useState('');
      const [pending, setPending] = useState(null);
      const [drawer, setDrawer] = useState(false);
      const [editor, setEditor] = useState(null);
      const [flashId, setFlashId] = useState('');
      const [translationOn, setTranslationOn] = useState(false);
      const [translationActive, setTranslationActive] = useState(false);
      const [translationBlocks, setTranslationBlocks] = useState([]);
      const [translationCharTotal, setTranslationCharTotal] = useState(0);
      const [translationState, setTranslationState] = useState({ status: 'idle', done: 0, total: 0, error: '' });
      const [translationAttempt, setTranslationAttempt] = useState(0);
      const [translationProvider, setTranslationProvider] = useState(() => {
        try {
          const saved = localStorage.getItem('dsh-paper-reader-provider');
          return saved === 'deepseek-account' ? 'deepseek-account' : 'bing';
        } catch { return 'bing'; }
      });
      const [pageDraft, setPageDraft] = useState(String(Math.max(1, Number(paper.lastPage) || 1)));
      const translationRunRef = useRef(0);
      const scrollRef = useRef(null);
      const surfaceRef = useRef(null);
      const canvasRef = useRef(null);
      const textRef = useRef(null);
      const trSurfaceRef = useRef(null);
      const trCanvasRef = useRef(null);
      const pageNumberRef = useRef(page);
      const localeNow = String(locale || 'en').toLowerCase();
      const tNow = t;

      useEffect(() => { pageNumberRef.current = page; }, [page]);

      useEffect(() => {
        try { localStorage.setItem('dsh-paper-reader-provider', translationProvider); } catch { /* storage disabled */ }
      }, [translationProvider]);

      useEffect(() => {
        let disposed = false;
        let resource;
        setLoad({ status: 'loading' });
        setSurface(null);
        setRenderError('');
        openPdfDocument(blob).then((opened) => {
          if (disposed) { void opened.destroy(); return; }
          resource = opened;
          setLoad({ status: 'ready', document: opened.document, numPages: opened.document.numPages });
          const safePage = clamp(Number(paper.lastPage) || 1, 1, opened.document.numPages);
          setPage(safePage);
          onMeta({ numPages: opened.document.numPages, lastPage: safePage });
        }, (error) => {
          if (!disposed) setLoad({ status: 'failed', error });
        });
        return () => {
          disposed = true;
          if (resource) void resource.destroy();
        };
      }, [blob, attempt]);

      useEffect(() => {
        const node = scrollRef.current;
        if (!node) return undefined;
        let frame = 0;
        const measure = () => {
          cancelAnimationFrame(frame);
          frame = requestAnimationFrame(() => {
            const next = Math.round(node.clientWidth);
            setViewportWidth((previous) => (Math.abs(previous - next) < 1 ? previous : next));
          });
        };
        measure();
        const observer = new ResizeObserver(measure);
        observer.observe(node);
        return () => {
          cancelAnimationFrame(frame);
          observer.disconnect();
        };
      }, [load.status]);

      useEffect(() => {
        if (load.status !== 'ready' || viewportWidth <= 0) return undefined;
        let cancelled = false;
        let renderTask;
        let textLayer;
        const pageNumber = clamp(page, 1, load.numPages);
        setRendering(true);
        setRenderError('');
        (async () => {
          const pdfPage = await load.document.getPage(pageNumber);
          try {
            if (cancelled) return;
            const fitViewport = pdfPage.getViewport({ scale: 96 / 72 });
            const pageAvailable = Math.max(240, translationOn ? (viewportWidth - 48) / 2 : viewportWidth - 32);
            const fitScale = Math.max(0.05, pageAvailable / fitViewport.width);
            const viewport = pdfPage.getViewport({ scale: (96 / 72) * fitScale * zoom });
            const ratio = Math.min(
              globalThis.devicePixelRatio || 1,
              Math.sqrt(16777216 / Math.max(1, viewport.width * viewport.height)),
            );
            setSurface((previous) => (
              previous && Math.abs(previous.width - viewport.width) < 1 && Math.abs(previous.height - viewport.height) < 1
                ? previous
                : { width: viewport.width, height: viewport.height }
            ));
            const canvas = canvasRef.current;
            const textHost = textRef.current;
            if (!canvas || !textHost) throw new Error('PDF surface is not mounted');
            const pixelWidth = Math.max(1, Math.floor(viewport.width * ratio));
            const pixelHeight = Math.max(1, Math.floor(viewport.height * ratio));
            if (canvas.width !== pixelWidth) canvas.width = pixelWidth;
            if (canvas.height !== pixelHeight) canvas.height = pixelHeight;
            canvas.style.width = `${viewport.width}px`;
            canvas.style.height = `${viewport.height}px`;
            textHost.replaceChildren();
            textHost.style.setProperty('--total-scale-factor', String(viewport.scale * viewport.userUnit));
            textHost.style.setProperty('--scale-round-x', '1px');
            textHost.style.setProperty('--scale-round-y', '1px');
            renderTask = pdfPage.render({
              canvas,
              viewport,
              transform: ratio === 1 ? undefined : [ratio, 0, 0, ratio, 0, 0],
            });
            textLayer = new globalThis.pdfjsLib.TextLayer({
              textContentSource: pdfPage.streamTextContent(),
              container: textHost,
              viewport,
            });
            const textPromise = textLayer.render();
            await Promise.all([renderTask.promise, textPromise]);
            const trCanvas = trCanvasRef.current;
            if (translationOn && trCanvas) {
              trCanvas.width = canvas.width;
              trCanvas.height = canvas.height;
              trCanvas.style.width = `${viewport.width}px`;
              trCanvas.style.height = `${viewport.height}px`;
              const trContext = trCanvas.getContext('2d');
              if (trContext) trContext.drawImage(canvas, 0, 0);
            }
            if (!cancelled) {
              setRendering(false);
              setSurface((previous) => (
                previous && Math.abs(previous.width - viewport.width) < 1 && Math.abs(previous.height - viewport.height) < 1
                  ? previous
                  : { width: viewport.width, height: viewport.height }
              ));
            }
          } finally {
            pdfPage.cleanup();
          }
        })().catch((error) => {
          if (cancelled || error?.name === 'RenderingCancelledException' || error?.name === 'AbortException') return;
          setRendering(false);
          setRenderError(error?.message || tNow.openError);
        });
        return () => {
          cancelled = true;
          try { renderTask?.cancel(); } catch { /* ignore */ }
          try { textLayer?.cancel(); } catch { /* ignore */ }
        };
      }, [load, page, zoom, viewportWidth, translationOn]);

      useEffect(() => {
        if (load.status !== 'ready') return undefined;
        const timer = setTimeout(() => {
          onMeta({ lastPage: page, numPages: load.numPages });
        }, 350);
        return () => clearTimeout(timer);
      }, [page, load]);

      useEffect(() => {
        if (!translationOn || !translationActive || load.status !== 'ready') {
          setTranslationBlocks([]);
          setTranslationCharTotal(0);
          setTranslationState({ status: 'idle', done: 0, total: 0, error: '' });
          return undefined;
        }
        let cancelled = false;
        setTranslationBlocks([]);
        setTranslationCharTotal(0);
        setTranslationState({ status: 'working', done: 0, total: 1, error: '' });
        ensurePageTranslation(load.document, paper.id, clamp(page, 1, load.numPages), translationProvider, sessionId).then((blocks) => {
          if (cancelled) return;
          setTranslationBlocks(blocks);
          setTranslationCharTotal(blocks.reduce((sum, block) => sum + String(block.translated || '').length, 0));
          setTranslationState({ status: 'ready', done: 1, total: 1, error: '' });
        }, (error) => {
          if (cancelled) return;
          const code = error?.message || error?.code || '';
          const message = code === 'TRANSLATION_UNAVAILABLE'
            ? tNow.translationUnavailable
            : code === 'SESSION_REQUIRED'
              ? tNow.sessionRequired
            : code === 'TRANSLATION_TEXT_LIMIT'
              ? tNow.translationTooLong
              : tNow.translationFailed;
          setTranslationState({ status: 'error', done: 0, total: 1, error: code ? message + ' [' + code + ']' : message });
        });
        return () => { cancelled = true; };
      }, [translationOn, translationActive, translationAttempt, load, page, paper.id, translationProvider, sessionId]);

      const goTo = useCallback((next) => {
        const max = load.status === 'ready' ? load.numPages : 1;
        const target = clamp(Math.round(Number(next) || 1), 1, max);
        setPage(target);
        setPending(null);
        setEditor(null);
        setDrawer(false);
        if (scrollRef.current) scrollRef.current.scrollTop = 0;
      }, [load]);

      useEffect(() => {
        if (!pending) return undefined;
        const onPointerDown = (event) => {
          if (event.target.closest && event.target.closest('.dpr-selmenu')) return;
          setPending(null);
        };
        const onKey = (event) => {
          if (event.key === 'Escape') setPending(null);
        };
        document.addEventListener('pointerdown', onPointerDown, true);
        document.addEventListener('keydown', onKey);
        return () => {
          document.removeEventListener('pointerdown', onPointerDown, true);
          document.removeEventListener('keydown', onKey);
        };
      }, [pending]);

      const captureSelection = useCallback(() => {
        const selection = window.getSelection();
        if (!selection || selection.isCollapsed || selection.rangeCount === 0) { setPending(null); return; }
        const range = selection.getRangeAt(0);
        const host = textRef.current;
        const surfaceNode = surfaceRef.current;
        if (!host || !surfaceNode || !host.contains(range.commonAncestorContainer)) { setPending(null); return; }
        const quote = normalizeQuote(selection.toString());
        if (!quote) { setPending(null); return; }
        const box = surfaceNode.getBoundingClientRect();
        const rects = [];
        for (const rect of range.getClientRects()) {
          if (rect.width < 1 || rect.height < 1) continue;
          const left = clamp((rect.left - box.left) / box.width, 0, 1);
          const top = clamp((rect.top - box.top) / box.height, 0, 1);
          const right = clamp((rect.right - box.left) / box.width, 0, 1);
          const bottom = clamp((rect.bottom - box.top) / box.height, 0, 1);
          if (right - left < 0.002 || bottom - top < 0.002) continue;
          rects.push({ x: left, y: top, w: right - left, h: bottom - top });
        }
        if (rects.length === 0) { setPending(null); return; }
        const anchorRect = range.getBoundingClientRect();
        setPending({
          quote,
          page: pageNumberRef.current,
          rects,
          anchor: {
            left: anchorRect.left, top: anchorRect.top, right: anchorRect.right,
            bottom: anchorRect.bottom, width: anchorRect.width, height: anchorRect.height,
          },
        });
        setEditor(null);
        setDrawer(false);
      }, []);

      const onPageMouseUp = useCallback(() => {
        window.requestAnimationFrame(captureSelection);
      }, [captureSelection]);

      const askAbout = useCallback((quote) => {
        const prompt = tNow.askPrompt;
        let inserted = false;
        try {
          if (inputActions && typeof inputActions.insertQuote === 'function') {
            inserted = inputActions.insertQuote(quote);
            if (inserted && typeof inputActions.captureInsertion === 'function' && typeof inputActions.insertText === 'function') {
              const span = inputActions.captureInsertion();
              inputActions.insertText(`\n\n${prompt}`, span);
            }
          }
          if (!inserted && inputActions && typeof inputActions.setDraft === 'function') {
            inputActions.setDraft(`> ${quote.replace(/\n/g, '\n> ')}\n\n${prompt}`);
            inserted = true;
          }
        } catch {
          inserted = false;
        }
        notify(inserted ? tNow.askAdded : tNow.noInput, inserted ? 'ok' : 'error');
        setPending(null);
        try { window.getSelection()?.removeAllRanges(); } catch { /* ignore */ }
      }, [inputActions, notify, tNow]);

      const addHighlight = useCallback(async () => {
        if (!pending) return;
        await onAddAnnotation({
          paperId: paper.id, page: pending.page, quote: pending.quote,
          rects: pending.rects, kind: 'highlight', note: '', color: '#f4c542',
        });
        setPending(null);
        try { window.getSelection()?.removeAllRanges(); } catch { /* ignore */ }
      }, [onAddAnnotation, paper.id, pending]);

      const openNoteForSelection = useCallback(() => {
        if (!pending) return;
        setEditor({
          quote: pending.quote, page: pending.page, rects: pending.rects,
          anchor: pending.anchor, note: '', annotationId: null,
        });
        setPending(null);
      }, [pending]);

      const onPageClick = useCallback((event) => {
        if (event.target.closest && event.target.closest('.dpr-note-pop')) return;
        const selection = window.getSelection();
        if (selection && !selection.isCollapsed) return;
        const surfaceNode = surfaceRef.current;
        if (!surfaceNode) return;
        const box = surfaceNode.getBoundingClientRect();
        if (box.width <= 0 || box.height <= 0) return;
        const x = (event.clientX - box.left) / box.width;
        const y = (event.clientY - box.top) / box.height;
        const hit = annotations
          .filter((item) => item.page === page && Array.isArray(item.rects))
          .filter((item) => item.rects.some((r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h))
          .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))[0];
        if (!hit) return;
        setEditor({
          quote: hit.quote, page: hit.page, rects: hit.rects,
          anchor: {
            left: event.clientX - 80, top: event.clientY - 40,
            right: event.clientX, bottom: event.clientY,
            width: 160, height: 40,
          },
          note: hit.note || '', annotationId: hit.id, kind: hit.kind,
        });
      }, [annotations, page]);

      const saveNote = useCallback(async (text) => {
        if (!editor) return;
        const note = String(text || '').trim();
        if (editor.annotationId) {
          await onUpdateAnnotation(editor.annotationId, { note, kind: note ? 'note' : 'highlight' });
        } else {
          await onAddAnnotation({
            paperId: paper.id, page: editor.page, quote: editor.quote, rects: editor.rects,
            kind: note ? 'note' : 'highlight', note, color: note ? '#7aa7ff' : '#f4c542',
          });
        }
        setEditor(null);
      }, [editor, onAddAnnotation, onUpdateAnnotation, paper.id]);

      const deleteCurrent = useCallback(async () => {
        if (!editor?.annotationId) return;
        if (!window.confirm(tNow.confirmDeleteNote)) return;
        await onRemoveAnnotation(editor.annotationId);
        setEditor(null);
      }, [editor, onRemoveAnnotation, tNow]);

      const jumpTo = useCallback((annotation) => {
        setPage(clamp(annotation.page, 1, load.status === 'ready' ? load.numPages : annotation.page));
        setDrawer(false);
        setFlashId(annotation.id);
        setTimeout(() => setFlashId(''), 1800);
        if (scrollRef.current) scrollRef.current.scrollTop = 0;
      }, [load]);

      const pageAnnotations = useMemo(
        () => annotations.filter((item) => item.page === page && Array.isArray(item.rects)),
        [annotations, page],
      );

      const zoomBy = (delta) => setZoom((value) => clamp(Math.round((value + delta) * 10) / 10, 0.5, 4));
      const currentPage = load.status === 'ready' ? clamp(page, 1, load.numPages) : page;
      const selectionMatch = useMemo(
        () => (pending && pending.page === currentPage
          ? matchTranslationBlocks(translationBlocks, pending.quote, pending.rects)
          : new Set()),
        [pending, translationBlocks, currentPage],
      );
      const selectionRangeMap = useMemo(
        () => selectionRanges(translationBlocks, selectionMatch, pending && pending.page === currentPage ? pending.rects : []),
        [translationBlocks, selectionMatch, pending, currentPage],
      );

      useEffect(() => { setPageDraft(String(currentPage)); }, [currentPage]);

      const commitPage = useCallback(() => {
        const max = load.status === 'ready' ? load.numPages : 1;
        const parsed = Number(pageDraft);
        const target = Number.isFinite(parsed) && parsed >= 1
          ? clamp(Math.round(parsed), 1, max)
          : currentPage;
        setPageDraft(String(target));
        if (target !== currentPage) goTo(target);
      }, [pageDraft, currentPage, goTo, load]);

      const toggleTranslation = useCallback(() => {
        setTranslationOn((value) => !value);
        setTranslationActive(false);
        setPending(null);
        setEditor(null);
        setDrawer(false);
      }, []);

      const retranslate = useCallback(() => {
        const key = translationKey(paper.id, page, translationProvider);
        translationMemory.delete(key);
        translationInflight.delete(key);
        void translationDelete(key).catch(() => {});
        setTranslationBlocks([]);
        setTranslationState({ status: 'working', done: 0, total: 1, error: '' });
        setTranslationAttempt((value) => value + 1);
      }, [paper.id, page, translationProvider]);

      return h('div', { className: 'dpr-reader' },
        h('header', { className: 'dpr-reader-head' },
          h(IconButton, { icon: 'arrowLeft', label: t.back || 'Back', onClick: onBack }),
          h('div', { className: 'dpr-reader-title', title: paper.name },
            h('strong', null, paper.name),
            h('span', null, load.status === 'ready' ? t.pagesCount(load.numPages) : formatBytes(paper.size))),
          h('div', { className: 'dpr-reader-actions' },
            h(IconButton, {
              icon: 'globe', label: translationOn ? t.showOriginal : t.bilingual,
              active: translationOn, disabled: load.status !== 'ready', onClick: toggleTranslation,
            }),
            h(IconButton, {
              icon: 'notes', label: t.annotations, active: drawer,
              onClick: () => { setDrawer((value) => !value); setPending(null); },
            }),
            h('span', { className: 'dpr-notes-badge' }, annotations.length),
            h(IconButton, { icon: 'upload', label: t.upload, onClick: onPick }))),
        translationOn ? h('div', { className: 'dpr-tr-bar' },
          h(Icon, { name: 'globe', size: 14 }),
          h('label', { className: 'dpr-tr-provider' },
            h('span', null, t.translationProvider),
            h('select', {
              value: translationProvider,
              onChange: (event) => {
                setTranslationProvider(event.target.value);
                setTranslationBlocks([]);
                setTranslationCharTotal(0);
                setTranslationState({ status: 'idle', done: 0, total: 0, error: '' });
              },
            },
            h('option', { value: 'bing' }, t.providerBing),
            h('option', { value: 'deepseek-account' }, t.providerDeepSeek))),
          h('span', { className: 'dpr-tr-bar-text', title: t.translationHint },
            !translationActive
              ? t.chooseProvider
              : translationState.status === 'error'
                ? translationState.error
                : translationState.status === 'ready'
                  ? t.translated
                  : t.translationProgress(translationState.done, translationState.total)),
          translationProvider === 'deepseek-account' && translationCharTotal > 0
            ? h('span', { className: 'dpr-tr-cost', title: t.billingHint },
              `${t.translationChars(translationCharTotal)} · ${t.billingHint}`)
            : null,
          !translationActive
            ? h('button', {
              type: 'button', className: 'dpr-tr-start',
              onClick: () => {
                setTranslationState({ status: 'working', done: 0, total: 1, error: '' });
                setTranslationActive(true);
                setTranslationAttempt((value) => value + 1);
              },
            }, t.startTranslation)
            : translationState.status === 'error'
              ? h('button', { type: 'button', className: 'dpr-tr-retry', onClick: () => setTranslationAttempt((value) => value + 1) }, t.retry)
              : translationState.status === 'working'
                ? h('button', {
                  type: 'button', className: 'dpr-tr-start is-busy', disabled: true, 'aria-busy': true,
                }, h('span', { className: 'dpr-spinner' }), t.translating)
                : translationState.status === 'ready'
                  ? h('button', {
                    type: 'button', className: 'dpr-tr-start is-done', onClick: retranslate,
                  }, t.retranslate)
                  : null) : null,
        h('div', {
          className: 'dpr-page-scroll', ref: scrollRef,
          onMouseUp: onPageMouseUp, onKeyUp: onPageMouseUp,
        },
        load.status === 'loading' ? h('div', { className: 'dpr-center' }, h(Spinner, { label: t.loading })) : null,
        load.status === 'failed' ? h('div', { className: 'dpr-center dpr-load-failed' },
          h(Icon, { name: 'alert', size: 22 }),
          h('strong', null, t.loadFailed),
          h('span', null, String(load.error?.message || load.error || '')),
          h('button', { type: 'button', className: 'dpr-btn', onClick: () => setAttempt((value) => value + 1) }, t.retry)) : null,
        load.status === 'ready' ? h('div', { className: `dpr-page-wrap${translationOn ? ' is-split' : ''}` },
          h('div', { className: 'dpr-pane' },
            translationOn ? h('span', { className: 'dpr-pane-label' }, t.originalPane) : null,
            h('div', {
              className: 'dpr-surface dpr-surface-original', ref: surfaceRef, onClick: onPageClick,
              style: surface ? { width: `${surface.width}px`, height: `${surface.height}px` } : undefined,
            },
            h('canvas', { ref: canvasRef, className: 'dpr-canvas', 'aria-hidden': true }),
            h('div', { ref: textRef, className: 'dpr-textLayer textLayer' }),
            pageAnnotations.map((annotation) => annotation.rects.map((rect, index) => h('span', {
              key: `${annotation.id}-${index}`,
              className: `dpr-hl${annotation.kind === 'note' ? ' is-note' : ''}${flashId === annotation.id ? ' is-flash' : ''}`,
              style: {
                left: `${rect.x * 100}%`, top: `${rect.y * 100}%`,
                width: `${rect.w * 100}%`, height: `${rect.h * 100}%`,
              },
              title: annotation.note || annotation.quote,
            }))),
            rendering ? h('span', { className: 'dpr-render-hint' }, h('span', { className: 'dpr-spinner' })) : null,
            renderError ? h('div', { className: 'dpr-render-error' }, h(Icon, { name: 'alert', size: 15 }), renderError) : null)),
          translationOn ? h('div', { className: 'dpr-pane' },
            h('span', { className: 'dpr-pane-label' }, t.translatedPane),
            h('div', {
              className: 'dpr-surface dpr-surface-translation', ref: trSurfaceRef,
              style: surface ? { width: `${surface.width}px`, height: `${surface.height}px` } : undefined,
            },
            h('canvas', { ref: trCanvasRef, className: 'dpr-canvas', 'aria-hidden': true }),
            h(TranslationOverlay, { blocks: translationBlocks, surface, t, matchIndices: selectionMatch, ranges: selectionRangeMap }),
            pageAnnotations.map((annotation) => annotation.rects.map((rect, index) => h('span', {
              key: `tr-${annotation.id}-${index}`,
              className: `dpr-hl${annotation.kind === 'note' ? ' is-note' : ''}`,
              style: {
                left: `${rect.x * 100}%`, top: `${rect.y * 100}%`,
                width: `${rect.w * 100}%`, height: `${rect.h * 100}%`,
              },
              title: annotation.note || annotation.quote,
            }))))) : null) : null,
        load.status === 'failed' ? null : h('p', { className: 'dpr-select-hint' }, t.selectionHint)),
        h('footer', { className: 'dpr-pager' },
          h(IconButton, { icon: 'chevronLeft', label: t.prevPage, disabled: currentPage <= 1, onClick: () => goTo(currentPage - 1) }),
          h('span', { className: 'dpr-page-jump' },
            h('input', {
              type: 'number', className: 'dpr-page-input', value: pageDraft,
              min: 1, max: load.status === 'ready' ? load.numPages : 1,
              'aria-label': t.goToPage, title: t.goToPage,
              disabled: load.status !== 'ready',
              onChange: (event) => setPageDraft(event.target.value),
              onFocus: (event) => event.currentTarget.select(),
              onKeyDown: (event) => {
                if (event.key === 'Enter') { event.preventDefault(); commitPage(); event.currentTarget.blur(); }
                if (event.key === 'Escape') { setPageDraft(String(currentPage)); event.currentTarget.blur(); }
              },
              onBlur: commitPage,
            }),
            h('span', { className: 'dpr-page-total' }, load.status === 'ready' ? `/ ${load.numPages}` : '')),
          h(IconButton, { icon: 'chevronRight', label: t.nextPage, disabled: load.status !== 'ready' || currentPage >= load.numPages, onClick: () => goTo(currentPage + 1) }),
          h('span', { className: 'dpr-zoomgroup' },
            h(IconButton, { icon: 'minus', label: t.zoomOut, onClick: () => zoomBy(-0.1) }),
            h('button', { type: 'button', className: 'dpr-zoom', onClick: () => setZoom(1), title: t.fitWidth },
              t.zoomValue(Math.round(zoom * 100))),
            h(IconButton, { icon: 'plus', label: t.zoomIn, onClick: () => zoomBy(0.1) }),
            h(IconButton, { icon: 'fit', label: t.fitWidth, onClick: () => setZoom(1) })),
          h('span', { className: 'dpr-pager-spacer' })),
        pending ? h(SelectionMenu, {
          pending, t: tNow,
          onHighlight: addHighlight, onNote: openNoteForSelection, onAsk: () => askAbout(pending.quote),
        }) : null,
        editor ? h(NoteEditor, {
          editor, t: tNow, onSave: saveNote, onDelete: deleteCurrent, onClose: () => setEditor(null),
        }) : null,
        drawer ? h(AnnotationsDrawer, {
          t: tNow, annotations, onClose: () => setDrawer(false), onJump: jumpTo,
          onDelete: async (annotation) => {
            if (!window.confirm(tNow.confirmDeleteNote)) return;
            await onRemoveAnnotation(annotation.id);
          },
        }) : null);
    }

    function SelectionMenu({ pending, t, onHighlight, onNote, onAsk }) {
      const ref = useRef(null);
      useLayoutEffect(() => {
        const node = ref.current;
        if (!node) return;
        const rect = node.getBoundingClientRect();
        const anchor = pending.anchor;
        let left = anchor.left + anchor.width / 2 - rect.width / 2;
        let top = anchor.top - rect.height - 10;
        if (top < 8) top = anchor.bottom + 10;
        left = clamp(left, 8, Math.max(8, window.innerWidth - rect.width - 8));
        top = clamp(top, 8, Math.max(8, window.innerHeight - rect.height - 8));
        node.style.left = `${Math.round(left)}px`;
        node.style.top = `${Math.round(top)}px`;
        node.style.visibility = 'visible';
      }, [pending]);
      return h('div', {
        ref, className: 'dpr-selmenu', role: 'toolbar', 'aria-label': t.selectionHint,
        style: { left: 0, top: 0, visibility: 'hidden' },
        onMouseDown: (event) => event.preventDefault(),
      },
      h(MenuButton, { icon: 'highlight', label: t.highlight, onClick: onHighlight }),
      h('span', { className: 'dpr-menu-divider' }),
      h(MenuButton, { icon: 'note', label: t.addNote, onClick: onNote }),
      h('span', { className: 'dpr-menu-divider' }),
      h(MenuButton, { icon: 'message', label: t.ask, onClick: onAsk }));
    }

    function NoteEditor({ editor, t, onSave, onDelete, onClose }) {
      const [value, setValue] = useState(editor.note || '');
      const ref = useRef(null);
      const areaRef = useRef(null);
      useLayoutEffect(() => {
        const node = ref.current;
        if (!node) return;
        const rect = node.getBoundingClientRect();
        const anchor = editor.anchor || { left: window.innerWidth / 2, top: 120, width: 0, height: 0, bottom: 160 };
        let left = anchor.left + anchor.width / 2 - rect.width / 2;
        let top = anchor.top - rect.height - 12;
        if (top < 8) top = anchor.bottom + 12;
        left = clamp(left, 8, Math.max(8, window.innerWidth - rect.width - 8));
        top = clamp(top, 8, Math.max(8, window.innerHeight - rect.height - 8));
        node.style.left = `${Math.round(left)}px`;
        node.style.top = `${Math.round(top)}px`;
        areaRef.current?.focus();
      }, [editor]);
      useEffect(() => {
        const onKey = (event) => {
          if (event.key === 'Escape') onClose();
          if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') onSave(value);
        };
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
      }, [onClose, onSave, value]);
      return h('div', { ref, className: 'dpr-note-pop', role: 'dialog', 'aria-label': t.note },
        h('div', { className: 'dpr-note-head' },
          h(Icon, { name: 'note', size: 16 }),
          h('strong', null, t.note),
          h(IconButton, { icon: 'close', label: t.close, onClick: onClose })),
        h('blockquote', null, editor.quote),
        h('textarea', {
          ref: areaRef, value, placeholder: t.notePlaceholder, rows: 4,
          onChange: (event) => setValue(event.target.value),
        }),
        h('div', { className: 'dpr-note-actions' },
          editor.annotationId ? h('button', { type: 'button', className: 'dpr-btn dpr-btn-danger', onClick: onDelete },
            h(Icon, { name: 'trash', size: 14 }), t.delete) : null,
          h('span', { className: 'dpr-pager-spacer' }),
          h('button', { type: 'button', className: 'dpr-btn', onClick: onClose }, t.cancel),
          h('button', { type: 'button', className: 'dpr-btn dpr-btn-primary', onClick: () => onSave(value) }, t.save)));
    }

    function AnnotationsDrawer({ t, annotations, onClose, onJump, onDelete }) {
      const sorted = useMemo(() => [...annotations].sort((a, b) => (a.page - b.page) || ((a.createdAt || 0) - (b.createdAt || 0))), [annotations]);
      return h('div', { className: 'dpr-drawer-backdrop', onClick: onClose },
        h('aside', {
          className: 'dpr-drawer', onClick: (event) => event.stopPropagation(), 'aria-label': t.annotations,
        },
        h('div', { className: 'dpr-drawer-head' },
          h('span', { className: 'dpr-drawer-title' }, h(Icon, { name: 'notes', size: 17 }), h('strong', null, t.annotations), h('span', { className: 'dpr-count' }, String(annotations.length))),
          h(IconButton, { icon: 'close', label: t.close, onClick: onClose })),
        sorted.length === 0
          ? h('p', { className: 'dpr-muted dpr-drawer-empty' }, t.noAnnotations)
          : h('div', { className: 'dpr-annotation-list' }, sorted.map((annotation) => h('div', {
            key: annotation.id, className: 'dpr-annotation',
          },
          h('button', { type: 'button', className: 'dpr-annotation-main', onClick: () => onJump(annotation) },
            h('span', { className: 'dpr-annotation-meta' },
              h('span', { className: `dpr-annotation-dot${annotation.kind === 'note' ? ' is-note' : ''}` }),
              h('span', null, `${t.page} ${annotation.page}`)),
            h('q', null, annotation.quote),
            annotation.note ? h('span', { className: 'dpr-annotation-note' }, annotation.note) : null),
          h(IconButton, { icon: 'trash', label: t.delete, onClick: () => onDelete(annotation), className: 'dpr-danger-hover' }))))));
    }

    /* ---------- App ---------- */

    function App({ inputActions, ctx, sessionId }) {
      const locale = useSyncExternalStore(
        useCallback((callback) => ctx.locale.subscribe(callback), [ctx]),
        useCallback(() => ctx.locale.getSnapshot().active, [ctx]),
        useCallback(() => 'en', []),
      );
      const t = useMemo(() => dictionary(locale), [locale]);
      const [papers, setPapers] = useState([]);
      const [paper, setPaper] = useState(null);
      const [blob, setBlob] = useState(null);
      const [annotations, setAnnotations] = useState([]);
      const [busy, setBusy] = useState(false);
      const [error, setError] = useState('');
      const [notice, setNotice] = useState(null);
      const fileRef = useRef(null);
      const paperRef = useRef(null);

      useEffect(() => { paperRef.current = paper; }, [paper]);

      useEffect(() => {
        storageAll('papers').then((items) => {
          setPapers(items.sort((a, b) => (b.addedAt || 0) - (a.addedAt || 0)));
        }).catch((reason) => setError(reason?.message || String(reason)));
      }, []);

      useEffect(() => {
        if (!notice) return undefined;
        const timer = setTimeout(() => setNotice(null), 2600);
        return () => clearTimeout(timer);
      }, [notice]);

      const notify = useCallback((message, tone = 'ok') => {
        setNotice({ message, tone });
      }, []);

      const openPaper = useCallback(async (row) => {
        setBusy(true);
        setError('');
        try {
          const file = await storageGet('files', row.id);
          if (!file || !file.blob) throw new Error(t.importFailed);
          const rows = await storageAnnotationsFor(row.id);
          setAnnotations(rows);
          setPaper(row);
          setBlob(file.blob);
        } catch (reason) {
          setError(reason?.message || String(reason));
        } finally {
          setBusy(false);
        }
      }, [t]);

      const importFiles = useCallback(async (files) => {
        const list = Array.from(files || []);
        if (list.length === 0) return;
        setBusy(true);
        setError('');
        try {
          let opened = null;
          for (const file of list) {
            if (!(file.type === 'application/pdf' || /\.pdf$/i.test(file.name))) {
              setError(t.invalidFile);
              continue;
            }
            if (file.size > MAX_FILE_BYTES) {
              setError(t.tooLarge);
              continue;
            }
            let buffer;
            try {
              buffer = await file.arrayBuffer();
            } catch {
              setError(t.notPdf);
              continue;
            }
            const head = new Uint8Array(buffer, 0, Math.min(5, buffer.byteLength));
            if (head.length < 5 || String.fromCharCode(...head) !== '%PDF-') {
              setError(t.notPdf);
              continue;
            }
            const row = {
              id: uid(), name: file.name, size: file.size, addedAt: Date.now(),
              lastPage: 1, numPages: null,
            };
            await storagePut('papers', row);
            await storagePut('files', { id: row.id, blob: new Blob([buffer], { type: 'application/pdf' }) });
            setPapers((previous) => [row, ...previous]);
            opened = row;
          }
          if (opened) await openPaper(opened);
        } catch (reason) {
          setError(t.importFailed);
          console.error('[paper-reader] import failed', reason);
        } finally {
          setBusy(false);
        }
      }, [openPaper, t]);

      const deletePaper = useCallback(async (row) => {
        if (!window.confirm(t.confirmRemovePaper)) return;
        try {
          await storageDelete('papers', row.id);
          await storageDelete('files', row.id);
          await storageDeleteAnnotationsFor(row.id);
          await storageDeleteTranslationsFor(row.id).catch(() => {});
          for (const key of translationMemory.keys()) {
            if (key.startsWith(`${row.id}:`)) translationMemory.delete(key);
          }
          setPapers((previous) => previous.filter((item) => item.id !== row.id));
          if (paper?.id === row.id) {
            setPaper(null);
            setBlob(null);
            setAnnotations([]);
          }
        } catch (reason) {
          setError(reason?.message || String(reason));
        }
      }, [paper, t]);

      const addAnnotation = useCallback(async (data) => {
        const record = {
          ...data, id: uid(), createdAt: Date.now(),
          note: String(data.note || ''), color: data.color || '#f4c542',
        };
        await storagePut('annotations', record);
        setAnnotations((previous) => [...previous, record]);
        return record;
      }, []);

      const updateAnnotation = useCallback(async (id, patch) => {
        const existing = annotations.find((item) => item.id === id);
        if (!existing) return;
        const next = { ...existing, ...patch };
        await storagePut('annotations', next);
        setAnnotations((previous) => previous.map((item) => (item.id === id ? next : item)));
      }, [annotations]);

      const removeAnnotation = useCallback(async (id) => {
        await storageDelete('annotations', id);
        setAnnotations((previous) => previous.filter((item) => item.id !== id));
      }, []);

      const updateMeta = useCallback((patch) => {
        const current = paperRef.current;
        if (!current) return;
        const next = { ...current, ...patch };
        paperRef.current = next;
        setPaper(next);
        setPapers((rows) => rows.map((row) => (row.id === next.id ? next : row)));
        void storagePut('papers', next).catch(() => {});
      }, []);

      const pick = useCallback(() => fileRef.current?.click(), []);

      const onFileInput = useCallback((event) => {
        const files = Array.from(event.target.files || []);
        event.target.value = '';
        void importFiles(files);
      }, [importFiles]);

      return h('div', { className: 'dpr-root' },
        h('input', {
          ref: fileRef, type: 'file', accept: 'application/pdf,.pdf', multiple: true,
          className: 'dpr-file-input', onChange: onFileInput, tabIndex: -1, 'aria-hidden': true,
        }),
        paper && blob
          ? h(Reader, {
            key: paper.id, paper, blob, annotations, t, locale, inputActions, sessionId,
            onBack: () => { setPaper(null); setBlob(null); setAnnotations([]); },
            onPick: pick, onMeta: updateMeta,
            onAddAnnotation: addAnnotation, onUpdateAnnotation: updateAnnotation,
            onRemoveAnnotation: removeAnnotation, notify,
          })
          : h('div', { className: 'dpr-library' },
            h('header', { className: 'dpr-header' },
              h('span', { className: 'dpr-brand-mark' }, h(Icon, { name: 'book', size: 18 })),
              h('span', { className: 'dpr-brand-text' },
                h('strong', null, t.brand),
                h('span', null, t.brandHint)),
              h('button', { type: 'button', className: 'dpr-btn dpr-btn-primary dpr-upload-btn', onClick: pick },
                h(Icon, { name: 'upload', size: 15 }), t.uploadShort)),
            h(Library, {
              t, papers, locale, busy, error, onPick: pick, onFiles: (files) => void importFiles(files),
              onOpen: (row) => void openPaper(row), onDelete: (row) => void deletePaper(row),
            })),
        notice ? h('div', { className: `dpr-toast${notice.tone === 'error' ? ' is-error' : ''}`, role: 'status' }, notice.message) : null);
    }

    function TabTitle({ ctx }) {
      const locale = useSyncExternalStore(
        useCallback((callback) => ctx.locale.subscribe(callback), [ctx]),
        useCallback(() => ctx.locale.getSnapshot().active, [ctx]),
        useCallback(() => 'en', []),
      );
      const t = dictionary(locale);
      return h('span', { className: 'dpr-tab-title' }, h(Icon, { name: 'book', size: 14 }), h('span', null, t.tabTitle));
    }

    function GuideIcon({ size = 18 }) {
      return h(Icon, { name: 'book', size });
    }

    function injectStyles() {
      const existing = document.querySelector('style[data-dsh-paper-reader]');
      if (existing) existing.remove();
      const style = document.createElement('style');
      style.setAttribute('data-dsh-paper-reader', '');
      style.textContent = CSS;
      document.head.append(style);
      return () => style.remove();
    }

    return {
      inject: ['slots', 'locale', 'sidebarRightTabs'],
      apply(ctx) {
        ctx.effect(injectStyles, 'paper-reader: styles');
        ctx.effect(() => ctx.sidebarRightTabs.register({
          id: TAB_ID,
          kind: TAB_KIND,
          priority: 'extension',
          keepMounted: true,
          title: () => dictionary(ctx.locale.getSnapshot().active).tabTitle,
          guide: [{
            id: TAB_ID,
            order: 18,
            title: () => dictionary(ctx.locale.getSnapshot().active).tabTitle,
            description: () => dictionary(ctx.locale.getSnapshot().active).tabDescription,
            icon: GuideIcon,
          }],
        }), 'paper-reader: tab type');
        ctx.effect(() => ctx.slots.inject('sidebar.right.pane.tab', () => ctx.slots.register({
          name: 'sidebar.right.pane.tab',
          key: TAB_ID,
        }, (props) => h(App, { inputActions: props.inputActions, ctx, sessionId: props.sessionId }))), 'paper-reader: tab body');
        ctx.effect(() => ctx.slots.inject('sidebar.right.pane.tab.title', () => ctx.slots.register({
          name: 'sidebar.right.pane.tab.title',
          key: TAB_ID,
        }, () => h(TabTitle, { ctx }))), 'paper-reader: tab title');
      },
    };
  },
});
