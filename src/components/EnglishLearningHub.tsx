import React, { useState, useMemo, useRef } from 'react';
import { AdSenseAd, ADS_CONFIG } from './AdSenseAd';
import { 
  ArrowLeft, 
  Search, 
  Copy, 
  Check, 
  ExternalLink, 
  Share2, 
  LayoutGrid, 
  List, 
  Baby, 
  Globe, 
  Sparkles, 
  Mic, 
  Headphones, 
  BookOpen, 
  FileText, 
  GraduationCap, 
  Award, 
  BookOpenCheck, 
  CheckSquare, 
  Target, 
  Library, 
  Film,
  Download,
  Info,
  ChevronRight,
  ShieldCheck,
  CheckCircle2
} from 'lucide-react';
import { ResourceItem, DriveType } from '../types';
import { 
  ENGLISH_CATEGORIES_DATA, 
  getEnglishCategories, 
  generateEnglishExportContent,
  ExportFormatType,
  EnglishCategoryWithResources 
} from '../data/englishCategories';
import { getResourceHtmlLandingUrl } from '../utils/shareUtils';

interface EnglishLearningHubProps {
  resources: ResourceItem[];
  onSelectResource: (resource: ResourceItem) => void;
  onBackToHome: () => void;
  onCopySuccess: (msg: string) => void;
}

// 映射分类图标组件
const ICON_MAP: Record<string, React.FC<{ className?: string }>> = {
  Baby,
  Globe,
  Sparkles,
  Mic,
  Headphones,
  BookOpen,
  FileText,
  GraduationCap,
  Award,
  BookOpenCheck,
  CheckSquare,
  Target,
  Library,
  Film
};

export const EnglishLearningHub: React.FC<EnglishLearningHubProps> = ({
  resources,
  onSelectResource,
  onBackToHome,
  onCopySuccess
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDrive, setSelectedDrive] = useState<DriveType>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [activeCategoryId, setActiveCategoryId] = useState<string>('all');
  
  // 导出弹窗状态
  const [showExportModal, setShowExportModal] = useState(false);
  const [exportFormat, setExportFormat] = useState<ExportFormatType>('wechat');
  const [copiedSectionId, setCopiedSectionId] = useState<string | null>(null);

  // 解析并映射 14 个大类的资源集合
  const allCategories = useMemo(() => {
    return getEnglishCategories(resources);
  }, [resources]);

  // 根据搜索和网盘渠道实时过滤
  const filteredCategories = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return allCategories.map(cat => {
      let filteredItems = cat.items;

      if (selectedDrive !== 'all') {
        filteredItems = filteredItems.filter(item => item.driveType === selectedDrive);
      }

      if (q) {
        filteredItems = filteredItems.filter(item => {
          const text = [
            item.title,
            item.description || '',
            item.categoryName || '',
            ...(item.tags || [])
          ].join(' ').toLowerCase();
          return text.includes(q);
        });
      }

      return {
        ...cat,
        items: filteredItems
      };
    }).filter(cat => activeCategoryId === 'all' || cat.id === activeCategoryId);
  }, [allCategories, searchQuery, selectedDrive, activeCategoryId]);

  // 统计资源总数
  const totalEnglishResourcesCount = useMemo(() => {
    const set = new Set<string>();
    allCategories.forEach(cat => cat.items.forEach(i => set.add(i.id)));
    return set.size;
  }, [allCategories]);

  const currentDisplayCount = useMemo(() => {
    return filteredCategories.reduce((acc, cat) => acc + cat.items.length, 0);
  }, [filteredCategories]);

  // 复制文本辅助函数
  const handleCopyText = (text: string, successMsg: string) => {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(() => {
        onCopySuccess(successMsg);
      }).catch(() => fallbackCopy(text, successMsg));
    } else {
      fallbackCopy(text, successMsg);
    }
  };

  const fallbackCopy = (text: string, successMsg: string) => {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      onCopySuccess(successMsg);
    } catch {
      onCopySuccess('复制失败，请手动长按复制');
    }
    document.body.removeChild(ta);
  };

  // 复制某一分类的全部内容
  const handleCopyCategory = (cat: EnglishCategoryWithResources) => {
    let text = `【${cat.name}】（共 ${cat.items.length} 套资源）\n简介：${cat.description}\n\n`;
    cat.items.forEach((item, idx) => {
      const code = item.extractCode ? ` (提取码: ${item.extractCode})` : '';
      text += `${idx + 1}. ${item.title}\n网盘：${item.driveName} | 链接：${item.driveUrl}${code}\n防封专页：https://www.wangpan8.com/resource/${item.id}\n\n`;
    });
    handleCopyText(text, `已复制「${cat.name}」全部资源链接！`);
    setCopiedSectionId(cat.id);
    setTimeout(() => setCopiedSectionId(null), 2000);
  };

  // 导出文案文本
  const exportContent = useMemo(() => {
    return generateEnglishExportContent(allCategories, exportFormat);
  }, [allCategories, exportFormat]);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 selection:bg-blue-600 selection:text-white pb-24">
      {/* 顶部面包屑与操作栏 */}
      <div className="sticky top-0 z-40 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <button
              onClick={onBackToHome}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 hover:text-blue-600 dark:hover:text-blue-400 bg-slate-100 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-blue-950/40 rounded-xl transition-all cursor-pointer shrink-0"
              title="返回网盘吧全部资源大厅"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>返回主站</span>
            </button>
            <span className="text-slate-300 dark:text-slate-700">/</span>
            <div className="flex items-center gap-1.5 truncate">
              <span className="font-extrabold text-xs sm:text-sm text-blue-600 dark:text-blue-400 shrink-0">🎓 专区</span>
              <h1 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100 truncate">
                英语学习全体系资源精选
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => setShowExportModal(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs sm:text-sm font-bold text-white bg-emerald-600 hover:bg-emerald-500 rounded-xl shadow-xs hover:shadow-md hover:shadow-emerald-500/20 transition-all cursor-pointer"
              title="一键导出适合微信公众号或防封链接的完整排版文案"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>微信/文案导出</span>
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8">
        {/* Hero 视觉展板 */}
        <div className="relative rounded-3xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-sm mb-8 bg-slate-900 text-white">
          <div className="absolute inset-0 z-0">
            <img 
              src="/src/assets/images/english_study_hero_1798017122279.jpg" 
              alt="English Learning Hub Cover"
              className="w-full h-full object-cover object-center opacity-40 dark:opacity-35 scale-105 transform hover:scale-100 transition-transform duration-700 ease-out"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/70 to-slate-900/40" />
          </div>

          <div className="relative z-10 p-6 sm:p-10 lg:p-12 max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/20 text-blue-300 text-xs font-semibold mb-4 border border-blue-400/30">
              <Sparkles className="w-3.5 h-3.5 text-blue-300" />
              <span>全网英语资源权威分类索引 · 持续更新</span>
            </div>

            <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white mb-3 leading-tight" style={{ textWrap: 'balance' }}>
              英语学习全门类资源库
            </h2>

            <p className="text-sm sm:text-base text-slate-300 leading-relaxed mb-6 max-w-2xl">
              精选收录 <strong>{totalEnglishResourcesCount}+</strong> 套权威原版教材、名师体系、口语发音、听力磨耳、四六级考研及雅思托福真题资源。涵盖 <strong>14 大精细门类</strong>，支持免密直接转存与微信防封专页一键直达！
            </p>

            {/* 核心指标统计带 */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 pt-2 border-t border-white/10 text-xs sm:text-sm">
              <div className="p-2 sm:p-3 rounded-2xl bg-white/5 backdrop-blur-xs border border-white/10">
                <div className="text-slate-400 text-[11px] mb-0.5">收录门类</div>
                <div className="text-lg sm:text-xl font-extrabold text-blue-400 tabular-nums">14 个</div>
              </div>
              <div className="p-2 sm:p-3 rounded-2xl bg-white/5 backdrop-blur-xs border border-white/10">
                <div className="text-slate-400 text-[11px] mb-0.5">优质资源合集</div>
                <div className="text-lg sm:text-xl font-extrabold text-emerald-400 tabular-nums">{totalEnglishResourcesCount}+ 套</div>
              </div>
              <div className="p-2 sm:p-3 rounded-2xl bg-white/5 backdrop-blur-xs border border-white/10">
                <div className="text-slate-400 text-[11px] mb-0.5">网盘渠道</div>
                <div className="text-lg sm:text-xl font-extrabold text-amber-400">夸克 · 百度</div>
              </div>
              <div className="p-2 sm:p-3 rounded-2xl bg-white/5 backdrop-blur-xs border border-white/10">
                <div className="text-slate-400 text-[11px] mb-0.5">防封支持</div>
                <div className="text-lg sm:text-xl font-extrabold text-sky-400">100% 独立专页</div>
              </div>
            </div>
          </div>
        </div>

        {/* 交互检索与过滤控制面板 */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 sm:p-5 border border-slate-200 dark:border-slate-800 shadow-xs mb-8">
          <div className="flex flex-col md:flex-row gap-3 sm:gap-4 items-stretch md:items-center justify-between">
            {/* 实时搜索输入框 */}
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="在英语资源中搜索：新概念、牛津、雅思、长难句、口语、老友记、词汇..."
                className="w-full pl-10 pr-4 py-2 text-xs sm:text-sm bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 placeholder:text-slate-400 outline-none focus:border-blue-500 dark:focus:border-blue-400 transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 font-bold"
                >
                  清空
                </button>
              )}
            </div>

            {/* 网盘平台选择与视图切换 */}
            <div className="flex items-center gap-2 sm:gap-3 flex-wrap justify-between md:justify-end">
              {/* 网盘渠道单选 */}
              <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl text-xs font-semibold">
                <button
                  onClick={() => setSelectedDrive('all')}
                  className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                    selectedDrive === 'all'
                      ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-400 shadow-xs'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
                  }`}
                >
                  全部
                </button>
                <button
                  onClick={() => setSelectedDrive('quark')}
                  className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                    selectedDrive === 'quark'
                      ? 'bg-white dark:bg-slate-700 text-amber-600 dark:text-amber-400 shadow-xs'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
                  }`}
                >
                  夸克网盘
                </button>
                <button
                  onClick={() => setSelectedDrive('baidu')}
                  className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                    selectedDrive === 'baidu'
                      ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-400 shadow-xs'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
                  }`}
                >
                  百度网盘
                </button>
              </div>

              {/* 视图模式切换 */}
              <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl text-xs">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-1.5 rounded-lg transition-all cursor-pointer ${
                    viewMode === 'grid'
                      ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 shadow-xs'
                      : 'text-slate-400 hover:text-slate-700'
                  }`}
                  title="卡片视图"
                >
                  <LayoutGrid className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-1.5 rounded-lg transition-all cursor-pointer ${
                    viewMode === 'list'
                      ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 shadow-xs'
                      : 'text-slate-400 hover:text-slate-700'
                  }`}
                  title="紧凑列表视图"
                >
                  <List className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* 14 大分类快速锚点导航条 */}
          <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none text-xs">
              <button
                onClick={() => setActiveCategoryId('all')}
                className={`px-3 py-1.5 rounded-xl font-bold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                  activeCategoryId === 'all'
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                全部分类 ({totalEnglishResourcesCount})
              </button>

              {allCategories.map(cat => {
                const IconComponent = ICON_MAP[cat.icon] || BookOpen;
                const isActive = activeCategoryId === cat.id;

                return (
                  <button
                    key={cat.id}
                    onClick={() => setActiveCategoryId(cat.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                      isActive
                        ? 'bg-blue-600 text-white shadow-xs'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                    }`}
                  >
                    <IconComponent className="w-3.5 h-3.5 opacity-80" />
                    <span>{cat.name}</span>
                    <span className={`text-[10px] tabular-nums ${isActive ? 'text-blue-100' : 'text-slate-400 dark:text-slate-500'}`}>
                      ({cat.items.length})
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* 结果计数提示 */}
        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-6 px-1">
          <div>
            当前显示 <strong className="text-slate-800 dark:text-slate-200 tabular-nums">{currentDisplayCount}</strong> 套英语资料
            {searchQuery && ` · 关键词 “${searchQuery}”`}
            {activeCategoryId !== 'all' && ` · 已筛选特定分类`}
          </div>
          {activeCategoryId !== 'all' && (
            <button
              onClick={() => setActiveCategoryId('all')}
              className="text-blue-600 dark:text-blue-400 hover:underline font-semibold cursor-pointer"
            >
              清除分类筛选，查看全部14大类
            </button>
          )}
        </div>

        {/* 14 大分类分块展示 */}
        <div className="space-y-10">
          {filteredCategories.map((cat, catIndex) => {
            const IconComponent = ICON_MAP[cat.icon] || BookOpen;
            if (cat.items.length === 0) return null;

            return (
              <section 
                key={cat.id} 
                id={`cat-${cat.id}`}
                className="scroll-mt-20"
              >
                {/* 门类头部卡片 */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 mb-4 shadow-xs">
                  <div className="flex items-start sm:items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/60 border border-blue-500/20 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                      <IconComponent className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-bold text-blue-600 dark:text-blue-400 tabular-nums">
                          第 {catIndex + 1} 门类
                        </span>
                        <span className="text-slate-300 dark:text-slate-700">·</span>
                        <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-slate-100">
                          {cat.name}
                        </h3>
                        <span className="text-xs text-slate-400 dark:text-slate-500 font-medium">
                          ({cat.englishName})
                        </span>
                      </div>
                      <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
                        {cat.description}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
                    <span className="text-xs text-slate-400 tabular-nums">
                      共 {cat.items.length} 套
                    </span>
                    <button
                      onClick={() => handleCopyCategory(cat)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                        copiedSectionId === cat.id
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                      }`}
                      title="复制本门类所有资源的名称与下载链接"
                    >
                      {copiedSectionId === cat.id ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>已复制本类</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5 text-slate-400" />
                          <span>复制本类</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* 资源列表呈现：Grid 卡片视图 */}
                {viewMode === 'grid' ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {cat.items.map((item, itemIdx) => {
                      const isQuark = (item.driveName || '').includes('夸克') || item.driveType === 'quark';
                      const landingUrl = getResourceHtmlLandingUrl(item.id, true);

                      return (
                        <div
                          key={item.id}
                          className="group flex flex-col justify-between bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 hover:border-blue-500/50 dark:hover:border-blue-400/50 hover:shadow-md transition-all relative"
                        >
                          <div>
                            {/* 顶部序号与渠道标签 */}
                            <div className="flex items-center justify-between gap-2 mb-2.5">
                              <span className="text-xs font-mono font-bold text-slate-400 dark:text-slate-500 tabular-nums">
                                #{itemIdx + 1}
                              </span>
                              <div className="flex items-center gap-1.5">
                                <span className={`text-[11px] font-bold px-2 py-0.5 rounded-md ${
                                  isQuark
                                    ? 'bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-400 border border-amber-200/50 dark:border-amber-800/50'
                                    : 'bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-400 border border-blue-200/50 dark:border-blue-800/50'
                                }`}>
                                  {item.driveName}
                                </span>
                              </div>
                            </div>

                            {/* 资源主标题 */}
                            <h4 
                              onClick={() => onSelectResource(item)}
                              className="text-sm font-bold text-slate-900 dark:text-slate-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 line-clamp-2 leading-snug cursor-pointer transition-colors mb-2"
                              title={item.title}
                            >
                              {item.title}
                            </h4>

                            {/* 描述或规格 */}
                            <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mb-3 leading-relaxed">
                              {item.description || item.quality || '高清官方完整版资料，支持极速转存下载。'}
                            </p>

                            {/* 元数据简练行 (无药丸盒胶囊) */}
                            <div className="flex items-center gap-2 text-[11px] text-slate-400 dark:text-slate-500 mb-4 font-medium">
                              {item.size && (
                                <>
                                  <span className="tabular-nums font-mono">{item.size}</span>
                                  <span aria-hidden="true">·</span>
                                </>
                              )}
                              <span>{item.quality ? item.quality.split('/')[0].slice(0, 16) : '完整全套'}</span>
                              {item.extractCode && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span className="text-emerald-600 dark:text-emerald-400 font-mono font-bold">码: {item.extractCode}</span>
                                </>
                              )}
                            </div>
                          </div>

                          {/* 底部功能按钮组 */}
                          <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between gap-1.5 text-xs">
                            <a
                              href={item.driveUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex-1 inline-flex items-center justify-center gap-1 py-1.5 px-2 bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 hover:bg-blue-600 hover:text-white rounded-lg font-bold transition-all text-center"
                              title="直接打开对应网盘转存"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                              <span>打开网盘</span>
                            </a>

                            <button
                              type="button"
                              onClick={() => {
                                const code = item.extractCode ? ` 提取码【${item.extractCode}】` : '';
                                handleCopyText(`${item.driveUrl}${code}`, `已成功复制「${item.title}」网盘链接！`);
                              }}
                              className="py-1.5 px-2 text-slate-600 dark:text-slate-300 hover:text-slate-900 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors cursor-pointer"
                              title="复制原网盘直链"
                            >
                              <Copy className="w-3.5 h-3.5" />
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                handleCopyText(landingUrl, `已复制「${item.title}」微信防封专页链接！`);
                              }}
                              className="py-1.5 px-2 text-slate-600 dark:text-slate-300 hover:text-slate-900 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors cursor-pointer"
                              title="复制微信防封独立落地页链接"
                            >
                              <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                            </button>

                            <button
                              type="button"
                              onClick={() => onSelectResource(item)}
                              className="py-1.5 px-2 text-slate-600 dark:text-slate-300 hover:text-slate-900 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors cursor-pointer"
                              title="查看资源详情"
                            >
                              <Info className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  /* 紧凑列表视图 */
                  <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden divide-y divide-slate-100 dark:divide-slate-800/80">
                    {cat.items.map((item, itemIdx) => {
                      const landingUrl = getResourceHtmlLandingUrl(item.id, true);

                      return (
                        <div
                          key={item.id}
                          className="p-3 sm:p-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors"
                        >
                          <div className="flex items-start sm:items-center gap-3 min-w-0 flex-1">
                            <span className="text-xs font-mono font-bold text-slate-400 tabular-nums shrink-0 pt-0.5 sm:pt-0">
                              #{itemIdx + 1}
                            </span>
                            <div className="min-w-0">
                              <h4 
                                onClick={() => onSelectResource(item)}
                                className="text-sm font-bold text-slate-900 dark:text-slate-100 hover:text-blue-600 dark:hover:text-blue-400 cursor-pointer truncate transition-colors"
                              >
                                {item.title}
                              </h4>
                              <div className="flex items-center gap-2 text-xs text-slate-400 mt-0.5">
                                <span className="font-semibold text-slate-600 dark:text-slate-300">{item.driveName}</span>
                                {item.size && (
                                  <>
                                    <span aria-hidden="true">·</span>
                                    <span className="tabular-nums font-mono">{item.size}</span>
                                  </>
                                )}
                                {item.extractCode && (
                                  <>
                                    <span aria-hidden="true">·</span>
                                    <span className="text-emerald-600 font-mono">码: {item.extractCode}</span>
                                  </>
                                )}
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 self-end sm:self-auto shrink-0 text-xs">
                            <button
                              onClick={() => {
                                const code = item.extractCode ? ` 提取码【${item.extractCode}】` : '';
                                handleCopyText(`${item.driveUrl}${code}`, `已成功复制「${item.title}」网盘链接！`);
                              }}
                              className="px-2.5 py-1 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-lg transition-colors cursor-pointer"
                            >
                              复制链接
                            </button>
                            <button
                              onClick={() => {
                                handleCopyText(landingUrl, `已复制「${item.title}」微信防封链接！`);
                              }}
                              className="px-2.5 py-1 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-emerald-600 dark:text-emerald-400 rounded-lg transition-colors cursor-pointer"
                            >
                              防封专页
                            </button>
                            <a
                              href={item.driveUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-3 py-1 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-lg transition-colors"
                            >
                              转存
                            </a>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            );
          })}
        </div>

        {/* 底部全网互助引导 */}
        <div className="mt-16 p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-slate-900 dark:to-blue-950/40 border border-blue-200/60 dark:border-blue-900/40 text-center">
          <h3 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-slate-100 mb-2">
            需要找其他特定英语教程或网课备考资料？
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-xl mx-auto mb-4">
            网盘吧收录全网数万套优质影视、网课、电子书与专业资源。欢迎返回首页使用全站极速搜索引擎，或直接加入官方QQ社群提交补链需求！
          </p>
          <div className="flex items-center justify-center gap-3">
            <button
              onClick={onBackToHome}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs sm:text-sm font-bold rounded-xl shadow-xs transition-colors cursor-pointer"
            >
              返回全站主搜索大厅
            </button>
            <button
              onClick={() => setShowExportModal(true)}
              className="px-4 py-2 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-bold rounded-xl hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors cursor-pointer"
            >
              一键复制导出整套文案
            </button>
          </div>
        </div>
      </div>

      {/* 导出文案 Modal 弹窗 */}
      {showExportModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-3xl w-full border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden flex flex-col max-h-[88vh] animate-in fade-in zoom-in-95 duration-150">
            <div className="p-4 sm:p-6 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div>
                <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-slate-100">
                  📋 一键导出英语资源清单（适合复制与发布）
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  已按 14 大实用门类自动分门别类排版，可直接粘贴至微信公众号、小红书、朋友圈或个人社群！
                </p>
              </div>
              <button
                onClick={() => setShowExportModal(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 text-lg font-bold p-1 cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* 格式选项 Tab 切换 */}
            <div className="p-4 bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800 flex items-center gap-2 overflow-x-auto text-xs font-semibold">
              <span className="text-slate-400 shrink-0">导出格式：</span>
              <button
                onClick={() => setExportFormat('wechat')}
                className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                  exportFormat === 'wechat'
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
                }`}
              >
                📱 适合微信公众号发布版
              </button>
              <button
                onClick={() => setExportFormat('antiban_links')}
                className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                  exportFormat === 'antiban_links'
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
                }`}
              >
                🛡️ 只有防封链接版
              </button>
              <button
                onClick={() => setExportFormat('raw_links')}
                className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                  exportFormat === 'raw_links'
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
                }`}
              >
                🔗 只有原网盘链接版
              </button>
              <button
                onClick={() => setExportFormat('quark_only')}
                className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                  exportFormat === 'quark_only'
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
                }`}
              >
                ⚡ 只有夸克网盘链接版
              </button>
            </div>

            {/* 预览文本区域 */}
            <div className="p-4 sm:p-6 flex-1 overflow-y-auto">
              <textarea
                readOnly
                value={exportContent}
                className="w-full h-80 sm:h-96 p-4 rounded-xl font-mono text-xs sm:text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 outline-none select-all"
              />
            </div>

            {/* 底部操作按钮 */}
            <div className="p-4 sm:p-5 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 flex items-center justify-between gap-3">
              <div className="text-xs text-slate-500">
                点击右侧按钮直接一键复制全部内容至剪贴板
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setShowExportModal(false)}
                  className="px-4 py-2 text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 rounded-xl cursor-pointer"
                >
                  关闭
                </button>
                <button
                  onClick={() => handleCopyText(exportContent, '整套英语学习文案已成功复制到剪贴板！')}
                  className="px-5 py-2 text-xs sm:text-sm font-bold text-white bg-blue-600 hover:bg-blue-500 rounded-xl shadow-xs transition-colors cursor-pointer flex items-center gap-1.5"
                >
                  <Copy className="w-4 h-4" />
                  <span>一键复制全部文案</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 英语专题页广告（未配置发布商 ID 时不渲染） */}
      <AdSenseAd slot={ADS_CONFIG.slots.category} label="广告 · 英语专题" />
    </div>
  );
};
