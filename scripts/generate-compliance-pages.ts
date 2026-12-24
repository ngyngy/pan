import fs from 'fs';
import path from 'path';
import adsConfig from '../adsense.config.json';

const DOMAIN = 'https://www.wangpan8.com';
const SITE = '网盘吧 (www.wangpan8.com)';
const UPDATED = '2026 年 12 月 24 日';
const EMAIL = (adsConfig.contactEmail || '').trim();

const CONTACT_HTML = EMAIL
  ? `联系邮箱：<a href="mailto:${EMAIL}">${EMAIL}</a>；也可通过首页底部的「侵权申诉 / 失效反馈」入口提交。`
  : `请通过首页底部的「侵权申诉 / 失效反馈」入口提交；站点管理员将在核实后处理。`;

const PAGES: Array<{ file: string; title: string; body: string }> = [
  {
    file: 'privacy.html',
    title: '隐私政策',
    body: `
<p>本隐私政策说明 ${SITE}（以下简称「本站」）在您访问和使用本站服务时如何处理信息。本站严格遵守适用法律法规及 Google AdSense 政策要求。最后更新日期：${UPDATED}。</p>

<h2>1. 我们收集的信息</h2>
<p>本站不要求用户注册账号，也不主动收集姓名、身份证号、支付信息等个人身份资料。在您访问页面时，服务器与浏览器可能自动记录以下技术信息：</p>
<ul>
  <li>IP 地址、设备类型、操作系统与浏览器版本、屏幕分辨率、语言设置；</li>
  <li>访问日期与时间、请求的页面地址、来源页面（Referrer）、搜索关键词；</li>
  <li>Cookie 及本地存储（localStorage）中保存的偏好设置，例如深色模式、Cookie 同意状态。</li>
</ul>
<p>上述信息主要用于保障站点正常运行、统计流量、改善搜索与分类体验、防范滥用与恶意访问。</p>

<h2>2. Cookie 与第三方广告（Google AdSense）</h2>
<p>本站可能接入 Google AdSense 以展示广告，从而维持服务器、带宽与内容维护成本。Google 及第三方广告服务商会使用 Cookie 或类似技术，依据您此前访问本站或其他网站的记录，向您展示更相关的广告：</p>
<ul>
  <li><strong>Google AdSense 与 DoubleClick Cookie：</strong>用于投放个性化广告、限制广告重复展示、衡量广告效果；</li>
  <li><strong>第三方广告网络：</strong>可能使用自有 Cookie 与技术提供广告及效果统计；</li>
  <li>本站对第三方广告商的 Cookie 内容没有直接控制权，相关处理遵循其各自的隐私政策。</li>
</ul>

<h2>3. 您的选择与控制方式</h2>
<p>您可以随时管理或关闭个性化广告与 Cookie：</p>
<ul>
  <li>访问 <a href="https://adssettings.google.com/" target="_blank" rel="noopener noreferrer">Google 广告设置</a> 关闭个性化广告；</li>
  <li>查阅 <a href="https://www.google.com/policies/technologies/ads/" target="_blank" rel="noopener noreferrer">Google 如何使用 Cookie 投放广告</a> 与 <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">Google 隐私政策</a>；</li>
  <li>通过浏览器设置删除或屏蔽 Cookie；禁用 Cookie 可能影响部分功能与广告展示；</li>
  <li>访问 <a href="http://www.networkadvertising.org/choices/" target="_blank" rel="noopener noreferrer">Network Advertising Initiative 退出页面</a> 管理参与厂商的定向广告。</li>
</ul>

<h2>4. 第三方链接</h2>
<p>本站为网盘资源索引与导航工具，页面中包含夸克网盘、百度网盘、UC 网盘、迅雷云盘等第三方平台链接，以及友情链接。点击后将离开本站，其信息处理由其各自隐私政策负责。本站不存储、不托管任何音视频、软件或文档文件实体。</p>

<h2>5. 儿童隐私</h2>
<p>本站服务面向一般公众，不面向 13 周岁以下儿童，也不会有意收集儿童个人信息。若您认为有儿童信息被不当收集，请通过下方联系方式告知，我们将及时核查删除。</p>

<h2>6. 信息保留与安全</h2>
<p>技术日志仅在运营与安全防护所必需的期限内保留。本站采取合理措施保护数据安全，但互联网环境不存在绝对安全，请自行注意设备与账号安全。</p>

<h2>7. 政策更新与联系</h2>
<p>本站可能因服务或法规变化更新本政策，更新后将在页面标注最新日期。对本政策有任何疑问或行使相关权利，请联系我们：${CONTACT_HTML}</p>
`,
  },
  {
    file: 'cookie.html',
    title: 'Cookie 政策',
    body: `
<p>本 Cookie 政策说明 ${SITE} 如何使用 Cookie 及类似技术。最后更新日期：${UPDATED}。</p>

<h2>1. 什么是 Cookie</h2>
<p>Cookie 是网站存放在您设备上的小型文本文件，用于记住偏好、统计访问与支撑广告投放。localStorage 是类似的本地存储机制。</p>

<h2>2. 本站使用的 Cookie 类型</h2>
<ul>
  <li><strong>必要与偏好类：</strong>保存深色模式（ngy_dark_mode）、Cookie 同意状态（wangpan8_cookie_consent）、弹窗与浏览偏好，保证页面按您的设置显示；</li>
  <li><strong>广告类（Google AdSense）：</strong>在接入 AdSense 后，Google 及第三方广告商可能使用 Cookie 投放个性化或非个性化广告、防止广告重复、衡量效果；</li>
  <li><strong>统计类：</strong>用于了解页面访问情况以改进内容与导航体验。</li>
</ul>

<h2>3. 如何管理 Cookie</h2>
<ul>
  <li>首次访问时，本站会弹出 Cookie 与广告偏好提示，您可选择「知道了」或「仅必要 Cookie」，选择会保存在本地；</li>
  <li>您可通过浏览器设置清除或阻止 Cookie（Chrome / Edge / Safari / Firefox 的「隐私与安全」设置）；</li>
  <li>如需关闭个性化广告，请前往 <a href="https://adssettings.google.com/" target="_blank" rel="noopener noreferrer">Google 广告设置</a>，或参阅 <a href="https://www.google.com/policies/technologies/ads/" target="_blank" rel="noopener noreferrer">Google 广告与 Cookie 说明</a>；</li>
  <li>禁用 Cookie 后，深色模式等偏好可能无法保存，广告可能与您兴趣无关。</li>
</ul>

<h2>4. 第三方 Cookie</h2>
<p>本站页面中的第三方广告与外链服务可能自行设置 Cookie，其使用受各自政策约束，本站无法直接读取或控制这些 Cookie 的内容。</p>

<h2>5. 联系我们</h2>
<p>关于 Cookie 使用的任何问题：${CONTACT_HTML}</p>
`,
  },
  {
    file: 'about.html',
    title: '关于我们与联系方式',
    body: `
<p>${SITE} 是一个网盘资源检索与内容索引平台，最后更新日期：${UPDATED}。</p>

<h2>1. 网站定位</h2>
<p>本站致力于为网友提供简洁、高效的网盘资源搜索与分类导航服务，聚合公开互联网上的夸克网盘、百度网盘、UC 网盘、迅雷云盘等分享链接，覆盖学习资料、电子书、影视、音乐、软件工具、游戏与人文社科等常见主题。所有内容按分类整理，便于快速检索与转存。</p>

<h2>2. 服务说明</h2>
<ul>
  <li>本站<strong>不存储、不上传、不托管</strong>任何音视频、软件安装包、电子书或文档文件实体，仅提供公开链接的索引与跳转；</li>
  <li>所有链接均指向第三方网盘，资源的有效性、速度与内容由上传者及对应网盘平台决定；</li>
  <li>本站以广告收入维持服务器、带宽及站点维护，并会在页面中清晰标注广告内容。</li>
</ul>

<h2>3. 联系方式</h2>
<p>如您有业务合作、内容纠错、失效链接反馈或侵权申诉需求，可通过以下方式联系站点管理员：${CONTACT_HTML}</p>
<p>为便于核实处理，请在反馈中注明：资源名称、对应页面地址、问题类型及必要的权属证明材料。我们会在收到后尽快核查并回复。</p>

<h2>4. 相关页面</h2>
<p><a href="/privacy.html">隐私政策</a> · <a href="/cookie.html">Cookie 政策</a> · <a href="/terms.html">使用条款与侵权申诉</a></p>
`,
  },
  {
    file: 'terms.html',
    title: '使用条款与侵权申诉',
    body: `
<p>使用 ${SITE} 即表示您同意本条款。最后更新日期：${UPDATED}。</p>

<h2>1. 合法使用</h2>
<ul>
  <li>您应遵守所在地区法律法规，仅将本站索引的资源用于个人学习、研究与合法用途；</li>
  <li>不得利用本站从事侵犯他人知识产权、传播违法违规内容、恶意抓取、刷量或干扰服务正常运行的行为；</li>
  <li>本站不提供、不鼓励任何破解、绕过版权保护或非法获取内容的服务。</li>
</ul>

<h2>2. 知识产权与免责声明</h2>
<p>本站仅索引公开互联网上的第三方网盘分享链接，不拥有相关资源的所有权或版权，也不对链接内容的准确性、完整性、安全性与持续可用性作保证。点击外链后产生的一切行为由用户自行承担。若某项内容侵害您的合法权益，请按下方流程通知我们，核实后我们将尽快移除对应索引。</p>

<h2>3. 侵权申诉流程（DMCA / 权利通知）</h2>
<p>权利人提出删除请求时，请提供以下材料：</p>
<ol>
  <li>权利人的姓名 / 名称、联系方式（邮箱或电话）；</li>
  <li>被指控侵权资源的名称及本站对应页面 URL；</li>
  <li>权属证明或授权证明（如版权登记、出版信息、授权书等）；</li>
  <li>一份善意确信该使用未经授权的声明，以及信息真实准确的确认。</li>
</ol>
<p>提交方式：${CONTACT_HTML}</p>

<h2>4. 条款变更</h2>
<p>本站可根据运营与法规需要调整本条款，更新后以页面标注的最新日期为准。继续使用本站即视为接受更新后的条款。</p>

<h2>5. 相关页面</h2>
<p><a href="/privacy.html">隐私政策</a> · <a href="/cookie.html">Cookie 政策</a> · <a href="/about.html">关于我们与联系方式</a></p>
`,
  },
];

const style = `
  :root { color-scheme: light dark; }
  * { box-sizing: border-box; }
  body { margin:0; font-family:-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Microsoft YaHei",sans-serif;
    background:#f8fafc; color:#0f172a; line-height:1.8; }
  @media (prefers-color-scheme: dark) {
    body { background:#0b1120; color:#e2e8f0; }
    .card { background:#111c33 !important; border-color:#1e293b !important; }
    a { color:#60a5fa !important; }
    h1,h2 { color:#f8fafc !important; }
    li, p { color:#cbd5e1; }
  }
  .wrap { max-width:860px; margin:0 auto; padding:24px 16px 60px; }
  .top { display:flex; align-items:center; justify-content:space-between; gap:12px; flex-wrap:wrap;
    padding:12px 0 18px; border-bottom:1px solid #e2e8f0; margin-bottom:24px; }
  .brand { font-weight:800; font-size:17px; color:#0066FF; text-decoration:none; }
  .nav { display:flex; gap:10px; flex-wrap:wrap; font-size:13px; }
  a { color:#0066FF; text-decoration:none; }
  a:hover { text-decoration:underline; }
  .card { background:#fff; border:1px solid #e2e8f0; border-radius:16px; padding:26px 28px; box-shadow:0 2px 12px rgba(15,23,42,.04); }
  h1 { margin:0 0 6px; font-size:24px; }
  .meta { font-size:12px; color:#64748b; margin-bottom:22px; }
  h2 { font-size:17px; margin:26px 0 10px; padding-left:10px; border-left:3px solid #0066FF; }
  p, li { font-size:14.5px; color:#334155; margin:8px 0; }
  ul, ol { padding-left:22px; margin:8px 0; }
  footer { margin-top:24px; font-size:12px; color:#64748b; text-align:center; }
`;

function render(file: string, title: string, body: string): string {
  const nav = PAGES.map(p =>
    `<a href="/${p.file}">${p.title}</a>`
  ).join('<span style="color:#94a3b8;">·</span>');
  return `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${title} - 网盘吧 (www.wangpan8.com)</title>
  <meta name="description" content="${SITE} ${title}：了解本站的隐私政策、Cookie 使用、联系方式与资源索引免责声明。" />
  <link rel="canonical" href="${DOMAIN}/${file}" />
  <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
  <style>${style}</style>
</head>
<body>
  <div class="wrap">
    <div class="top">
      <a class="brand" href="${DOMAIN}">☁️ 网盘吧 · wangpan8.com</a>
      <nav class="nav">${nav}</nav>
    </div>
    <article class="card">
      <h1>${title}</h1>
      <div class="meta">${SITE} · 最后更新：${UPDATED}</div>
      ${body}
    </article>
    <footer>
      <p>© 2026 ${SITE} · <a href="${DOMAIN}">返回首页</a></p>
      <p>本站为非营利性网盘资源聚合索引，不存储任何文件实体。如有侵权请联系删除。</p>
    </footer>
  </div>
</body>
</html>`;
}

const publicDir = path.resolve(process.cwd(), 'public');
for (const p of PAGES) {
  const out = path.resolve(publicDir, p.file);
  fs.writeFileSync(out, render(p.file, p.title, p.body), 'utf8');
  console.log(`[Compliance] 已生成 public/${p.file}`);
}
