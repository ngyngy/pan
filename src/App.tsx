import React, { useState, useEffect, useMemo } from 'react';
import { Header } from './components/Header';
import { TopSearchBar } from './components/TopSearchBar';
import { TopShowcase } from './components/TopShowcase';
import { SubsitesBar } from './components/SubsitesBar';
import { FolderDirectoryView } from './components/FolderDirectoryView';
import { ResourceDetailModal } from './components/ResourceDetailModal';
import { SubsitesPortalModal } from './components/SubsitesPortalModal';
import { QQGroupModal } from './components/QQGroupModal';
import { FeedbackModal } from './components/FeedbackModal';
import { HotRankModal } from './components/HotRankModal';
import { Footer } from './components/Footer';
import { AdSenseAd, ADS_CONFIG, HAS_ADSENSE, ensureAdsenseLoader } from './components/AdSenseAd';
import { CookieConsent } from './components/CookieConsent';
import { ToastContainer, ToastMessage } from './components/Toast';
import { EnglishLearningHub } from './components/EnglishLearningHub';
import { K12LearningHub } from './components/K12LearningHub';
import { INITIAL_RESOURCES } from './data/resources';
import { ResourceItem, FilterState, SubSiteCategory, DriveType, MainFolderCategoryKey } from './types';
import { getResourceHtmlLandingUrl, generateTwitterPostText } from './utils/shareUtils';
import { syncCanonicalTag } from './utils/canonical';

export default function App() {
  // Dark mode state
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('ngy_dark_mode');
      if (saved !== null) return saved === 'true';
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    return false;
  });

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('ngy_dark_mode', String(darkMode));
  }, [darkMode]);

  // 仅在配置了 AdSense 发布商 ID 时加载主脚本
  useEffect(() => {
    if (HAS_ADSENSE) ensureAdsenseLoader();
  }, []);

  // Main data list
  const [resources, setResources] = useState<ResourceItem[]>(INITIAL_RESOURCES);

  // View mode: 'home' | 'english' | 'k12'
  const [currentView, setCurrentView] = useState<'home' | 'english' | 'k12'>(() => {
    if (typeof window !== 'undefined') {
      const path = window.location.pathname;
      const search = window.location.search;
      if (path === '/english' || path.startsWith('/english/') || search.includes('page=english') || search.includes('tab=english')) {
        return 'english';
      }
      if (path === '/k12' || path.startsWith('/k12/') || search.includes('page=k12') || search.includes('tab=k12')) {
        return 'k12';
      }
    }
    return 'home';
  });

  const handleOpenEnglishHub = () => {
    setCurrentView('english');
    if (typeof window !== 'undefined') {
      window.history.pushState({}, '', '/english');
      syncCanonicalTag('/english');
      document.title = '英语学习全体系资源精选（14大门类汇总） - 网盘吧 (www.wangpan8.com)';
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleOpenK12Hub = () => {
    setCurrentView('k12');
    if (typeof window !== 'undefined') {
      window.history.pushState({}, '', '/k12');
      syncCanonicalTag('/k12');
      document.title = '中小学学习资源30大类精选（小学·初中·高中） - 网盘吧 (www.wangpan8.com)';
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleBackToHome = () => {
    setCurrentView('home');
    if (typeof window !== 'undefined') {
      window.history.pushState({}, '', '/');
      syncCanonicalTag('/');
      document.title = '网盘吧 - www.wangpan8.com | 极简高效的夸克·百度·UC·迅雷网盘资源搜索与聚合平台';
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // Filter state with Folder Directory Navigation
  const [filters, setFilters] = useState<FilterState>({
    searchQuery: '',
    selectedDrive: 'all',
    selectedSubsite: 'all',
    sortBy: 'latest',
    qualityFilter: '',
    hasExtractCode: 'all',
    onlyFeatured: false,
    onlyCollection: false,
    activeMainFolder: null,
    activeSubFolder: null
  });

  // Modal states
  const [selectedResource, setSelectedResource] = useState<ResourceItem | null>(null);
  const [showSubsitesModal, setShowSubsitesModal] = useState<boolean>(false);
  const [showQQGroupModal, setShowQQGroupModal] = useState<boolean>(false);
  const [showFeedbackModal, setShowFeedbackModal] = useState<boolean>(false);
  const [targetFeedbackResource, setTargetFeedbackResource] = useState<ResourceItem | null>(null);
  const [showHotRankModal, setShowHotRankModal] = useState<boolean>(false);

  // 识别来自 SEO/GEO 独立页或外部长链直达的资源 ID，自动弹出详情弹窗
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const searchParams = new URLSearchParams(window.location.search);
      const targetId = searchParams.get('id') || searchParams.get('r');
      if (targetId) {
        const found = resources.find((r) => r.id === targetId);
        if (found) {
          setSelectedResource(found);
        }
      }
    }
  }, [resources]);

  // 保持权威主域名 Canonical 规范化同步（多域名绑定专属 SEO 优化）
  // 无论通过哪个绑定域名访问，均规范化指定 https://www.wangpan8.com/current page path
  useEffect(() => {
    if (selectedResource) {
      syncCanonicalTag(`/resource/${selectedResource.id}`);
      const currentUrl = new URL(window.location.href);
      if (currentUrl.searchParams.get('r') !== selectedResource.id && currentUrl.searchParams.get('id') !== selectedResource.id) {
        currentUrl.searchParams.set('r', selectedResource.id);
        window.history.replaceState({}, '', currentUrl.pathname + currentUrl.search);
      }
    } else {
      const currentUrl = new URL(window.location.href);
      if (currentUrl.searchParams.has('r') || currentUrl.searchParams.has('id')) {
        currentUrl.searchParams.delete('r');
        currentUrl.searchParams.delete('id');
        window.history.replaceState({}, '', currentUrl.pathname + (currentUrl.search ? currentUrl.search : ''));
      }
      syncCanonicalTag();
    }
  }, [selectedResource]);

  // 监听浏览器路由与状态变化，实时校准 canonical 链接指向主域名
  useEffect(() => {
    syncCanonicalTag();
    const handlePopState = () => {
      syncCanonicalTag();
      const path = window.location.pathname;
      const search = window.location.search;
      if (path === '/english' || path.startsWith('/english/') || search.includes('page=english') || search.includes('tab=english')) {
        setCurrentView('english');
        document.title = '英语学习全体系资源精选（14大门类汇总） - 网盘吧 (www.wangpan8.com)';
      } else if (path === '/k12' || path.startsWith('/k12/') || search.includes('page=k12') || search.includes('tab=k12')) {
        setCurrentView('k12');
        document.title = '中小学学习资源30大类精选（小学·初中·高中） - 网盘吧 (www.wangpan8.com)';
      } else {
        setCurrentView('home');
        document.title = '网盘吧 - www.wangpan8.com | 极简高效的夸克·百度·UC·迅雷网盘资源搜索与聚合平台';
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Toast system
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const addToast = (type: 'success' | 'error' | 'info', text: string) => {
    const id = Date.now().toString() + Math.random().toString(36).substring(2, 5);
    setToasts((prev) => [...prev, { id, type, text }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Subsite resource counts
  const resourceCounts = useMemo(() => {
    const counts: Record<string, number> = { all: resources.length };
    resources.forEach((r) => {
      counts[r.subsiteId] = (counts[r.subsiteId] || 0) + 1;
    });
    return counts;
  }, [resources]);

  // Filtered Count for TopSearchBar
  const filteredCount = useMemo(() => {
    let list = resources;
    if (filters.selectedDrive !== 'all') {
      list = list.filter((r) => r.driveType === filters.selectedDrive);
    }
    if (filters.searchQuery.trim()) {
      const q = filters.searchQuery.toLowerCase().trim();
      list = list.filter(
        (r) =>
          r.title.toLowerCase().includes(q) ||
          (r.description && r.description.toLowerCase().includes(q)) ||
          r.tags.some((t) => t.toLowerCase().includes(q))
      );
    }
    return list.length;
  }, [resources, filters.selectedDrive, filters.searchQuery]);

  // Handlers
  const handleFilterChange = (partial: Partial<FilterState>) => {
    setFilters((prev) => ({ ...prev, ...partial }));
  };

  const handleResetFilters = () => {
    if (currentView === 'english' || currentView === 'k12') {
      handleBackToHome();
    }
    setFilters({
      searchQuery: '',
      selectedDrive: 'all',
      selectedSubsite: 'all',
      sortBy: 'latest',
      qualityFilter: '',
      hasExtractCode: 'all',
      onlyFeatured: false,
      onlyCollection: false,
      activeMainFolder: null,
      activeSubFolder: null
    });
    addToast('info', '已重置全部筛选');
  };

  const handleNavigateFolder = (mainKey: MainFolderCategoryKey | null, subId: string | null) => {
    setFilters((prev) => ({
      ...prev,
      activeMainFolder: mainKey,
      activeSubFolder: subId
    }));
  };

  const handleSelectSubsite = (sub: SubSiteCategory) => {
    let targetMain: MainFolderCategoryKey | null = null;
    let targetSub: string | null = null;

    if (sub === 'dy') {
      targetMain = 'video';
    } else if (sub === 'xuexi') {
      targetMain = 'education';
    } else if (sub === 'tianya') {
      targetMain = 'books';
    } else if (sub === 'gxs') {
      targetMain = 'video';
      targetSub = 'variety_doc';
    } else if (sub === 'btczy') {
      targetMain = 'crypto';
      targetSub = 'btc_books';
    } else if (sub === 'yidong') {
      targetMain = 'yidong';
      targetSub = 'yidong_bundle';
    } else if (sub === 'youxi') {
      targetMain = 'games';
      targetSub = null;
    } else {
      targetMain = null;
      targetSub = null;
    }

    setFilters((prev) => ({
      ...prev,
      selectedSubsite: sub,
      activeMainFolder: targetMain,
      activeSubFolder: targetSub
    }));
  };

  const handleCopyLink = (resource: ResourceItem, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const landingUrl = getResourceHtmlLandingUrl(resource.id, true);
    const text = resource.extractCode
      ? `【${resource.title}】\n本站免封专页（推特发帖发此链接）：${landingUrl}\n夸克网盘链接：${resource.driveUrl}\n提取口令：${resource.extractCode}`
      : `【${resource.title}】\n本站免封专页（推特发帖发此链接）：${landingUrl}\n网盘链接：${resource.driveUrl}`;
    
    navigator.clipboard.writeText(text);
    setCopiedId(resource.id);
    addToast('success', `已复制《${resource.title.slice(0, 16)}...》分享信息（含本站推特免封专属链接）！`);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleCopyTwitterPost = (resource: ResourceItem, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const text = generateTwitterPostText(resource, true);
    navigator.clipboard.writeText(text);
    setCopiedId(resource.id);
    addToast('success', `已复制《${resource.title.slice(0, 16)}...》推特防封文案（带独立专页与口令）！`);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleReportIssue = (resource: ResourceItem) => {
    setTargetFeedbackResource(resource);
    setSelectedResource(null);
    setShowFeedbackModal(true);
  };

  const handleTopShowcaseViewMore = (type: 'featured' | 'latest' | 'collection') => {
    if (type === 'featured') {
      setFilters((prev) => ({ ...prev, activeMainFolder: null, activeSubFolder: null, onlyFeatured: true, onlyCollection: false, searchQuery: '' }));
    } else if (type === 'latest') {
      setFilters((prev) => ({ ...prev, activeMainFolder: null, activeSubFolder: null, sortBy: 'latest', onlyFeatured: false, onlyCollection: false, searchQuery: '' }));
    } else if (type === 'collection') {
      setFilters((prev) => ({ ...prev, activeMainFolder: null, activeSubFolder: null, onlyCollection: true, onlyFeatured: false, searchQuery: '' }));
    }
    document.getElementById('main-folder-directory')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100 flex flex-col font-sans transition-colors selection:bg-emerald-600 selection:text-white">
      {/* Top Navbar with Integrated Search Bar */}
      <Header
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode(!darkMode)}
        onOpenHotRank={() => setShowHotRankModal(true)}
        onOpenSubsitesPortal={() => setShowSubsitesModal(true)}
        onOpenQQGroup={() => setShowQQGroupModal(true)}
        onResetToHome={handleBackToHome}
        searchQuery={filters.searchQuery}
        onSearchChange={(q) => handleFilterChange({ searchQuery: q })}
        selectedDrive={filters.selectedDrive}
        onSelectDrive={(d) => handleFilterChange({ selectedDrive: d })}
        totalCount={resources.length}
        filteredCount={filteredCount}
        isEnglishHubActive={currentView === 'english'}
        onOpenEnglishHub={handleOpenEnglishHub}
        isK12HubActive={currentView === 'k12'}
        onOpenK12Hub={handleOpenK12Hub}
      />

      {/* Main View: English/K12 Learning Hub or Home Directory */}
      {currentView === 'k12' ? (
        <K12LearningHub
          resources={resources}
          onSelectResource={setSelectedResource}
          onBackToHome={handleBackToHome}
          onCopySuccess={(msg) => addToast('success', msg)}
        />
      ) : currentView === 'english' ? (
        <EnglishLearningHub
          resources={resources}
          onSelectResource={setSelectedResource}
          onBackToHome={handleBackToHome}
          onCopySuccess={(msg) => addToast('success', msg)}
        />
      ) : (
        /* Main Container */
        <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 lg:px-8 pt-3 sm:pt-4 pb-4 sm:pb-6 space-y-4 sm:space-y-5">
          {/* 1. Top Sub-Sites Fast Portal Bar (点击整个卡片直达对应分站) */}
          <SubsitesBar
            resourceCounts={resourceCounts}
          />

          {/* 3. Core Main Feature: 6 Big Directory Tree with In-Page Expansion (用户指定六大类单列树形展示，直接本页展开) */}
          <div id="main-folder-directory" className="scroll-mt-4">
            <FolderDirectoryView
              resources={resources}
              onSelectResource={setSelectedResource}
              onCopyLink={handleCopyLink}
              onCopyTwitterPost={handleCopyTwitterPost}
              copiedId={copiedId}
              activeMainFolder={filters.activeMainFolder || null}
              activeSubFolder={filters.activeSubFolder || null}
              onNavigateFolder={handleNavigateFolder}
              selectedDrive={filters.selectedDrive}
              onSelectDrive={(d) => handleFilterChange({ selectedDrive: d })}
              searchQuery={filters.searchQuery}
              onSearchChange={(q) => handleFilterChange({ searchQuery: q })}
            />
          </div>

          {/* 4. Bottom Showcase Section: 精选优质网盘资源 / 最新收录上线 / 经典大合集精选 */}
          <div className="pt-5 border-t border-neutral-200/80 dark:border-neutral-800 space-y-3">
            <div className="flex items-center justify-between px-1">
              <div>
                <h2 className="text-base sm:text-lg font-bold text-neutral-900 dark:text-neutral-100 flex items-center gap-2">
                  <span>🔥 精选合集与最新收录推荐</span>
                </h2>
                <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
                  实时聚合全网热门高分资源、4K原盘与名家大师课
                </p>
              </div>
            </div>

            <TopShowcase
              resources={resources}
              onSelectResource={setSelectedResource}
              onViewMore={handleTopShowcaseViewMore}
            />
          </div>

          {/* 分类 / 专题视图广告（未配置发布商 ID 时不渲染） */}
          <AdSenseAd slot={ADS_CONFIG.slots.category} label="广告 · 分类专题" />
        </main>
      )}

      {/* Footer */}
      <Footer
        onOpenSubsitesPortal={() => setShowSubsitesModal(true)}
        onOpenFeedback={() => {
          setTargetFeedbackResource(null);
          setShowFeedbackModal(true);
        }}
        onSearchKeyword={(kw) => {
          if (currentView === 'english' || currentView === 'k12') {
            handleBackToHome();
          }
          handleFilterChange({ searchQuery: kw, activeMainFolder: null, activeSubFolder: null });
        }}
        onOpenEnglishHub={handleOpenEnglishHub}
        onOpenK12Hub={handleOpenK12Hub}
      />

      {/* Modals */}
      <ResourceDetailModal
        resource={selectedResource}
        onClose={() => setSelectedResource(null)}
        onCopyLink={handleCopyLink}
        onReportIssue={handleReportIssue}
      />

      <SubsitesPortalModal
        isOpen={showSubsitesModal}
        onClose={() => setShowSubsitesModal(false)}
        onFilterBySubsite={handleSelectSubsite}
      />

      <QQGroupModal
        isOpen={showQQGroupModal}
        onClose={() => setShowQQGroupModal(false)}
        onCopySuccess={(msg) => addToast('success', msg)}
      />

      <FeedbackModal
        isOpen={showFeedbackModal}
        onClose={() => setShowFeedbackModal(false)}
        targetResource={targetFeedbackResource}
        onSubmitSuccess={(msg) => addToast('success', msg)}
      />

      <HotRankModal
        isOpen={showHotRankModal}
        onClose={() => setShowHotRankModal(false)}
        resources={resources}
        onSelectResource={setSelectedResource}
      />

      {/* Toast Notifications */}
      <ToastContainer toasts={toasts} onDismiss={removeToast} />

      {/* Cookie 与广告偏好提示 */}
      <CookieConsent />
    </div>
  );
}
