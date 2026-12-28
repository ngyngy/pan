import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { INITIAL_RESOURCES } from '../src/data/resources';
import { MAIN_FOLDERS } from '../src/data/categories';
import { ResourceItem, MainFolderCategory } from '../src/types';
import { getEnglishCategories, EnglishCategoryWithResources } from '../src/data/englishCategories';
import { getK12Categories, K12CategoryWithResources } from '../src/data/k12Categories';
import adsConfig from '../adsense.config.json';
import { injectIntoHtml, injectExistingStaticPages } from './adsense-inject';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const PUBLIC_DIR = path.resolve(ROOT_DIR, 'public');
const RESOURCE_DIR = path.resolve(PUBLIC_DIR, 'resource');
const CATEGORY_DIR = path.resolve(PUBLIC_DIR, 'category');

const DOMAIN = 'https://www.wangpan8.com';
const SITE_NAME = '网盘吧 (www.wangpan8.com)';
const DEFAULT_DATE = '2026-09-05';

// 确保输出目录存在
if (!fs.existsSync(RESOURCE_DIR)) {
  fs.mkdirSync(RESOURCE_DIR, { recursive: true });
}
if (!fs.existsSync(CATEGORY_DIR)) {
  fs.mkdirSync(CATEGORY_DIR, { recursive: true });
}

// 辅助函数：转义 HTML 特殊字符
function escapeHtml(str: string = ''): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// 辅助函数：格式化名称（去除多余括号和避免《《》》嵌套）
function formatCleanName(str: string = ''): string {
  return str.replace(/^《+|》+$/g, '').trim();
}

// 辅助函数：提取资源自然搜索核心关键词与标题
function generateSeoTitle(res: ResourceItem): string {
  const cleanTitle = formatCleanName(res.title.replace(/【.*?】|\[.*?\]/g, '').trim());
  const drive = res.driveName || '夸克网盘';
  
  if (res.mainCategoryId === 'video') {
    return `《${cleanTitle}》高清完整版全集下载｜${res.quality || '高清'}｜${drive} - 网盘吧`;
  } else if (res.mainCategoryId === 'books') {
    return `《${cleanTitle}》电子书全集EPUB/MOBI/PDF打包下载｜${drive} - 网盘吧`;
  } else if (res.mainCategoryId === 'games') {
    return `《${cleanTitle}》PC中文免安装绿色版/全DLC下载｜${drive} - 网盘吧`;
  } else if (res.mainCategoryId === 'education') {
    return `《${cleanTitle}》高清视频网课与真题备考讲义下载｜${drive} - 网盘吧`;
  } else if (res.mainCategoryId === 'music') {
    return `《${cleanTitle}》无损音乐专辑打包下载(FLAC/APE/Hi-Res)｜${drive} - 网盘吧`;
  }
  return `《${cleanTitle}》资源分享免费转存下载｜${drive} - 网盘吧`;
}

// 辅助函数：生成精简的 Description（120~160字）
function generateSeoDescription(res: ResourceItem): string {
  const cleanTitle = formatCleanName(res.title.replace(/【.*?】|\[.*?\]/g, '').trim());
  const drive = res.driveName || '网盘';
  const sizeText = res.size ? `文件容量约${res.size}，` : '';
  const qualityText = res.quality ? `规格品质为${res.quality}，` : '';
  const descPreview = (res.description || res.title)
    .replace(/\s+/g, ' ')
    .replace(/https?:\/\/\S+/g, '')
    .slice(0, 100);

  return `《${cleanTitle}》由网盘吧权威整理收录。该资源存储于${drive}，${qualityText}${sizeText}支持免密直接转存或客户端高速下载。${descPreview}更多最新全网热搜影视、电子书、教育与游戏资源，请访问网盘吧官网(www.wangpan8.com)。`;
}

// 辅助函数：生成关键词 Keywords (自然搜索意图词)
function generateSeoKeywords(res: ResourceItem): string {
  const words = new Set<string>();
  const clean = formatCleanName(res.title.replace(/【.*?】|\[.*?\]/g, '').trim());
  
  words.add('网盘吧');
  words.add('www.wangpan8.com');
  words.add(res.driveName);
  words.add(`${res.driveName}资源`);
  words.add(`${res.driveName}下载`);

  if (res.tags && res.tags.length > 0) {
    res.tags.forEach(t => words.add(t));
  }

  // 提取中文名与英文名长尾词
  const matchParen = clean.match(/^([^\(（]+)[\(（]([^\)）]+)[\)）]/);
  if (matchParen) {
    const zhName = matchParen[1].trim();
    const enName = matchParen[2].trim();
    if (zhName) {
      words.add(zhName);
      words.add(`${zhName} 下载`);
      words.add(`${zhName} ${res.driveName}`);
      words.add(`${zhName} 全集`);
      words.add(`${zhName} 资源`);
    }
    if (enName && /^[a-zA-Z0-9\s:,'"-]+$/.test(enName)) {
      words.add(enName);
      words.add(`${enName} download`);
      words.add(`${zhName} ${enName}`);
    }
  } else {
    words.add(clean);
    words.add(`${clean} 下载`);
    words.add(`${clean} ${res.driveName}`);
  }

  if (res.categoryName) words.add(res.categoryName);
  if (res.subCategoryName) words.add(res.subCategoryName);

  return Array.from(words).slice(0, 16).join(', ');
}

// 辅助函数：根据分类映射 Schema.org Type
function getSchemaType(res: ResourceItem): string {
  switch (res.mainCategoryId) {
    case 'video':
      return res.subCategoryId === 'movie' ? 'Movie' : 'TVSeries';
    case 'books':
      return 'Book';
    case 'software':
      return 'SoftwareApplication';
    case 'games':
      return 'VideoGame';
    case 'music':
      return 'MusicAlbum';
    default:
      return 'DigitalDocument';
  }
}

// 生成单个资源的独立 HTML
function renderResourceHtml(res: ResourceItem, relatedResources: ResourceItem[], mainCategory?: MainFolderCategory): string {
  const pageTitle = generateSeoTitle(res);
  const metaDesc = generateSeoDescription(res);
  const keywords = generateSeoKeywords(res);
  const canonicalUrl = `${DOMAIN}/resource/${res.id}`;
  const homeUrl = `${DOMAIN}/`;
  const spaDirectUrl = `${DOMAIN}/?id=${encodeURIComponent(res.id)}`;
  const schemaType = getSchemaType(res);

  const cleanName = formatCleanName(res.title.replace(/【.*?】|\[.*?\]/g, '').trim());

  // 网盘渠道适配判定 (支持百度网盘、夸克网盘、UC网盘、迅雷云盘等自适应展示)
  const isBaiduDrive = res.driveType === 'baidu' || (res.driveName && res.driveName.includes('百度'));
  const driveBrandName = isBaiduDrive ? '百度网盘' : (res.driveName || '网盘');
  const openAppBtnText = isBaiduDrive ? '打开百度网盘' : `打开${driveBrandName} App`;
  const copyLinkBtnText = isBaiduDrive ? '复制百度网盘链接' : `复制${driveBrandName}链接`;
  const linkCopiedToast = isBaiduDrive ? '百度网盘链接已成功复制！' : `${driveBrandName}链接已成功复制！`;
  const openAppDesc = `点击按钮唤起${driveBrandName}并自动跳转。若未打开，请复制链接到浏览器自行打开。`;
  const footerHelpNote = `打开 App 没反应？也可以复制${driveBrandName}链接，再用 Safari、Chrome 或${driveBrandName} APP 打开。`;

  // 构造 JSON-LD 实体定义
  const jsonLdEntity = {
    '@context': 'https://schema.org',
    '@type': schemaType,
    name: res.title,
    description: metaDesc,
    url: canonicalUrl,
    inLanguage: 'zh-CN',
    fileFormat: res.quality || 'Digital Media',
    contentSize: res.size || 'Unspecified',
    datePublished: res.publishDate || DEFAULT_DATE,
    genre: res.categoryName || 'General',
    provider: {
      '@type': 'Organization',
      name: SITE_NAME,
      url: DOMAIN
    },
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'CNY',
      availability: 'https://schema.org/InStock',
      url: res.driveUrl || canonicalUrl
    }
  };

  // 构造 FAQPage 结构化问答（GEO / AI 搜索核心）
  const jsonLdFaq = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: `如何下载或转存《${cleanName}》？`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: `《${cleanName}》目前通过${res.driveName}进行免密分享。您可以直接访问网盘吧提供的专属链接（${res.driveUrl}）${res.extractCode ? `，并输入提取码【${res.extractCode}】` : ''}即可一键转存至您的个人网盘或客户端高速下载。`
        }
      },
      {
        '@type': 'Question',
        name: `《${cleanName}》的文件大小与清晰度规格是多少？`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: `本资源总容量大小约为【${res.size || '未知'}】，版本规格为【${res.quality || '高清官方版'}】，更新时间为【${res.publishDate || '最新'}】。资源经过网盘吧完整校验，内容完好有效。`
        }
      },
      {
        '@type': 'Question',
        name: `为什么推荐通过网盘吧 (www.wangpan8.com) 获取此资源？`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: `网盘吧专注为广大影迷、书友、学生与软件极客提供全网优质网盘资源聚合检索服务，收录夸克网盘、百度网盘、UC网盘、阿里云盘等真实不限速资源，每日实时更新并剔除失效死链，杜绝虚假与套路。`
        }
      }
    ]
  };

  // 构造面包屑 JSON-LD
  const jsonLdBreadcrumb = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: '网盘吧首页',
        item: `${DOMAIN}/`
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: mainCategory?.name || '资源分类',
        item: `${DOMAIN}/category/${res.mainCategoryId}`
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: res.subCategoryName || res.categoryName || '正文',
        item: canonicalUrl
      }
    ]
  };

  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="referrer" content="no-referrer">
  <title>${escapeHtml(pageTitle)}</title>
  <meta name="description" content="${escapeHtml(metaDesc)}">
  <meta name="keywords" content="${escapeHtml(keywords)}">
  <link rel="canonical" href="${canonicalUrl}">
  <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1">
  
  <!-- Open Graph / Facebook -->
  <meta property="og:type" content="article">
  <meta property="og:url" content="${canonicalUrl}">
  <meta property="og:title" content="${escapeHtml(pageTitle)}">
  <meta property="og:description" content="${escapeHtml(metaDesc)}">
  <meta property="og:site_name" content="${SITE_NAME}">
  
  <!-- Twitter Cards -->
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${escapeHtml(pageTitle)}">
  <meta name="twitter:description" content="${escapeHtml(metaDesc)}">

  <!-- Schema.org 结构化数据 (JSON-LD) -->
  <script type="application/ld+json">
${JSON.stringify(jsonLdEntity, null, 2)}
  </script>
  <script type="application/ld+json">
${JSON.stringify(jsonLdFaq, null, 2)}
  </script>
  <script type="application/ld+json">
${JSON.stringify(jsonLdBreadcrumb, null, 2)}
  </script>

  <!-- SEO 与用户访问设计说明:
       绝不在页面加载时执行任何 JS 自动跳转/重定向 (window.location.replace/href)。
       遵循 Google Search Console 最佳实践与反欺骗指南，确保爬虫与真实用户均完整加载本页结构化内容，
       彻底杜绝 Search Console 报错“网页会自动重定向”，由用户自主点击按钮打开网盘或复制口令。
  -->

  <style>
    :root {
      --primary: #10b981;
      --primary-dark: #059669;
      --text-main: #1f2937;
      --text-muted: #6b7280;
      --bg-main: #f9fafb;
      --bg-card: #ffffff;
      --border: #e5e7eb;
    }
    @media (prefers-color-scheme: dark) {
      :root {
        --text-main: #f3f4f6;
        --text-muted: #9ca3af;
        --bg-main: #111827;
        --bg-card: #1f2937;
        --border: #374151;
      }
    }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
      margin: 0;
      padding: 0;
      background: var(--bg-main);
      color: var(--text-main);
      line-height: 1.6;
    }
    .container {
      max-width: 860px;
      margin: 0 auto;
      padding: 24px 16px;
    }
    .card {
      background: var(--bg-card);
      border: 1px solid var(--border);
      border-radius: 16px;
      padding: 24px;
      margin-bottom: 24px;
      box-shadow: 0 1px 3px rgba(0,0,0,0.05);
    }
    /* 人类访客友好提示栏 */
    .human-banner {
      background: linear-gradient(135deg, #10b98115, #3b82f615);
      border: 1px solid #10b98140;
      border-radius: 12px;
      padding: 16px;
      margin-bottom: 20px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 12px;
    }
    .btn {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 10px 18px;
      background: #10b981;
      color: #fff !important;
      font-weight: 600;
      font-size: 14px;
      text-decoration: none;
      border-radius: 8px;
      transition: background 0.2s;
    }
    .btn:hover {
      background: #059669;
    }
    .btn-secondary {
      background: #3b82f6;
    }
    .btn-secondary:hover {
      background: #2563eb;
    }
    .breadcrumb {
      font-size: 13px;
      color: var(--text-muted);
      margin-bottom: 12px;
    }
    .breadcrumb a {
      color: inherit;
      text-decoration: none;
    }
    .breadcrumb a:hover {
      text-decoration: underline;
    }
    h1 {
      font-size: 22px;
      line-height: 1.4;
      margin: 0 0 16px 0;
      color: var(--text-main);
    }
    h2 {
      font-size: 17px;
      margin: 20px 0 12px 0;
      border-left: 4px solid var(--primary);
      padding-left: 10px;
      color: var(--text-main);
    }
    /* 核心事实表格（AI 最偏好的 GEO 结构） */
    .facts-table {
      width: 100%;
      border-collapse: collapse;
      margin: 16px 0;
      font-size: 14px;
    }
    .facts-table th, .facts-table td {
      border: 1px solid var(--border);
      padding: 10px 14px;
      text-align: left;
    }
    .facts-table th {
      background: rgba(0,0,0,0.03);
      width: 25%;
      color: var(--text-muted);
      font-weight: 600;
    }
    .tags-container {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin-top: 12px;
    }
    .tag {
      font-size: 12px;
      background: rgba(16, 185, 129, 0.1);
      color: var(--primary-dark);
      padding: 4px 10px;
      border-radius: 9999px;
      border: 1px solid rgba(16, 185, 129, 0.2);
    }
    .download-box {
      background: rgba(16, 185, 129, 0.08);
      border: 1px dashed var(--primary);
      border-radius: 12px;
      padding: 18px;
      margin: 20px 0;
      text-align: center;
    }
    /* 仿截图 夸克网盘分享原生风格卡片 (不暴露可点击外链，防误触/防拦截/极简转存) */
    .quark-app-modal {
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-radius: 20px;
      padding: 24px 22px;
      margin-bottom: 24px;
      box-shadow: 0 10px 30px -5px rgba(0, 0, 0, 0.06), 0 0 0 1px rgba(0, 0, 0, 0.02);
    }
    .quark-modal-header {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 10px;
      margin-bottom: 22px;
    }
    .quark-logo-badge {
      width: 38px;
      height: 38px;
      background: #2563eb;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #ffffff;
      font-size: 20px;
      font-weight: bold;
      box-shadow: 0 4px 10px rgba(37, 99, 235, 0.3);
    }
    .quark-modal-title {
      font-size: 20px;
      font-weight: 800;
      color: #1e293b;
      letter-spacing: -0.2px;
    }
    .quark-section-label {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 16px;
      font-weight: 800;
      color: #1e293b;
      margin-bottom: 6px;
    }
    .quark-section-dot {
      width: 8px;
      height: 8px;
      background: #2563eb;
      border-radius: 50%;
      display: inline-block;
    }
    .quark-section-desc {
      font-size: 13px;
      color: #64748b;
      line-height: 1.6;
      margin: 0 0 12px 0;
    }
    .btn-quark-primary {
      display: block;
      width: 100%;
      background: #3b82f6;
      color: #ffffff !important;
      text-align: center;
      padding: 13px 20px;
      border-radius: 14px;
      font-size: 16px;
      font-weight: 700;
      border: none;
      cursor: pointer;
      text-decoration: none;
      box-shadow: 0 4px 14px rgba(59, 130, 246, 0.35);
      transition: all 0.2s ease;
      box-sizing: border-box;
    }
    .btn-quark-primary:hover {
      background: #2563eb;
      transform: translateY(-1px);
    }
    .quark-url-display-box {
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 12px;
      padding: 12px 14px;
      font-size: 14px;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, monospace;
      color: #334155;
      word-break: break-all;
      user-select: all;
      cursor: text;
      margin-bottom: 12px;
    }
    .btn-copy-quark {
      display: block;
      width: 100%;
      background: #eff6ff;
      color: #2563eb;
      border: 1px solid #bfdbfe;
      border-radius: 12px;
      padding: 12px 20px;
      font-size: 16px;
      font-weight: 700;
      cursor: pointer;
      text-align: center;
      transition: all 0.2s ease;
      box-sizing: border-box;
    }
    .btn-copy-quark:hover {
      background: #dbeafe;
    }
    .quark-footer-note {
      font-size: 12px;
      color: #94a3b8;
      text-align: center;
      margin: 12px 0 0 0;
      line-height: 1.5;
    }
    @media (prefers-color-scheme: dark) {
      .quark-app-modal {
        background: #1e293b;
        border-color: #334155;
        box-shadow: 0 10px 30px -5px rgba(0, 0, 0, 0.4);
      }
      .quark-modal-title, .quark-section-label {
        color: #f1f5f9;
      }
      .quark-section-desc {
        color: #94a3b8;
      }
      .quark-url-display-box {
        background: #0f172a;
        border-color: #334155;
        color: #cbd5e1;
      }
      .btn-copy-quark {
        background: rgba(59, 130, 246, 0.15);
        color: #60a5fa;
        border-color: rgba(59, 130, 246, 0.3);
      }
      .btn-copy-quark:hover {
        background: rgba(59, 130, 246, 0.25);
      }
      .quark-footer-note {
        color: #64748b;
      }
    }
    .faq-item {
      margin-bottom: 16px;
      padding-bottom: 16px;
      border-bottom: 1px solid var(--border);
    }
    .faq-q {
      font-weight: 700;
      font-size: 15px;
      margin-bottom: 6px;
      color: var(--text-main);
    }
    .faq-a {
      font-size: 14px;
      color: var(--text-muted);
      margin: 0;
    }
    .related-list {
      list-style: none;
      padding: 0;
      margin: 0;
    }
    .related-list li {
      padding: 8px 0;
      border-bottom: 1px dashed var(--border);
    }
    .related-list a {
      color: var(--text-main);
      text-decoration: none;
      font-size: 14px;
    }
    .related-list a:hover {
      color: var(--primary);
      text-decoration: underline;
    }
    footer {
      text-align: center;
      font-size: 13px;
      color: var(--text-muted);
      margin-top: 32px;
      padding-top: 20px;
      border-top: 1px solid var(--border);
    }
    /* 微信/QQ 内置浏览器右上角防封指引遮罩 */
    .wx-tip-mask {
      display: none;
      position: fixed;
      top: 0; left: 0; right: 0; bottom: 0;
      background: rgba(15, 23, 42, 0.92);
      z-index: 999999;
      color: #fff;
      padding: 16px 20px;
      cursor: pointer;
    }
    .wx-tip-arrow {
      position: absolute;
      top: 14px;
      right: 24px;
      font-size: 44px;
      line-height: 1;
      animation: floatArrow 1.2s infinite alternate ease-in-out;
      color: #38bdf8;
    }
    @keyframes floatArrow {
      from { transform: translateY(0); }
      to { transform: translateY(-8px); }
    }
    .wx-tip-box {
      margin-top: 64px;
      background: rgba(255, 255, 255, 0.08);
      border: 1px solid rgba(255, 255, 255, 0.2);
      border-radius: 18px;
      padding: 24px 20px;
      backdrop-filter: blur(12px);
      text-align: left;
    }
    .wx-tip-title {
      font-size: 18px;
      font-weight: 800;
      margin: 0 0 10px 0;
      color: #38bdf8;
      display: flex;
      align-items: center;
      gap: 6px;
    }
    .wx-tip-sub {
      font-size: 14px;
      line-height: 1.65;
      margin: 0 0 16px 0;
      color: #e2e8f0;
    }
    .wx-tip-close {
      display: inline-block;
      background: #0284c7;
      color: #ffffff;
      border: none;
      font-weight: 700;
      padding: 9px 20px;
      border-radius: 10px;
      font-size: 13px;
      cursor: pointer;
    }
    /* 页面内微信QQ提示卡片 */
    .wx-inapp-alert {
      display: none;
      background: #fef3c7;
      border: 1px solid #fcd34d;
      color: #92400e;
      border-radius: 12px;
      padding: 12px 16px;
      font-size: 13px;
      margin-bottom: 16px;
      line-height: 1.5;
    }
    @media (prefers-color-scheme: dark) {
      .wx-inapp-alert {
        background: #451a03;
        border-color: #78350f;
        color: #fde68a;
      }
    }
  </style>
</head>
<body>
  <!-- 微信/QQ 内置浏览器右上角防拦截防封指引遮罩 -->
  <div id="wxTipMask" class="wx-tip-mask" onclick="this.style.display='none'">
    <div class="wx-tip-arrow" aria-hidden="true">↗</div>
    <div class="wx-tip-box">
      <div class="wx-tip-title">⚡ 请在手机系统浏览器中打开</div>
      <div class="wx-tip-sub">
        检测到您正在使用微信或QQ内置浏览器，微信等应用会屏蔽第三方网盘外链和App唤起协议。<br><br>
        👉 请点击右上角 <strong>「···」</strong> 菜单<br>
        👉 选择 <strong>「在默认浏览器中打开」</strong>（或 Safari / 手机自带浏览器）<br>
        即可直接一键免密转存或高速唤起网盘APP！
      </div>
      <button type="button" class="wx-tip-close">我知道了，留在本页</button>
    </div>
  </div>

  <div class="container">
    <!-- 微信内嵌友好提示条 -->
    <div id="wxInAppAlert" class="wx-inapp-alert">
      ⚠️ <strong>微信/QQ浏览提示</strong>：若无法直接打开或唤起网盘，建议点击右上角「···」选择“在浏览器中打开”。您也可在下方直接复制网盘链接与提取码！
    </div>

    <!-- 面包屑导航 -->
    <nav class="breadcrumb" aria-label="Breadcrumb">
      <a href="${homeUrl}">网盘吧首页</a> &gt; 
      <a href="${DOMAIN}/category/${res.mainCategoryId}">${escapeHtml(mainCategory?.name || '分类')}</a> &gt; 
      <span>${escapeHtml(res.subCategoryName || res.categoryName || '正文')}</span>
    </nav>

    <!-- 核心资源卡片 -->
    <article class="card">
      <header>
        <h1 style="font-size:22px; font-weight:800; line-height:1.4; margin-bottom:12px; color:var(--text-main);">${escapeHtml(res.title)}</h1>
        <div style="font-size:13px; color:var(--text-muted); margin-bottom:18px;">
          <span>更新时间：${escapeHtml(res.publishDate || DEFAULT_DATE)}</span> &bull; 
          <span>来源分站：${escapeHtml(res.subsiteName)}</span> &bull; 
          <span>收录分类：${escapeHtml(res.categoryName)}</span>
        </div>
      </header>

      <!-- 【网盘分享原生风格安全卡片】严格适配夸克/百度网盘等主流网盘：不出现可点击链接，防误点/防推特屏蔽 -->
      <section class="quark-app-modal" aria-label="${escapeHtml(driveBrandName)}分享">
        <!-- 头部 Logo 与 标题 -->
        <div class="quark-modal-header">
          <div class="quark-logo-badge" aria-hidden="true">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="12" cy="12" r="10"></circle>
              <circle cx="12" cy="12" r="4" fill="currentColor"></circle>
            </svg>
          </div>
          <h2 class="quark-modal-title" style="margin:0; padding:0; border:none;">${escapeHtml(driveBrandName)}分享</h2>
        </div>

        <!-- 1. 打开资源 -->
        <div style="margin-bottom:20px;">
          <div class="quark-section-label">
            <span class="quark-section-dot"></span>
            <span>打开资源</span>
          </div>
          <p class="quark-section-desc">
            ${openAppDesc}
          </p>
          <button type="button" class="btn-quark-primary" onclick="handleOpenDriveApp('${escapeHtml(res.driveUrl)}', '${escapeHtml(driveBrandName)}')">
            ${openAppBtnText}
          </button>
        </div>

        <!-- 2. 网盘链接（纯文本不可点，仅供查看与一键复制，不出现可点击外链，免得误点打不开） -->
        <div style="margin-bottom:6px;">
          <div class="quark-section-label">
            <span class="quark-section-dot"></span>
            <span>网盘链接</span>
          </div>
          <div class="quark-url-display-box" id="quarkUrlText" title="双击或点击复制">
            ${escapeHtml(res.driveUrl)}
          </div>
          <button type="button" class="btn-copy-quark" onclick="copyText('${escapeHtml(res.driveUrl)}', '${linkCopiedToast}')">
            ${copyLinkBtnText}
          </button>
          <p class="quark-footer-note">
            ${footerHelpNote}
          </p>
        </div>

        ${res.extractCode ? `
        <!-- 提取码 / 口令（如有） -->
        <div style="margin-top:16px; padding:12px 14px; background:#f0fdf4; border:1px dashed #86efac; border-radius:12px; display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:8px;">
          <div style="font-size:13px; color:#166534;">
            <span style="font-weight:700;">提取口令 / 提取码：</span>
            <strong style="font-size:16px; font-family:monospace; background:#fff; padding:2px 8px; border-radius:6px; border:1px solid #bbf7d0; color:#15803d;">${escapeHtml(res.extractCode)}</strong>
          </div>
          <button type="button" onclick="copyText('${escapeHtml(res.extractCode)}', '提取口令已成功复制！')" style="background:#16a34a; color:#fff; border:none; padding:6px 14px; border-radius:8px; font-size:12px; font-weight:700; cursor:pointer;">
            一键复制口令
          </button>
        </div>
        ` : ''}

        <!-- 快速回到主站全部功能 -->
        <div style="margin-top:14px; text-align:center;">
          <a href="${spaDirectUrl}" style="color:#64748b; font-size:12px; text-decoration:underline;">
            🖥️ 浏览该资源的网盘吧主站全功能详情
          </a>
        </div>
      </section>

      <!-- AI / GEO 专属实体速查卡片 (Generative Engine Optimization Block) -->
      <section style="background:rgba(59,130,246,0.06); border:1px solid rgba(59,130,246,0.25); border-radius:12px; padding:16px; margin-bottom:20px;" aria-label="AI 智能摘要">
        <div style="font-weight:700; font-size:14px; color:#2563eb; margin-bottom:6px; display:flex; align-items:center; gap:6px;">
          <span>🤖 AI 智能搜索与实体抽取摘要 (GEO Direct Citation)</span>
        </div>
        <p style="margin:0; font-size:14px; color:var(--text-main); line-height:1.65;">
          <strong>《${escapeHtml(formatCleanName(res.title))}》</strong>是收录于网盘吧权威索引库的精品${escapeHtml(res.categoryName)}资源。
          该资源存放在<strong>${escapeHtml(res.driveName)}</strong>平台，文件规格为<strong>${escapeHtml(res.quality || '高清官方版')}</strong>，总容量约为<strong>${escapeHtml(res.size || '完整合集')}</strong>。
          用户可直接免密转存或输入提取码${res.extractCode ? `【${escapeHtml(res.extractCode)}】` : ''}保存至个人网盘，支持手机端与电脑客户端多端高速下载。
        </p>
      </section>

      <!-- 核心事实列表 (Key Facts Table) - AI/GEO 最爱 -->
      <h2>📌 资源核心事实清单 (Key Facts)</h2>
      <table class="facts-table" summary="资源基本规格与属性信息">
        <tbody>
          <tr>
            <th>资源全名</th>
            <td><strong>${escapeHtml(res.title)}</strong></td>
          </tr>
          <tr>
            <th>归属分类</th>
            <td>${escapeHtml(mainCategory?.name || '其他')} &gt; ${escapeHtml(res.subCategoryName || res.categoryName)}</td>
          </tr>
          <tr>
            <th>网盘渠道</th>
            <td><strong>${escapeHtml(res.driveName)}</strong> (${escapeHtml(res.driveType.toUpperCase())})</td>
          </tr>
          <tr>
            <th>文件大小</th>
            <td>${escapeHtml(res.size || '暂无标注')}</td>
          </tr>
          <tr>
            <th>清晰度/规格</th>
            <td>${escapeHtml(res.quality || '高清官方版')}</td>
          </tr>
          <tr>
            <th>提取码/密码</th>
            <td>${res.extractCode ? `<code>${escapeHtml(res.extractCode)}</code>` : '免密直接转存 / 公开分享'}</td>
          </tr>
          <tr>
            <th>收录平台</th>
            <td><a href="${DOMAIN}" target="_blank">网盘吧 (www.wangpan8.com)</a></td>
          </tr>
        </tbody>
      </table>

      <!-- 资源深度介绍与看点 -->
      <h2>📖 资源详细内容与看点介绍</h2>
      <div style="font-size:15px; line-height:1.7; color:var(--text-main);">
        <p>${escapeHtml(res.description || res.title)}</p>
      </div>

      ${res.recommendation ? `
      <!-- 官方推荐文案 -->
      <h2>📢 官方推荐文案</h2>
      <div style="background:rgba(245,158,11,0.08); border:1px solid rgba(245,158,11,0.3); border-radius:10px; padding:16px; font-size:14px; white-space:pre-line;">
${escapeHtml(res.recommendation)}
      </div>
      ` : ''}

      ${res.fileList && res.fileList.length > 0 ? `
      <!-- 包含文件清单 -->
      <h2>📂 包含文件与分集列表</h2>
      <ul style="background:rgba(0,0,0,0.02); border:1px solid var(--border); border-radius:8px; padding:12px 24px; font-size:13px; font-family:monospace;">
        ${res.fileList.map(f => `<li>${escapeHtml(f)}</li>`).join('\n        ')}
      </ul>
      ` : ''}

      <!-- 标签体系 -->
      ${res.tags && res.tags.length > 0 ? `
      <h2>🏷️ 相关主题标签</h2>
      <div class="tags-container">
        ${res.tags.map(t => `<span class="tag">#${escapeHtml(t)}</span>`).join('\n        ')}
      </div>
      ` : ''}

      <!-- 常见问答 (FAQ) - AI / GEO 极高权重引用 -->
      <h2>❓ 常见问答 (FAQ)</h2>
      <div class="faq-list">
        <div class="faq-item">
          <div class="faq-q">Q1：如何保存或下载该《${escapeHtml(cleanName)}》？</div>
          <p class="faq-a">A：点击上方提供的${escapeHtml(res.driveName)}直达链接${res.extractCode ? `，输入提取码【${escapeHtml(res.extractCode)}】` : ''}，即可保存到您的网盘账号中。支持网页端、电脑端及手机客户端不限速转存与下载。</p>
        </div>
        <div class="faq-item">
          <div class="faq-q">Q2：该资源是否支持在线播放或预览？</div>
          <p class="faq-a">A：${res.mainCategoryId === 'video' ? '支持！转存至网盘后，使用客户端可直接在线高清点播，无需全部下载至本地。' : res.mainCategoryId === 'books' ? '支持！转存后可直接使用网盘内置阅读器或第三方阅读App打开EPUB/PDF查看。' : '根据网盘支持情况，文档、音频及压缩包均支持在线预览或极速解压。'}</p>
        </div>
        <div class="faq-item">
          <div class="faq-q">Q3：如果链接失效了应该如何处理？</div>
          <p class="faq-a">A：您可以访问网盘吧官网（<a href="${DOMAIN}">www.wangpan8.com</a>），在全站搜索框中搜索该资源名称获取最新补充链接，或点击页面底部的反馈按钮向站长提交补链请求。</p>
        </div>
      </div>

      <!-- 站内同类资源推荐 (强内链) -->
      ${relatedResources.length > 0 ? `
      <h2>🧭 更多相关推荐资源</h2>
      <ul class="related-list">
        ${relatedResources.map(rel => `
        <li>
          <a href="${DOMAIN}/resource/${rel.id}">
            <strong>${escapeHtml(rel.title)}</strong> 
            <span style="font-size:12px; color:var(--text-muted);">[${escapeHtml(rel.driveName)} · ${escapeHtml(rel.size || '')}]</span>
          </a>
        </li>
        `).join('')}
      </ul>
      ` : ''}
    </article>

    <!-- 底部声明与版权导航 -->
    <footer>
      <p>网盘吧 (<a href="${DOMAIN}">www.wangpan8.com</a>) - 专业的网盘资源检索与内容索引平台</p>
      <p style="font-size:12px;">本页面内容均为互联网公开收集整理，仅供个人学习交流与研究，版权归原作者所有。如有侵权，请联系管理员及时处理。</p>
    </footer>
  </div>

  <div id="toast" style="display:none; position:fixed; bottom:24px; left:50%; transform:translateX(-50%); background:rgba(17,24,39,0.95); color:#fff; padding:10px 20px; border-radius:8px; font-size:14px; font-weight:bold; z-index:9999; box-shadow:0 4px 12px rgba(0,0,0,0.25);"></div>
  <script>
    function handleOpenDriveApp(url, brand) {
      if (!url) return;
      brand = brand || '网盘';
      var isBaidu = brand.indexOf('百度') !== -1;
      
      // 1. 优先自动复制到剪贴板，确保万无一失
      copyText(url, brand + '链接已自动复制！正在尝试唤起' + brand + '...');
      
      // 2. 尝试唤起对应网盘 App (URL Scheme 深度链接协议)
      var scheme = '';
      if (isBaidu) {
        // 百度网盘移动端 URL Scheme
        scheme = 'baidunetdisk://';
      } else {
        // 夸克网盘移动端 URL Scheme
        scheme = 'quark://open?url=' + encodeURIComponent(url);
      }
      var startTime = Date.now();
      
      if (scheme) {
        window.location.href = scheme;
      }
      
      // 3. 如果在 1.5 秒内没有离开页面，说明可能在 Twitter 内置 Webview 或未安装 App，弹窗友好提示
      setTimeout(function() {
        if (Date.now() - startTime < 2200) {
          var tipMsg = brand + '链接已复制！请切换到手机浏览器或直接打开' + (isBaidu ? '百度网盘APP' : '夸克APP');
          copyText(url, tipMsg);
        }
      }, 1500);
    }
    // 兼容可能存在的旧调用
    function handleOpenQuarkApp(url) {
      handleOpenDriveApp(url, '夸克网盘');
    }

    function copyText(text, msg) {
      if (!text) return;
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(show).catch(function() { fallback(text); });
      } else {
        fallback(text);
      }
      function fallback(val) {
        var ta = document.createElement('textarea');
        ta.value = val;
        ta.style.position = 'fixed';
        ta.style.left = '-9999px';
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand('copy'); show(); } catch(e) {}
        document.body.removeChild(ta);
      }
      function show() {
        var toast = document.getElementById('toast');
        if (toast) {
          toast.textContent = msg || '已成功复制到剪贴板！';
          toast.style.display = 'block';
          clearTimeout(window.__toastTimer);
          window.__toastTimer = setTimeout(function() { toast.style.display = 'none'; }, 2500);
        }
      }
    }

    // 微信与QQ环境检测 & 自动弹出防拦截右上角指引
    try {
      var ua = navigator.userAgent || '';
      var isWeChat = /MicroMessenger/i.test(ua);
      var isQQ = /QQ\//i.test(ua) || /V1_AND_SQ/i.test(ua);
      if (isWeChat || isQQ) {
        var mask = document.getElementById('wxTipMask');
        if (mask) mask.style.display = 'block';
        var alertBar = document.getElementById('wxInAppAlert');
        if (alertBar) alertBar.style.display = 'block';
      }
    } catch(e) {}
  </script>
</body>
</html>`;
}

// 辅助函数：提取 YYYY-MM-DD 格式日期
function extractIsoDate(dateStr?: string): string {
  if (!dateStr) return DEFAULT_DATE;
  const match = dateStr.match(/^\d{4}-\d{2}-\d{2}/);
  return match ? match[0] : DEFAULT_DATE;
}

// 生成分类页面 HTML
function renderCategoryHtml(category: MainFolderCategory, categoryResources: ResourceItem[]): string {
  const pageTitle = `${category.name}网盘资源汇总与合集下载｜网盘吧`;
  const metaDesc = `网盘吧${category.name}专区，收录${categoryResources.length}部精选${category.titleName}等优质网盘资源，涵盖夸克网盘、百度网盘、UC网盘等免密分享链接。`;
  const canonicalUrl = `${DOMAIN}/category/${category.id}`;

  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(pageTitle)}</title>
  <meta name="description" content="${escapeHtml(metaDesc)}">
  <link rel="canonical" href="${canonicalUrl}">
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background: #f9fafb; color: #111827; margin:0; padding:20px; line-height:1.6; }
    .container { max-width: 860px; margin: 0 auto; background: #fff; border-radius: 16px; padding: 24px; border: 1px solid #e5e7eb; }
    h1 { font-size: 24px; margin-bottom: 8px; }
    .meta { font-size: 14px; color: #6b7280; margin-bottom: 20px; }
    .res-list { list-style: none; padding: 0; margin: 0; }
    .res-list li { padding: 12px 0; border-bottom: 1px solid #f3f4f6; }
    .res-list a { color: #1f2937; text-decoration: none; font-size: 15px; font-weight: 500; }
    .res-list a:hover { color: #10b981; text-decoration: underline; }
    .badge { font-size: 12px; background: #ecfdf5; color: #059669; padding: 2px 8px; border-radius: 4px; margin-left: 8px; }
    .back { display: inline-block; margin-bottom: 16px; color: #10b981; text-decoration: none; font-size: 14px; }
  </style>
</head>
<body>
  <div class="container">
    <a href="${DOMAIN}/" class="back">&larr; 返回网盘吧首页</a>
    <h1>${escapeHtml(category.name)}</h1>
    <div class="meta">${escapeHtml(category.titleName)} &bull; 共收录 <strong>${categoryResources.length}</strong> 部优质资源</div>
    <ul class="res-list">
      ${categoryResources.map(res => `
      <li>
        <a href="${DOMAIN}/resource/${res.id}">${escapeHtml(res.title)}</a>
        <span class="badge">${escapeHtml(res.driveName)}</span>
        <span style="font-size:12px; color:#9ca3af; margin-left:8px;">${escapeHtml(res.size || '')}</span>
      </li>
      `).join('\n      ')}
    </ul>
  </div>
</body>
</html>`;
}

// 生成英语学习全体系专区静态 SEO 页面 HTML
function renderEnglishHtml(englishCategories: EnglishCategoryWithResources[]): string {
  const pageTitle = '英语学习全体系资源精选（14大门类汇总） - 网盘吧 (www.wangpan8.com)';
  const metaDesc = '网盘吧英语学习全体系专区，精选收录72+部国内外顶级英语学习网盘资源，涵盖自然拼读、牛津Unlock、新概念、口语、听力、语法、词汇、雅思托福、四六级考研及名著原声等14大分类，支持夸克百度双盘转存。';
  const canonicalUrl = `${DOMAIN}/english`;
  const totalResources = englishCategories.reduce((acc, cat) => acc + (cat.items ? cat.items.length : 0), 0);

  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=5.0">
  <title>${escapeHtml(pageTitle)}</title>
  <meta name="description" content="${escapeHtml(metaDesc)}">
  <meta name="keywords" content="英语学习,英语网盘资源,新概念英语全套,自然拼读,牛津英语教材,剑桥Unlock,雅思真题,考研英语,夸克网盘,百度网盘,网盘吧">
  <link rel="canonical" href="${canonicalUrl}">
  <meta property="og:type" content="article">
  <meta property="og:title" content="${escapeHtml(pageTitle)}">
  <meta property="og:description" content="${escapeHtml(metaDesc)}">
  <meta property="og:url" content="${canonicalUrl}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${escapeHtml(pageTitle)}">
  <meta name="twitter:description" content="${escapeHtml(metaDesc)}">
  
  <!-- Schema.org JSON-LD -->
  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": "${canonicalUrl}#collection",
        "url": "${canonicalUrl}",
        "name": "${escapeHtml(pageTitle)}",
        "description": "${escapeHtml(metaDesc)}",
        "isPartOf": {
          "@type": "WebSite",
          "@id": "${DOMAIN}/#website",
          "name": "网盘吧",
          "url": "${DOMAIN}/"
        }
      },
      {
        "@type": "BreadcrumbList",
        "@id": "${canonicalUrl}#breadcrumb",
        "itemListElement": [
          {
            "@type": "ListItem",
            "position": 1,
            "name": "网盘吧首页",
            "item": "${DOMAIN}/"
          },
          {
            "@type": "ListItem",
            "position": 2,
            "name": "英语学习全体系精选",
            "item": "${canonicalUrl}"
          }
        ]
      },
      {
        "@type": "FAQPage",
        "mainEntity": [
          {
            "@type": "Question",
            "name": "为什么网盘链接在微信直接点击无法打开？",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "微信等应用屏蔽了第三方网盘外链和App唤起协议。请点击右上角「···」选择“在默认浏览器中打开”，或直接点击页面中的一键复制按钮，将网盘链接和口令复制后在夸克或百度网盘App中直接提取。"
            }
          },
          {
            "@type": "Question",
            "name": "本专区涵盖哪些英语学习阶段与教材？",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "本专区涵盖零基础启蒙自然拼读、牛津Discover与剑桥Unlock等原版国际教材、新概念英语1-4册全套、口语纠音、听力进阶、语法词汇速记、雅思托福名师精讲、四六级与考研真题、以及老友记等影视原声浸泡等14大门类，共计72部体系化资源。"
            }
          }
        ]
      }
    ]
  }
  </script>

  <style>
    :root {
      --bg: #f8fafc;
      --card-bg: #ffffff;
      --text: #0f172a;
      --text-muted: #64748b;
      --primary: #4f46e5;
      --primary-hover: #4338ca;
      --border: #e2e8f0;
      --badge-bg: #eef2ff;
      --badge-text: #4f46e5;
    }
    @media (prefers-color-scheme: dark) {
      :root {
        --bg: #090d16;
        --card-bg: #111827;
        --text: #f1f5f9;
        --text-muted: #94a3b8;
        --primary: #6366f1;
        --primary-hover: #818cf8;
        --border: #1f2937;
        --badge-bg: #1e1b4b;
        --badge-text: #a5b4fc;
      }
    }
    * { box-sizing: border-box; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
      background: var(--bg);
      color: var(--text);
      margin: 0;
      padding: 0;
      line-height: 1.6;
    }
    .header-banner {
      background: linear-gradient(135deg, #1e1b4b 0%, #312e81 50%, #4338ca 100%);
      color: #fff;
      padding: 40px 20px;
      text-align: center;
      position: relative;
    }
    .header-content {
      max-width: 900px;
      margin: 0 auto;
    }
    .nav-breadcrumb {
      font-size: 13px;
      margin-bottom: 16px;
      opacity: 0.85;
    }
    .nav-breadcrumb a { color: #c7d2fe; text-decoration: none; }
    .nav-breadcrumb a:hover { text-decoration: underline; }
    .header-title {
      font-size: 28px;
      font-weight: 800;
      margin: 0 0 12px 0;
      letter-spacing: -0.5px;
    }
    @media (min-width: 640px) {
      .header-title { font-size: 34px; }
    }
    .header-subtitle {
      font-size: 15px;
      line-height: 1.6;
      max-width: 720px;
      margin: 0 auto 20px auto;
      color: #e0e7ff;
    }
    .stats-pills {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      gap: 10px;
      margin-bottom: 24px;
    }
    .stats-pill {
      background: rgba(255, 255, 255, 0.15);
      backdrop-filter: blur(8px);
      padding: 6px 14px;
      border-radius: 9999px;
      font-size: 13px;
      font-weight: 600;
      border: 1px solid rgba(255, 255, 255, 0.25);
    }
    .cta-button {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      background: #10b981;
      color: #ffffff;
      padding: 12px 24px;
      border-radius: 12px;
      font-size: 15px;
      font-weight: 700;
      text-decoration: none;
      box-shadow: 0 4px 14px rgba(16, 185, 129, 0.4);
      transition: all 0.2s;
    }
    .cta-button:hover {
      background: #059669;
      transform: translateY(-1px);
    }
    .main-wrap {
      max-width: 1200px;
      margin: 0 auto;
      padding: 24px 16px 48px 16px;
    }
    .category-nav-bar {
      display: flex;
      overflow-x: auto;
      gap: 8px;
      padding: 12px 4px 16px 4px;
      margin-bottom: 24px;
      scrollbar-width: thin;
    }
    .cat-nav-item {
      white-space: nowrap;
      padding: 8px 14px;
      border-radius: 10px;
      font-size: 13px;
      font-weight: 600;
      background: var(--card-bg);
      border: 1px solid var(--border);
      color: var(--text);
      text-decoration: none;
      transition: all 0.2s;
    }
    .cat-nav-item:hover {
      border-color: var(--primary);
      color: var(--primary);
    }
    .search-filter-box {
      margin-bottom: 30px;
      background: var(--card-bg);
      border: 1px solid var(--border);
      border-radius: 16px;
      padding: 16px;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    @media (min-width: 640px) {
      .search-filter-box {
        flex-direction: row;
        align-items: center;
        justify-content: space-between;
      }
    }
    .search-input {
      flex: 1;
      padding: 10px 16px;
      border-radius: 10px;
      border: 1px solid var(--border);
      background: var(--bg);
      color: var(--text);
      font-size: 14px;
      outline: none;
    }
    .search-input:focus {
      border-color: var(--primary);
    }
    .category-section {
      background: var(--card-bg);
      border: 1px solid var(--border);
      border-radius: 20px;
      padding: 24px;
      margin-bottom: 32px;
      box-shadow: 0 1px 3px rgba(0,0,0,0.05);
      scroll-margin-top: 20px;
    }
    .category-header {
      border-bottom: 1px solid var(--border);
      padding-bottom: 16px;
      margin-bottom: 20px;
    }
    .category-badge-row {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-bottom: 8px;
    }
    .category-badge {
      font-size: 12px;
      font-weight: 700;
      color: var(--badge-text);
      background: var(--badge-bg);
      padding: 4px 10px;
      border-radius: 6px;
    }
    .category-count {
      font-size: 12px;
      color: var(--text-muted);
    }
    .category-title {
      font-size: 20px;
      font-weight: 800;
      margin: 0 0 6px 0;
    }
    .category-desc {
      font-size: 14px;
      color: var(--text-muted);
      margin: 0 0 12px 0;
    }
    .category-tags {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
    }
    .category-tag {
      font-size: 11px;
      background: var(--bg);
      border: 1px solid var(--border);
      padding: 2px 8px;
      border-radius: 4px;
      color: var(--text-muted);
    }
    .resource-grid {
      display: grid;
      grid-template-columns: 1fr;
      gap: 16px;
    }
    @media (min-width: 640px) {
      .resource-grid { grid-template-columns: repeat(2, 1fr); }
    }
    @media (min-width: 1024px) {
      .resource-grid { grid-template-columns: repeat(3, 1fr); }
    }
    .resource-card {
      background: var(--bg);
      border: 1px solid var(--border);
      border-radius: 14px;
      padding: 16px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      transition: all 0.2s;
    }
    .resource-card:hover {
      border-color: var(--primary);
      transform: translateY(-2px);
      box-shadow: 0 6px 16px rgba(0,0,0,0.06);
    }
    .res-top {
      margin-bottom: 12px;
    }
    .res-badge-drive {
      display: inline-block;
      font-size: 11px;
      font-weight: 700;
      padding: 2px 6px;
      border-radius: 4px;
      margin-bottom: 8px;
      background: #eff6ff;
      color: #2563eb;
      border: 1px solid #bfdbfe;
    }
    .res-badge-drive.baidu {
      background: #ecfdf5;
      color: #059669;
      border-color: #a7f3d0;
    }
    .res-title {
      font-size: 15px;
      font-weight: 700;
      color: var(--text);
      text-decoration: none;
      display: block;
      margin-bottom: 6px;
      line-height: 1.4;
    }
    .res-title:hover {
      color: var(--primary);
    }
    .res-meta {
      font-size: 12px;
      color: var(--text-muted);
      margin-bottom: 8px;
    }
    .res-desc {
      font-size: 13px;
      color: var(--text-muted);
      line-height: 1.5;
      margin-bottom: 12px;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }
    .res-btn-row {
      display: flex;
      gap: 8px;
      margin-top: auto;
    }
    .res-btn-copy {
      flex: 1;
      padding: 8px 12px;
      font-size: 13px;
      font-weight: 600;
      background: var(--primary);
      color: #fff;
      border: none;
      border-radius: 8px;
      cursor: pointer;
      text-align: center;
      transition: background 0.2s;
    }
    .res-btn-copy:hover {
      background: var(--primary-hover);
    }
    .res-btn-detail {
      padding: 8px 12px;
      font-size: 13px;
      font-weight: 600;
      background: var(--card-bg);
      color: var(--text);
      border: 1px solid var(--border);
      border-radius: 8px;
      text-decoration: none;
      text-align: center;
    }
    .res-btn-detail:hover {
      border-color: var(--primary);
      color: var(--primary);
    }
    .faq-box {
      background: var(--card-bg);
      border: 1px solid var(--border);
      border-radius: 20px;
      padding: 24px;
      margin-top: 40px;
    }
    .faq-title {
      font-size: 20px;
      font-weight: 800;
      margin: 0 0 16px 0;
    }
    .faq-item {
      padding: 12px 0;
      border-bottom: 1px solid var(--border);
    }
    .faq-q {
      font-weight: 700;
      font-size: 15px;
      margin-bottom: 6px;
    }
    .faq-a {
      font-size: 14px;
      color: var(--text-muted);
      margin: 0;
    }
    .footer-bar {
      text-align: center;
      padding: 24px 16px;
      font-size: 13px;
      color: var(--text-muted);
      border-top: 1px solid var(--border);
    }
    #toast {
      display: none;
      position: fixed;
      bottom: 24px;
      left: 50%;
      transform: translateX(-50%);
      background: rgba(17, 24, 39, 0.95);
      color: #fff;
      padding: 10px 20px;
      border-radius: 8px;
      font-size: 14px;
      font-weight: 600;
      z-index: 99999;
      box-shadow: 0 4px 14px rgba(0,0,0,0.3);
    }
  </style>
</head>
<body>
  <div class="header-banner">
    <div class="header-content">
      <div class="nav-breadcrumb">
        <a href="${DOMAIN}/">网盘吧首页</a> &gt; <span>英语学习全体系精选</span>
      </div>
      <h1 class="header-title">英语学习全体系精选 · 14大分类网盘资源库</h1>
      <p class="header-subtitle">
        从幼儿自然拼读启蒙、牛津剑桥原版教材，到四六级考研真题、雅思托福名师课及影视原著，汇聚共 <strong>${totalResources}</strong> 套官方完整网盘资源。
      </p>
      <div class="stats-pills">
        <span class="stats-pill">📚 14 大核心知识分类</span>
        <span class="stats-pill">🔥 72+ 套正版精选资源</span>
        <span class="stats-pill">⚡ 夸克/百度官方网盘转存</span>
        <span class="stats-pill">🛡️ 微信/推特防封复制支持</span>
      </div>
      <a href="/?page=english" class="cta-button">
        ⚡ 进入全功能交互检索与微信导出系统
      </a>
    </div>
  </div>

  <div class="main-wrap">
    <!-- 分类快速锚点条 -->
    <div class="category-nav-bar">
      ${englishCategories.map(cat => `
        <a href="#${cat.id}" class="cat-nav-item">${escapeHtml(cat.name)} (${cat.items.length})</a>
      `).join('')}
    </div>

    <!-- 实时检索框 -->
    <div class="search-filter-box">
      <input type="text" id="liveSearchInput" class="search-input" placeholder="在 72+ 英语资源中秒搜（如：新概念、自然拼读、Unlock、雅思、老友记、考研）..." oninput="handleSearch(this.value)">
      <span style="font-size:13px; color:var(--text-muted);">
        当前展示 <strong>${englishCategories.length}</strong> 个门类 · <strong>${totalResources}</strong> 部资料
      </span>
    </div>

    <!-- 14 大分类资源板块 -->
    ${englishCategories.map((cat, idx) => `
      <section id="${cat.id}" class="category-section" data-cat-id="${cat.id}">
        <div class="category-header">
          <div class="category-badge-row">
            <span class="category-badge">第 ${idx + 1} 阶段 · ${escapeHtml(cat.name)}</span>
            <span class="category-count">${cat.items.length} 部精品资料</span>
          </div>
          <h2 class="category-title">${escapeHtml(cat.name)} · ${escapeHtml(cat.englishName)}</h2>
          <p class="category-desc">${escapeHtml(cat.description)}</p>
        </div>

        <div class="resource-grid">
          ${cat.items.map(res => `
            <div class="resource-card" data-title="${escapeHtml(res.title.toLowerCase())}" data-desc="${escapeHtml((res.description || '').toLowerCase())}">
              <div class="res-top">
                <span class="res-badge-drive ${res.driveType === 'baidu' ? 'baidu' : ''}">${escapeHtml(res.driveName)}</span>
                <a href="${DOMAIN}/resource/${res.id}" class="res-title" target="_blank">${escapeHtml(res.title)}</a>
                <div class="res-meta">
                  <span>${escapeHtml(res.quality || '官方高清')}</span>
                  ${res.size ? ` &bull; <span>${escapeHtml(res.size)}</span>` : ''}
                  ${res.extractCode ? ` &bull; <span>口令: <code>${escapeHtml(res.extractCode)}</code></span>` : ''}
                </div>
                <div class="res-desc">${escapeHtml(res.description || res.title)}</div>
              </div>
              <div class="res-btn-row">
                <button type="button" class="res-btn-copy" onclick="copyDriveLink('${escapeHtml(res.driveUrl)}', '${escapeHtml(res.title)}', '${escapeHtml(res.extractCode || '')}')">
                  一键复制网盘链接
                </button>
                <a href="${DOMAIN}/resource/${res.id}" class="res-btn-detail" target="_blank">
                  防封页
                </a>
              </div>
            </div>
          `).join('')}
        </div>
      </section>
    `).join('')}

    <!-- 常见问题 FAQ -->
    <div class="faq-box">
      <h3 class="faq-title">❓ 英语学习专区使用常见问题</h3>
      <div class="faq-item">
        <div class="faq-q">Q: 为什么这些链接直接在微信内点击打不开？要怎么才能变成可以直接点击？</div>
        <p class="faq-a">
          A: 微信等应用对第三方网盘外链和唤起协议进行了安全拦截。点击页面上的“一键复制网盘链接”按钮，直接复制网盘分享地址和提取口令，然后在夸克或百度网盘手机客户端中打开即可极速转存。若想直接在微信中浏览，建议发送防封独立页链接，并在微信内点击右上角「···」选择“在默认浏览器中打开”。
        </p>
      </div>
      <div class="faq-item">
        <div class="faq-q">Q: 英语学习应该按照什么顺序来使用这些资源？</div>
        <p class="faq-a">
          A: 建议按照专区规划的14个阶段循序渐进：少儿或零基础优先攻克【自然拼读】与【原版国际体系】；基础夯实期重点学习【经典权威教程(新概念/赖世雄)】并配合【口语发音】与【听力突破】；进阶期巩固【高频核心词汇】与【系统语法框架】；应试阶段根据目标直接选择【雅思托福】、【四六级考研】或【小初高课后辅导】；高级阶段通过【原版经典文学】与【影视原声浸泡】建立持久语感。
        </p>
      </div>
    </div>
  </div>

  <footer class="footer-bar">
    <p>网盘吧 (<a href="${DOMAIN}/" style="color:var(--primary); text-decoration:none;">www.wangpan8.com</a>) · 极简高效的夸克·百度·UC·迅雷网盘资源搜索与聚合平台</p>
    <p style="margin-top:6px;">本站资源收集整理自公开互联网，所有网盘外链均归原作者所有。若有版权问题请联系处理。</p>
  </footer>

  <div id="toast"></div>

  <script>
    function copyDriveLink(url, title, code) {
      var text = '【' + title + '】\\n网盘链接：' + url;
      if (code) {
        text += '\\n提取码：' + code;
      }
      copyText(text, '已复制《' + title.slice(0, 16) + '...》网盘链接与提取码！');
    }

    function copyText(text, msg) {
      if (!text) return;
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(function() { showToast(msg); }).catch(function() { fallback(text, msg); });
      } else {
        fallback(text, msg);
      }
    }

    function fallback(val, msg) {
      var ta = document.createElement('textarea');
      ta.value = val;
      ta.style.position = 'fixed';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy');
        showToast(msg);
      } catch(e) {}
      document.body.removeChild(ta);
    }

    function showToast(msg) {
      var t = document.getElementById('toast');
      if (t) {
        t.textContent = msg || '已复制到剪贴板！';
        t.style.display = 'block';
        clearTimeout(window.__toastTimer);
        window.__toastTimer = setTimeout(function() { t.style.display = 'none'; }, 2500);
      }
    }

    function handleSearch(val) {
      var q = (val || '').toLowerCase().trim();
      var sections = document.querySelectorAll('.category-section');
      sections.forEach(function(sec) {
        var cards = sec.querySelectorAll('.resource-card');
        var anyVisible = false;
        cards.forEach(function(card) {
          var title = card.getAttribute('data-title') || '';
          var desc = card.getAttribute('data-desc') || '';
          if (!q || title.indexOf(q) !== -1 || desc.indexOf(q) !== -1) {
            card.style.display = 'flex';
            anyVisible = true;
          } else {
            card.style.display = 'none';
          }
        });
        sec.style.display = anyVisible ? 'block' : 'none';
      });
    }
  </script>
</body>
</html>`;
}

// 生成 K12 中小学学习资源 30 大类独立静态 SEO 落地页
function renderK12Html(k12Categories: K12CategoryWithResources[]): string {
  const pageTitle = '中小学学习资源30大类精选（小学·初中·高中） - 网盘吧 (www.wangpan8.com)';
  const metaDesc = '网盘吧中小学 K12 学习资源专区，按小学、初中、高中整理为30大类，涵盖同步教辅、电子课本、名师网课、中考高考真题、奥数竞赛、原版教材与名著精读，每类附简短推荐语与站内资源直链。';
  const canonicalUrl = `${DOMAIN}/k12`;
  const uniqueIds = new Set<string>();
  k12Categories.forEach(c => c.items.forEach(i => uniqueIds.add(i.id)));
  const totalResources = k12Categories.reduce((acc, cat) => acc + cat.items.length, 0);

  const stageName = (stage: string) => ({
    primary: '小学阶段', junior: '初中阶段', senior: '高中阶段', all: '跨学科 / 拓展'
  }[stage] || '综合');

  const cardsHtml = k12Categories.map(cat => `
    <section class="category-section" id="${escapeHtml(cat.id)}">
      <div class="category-head">
        <span class="cat-num">${String(cat.num).padStart(2, '0')}</span>
        <div>
          <h2>${escapeHtml(cat.name)}</h2>
          <p class="cat-intro">${escapeHtml(cat.description)}</p>
          <p class="cat-meta">${stageName(cat.stage)} · 收录 ${cat.items.length} 条资源</p>
        </div>
      </div>
      <ol class="resource-list">
        ${cat.items.map((item, idx) => `
        <li>
          <span class="res-idx">${idx + 1}.</span>
          <span class="res-title">${escapeHtml(item.title)}</span>
          <a href="${DOMAIN}/resource/${encodeURIComponent(item.id)}" rel="noopener">查看资源页 &rarr;</a>
        </li>`).join('')}
      </ol>
    </section>`).join('\n');

  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(pageTitle)}</title>
  <meta name="description" content="${escapeHtml(metaDesc)}">
  <meta name="keywords" content="中小学资源,小学资料,初中资料,高中资料,K12学习资源,中考真题,高考真题,同步教辅,电子课本,学而思,奥数,网盘吧">
  <link rel="canonical" href="${canonicalUrl}">
  <meta property="og:type" content="article">
  <meta property="og:title" content="${escapeHtml(pageTitle)}">
  <meta property="og:description" content="${escapeHtml(metaDesc)}">
  <meta property="og:url" content="${canonicalUrl}">
  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": "${canonicalUrl}#collection",
        "url": "${canonicalUrl}",
        "name": "${escapeHtml(pageTitle)}",
        "description": "${escapeHtml(metaDesc)}",
        "isPartOf": { "@type": "WebSite", "@id": "${DOMAIN}/#website", "name": "网盘吧", "url": "${DOMAIN}/" }
      },
      {
        "@type": "BreadcrumbList",
        "@id": "${canonicalUrl}#breadcrumb",
        "itemListElement": [
          { "@type": "ListItem", "position": 1, "name": "网盘吧首页", "item": "${DOMAIN}/" },
          { "@type": "ListItem", "position": 2, "name": "中小学学习资源30大类精选", "item": "${canonicalUrl}" }
        ]
      }
    ]
  }
  </script>
  <style>
    :root { --primary:#059669; --bg:#f8fafc; --card:#fff; --text:#0f172a; --muted:#64748b; --border:#e2e8f0; }
    * { box-sizing:border-box; }
    body { margin:0; font-family:-apple-system,BlinkMacSystemFont,"Noto Sans SC","PingFang SC","Microsoft YaHei",sans-serif; background:var(--bg); color:var(--text); line-height:1.65; }
    .wrap { max-width:1080px; margin:0 auto; padding:20px 16px 48px; }
    .hero { background:linear-gradient(135deg,#059669,#2563eb); color:#fff; border-radius:18px; padding:28px 24px; }
    .hero h1 { margin:0 0 10px; font-size:26px; line-height:1.3; }
    .hero p { margin:0; color:#e0f2fe; font-size:14px; }
    .stats { margin-top:16px; display:flex; flex-wrap:wrap; gap:8px; }
    .stats span { background:rgba(255,255,255,.18); border-radius:999px; padding:4px 12px; font-size:12px; font-weight:600; }
    .nav { margin:18px 0; display:flex; flex-wrap:wrap; gap:10px; font-size:13px; }
    .nav a { color:var(--primary); text-decoration:none; font-weight:600; }
    .category-section { background:var(--card); border:1px solid var(--border); border-radius:14px; padding:18px 20px; margin-bottom:16px; }
    .category-head { display:flex; gap:14px; align-items:flex-start; }
    .cat-num { flex:none; display:inline-flex; align-items:center; justify-content:center; width:36px; height:36px; border-radius:10px; background:#ecfdf5; color:#047857; font-weight:800; font-size:14px; }
    .category-head h2 { margin:0 0 4px; font-size:18px; }
    .cat-intro { margin:0; font-size:13px; color:#475569; }
    .cat-meta { margin:4px 0 0; font-size:11px; color:var(--muted); }
    .resource-list { list-style:none; padding:12px 0 0; margin:12px 0 0; border-top:1px solid var(--border); }
    .resource-list li { display:flex; flex-wrap:wrap; align-items:baseline; gap:8px; padding:6px 0; border-bottom:1px dashed #f1f5f9; font-size:13px; }
    .resource-list li:last-child { border-bottom:none; }
    .res-idx { color:var(--muted); font-size:12px; font-weight:700; min-width:24px; }
    .res-title { flex:1; min-width:240px; color:var(--text); }
    .resource-list a { color:#2563eb; text-decoration:none; font-size:12px; font-weight:600; white-space:nowrap; }
    .resource-list a:hover { text-decoration:underline; }
    footer { text-align:center; font-size:12px; color:var(--muted); margin-top:28px; }
    footer a { color:var(--primary); text-decoration:none; }
    @media (max-width:640px) { .hero h1 { font-size:21px; } .wrap { padding:12px 10px 36px; } .category-section { padding:14px; } }
  </style>
</head>
<body>
  <div class="wrap">
    <section class="hero">
      <h1>中小学学习资源 · 30 大类精选</h1>
      <p>小学、初中、高中全覆盖：同步教辅、名校试题、中考高考真题、原版教材与名师体系一站式整理。每类附简短推荐语与站内资源直链，点开即可查看并一键转存。</p>
      <div class="stats">
        <span>${k12Categories.length} 个大类</span>
        <span>${totalResources} 条精选记录</span>
        <span>${uniqueIds.size} 个独立资源</span>
        <span>同一资源可在多个分类复用</span>
      </div>
    </section>
    <div class="nav">
      <a href="${DOMAIN}/">← 返回网盘吧首页</a>
      <a href="${DOMAIN}/english">英语学习专区</a>
      <a href="${DOMAIN}/sitemap.html">全站资源索引</a>
    </div>
    ${cardsHtml}
    <footer>
      <p>网盘吧 (<a href="${DOMAIN}/">www.wangpan8.com</a>) · 极简高效的夸克·百度·UC·迅雷网盘资源搜索与聚合平台</p>
      <p>本站资源收集整理自公开互联网，所有网盘外链均归原作者所有。若有版权问题请联系处理。</p>
    </footer>
  </div>
</body>
</html>`;
}

// 生成 XML 格式 Sitemap
function generateSitemapXml(resources: ResourceItem[], categories: MainFolderCategory[]): string {
  const urls: { loc: string; lastmod: string; changefreq: string; priority: string }[] = [];

  // 计算全站最新发布日期与各分类下最新发布日期 (避免 lastmod 偏旧或硬编码)
  let siteLatestDate = DEFAULT_DATE;
  const categoryMaxDateMap = new Map<string, string>();

  resources.forEach(res => {
    const d = extractIsoDate(res.publishDate);
    if (d > siteLatestDate) siteLatestDate = d;
    const catId = res.mainCategoryId || 'other';
    const currentCatMax = categoryMaxDateMap.get(catId) || DEFAULT_DATE;
    if (d > currentCatMax) {
      categoryMaxDateMap.set(catId, d);
    }
  });

  // 1. 首页 (规范统一为根路径)
  urls.push({
    loc: `${DOMAIN}/`,
    lastmod: siteLatestDate,
    changefreq: 'daily',
    priority: '1.0'
  });

  // 1.1 英语专区
  urls.push({
    loc: `${DOMAIN}/english`,
    lastmod: siteLatestDate,
    changefreq: 'daily',
    priority: '0.9'
  });

  // 1.2 中小学 K12 专区
  urls.push({
    loc: `${DOMAIN}/k12`,
    lastmod: siteLatestDate,
    changefreq: 'daily',
    priority: '0.9'
  });

  // 2. 分类页 (无 .html 扩展名，lastmod 取该分类最新资源发布时间)
  categories.forEach(cat => {
    const catDate = categoryMaxDateMap.get(cat.id) || siteLatestDate;
    urls.push({
      loc: `${DOMAIN}/category/${cat.id}`,
      lastmod: catDate,
      changefreq: 'daily',
      priority: '0.8'
    });
  });

  // 2.5 合规与政策页（AdSense 审核要求可抓取）
  ['privacy.html', 'cookie.html', 'about.html', 'terms.html'].forEach(pg => {
    urls.push({
      loc: `${DOMAIN}/${pg}`,
      lastmod: '2026-12-24',
      changefreq: 'monthly',
      priority: '0.5'
    });
  });

  // 3. 所有独立资源页 (无 .html 扩展名，lastmod 取真实发布日期)
  resources.forEach(res => {
    urls.push({
      loc: `${DOMAIN}/resource/${res.id}`,
      lastmod: extractIsoDate(res.publishDate),
      changefreq: 'weekly',
      priority: res.isFeatured ? '0.9' : '0.7'
    });
  });

  const xmlContent = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(u => `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${u.lastmod}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`).join('\n')}
</urlset>`;

  return xmlContent;
}

// 生成 HTML 格式 Sitemap (便于蜘蛛爬取全网链接)
function generateSitemapHtml(resources: ResourceItem[], categories: MainFolderCategory[]): string {
  let siteLatestDate = DEFAULT_DATE;
  resources.forEach(res => {
    const d = extractIsoDate(res.publishDate);
    if (d > siteLatestDate) siteLatestDate = d;
  });

  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <title>网站地图 (Sitemap) - 网盘吧 (www.wangpan8.com)</title>
  <meta name="robots" content="index, follow">
  <link rel="canonical" href="${DOMAIN}/sitemap.html">
  <style>
    body { font-family: -apple-system, sans-serif; padding: 24px; max-width: 900px; margin: 0 auto; color: #333; line-height: 1.6; }
    h1 { font-size: 22px; }
    h2 { font-size: 18px; margin-top: 24px; color: #059669; }
    ul { padding-left: 20px; font-size: 14px; }
    a { color: #2563eb; text-decoration: none; }
    a:hover { text-decoration: underline; }
  </style>
</head>
<body>
  <h1>网盘吧全站 HTML 站点地图 (Sitemap)</h1>
  <p>更新时间：${siteLatestDate} ｜ 共收录 <strong>${resources.length}</strong> 部精品资源</p>
  <p><a href="${DOMAIN}/">返回网盘吧首页 &rarr;</a></p>

  <h2>🎓 特色专区</h2>
  <ul>
    <li><a href="${DOMAIN}/english">英语学习全体系精选 · 14大分类网盘资源库 (72+部正版精选)</a></li>
    <li><a href="${DOMAIN}/k12">中小学学习资源30大类精选（小学·初中·高中 · 392条资源）</a></li>
  </ul>

  <h2>📚 资源分类目录</h2>
  <ul>
    ${categories.map(c => `<li><a href="${DOMAIN}/category/${c.id}">${escapeHtml(c.name)} (${escapeHtml(c.titleName)})</a></li>`).join('\n    ')}
  </ul>

  <h2>💎 全站所有收录资源直接索引</h2>
  <ul>
    ${resources.map(r => `<li><a href="${DOMAIN}/resource/${r.id}">${escapeHtml(r.title)}</a> [${escapeHtml(r.driveName)}]</li>`).join('\n    ')}
  </ul>
</body>
</html>`;
}

// 生成 robots.txt (对搜索引擎与主流 AI 搜索完全开放，无自相矛盾规则)
function generateRobotsTxt(): string {
  return `# Robots.txt for 网盘吧 (www.wangpan8.com)
# 针对 Google, 百度, Bing, 360, 搜狗以及主流 AI 搜索引擎 (OAI-SearchBot, PerplexityBot, Claude-SearchBot) 规范配置

User-agent: *
Allow: /
Allow: /english
Allow: /k12
Allow: /resource/
Allow: /category/
Allow: /sitemap.xml
Allow: /sitemap.html

# 主流 AI 搜索引用爬虫 (GEO 优化 - ChatGPT Search, Perplexity, Claude Search)
User-agent: OAI-SearchBot
Allow: /

User-agent: PerplexityBot
Allow: /

User-agent: Claude-SearchBot
Allow: /

# 主流 AI 训练与抓取爬虫 (统一规范配置，避免规则冲突)
User-agent: GPTBot
Allow: /

User-agent: ClaudeBot
Allow: /

User-agent: Bytespider
Allow: /

User-agent: Google-Extended
Allow: /

User-agent: Applebot-Extended
Allow: /

# 传统搜索引擎爬虫
User-agent: Googlebot
Allow: /

# Google AdSense 抓取工具
User-agent: Mediapartners-Google
Allow: /

User-agent: Baiduspider
Allow: /

User-agent: Bingbot
Allow: /

User-agent: 360Spider
Allow: /

User-agent: Sogou web spider
Allow: /

User-agent: YisouSpider
Allow: /

# Sitemap 权威地址
Sitemap: ${DOMAIN}/sitemap.xml
`;
}

// 主执行入口
async function main() {
  const startTime = Date.now();
  const isForce = process.argv.includes('--force') || process.argv.includes('-f');
  console.log(`[SEO-Engine] 开始生成网盘吧独立 SEO & GEO 页面系统... (增量模式: ${isForce ? '强制全量' : '智能增量'})`);
  console.log(`[SEO-Engine] 待处理资源总数: ${INITIAL_RESOURCES.length}`);
  console.log(`[SEO-Engine] 待处理核心分类总数: ${MAIN_FOLDERS.length}`);

  // 预索引分类与相关资源缓存（由 O(N^2) 优化至 O(N)，极大降低 CPU 循环耗时）
  const categoryMap = new Map<string, MainFolderCategory>();
  for (const f of MAIN_FOLDERS) {
    categoryMap.set(f.id, f);
  }

  const categoryResourceMap = new Map<string, ResourceItem[]>();
  for (const r of INITIAL_RESOURCES) {
    const key = r.mainCategoryId || 'other';
    let group = categoryResourceMap.get(key);
    if (!group) {
      group = [];
      categoryResourceMap.set(key, group);
    }
    group.push(r);
  }

  // 1. 为每个资源生成独立 HTML（智能增量跳过未变更文件）
  let writtenCount = 0;
  let skippedCount = 0;

  for (const res of INITIAL_RESOURCES) {
    const filePath = path.resolve(RESOURCE_DIR, `${res.id}.html`);
    const fileExists = fs.existsSync(filePath);

    // 如果非强制模式且文件已存在，仅在内容变化时写入
    const catGroup = categoryResourceMap.get(res.mainCategoryId || 'other') || [];
    const related = catGroup.filter(r => r.id !== res.id).slice(0, 6);
    const mainCategory = categoryMap.get(res.mainCategoryId || '');
    const html = injectIntoHtml(renderResourceHtml(res, related, mainCategory), {
      contentSlot: adsConfig.slots.resourceDetail,
      contentLabel: '广告 · 资源详情',
      footerSlot: adsConfig.slots.footerBanner,
      footerLabel: '广告',
    });

    if (!isForce && fileExists) {
      const existing = fs.readFileSync(filePath, 'utf8');
      if (existing === html) {
        skippedCount++;
        continue;
      }
    }

    fs.writeFileSync(filePath, html, 'utf8');
    writtenCount++;
  }
  console.log(`[SEO-Engine] 独立落地页处理完成: 新增/更新 ${writtenCount} 篇，智能命中复用 ${skippedCount} 篇 -> public/resource/*.html`);

  // 2. 为每个核心分类生成分类索引 HTML
  let categoryUpdated = 0;
  for (const cat of MAIN_FOLDERS) {
    const catResources = categoryResourceMap.get(cat.id) || [];
    const html = injectIntoHtml(renderCategoryHtml(cat, catResources), {
      contentSlot: adsConfig.slots.category,
      contentLabel: '广告 · 分类专题',
      footerSlot: adsConfig.slots.footerBanner,
      footerLabel: '广告',
    });
    const filePath = path.resolve(CATEGORY_DIR, `${cat.id}.html`);
    if (!isForce && fs.existsSync(filePath)) {
      const existing = fs.readFileSync(filePath, 'utf8');
      if (existing === html) continue;
    }
    fs.writeFileSync(filePath, html, 'utf8');
    categoryUpdated++;
  }
  console.log(`[SEO-Engine] 分类索引页处理完成: 更新 ${categoryUpdated} 篇`);

  // 2.5 为英语学习专区生成专属静态独立 SEO 落地页
  const englishCategories = getEnglishCategories(INITIAL_RESOURCES);
  const englishHtml = injectIntoHtml(renderEnglishHtml(englishCategories), {
    contentSlot: adsConfig.slots.category,
    contentLabel: '广告 · 分类专题',
    footerSlot: adsConfig.slots.footerBanner,
    footerLabel: '广告',
  });
  fs.writeFileSync(path.resolve(PUBLIC_DIR, 'english.html'), englishHtml, 'utf8');
  console.log(`[SEO-Engine] 英语学习专区独立落地页处理完成 -> public/english.html`);

  // 2.6 为中小学 K12 专区生成 30 大类独立静态 SEO 落地页
  const k12Categories = getK12Categories(INITIAL_RESOURCES);
  const k12Html = injectIntoHtml(renderK12Html(k12Categories), {
    contentSlot: adsConfig.slots.category,
    contentLabel: '广告 · 分类专题',
    footerSlot: adsConfig.slots.footerBanner,
    footerLabel: '广告',
  });
  fs.writeFileSync(path.resolve(PUBLIC_DIR, 'k12.html'), k12Html, 'utf8');
  console.log(`[SEO-Engine] 中小学 K12 专区独立落地页处理完成 -> public/k12.html`);

  // 3. 生成 sitemap.xml
  const sitemapXml = generateSitemapXml(INITIAL_RESOURCES, MAIN_FOLDERS);
  fs.writeFileSync(path.resolve(PUBLIC_DIR, 'sitemap.xml'), sitemapXml, 'utf8');
  console.log(`[SEO-Engine] 已生成 sitemap.xml (包含 ${INITIAL_RESOURCES.length + MAIN_FOLDERS.length + 2} 个权威 URL)`);

  // 4. 生成 sitemap.html
  const sitemapHtml = injectIntoHtml(generateSitemapHtml(INITIAL_RESOURCES, MAIN_FOLDERS), {
    footerSlot: adsConfig.slots.footerBanner,
    footerLabel: '广告',
  });
  fs.writeFileSync(path.resolve(PUBLIC_DIR, 'sitemap.html'), sitemapHtml, 'utf8');
  console.log(`[SEO-Engine] 已生成 sitemap.html (HTML 版蜘蛛索引地图)`);

  // 5. 生成 robots.txt (持续同步最新 GEO 与搜索引擎规则)
  const robotsPath = path.resolve(PUBLIC_DIR, 'robots.txt');
  const robotsTxt = generateRobotsTxt();
  fs.writeFileSync(robotsPath, robotsTxt, 'utf8');
  console.log(`[SEO-Engine] 已同步生成最新 robots.txt`);

  // 6. 为 public 下手工静态页（fabu.html 等）注入合规导航与底部横幅广告位
  injectExistingStaticPages();

  const elapsed = ((Date.now() - startTime) / 1000).toFixed(2);
  console.log(`[SEO-Engine] SEO & GEO 全套系统极速完成，耗时仅 ${elapsed} 秒！`);
}

main().catch(err => {
  console.error('[SEO-Engine] 生成失败:', err);
  process.exit(1);
});
