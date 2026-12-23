import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import fs from 'fs';
import {defineConfig, Plugin} from 'vite';

// 专门为独立 SEO/GEO 资源页提供独立页面直出与 Clean URL 支持插件，并为多域名绑定提供标准 Canonical 响应头与元标记
function seoCleanUrlPlugin(): Plugin {
  return {
    name: 'seo-clean-url-plugin',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (!req.url) return next();
        const urlPath = req.url.split('?')[0];

        // 1. 裸域 301 跳转至 www 权威主域名
        const host = req.headers.host || '';
        if (host === 'wangpan8.com') {
          res.statusCode = 301;
          res.setHeader('Location', `https://www.wangpan8.com${req.url}`);
          res.end();
          return;
        }

        // 2. 避免 .html 与 Clean URL 并存，所有 .html 访问 301 重定向到无后缀规范地址
        if (urlPath === '/index.html') {
          const query = req.url.includes('?') ? '?' + req.url.split('?')[1] : '';
          res.statusCode = 301;
          res.setHeader('Location', `/${query}`);
          res.end();
          return;
        }
        if ((urlPath.startsWith('/resource/') || urlPath.startsWith('/category/') || urlPath === '/english.html') && urlPath.endsWith('.html')) {
          const cleanPath = urlPath.replace(/\.html$/, '');
          const query = req.url.includes('?') ? '?' + req.url.split('?')[1] : '';
          res.statusCode = 301;
          res.setHeader('Location', `${cleanPath}${query}`);
          res.end();
          return;
        }

        // 统一向所有请求注入权威主域名 Canonical 规范化响应头 (支持三域名绑定场景)
        let canonicalPath = urlPath;
        if (canonicalPath === '/index.html' || canonicalPath === '') {
          canonicalPath = '/';
        } else if (canonicalPath.startsWith('/resource/') || canonicalPath.startsWith('/category/') || canonicalPath === '/english.html') {
          canonicalPath = canonicalPath.replace(/\.html$/, '');
        }
        const query = req.url.includes('?') ? '?' + req.url.split('?')[1] : '';
        const primaryCanonical = canonicalPath === '/' ? 'https://www.wangpan8.com/' : `https://www.wangpan8.com${canonicalPath}${query}`;
        res.setHeader('Link', `<${primaryCanonical}>; rel="canonical"`);

        // 3. 响应 sitemap.xml
        if (urlPath === '/sitemap.xml') {
          const sitemapPath = path.resolve(__dirname, 'public', 'sitemap.xml');
          if (fs.existsSync(sitemapPath)) {
            res.setHeader('Content-Type', 'application/xml; charset=utf-8');
            res.end(fs.readFileSync(sitemapPath, 'utf8'));
            return;
          }
        }

        // 4. 响应 robots.txt
        if (urlPath === '/robots.txt') {
          const robotsPath = path.resolve(__dirname, 'public', 'robots.txt');
          if (fs.existsSync(robotsPath)) {
            res.setHeader('Content-Type', 'text/plain; charset=utf-8');
            res.end(fs.readFileSync(robotsPath, 'utf8'));
            return;
          }
        }

        // 5. 响应 sitemap.html
        if (urlPath === '/sitemap.html') {
          const sitemapHtmlPath = path.resolve(__dirname, 'public', 'sitemap.html');
          if (fs.existsSync(sitemapHtmlPath)) {
            res.setHeader('Content-Type', 'text/html; charset=utf-8');
            res.end(fs.readFileSync(sitemapHtmlPath, 'utf8'));
            return;
          }
        }
        
        // 6. 匹配 /resource/:id (Clean URL 无后缀直出)
        if (urlPath.startsWith('/resource/')) {
          const id = urlPath.replace(/^\/resource\//, '').replace(/\.html$/, '');
          const targetHtml = path.resolve(__dirname, 'public', 'resource', `${id}.html`);
          if (fs.existsSync(targetHtml)) {
            res.setHeader('Content-Type', 'text/html; charset=utf-8');
            res.end(fs.readFileSync(targetHtml, 'utf8'));
            return;
          }
        }

        // 7. 匹配 /category/:id (Clean URL 无后缀直出)
        if (urlPath.startsWith('/category/')) {
          const id = urlPath.replace(/^\/category\//, '').replace(/\.html$/, '');
          const targetHtml = path.resolve(__dirname, 'public', 'category', `${id}.html`);
          if (fs.existsSync(targetHtml)) {
            res.setHeader('Content-Type', 'text/html; charset=utf-8');
            res.end(fs.readFileSync(targetHtml, 'utf8'));
            return;
          }
        }

        // 8. 匹配 /english (若检测为搜索引擎爬虫或 static=1，直出纯静态 SEO 落地页；普通用户则放行给 SPA 前端路由)
        if (urlPath === '/english') {
          const ua = (req.headers['user-agent'] || '').toLowerCase();
          const isCrawler = /bot|spider|crawl|slurp|curl|wget|mediapartners|python|facebookexternalhit|twitterbot/i.test(ua);
          const hasStaticQuery = req.url.includes('static=1');
          if (isCrawler || hasStaticQuery) {
            const targetHtml = path.resolve(__dirname, 'public', 'english.html');
            if (fs.existsSync(targetHtml)) {
              res.setHeader('Content-Type', 'text/html; charset=utf-8');
              res.end(fs.readFileSync(targetHtml, 'utf8'));
              return;
            }
          }
        }

        next();
      });
    },
    transformIndexHtml(html, ctx) {
      let reqUrl = ctx.originalUrl || ctx.path || '/';
      const urlPath = reqUrl.split('?')[0];
      const query = reqUrl.includes('?') ? '?' + reqUrl.split('?')[1] : '';
      let cleanPath = urlPath;
      if (cleanPath === '/index.html' || cleanPath === 'index.html' || cleanPath === '') {
        cleanPath = '/';
      } else if (cleanPath.startsWith('/resource/') || cleanPath.startsWith('/category/') || cleanPath === '/english.html') {
        cleanPath = cleanPath.replace(/\.html$/, '');
      }
      const canonicalUrl = cleanPath === '/' ? 'https://www.wangpan8.com/' : `https://www.wangpan8.com${cleanPath}${query}`;
      return html.replace(
        /<link rel="canonical" href="[^"]*"/,
        `<link rel="canonical" href="${canonicalUrl}"`
      );
    },
  };
}

export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss(), seoCleanUrlPlugin()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      allowedHosts: true as const,
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modifyâfile watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
