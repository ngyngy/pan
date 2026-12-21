# wangpan8.com SEO 信号修复清单

核查时间：2026-12-13 14:44（北京时间），公开页面实查。

## 发现的问题

1. **sitemap 里 1635/1636 条 URL 都会跳转**
   - sitemap 共 1636 条，其中 1635 条以 `.html` 结尾；实查 `.html` 地址返回 308，跳到无扩展名地址（如 `/category/education.html` → `/category/education`）。
   - 页面 canonical 也指向 `.html` 版本，首页 canonical 是 `https://www.wangpan8.com/index.html`，而它同样 308 跳回 `/`。
   - 结果：canonical、sitemap、最终落地 URL 三者不一致，搜索引擎要多绕一跳才能确认收录地址，浪费抓取预算，也容易稀释权重信号。

2. **裸域和 www 同时返回 200，没有统一跳转**
   - `https://wangpan8.com/` 和 `https://www.wangpan8.com/` 都直接返回 200。canonical 指向 www，但裸域不跳转，等于同一站点两个入口并存。

3. **robots.txt 里 AI 爬虫规则自相矛盾**
   - 文件前半段是 Cloudflare 托管规则：`GPTBot / ClaudeBot / Bytespider / Google-Extended / CCBot` 等全部 `Disallow: /`，并带 `Content-Signal: search=yes, ai-train=no`。
   - 文件后半段是站长自己的规则，注释写着对 GPTBot、PerplexityBot、ClaudeBot、Bytespider「完全开放」做 GEO 优化，逐个 `Allow: /`。
   - 同一个爬虫在同一文件里既被禁又被放行，最终生效哪条取决于各爬虫的解析方式，GEO 意图基本落空。

4. **sitemap 的 lastmod 偏旧**
   - 1636 条里最新 lastmod 是 2026-12-04，分类页停在 2026-09-05（却标了 `changefreq: daily`）。如果站内每天有新增，sitemap 没跟上。

## 修复顺序（按收益）

### 1. 统一 URL 形态：以无扩展名 www 为准
- canonical 改为最终地址：首页 `https://www.wangpan8.com/`，分类页 `https://www.wangpan8.com/category/education`，资源页同理去掉 `.html`。
- sitemap 重新生成：loc 全部用无扩展名地址；lastmod 用真实更新时间，不要为了好看统一改成当天。
- 站内链接（导航、列表、相关推荐）同步改成无扩展名地址，减少内部跳转。

### 2. 裸域 301 到 www
- 在 Cloudflare 或服务器层把 `wangpan8.com/*` 301 到 `https://www.wangpan8.com/*`（保留路径和参数）。

### 3. robots.txt 只保留一套规则
- 先决定定位：想被 AI 搜索引用（GEO），就关掉 Cloudflare 的 AI 爬虫屏蔽（AI Crawl Control / 托管 robots），只留站长自己的规则；不想被训练抓取，则保留屏蔽并删掉后半段自相矛盾的 Allow。
- 注意区分：GPTBot、ClaudeBot 主要是训练抓取；AI 搜索引用走的是 OAI-SearchBot、Claude-SearchBot、PerplexityBot 这类搜索爬虫。可以只放行搜索类、继续屏蔽训练类，两者不冲突。
- 每个 User-agent 只出现一组规则，避免重复组。

### 4. sitemap 跟上更新节奏
- 新增/修改资源时同步更新 sitemap 对应条目的 lastmod；分类页在有新增时更新。
- 修好后到 Google Search Console 和百度站长平台重新提交 sitemap，并抽查几个 URL 的收录状态。

## 验证方法（改完后）
- `curl -I https://www.wangpan8.com/category/education.html` 应 308/301 到无扩展名地址，且该页 canonical 与最终地址一致。
- `curl -I https://wangpan8.com/` 应 301 到 www。
- 打开 `/robots.txt`，每个 AI 爬虫只有一组规则。
- 打开 `/sitemap.xml`，loc 不再带 `.html`。
