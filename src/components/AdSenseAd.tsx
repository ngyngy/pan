import React, { useEffect, useRef } from 'react';
import adsConfig from '../../adsense.config.json';

const PUBLISHER_ID = (adsConfig.publisherId || '').trim();

declare global {
  interface Window {
    adsbygoogle?: Array<Record<string, unknown>>;
    __wangpan8AdsenseLoaded?: boolean;
  }
}

/** 仅在配置了发布商 ID 后加载一次 AdSense 主脚本 */
export function ensureAdsenseLoader(): boolean {
  if (!PUBLISHER_ID || typeof document === 'undefined') return false;
  if (window.__wangpan8AdsenseLoaded) return true;
  const src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-${PUBLISHER_ID}`;
  // 首页与 SEO 静态页已在 <head> 静态直出主脚本，避免重复插入
  if (document.querySelector(`script[src*="adsbygoogle.js"][src*="ca-pub-${PUBLISHER_ID}"]`)) {
    window.__wangpan8AdsenseLoaded = true;
    return true;
  }
  window.__wangpan8AdsenseLoaded = true;
  const script = document.createElement('script');
  script.async = true;
  script.crossOrigin = 'anonymous';
  script.src = src;
  document.head.appendChild(script);
  return true;
}

interface AdSenseAdProps {
  slot: string;
  format?: string;
  fullWidthResponsive?: boolean;
  className?: string;
  label?: string;
}

/**
 * 通用 AdSense 广告位。
 * 未配置 publisherId 或 slot 时返回 null（不占位、不请求脚本）。
 */
export const AdSenseAd: React.FC<AdSenseAdProps> = ({
  slot,
  format = 'auto',
  fullWidthResponsive = true,
  className = '',
  label = '广告',
}) => {
  const insRef = useRef<HTMLModElement | null>(null);
  const pushedRef = useRef(false);
  const enabled = Boolean(PUBLISHER_ID && slot && slot.trim());

  useEffect(() => {
    if (!enabled) return;
    ensureAdsenseLoader();
    if (pushedRef.current) return;
    pushedRef.current = true;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      // AdSense 脚本尚未就绪时忽略，避免影响页面渲染
    }
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div className={`my-4 w-full ${className}`} role="complementary" aria-label={label}>
      <div className="text-[10px] text-neutral-400 dark:text-neutral-500 text-center mb-1 select-none">
        {label}
      </div>
      <ins
        ref={insRef}
        className="adsbygoogle block w-full"
        style={{ display: 'block' }}
        data-ad-client={`ca-pub-${PUBLISHER_ID}`}
        data-ad-slot={slot.trim()}
        data-ad-format={format}
        data-full-width-responsive={fullWidthResponsive ? 'true' : 'false'}
      />
    </div>
  );
};

export const ADS_CONFIG = adsConfig;
export const HAS_ADSENSE = Boolean(PUBLISHER_ID);
