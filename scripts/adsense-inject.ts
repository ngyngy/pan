import fs from 'fs';
import path from 'path';
import adsConfig from '../adsense.config.json';

const PUBLISHER_ID = (adsConfig.publisherId || '').trim();
const DOMAIN = 'https://www.wangpan8.com';
const START = '<!-- WP8_ADSENSE_START -->';
const END = '<!-- WP8_ADSENSE_END -->';
const COMP_START = '<!-- WP8_COMPLIANCE_START -->';
const COMP_END = '<!-- WP8_COMPLIANCE_END -->';

export function getPublisherId(): string {
  return PUBLISHER_ID;
}

export function complianceNavHtml(): string {
  const links = [
    ['隐私政策', '/privacy'],
    ['Cookie 政策', '/cookie'],
    ['关于我们 / 联系方式', '/about'],
    ['使用条款与侵权申诉', '/terms'],
  ];
  return `${COMP_START}
<nav aria-label="网站合规与政策" style="margin:10px 0;font-size:12px;text-align:center;line-height:1.8;">
  ${links.map(([name, url]) => `<a href="${DOMAIN}${url}" style="color:#2563eb;text-decoration:none;margin:0 6px;">${name}</a>`).join('<span style="color:#94a3b8;">·</span>')}
</nav>
${COMP_END}`;
}

function adUnitHtml(slot: string, label: string): string {
  if (!PUBLISHER_ID || !slot) return '';
  const client = `ca-pub-${PUBLISHER_ID}`;
  return `${START}
<div style="margin:20px auto;max-width:100%;text-align:center;" aria-label="${label}">
  <div style="font-size:10px;color:#94a3b8;margin-bottom:4px;">${label}</div>
  <ins class="adsbygoogle"
       style="display:block"
       data-ad-client="${client}"
       data-ad-slot="${slot}"
       data-ad-format="auto"
       data-full-width-responsive="true"></ins>
  <script>(adsbygoogle = window.adsbygoogle || []).push({});</script>
</div>
${END}`;
}

function loaderHtml(): string {
  if (!PUBLISHER_ID) return '';
  return `<meta name="google-adsense-account" content="ca-pub-${PUBLISHER_ID}" />
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-${PUBLISHER_ID}" crossorigin="anonymous"></script>`;
}

function stripBlock(html: string, start: string, end: string): string {
  const rx = new RegExp(`${start}[\\s\\S]*?${end}\\s*`, 'g');
  return html.replace(rx, '');
}

/** 为生成的 SEO 静态页注入合规导航与广告位（幂等） */
export function injectIntoHtml(html: string, opts: {
  contentSlot?: string;
  contentLabel?: string;
  footerSlot?: string;
  footerLabel?: string;
} = {}): string {
  let out = stripBlock(html, START, END);
  out = stripBlock(out, COMP_START, COMP_END);
  out = out.replace(/<meta name="google-adsense-account" content="[^"]*"\s*\/>\s*/g, '');
  out = out.replace(/<script async src="https:\/\/pagead2\.googlesyndication\.com[^\"]*" crossorigin="anonymous"><\/script>\s*/g, '');

  // 合规导航：放在 footer 闭合前，或 body 闭合前
  if (out.includes('</footer>')) {
    out = out.replace('</footer>', `${complianceNavHtml()}\n    </footer>`);
  } else if (out.includes('</body>')) {
    out = out.replace('</body>', `${complianceNavHtml()}\n</body>`);
  }

  if (!PUBLISHER_ID) return out;

  // 主脚本
  if (out.includes('</head>')) {
    out = out.replace('</head>', `${loaderHtml()}\n</head>`);
  }

  // 内容区广告（资源详情 / 分类专题）
  const contentAd = adUnitHtml(opts.contentSlot || '', opts.contentLabel || '广告');
  if (contentAd) {
    if (out.includes('<footer')) {
      out = out.replace(/<footer\b/, `${contentAd}\n    <footer`);
    } else if (out.includes('</body>')) {
      out = out.replace('</body>', `${contentAd}\n</body>`);
    }
  }

  // 全站底部横幅
  const footerAd = adUnitHtml(opts.footerSlot || '', opts.footerLabel || '广告');
  if (footerAd && out.includes('</body>')) {
    out = out.replace('</body>', `${footerAd}\n</body>`);
  }
  return out;
}

/** 对 public 下已有手工 HTML 页面原地幂等注入 */
export function injectExistingStaticPages(): void {
  const publicDir = path.resolve(process.cwd(), 'public');
  const files = fs.readdirSync(publicDir).filter(f => f.endsWith('.html'));
  for (const file of files) {
    const fp = path.resolve(publicDir, file);
    const html = fs.readFileSync(fp, 'utf8');
    const next = injectIntoHtml(html, {
      footerSlot: adsConfig.slots.footerBanner,
      footerLabel: '广告',
    });
    if (next !== html) {
      fs.writeFileSync(fp, next, 'utf8');
      console.log(`[AdSense] 已注入合规导航/广告位: public/${file}`);
    }
  }
}
