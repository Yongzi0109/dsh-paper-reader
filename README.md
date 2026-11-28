# Paper Reader for DeepSeek Harness

一个 DeepSeek Harness 右侧边栏论文阅读器：上传 PDF，保留原始版式、字体、图片和公式；选中文字即可高亮、记笔记，或把原文和问题一起送进当前对话。英文论文支持左右对照翻译，并可跳转到任意页。

## 功能

- **无损 PDF 阅读**：页面由 PDF.js 渲染成 canvas，再用透明文字层支持选择；不重排、不转 Markdown，图片、矢量图、公式、表格和嵌入字体都来自原 PDF。
- **选中文字浮动菜单**：高亮 / 笔记 / 提问。提问会把选中的原文作为引用插入当前对话输入框，并按界面语言填入默认问题。
- **标注持久化**：高亮和笔记保存在浏览器 IndexedDB 中，关闭标签页后仍在。
- **左右对照翻译**：左侧英文原页，右侧同一页的中文译文覆盖；可选择必应（免费）或 DeepSeek 账号（按量计费）。
- **选中联动**：在左侧选中一段英文，右侧对应的中文段落会显示红框，匹配到的中文句子加黄色底。
- **页码直达**：底部页码输入框可直接跳到长论文的任意页，支持 100 页以上文档。
- **内容相关推荐**：根据最新上传论文的题目，通过 OpenAlex 检索真实相关文献；失败时回退到内置的机械工程精选列表。
- **深色 / 浅色主题**：使用 DSH 的 `--dsw-alias-*` 主题变量。

## 环境要求

- 已安装 DeepSeek Harness Desktop，并带有右侧边栏（`@deepseek-ai/dsh-client-ui-sidebar-right`）。
- DSH 内置 `@deepseek-ai/dsh-experimental-translator`。本插件会在 `cordis.patch.yml` 中把它作为翻译服务挂载。
- 翻译需要网络：必应免费通道可用性取决于网络环境；DeepSeek 账号通道需要已登录且账户有余额。
- 已在 DSH `0.2.2-rc.5`、Windows 上验证。

## 安装

1. 把本目录放到本机任意位置（路径不要包含会破坏 shell 的字符）。
2. 在 DSH 对话中让 agent 安装这个本地 bundle，例如：

   > 请用 plugin_manager 安装这个本地插件：`<本目录的绝对路径>`

   对应调用是：

   ```text
   plugin_manager action=install_bundle target=<本目录的绝对路径>
   ```

3. 安装完成后，右侧边栏的引导页会出现「论文阅读」卡片。如果侧边栏没有变化，关闭再重新打开 DSH 窗口。
4. 打开「论文阅读」，上传 PDF 即可。

> `client.js` 已经内置 PDF.js 6.3.289、worker、CMap 和标准字体数据，不需要联网加载 PDF 引擎，也不需要额外的静态资源路由。

## 使用

### 阅读与标注

1. 右侧边栏 →「论文阅读」→ 上传或拖入 PDF。
2. 在页面上选中文字，弹出「高亮 / 笔记 / 提问」。
3. 「提问」会把选中原文作为引用插入当前会话输入框，并预填当前界面语言的默认问题。
4. 书签按钮打开标注抽屉，可跳回标注所在页或删除标注。

### 中英对照翻译

1. 打开英文 PDF。
2. 点顶部地球图标，进入左右分页。
3. 在工具栏选择翻译模型：
   - **必应（免费）**：无需登录，网络允许时可用；
   - **DeepSeek 账号（付费）**：使用当前登录账号，按量计费。
4. 点「开始翻译」。翻译只处理当前页；切页后会翻译新页。
5. 完成后按钮变为「重新翻译」，可清掉当前页缓存重试。
6. 在左侧选中英文，右侧对应中文段落会出现红框，匹配句子加黄色底。

> DeepSeek 翻译的实际费用以 DeepSeek 平台用量页为准；插件只统计送翻字符数，不返回账单金额。

### 页码跳转

底部 `当前页 / 总页数` 中的数字是输入框。输入页码后按 Enter 即可跳转。

### 相关论文推荐

上传论文后，首页「为你推荐」会变成「根据你的论文推荐」：插件用最新论文的题目（中文题目先翻成英文）查询 OpenAlex，展示真实文献的标题、作者、年份、期刊和引用数。

## 隐私说明

- PDF 原文件和标注只保存在本机浏览器的 IndexedDB 中，不上传到本仓库或第三方。
- 使用翻译时，当前页提取出的英文文本会发送给所选翻译服务（必应或 DeepSeek）。
- 使用相关推荐时，论文题目会发送给 OpenAlex；中文题目会先经必应翻译成英文。
- 本插件不会把论文正文写入日志。

## 已知限制

- 扫描版 PDF 没有文字层，无法选择、标注或翻译；只能按图片阅读。
- 公式、图表中的文字如果被 PDF 当作普通文本块，翻译覆盖时可能不完美；图片和公式本身不会被重绘。
- 中文字体长度与英文不同，右侧译文按原段落框自动缩放，不能保证逐词像素级对齐。
- 翻译质量与可用性由第三方服务决定；免费通道在部分网络下可能超时或不可用。
- 页码跳转是逐页渲染，不预加载全部页面；100 页以上文档首次打开仍需要几秒。

## 开发

目录结构：

```text
paper-reader/
├── package.json          # DSH bundle 清单
├── cordis.patch.yml      # 挂载本插件 + 翻译服务
├── index.js              # Host 半：翻译 / OpenAlex 推荐路由
├── client.js             # 构建产物（已内置 PDF.js 资源）
├── src/
│   ├── client.js         # 客户端源码（React.createElement，无 JSX）
│   └── styles.css        # 主题样式
├── build_client.py       # 把 PDF.js 资源与 UI 拼成 client.js
├── locale/               # en / zh 显示元数据
├── docs/DETAIL.md        # DSH 插件详情页
└── icon.svg
```

修改 `src/client.js` 或 `src/styles.css` 后，在仓库根目录执行：

```bash
python paper-reader/build_client.py
```

构建脚本需要同级的 PDF.js 资源文件（`pdf_api_slice.js`、`worker_literal.txt`、`assets_literal.txt`）；这些大体积中间文件没有放进仓库。仓库中的 `client.js` 是已构建好的可安装版本。

Host 路由：

- `POST /paper-reader/translate`：批量翻译当前页文本块；
- `GET|POST /paper-reader/recommend`：按题目查询 OpenAlex。

## 第三方组件

- [PDF.js](https://mozilla.github.io/pdf.js/) 6.3.289，Apache License 2.0。
- 翻译服务由 DSH 的 `@deepseek-ai/dsh-experimental-translator` 提供。
- 文献元数据由 [OpenAlex](https://openalex.org/) 提供。

详见 `THIRD_PARTY_NOTICES.md`。
