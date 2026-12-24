import React, { useEffect, useState } from 'react';
import { HAS_ADSENSE } from './AdSenseAd';

const STORAGE_KEY = 'wangpan8_cookie_consent';

export const CookieConsent: React.FC = () => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!HAS_ADSENSE) return;
    try {
      if (!localStorage.getItem(STORAGE_KEY)) setVisible(true);
    } catch {
      // 隐私模式下忽略
    }
  }, []);

  const decide = (choice: 'accepted' | 'declined') => {
    try {
      localStorage.setItem(STORAGE_KEY, choice);
    } catch {
      // 忽略
    }
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-label="Cookie 与广告偏好提示"
      className="fixed bottom-4 left-1/2 -translate-x-1/2 z-[90] w-[calc(100%-2rem)] max-w-2xl rounded-xl border border-slate-200 dark:border-slate-700 bg-white/95 dark:bg-slate-900/95 backdrop-blur shadow-xl p-4 sm:p-5 text-xs sm:text-sm text-slate-700 dark:text-slate-200"
    >
      <p className="leading-relaxed">
        本站使用 Cookie 以改善浏览体验，并通过 Google AdSense 展示广告（可能使用第三方 Cookie 提供个性化广告）。
        继续浏览即表示您已知悉，详情请阅读
        <a href="/privacy.html" target="_blank" rel="noopener noreferrer" className="text-blue-600 dark:text-blue-400 hover:underline mx-1 font-medium">
          隐私政策
        </a>
        与
        <a href="/cookie.html" target="_blank" rel="noopener noreferrer" className="text-blue-600 dark:text-blue-400 hover:underline mx-1 font-medium">
          Cookie 政策
        </a>
        。您可随时在
        <a href="https://adssettings.google.com/" target="_blank" rel="noopener noreferrer" className="text-blue-600 dark:text-blue-400 hover:underline mx-1">
          Google 广告设置
        </a>
        中管理个性化广告偏好。
      </p>
      <div className="mt-3 flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={() => decide('declined')}
          className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer transition-colors"
        >
          仅必要 Cookie
        </button>
        <button
          type="button"
          onClick={() => decide('accepted')}
          className="px-4 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold cursor-pointer transition-colors"
        >
          知道了
        </button>
      </div>
    </div>
  );
};
