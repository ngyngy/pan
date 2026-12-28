import React, { useMemo, useState } from 'react';
import {
  ArrowLeft, Search, Copy, Check, ExternalLink, ChevronDown, ChevronRight,
  BookOpen, GraduationCap, Sparkles, Layers
} from 'lucide-react';
import { ResourceItem } from '../types';
import { getK12Categories, K12CategoryWithResources, K12StageType } from '../data/k12Categories';
import { getResourceHtmlLandingUrl } from '../utils/shareUtils';
import { AdSenseAd, ADS_CONFIG } from './AdSenseAd';

interface K12LearningHubProps {
  resources: ResourceItem[];
  onSelectResource: (resource: ResourceItem) => void;
  onBackToHome: () => void;
  onCopySuccess: (msg: string) => void;
}

const STAGE_TABS: Array<{ id: K12StageType; label: string }> = [
  { id: 'all', label: '全部 30 类' },
  { id: 'primary', label: '小学' },
  { id: 'junior', label: '初中' },
  { id: 'senior', label: '高中' },
  { id: 'all', label: '综合拓展' },
];

const STAGE_LABEL: Record<string, string> = {
  primary: '小学阶段',
  junior: '初中阶段',
  senior: '高中阶段',
  all: '跨学科 / 拓展',
};

export const K12LearningHub: React.FC<K12LearningHubProps> = ({
  resources,
  onSelectResource,
  onBackToHome,
  onCopySuccess,
}) => {
  const [stageFilter, setStageFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const categories = useMemo(() => getK12Categories(resources), [resources]);

  const stats = useMemo(() => {
    const total = categories.reduce((s, c) => s + c.items.length, 0);
    const unique = new Set(categories.flatMap(c => c.items.map(i => i.id))).size;
    return { categories: categories.length, total, unique };
  }, [categories]);

  const visibleCategories = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return categories
      .filter(cat => stageFilter === 'all' || (stageFilter === '综合拓展' ? cat.stage === 'all' : cat.stage === stageFilter))
      .map(cat => {
        if (!q) return cat;
        const catHit = (cat.name + ' ' + cat.description).toLowerCase().includes(q);
        const items = catHit ? cat.items : cat.items.filter(item =>
          [item.title, item.description || '', ...(item.tags || [])].join(' ').toLowerCase().includes(q)
        );
        return items.length > 0 ? { ...cat, items } : null;
      })
      .filter((c): c is K12CategoryWithResources => Boolean(c));
  }, [categories, stageFilter, searchQuery]);

  const handleCopy = async (item: ResourceItem) => {
    const url = getResourceHtmlLandingUrl(item.id);
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(item.id);
      onCopySuccess(`已复制资源链接：${item.title.slice(0, 24)}`);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      onCopySuccess('复制失败，请手动打开资源页复制');
    }
  };

  return (
    <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 lg:px-8 py-5 sm:py-7 space-y-5">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-blue-600 via-indigo-600 to-violet-600 text-white p-5 sm:p-8 shadow-lg">
        <div className="relative z-10">
          <button
            onClick={onBackToHome}
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-white/90 hover:text-white bg-white/15 hover:bg-white/25 px-3 py-1.5 rounded-lg transition mb-4 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" /> 返回资源大厅
          </button>
          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-xl bg-white/20 shrink-0">
              <GraduationCap className="w-6 h-6 sm:w-7 sm:h-7" />
            </div>
            <div>
              <h1 className="text-xl sm:text-3xl font-extrabold tracking-tight">
                中小学学习资源 · 30 大类精选
              </h1>
              <p className="text-xs sm:text-sm text-blue-100 mt-2 max-w-3xl leading-relaxed">
                小学、初中、高中全覆盖：同步教辅、名校试题、中考高考真题、原版教材与名师体系一站式整理。
                每类附简短推荐语与站内资源直链，点开即可查看并一键转存。
              </p>
              <div className="flex flex-wrap items-center gap-2 mt-4 text-xs font-semibold">
                <span className="px-2.5 py-1 rounded-full bg-white/20">{stats.categories} 个大类</span>
                <span className="px-2.5 py-1 rounded-full bg-white/20">{stats.total} 条精选记录</span>
                <span className="px-2.5 py-1 rounded-full bg-white/20">{stats.unique} 个独立资源</span>
                <span className="px-2.5 py-1 rounded-full bg-white/10 text-blue-100">同一资源可在多个分类复用</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <AdSenseAd slot={ADS_CONFIG.slots.category} label="广告 · 中小学专题" />

      {/* Filter bar */}
      <section className="bg-white dark:bg-neutral-900 rounded-xl border border-neutral-200 dark:border-neutral-800 p-3 sm:p-4 flex flex-col lg:flex-row lg:items-center gap-3">
        <div className="flex flex-wrap gap-1.5">
          {STAGE_TABS.map((tab, idx) => (
            <button
              key={idx}
              onClick={() => setStageFilter(tab.label)}
              className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition cursor-pointer ${
                stageFilter === tab.label
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 hover:bg-blue-50 dark:hover:bg-blue-950/50'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
          <input
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="搜索分类或资源名，如：中考真题、奥数、新概念…"
            className="w-full pl-9 pr-3 py-2 rounded-lg text-xs sm:text-sm bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 focus:outline-none focus:ring-2 focus:ring-blue-500/40"
          />
        </div>
        <button
          onClick={() => setCollapsed(collapsed['__all'] ? {} : { __all: true })}
          className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline shrink-0 cursor-pointer"
        >
          {collapsed['__all'] ? '展开全部分类' : '收起全部分类'}
        </button>
      </section>

      {/* Categories */}
      <div className="space-y-4">
        {visibleCategories.length === 0 && (
          <div className="text-center py-12 text-neutral-500 text-sm">没有找到匹配的资源，换个关键词试试。</div>
        )}
        {visibleCategories.map(cat => {
          const isCollapsed = collapsed['__all'] ? !collapsed[cat.id] : Boolean(collapsed[cat.id]);
          return (
            <section
              key={cat.id}
              id={cat.id}
              className="bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 overflow-hidden shadow-xs"
            >
              <button
                onClick={() => setCollapsed(prev => ({ ...prev, [cat.id]: !Boolean(prev[cat.id]), __all: false }))}
                className="w-full text-left p-4 sm:p-5 flex items-start gap-3 hover:bg-neutral-50 dark:hover:bg-neutral-800/50 transition cursor-pointer"
              >
                <span className={`shrink-0 inline-flex items-center justify-center w-8 h-8 rounded-xl text-sm font-extrabold border ${cat.badgeColor}`}>
                  {String(cat.num).padStart(2, '0')}
                </span>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-sm sm:text-lg font-bold text-neutral-900 dark:text-neutral-100">
                      {cat.name}
                    </h2>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full border font-semibold ${cat.badgeColor}`}>
                      {STAGE_LABEL[cat.stage]}
                    </span>
                    <span className="text-[11px] text-neutral-400">{cat.items.length} 条资源</span>
                  </div>
                  <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 mt-1.5 leading-relaxed">
                    {cat.description}
                  </p>
                </div>
                {isCollapsed ? (
                  <ChevronRight className="w-5 h-5 text-neutral-400 shrink-0 mt-1" />
                ) : (
                  <ChevronDown className="w-5 h-5 text-neutral-400 shrink-0 mt-1" />
                )}
              </button>

              {!isCollapsed && (
                <div className="border-t border-neutral-100 dark:border-neutral-800 px-3 sm:px-5 py-3 space-y-1.5">
                  {cat.items.map((item, idx) => (
                    <div
                      key={`${cat.id}-${item.id}`}
                      className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-3 py-2 px-2 rounded-lg hover:bg-neutral-50 dark:hover:bg-neutral-800/60"
                    >
                      <span className="text-[11px] font-bold text-neutral-400 w-6 shrink-0">{idx + 1}.</span>
                      <button
                        onClick={() => onSelectResource(item)}
                        className="flex-1 text-left text-xs sm:text-sm font-medium text-neutral-800 dark:text-neutral-200 hover:text-blue-600 dark:hover:text-blue-400 cursor-pointer break-words"
                      >
                        {item.title}
                      </button>
                      <div className="flex items-center gap-1.5 pl-7 sm:pl-0 shrink-0">
                        <a
                          href={getResourceHtmlLandingUrl(item.id)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/40 hover:bg-blue-100 dark:hover:bg-blue-900/50 px-2.5 py-1 rounded-lg"
                        >
                          <ExternalLink className="w-3 h-3" /> 资源页
                        </a>
                        <button
                          onClick={() => handleCopy(item)}
                          title="复制资源页链接"
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-neutral-600 dark:text-neutral-300 bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 px-2.5 py-1 rounded-lg cursor-pointer"
                        >
                          {copiedId === item.id ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                          复制
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          );
        })}
      </div>

      <div className="bg-white dark:bg-neutral-900 rounded-xl border border-neutral-200 dark:border-neutral-800 p-4 text-xs text-neutral-500 dark:text-neutral-400 flex flex-wrap items-center gap-2">
        <Layers className="w-4 h-4 text-blue-500" />
        <span>本专题按「小学 → 初中 → 高中 → 综合拓展」编排，部分通用资料在多类重复出现，方便按主题查找。</span>
        <BookOpen className="w-4 h-4 text-emerald-500 ml-auto hidden sm:block" />
        <Sparkles className="w-4 h-4 text-amber-500 hidden sm:block" />
      </div>

      <AdSenseAd slot={ADS_CONFIG.slots.footerBanner} label="广告" />
    </main>
  );
};
