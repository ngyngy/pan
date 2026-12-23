import { ResourceItem } from '../types';

export interface EnglishCategoryDef {
  id: string;
  name: string;
  englishName: string;
  icon: string;
  description: string;
  badgeColor: string;
  resourceIds: string[];
}

export const ENGLISH_CATEGORIES_DATA: EnglishCategoryDef[] = [
  {
    id: 'kids-phonics',
    name: '少儿启蒙与自然拼读',
    englishName: 'Kids English & Phonics',
    icon: 'Baby',
    description: '涵盖原版分级绘本、自然拼读（Phonics）核心教案、少儿经典儿歌童谣与原汁原味儿童英文动画启蒙。',
    badgeColor: 'border-emerald-500/20 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300',
    resourceIds: [
      'res-weekly-610-092', // 海尼曼英语启蒙分级绘本（298本全）
      'res-quark-edu-kids-english-collection', // 《少儿英语启蒙合集》
      'res-weekly-610-173', // 美国原版幼儿园英语启蒙
      'res-weekly-610-207', // Z 自然拼读作业纸270多页
      'res-weekly-610-489', // 【一千集完整版】原汁原味 美国儿童启蒙教育英语学习动画系列
      'res-weekly-610-607', // 一个胖爸爸《英语启蒙课程合集》
      'res-weekly-610-181', // 英文经典儿歌启蒙全套
    ]
  },
  {
    id: 'international-curriculum',
    name: '国际名校原版教材体系',
    englishName: 'International Curriculum & Graded Reading',
    icon: 'Globe',
    description: '牛津、剑桥、国家地理等国际双语名校公认的口碑体系教材，含全套可打印学生书、练习册、音视频与教师用书。',
    badgeColor: 'border-blue-500/20 bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300',
    resourceIds: [
      'res-edu-oxford-discover-complete-1-6', // 牛津探索 1-6级全套原版英语教材
      'res-edu-oxford-discover-level-1-video-course-42', // 牛津探索 一级名师逐单元精讲课42集
      'res-edu-national-geographic-reach-higher-1-6', // 国家地理 Reach Higher 1-6级大全套
      'course-cambridge-unlock-0-5-levels', // 剑桥顶级教材 Unlock 0-5级听说读写全套
      'res-weekly-610-273', // DK 人人学英语 English for Everyone最全合集
      'res-weekly-610-492', // ACE全体系英语学习大合集
    ]
  },
  {
    id: 'classic-master',
    name: '经典自学与名师体系',
    englishName: 'Classic Self-Study & Master Series',
    icon: 'Sparkles',
    description: '国人自学英语的黄金宝典！新概念英语戴安娜老师精讲全套、赖世雄学习方法论与民间实战自学体系。',
    badgeColor: 'border-amber-500/20 bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300',
    resourceIds: [
      'edu-new-concept-english-diana', // 《新概念英语》戴安娜老师1—4册全套精讲视频
      'res-weekly-610-166', // 新概念英语戴安娜美女老师1-4册精讲全套视频
      'res-weekly-610-209', // 【新概念英语】全套教学视频+音频（83GB)
      'res-weekly-610-504', // 【78】青少版新概念全套
      'res-weekly-610-354', // 【新东方在线】新概念语法精讲【小学~视频】
      'bilibili-paid-a238', // 英语名师赖世雄的学习方法论
      'res-weekly-610-106', // 《怎样自学英语》：从入门到流利自学实用指南
      'edu-english-six-months-practical', // 【普通人半年学会英语】民间实战土方法全套资料
    ]
  },
  {
    id: 'spoken-pronunciation',
    name: '地道口语与纯正发音',
    englishName: 'Spoken English & Pronunciation',
    icon: 'Mic',
    description: '告别哑巴英语！经典走遍美国中英精讲、孙志立简明音标50讲、上外顾悦教授口语与周邦琴英语思维训练。',
    badgeColor: 'border-purple-500/20 bg-purple-50 text-purple-700 dark:bg-purple-950/40 dark:text-purple-300',
    resourceIds: [
      'res-weekly-610-073', // 走遍美国学口语中文讲解版+原版中英字幕
      'bilibili-paid-46', // 孙志立简明音标50讲
      'bilibili-paid-a201', // 上外顾悦教授：终极英语口语课
      'res-weekly-610-041', // 赖世雄：42节口语终极大课
      'res-weekly-610-318', // 哈佛雪梨英语口语教学（场景练习+资料包）
      'bilibili-paid-a244', // 周邦琴英语思维训练营
      'res-weekly-610-468', // 像外国人一样学英语｜沉浸式英语50讲 _ 马正扬Ma
      'res-weekly-610-193', // english for everyday activities3册
      'res-weekly-610-179', // 职场实用英语口语随身听
    ]
  },
  {
    id: 'listening-mastery',
    name: '听力精进与精听磨耳',
    englishName: 'Listening Mastery & Audiobooks',
    icon: 'Headphones',
    description: '进阶听力训练神器：BBC 6分钟听力、TED演讲双语精选100篇音视频、TED-ED 700集与BBC经典纪录片双语磨耳。',
    badgeColor: 'border-sky-500/20 bg-sky-50 text-sky-700 dark:bg-sky-950/40 dark:text-sky-300',
    resourceIds: [
      'res-sep-primary-listen-up-children-english-listening', // 《Listen up》少儿英语听力强化教材
      'res-weekly-610-591', // BBC 6分钟听力
      'res-weekly-610-024', // TED演讲稿电中英双语精选100篇视频音频注释字幕
      'res-weekly-610-569', // 《最好英语合集》[TED-ED 700集] 刷一遍绝对能让你英语口语起飞！
      'res-quark-doc-bbc-documentaries-78-collection-part3', // 【BBC神级纪录片】《BBC经典纪录片78部豪华典藏合集(第3部)》(中英双语)
    ]
  },
  {
    id: 'vocabulary-memory',
    name: '核心词汇与高效记忆',
    englishName: 'Vocabulary & Memory Mastery',
    icon: 'BookOpen',
    description: '搞定词汇量难关：22000词汇分类速记、乔伯伯5500核心词、剑桥 Vocabulary in Use、雅思高频7000词与记忆法。',
    badgeColor: 'border-teal-500/20 bg-teal-50 text-teal-700 dark:bg-teal-950/40 dark:text-teal-300',
    resourceIds: [
      'res-weekly-610-074', // 22000词汇分类速记+拆解教学
      'bilibili-paid-a173', // 乔伯伯：5500词汇系统课
      'res-weekly-610-610', // 剑桥Vocabulary in Use
      'res-edu-ielts-100-sentences-7000-words-complete', // 《100个句子记完7000个雅思单词》
      'res-weekly-610-344', // 雅思9400词（词汇版、复习版、学习版、漫画版）
      'res-weekly-610-316', // 【OPD牛津图解词典】第3版中英文
      'res-weekly-610-363', // 一个月记忆20000单词+象形记忆+词根词缀
      'res-best-memory-techniques-book', // 【高效学习】《最佳记忆术》高清完整版
    ]
  },
  {
    id: 'grammar-syntax',
    name: '语法精进与长难句剖析',
    englishName: 'Grammar & Sentence Analysis',
    icon: 'FileText',
    description: '彻底打通英语底层逻辑：从零基础语法到初高中长难句结构图解，梳理句子成分，掌握阅读与写作核心。',
    badgeColor: 'border-indigo-500/20 bg-indigo-50 text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-300',
    resourceIds: [
      'res-weekly-610-014', // Ellen老师 - 从零开始学英语语法100课 + 50课训练营
      'bilibili-paid-12', // KO大魔王：英语语法通关计划
      'res-sep-junior-english-complex-sentences-100-deep-analysis', // 初中英语长难句100句深度解析
      'res-weekly-610-427', // 英语语法总结一篇秒懂句子成分
      'res-weekly-610-007', // 小学英语语法作业纸
      'res-weekly-610-124', // 极简英语思维
    ]
  },
  {
    id: 'ielts-toefl',
    name: '雅思托福与留学考培',
    englishName: 'IELTS & TOEFL Prep',
    icon: 'GraduationCap',
    description: '剑桥雅思真题全套精析、新东方名师外教旗舰VIP班、听说读写四项高分答题技巧与托福冲刺高分合集。',
    badgeColor: 'border-rose-500/20 bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300',
    resourceIds: [
      'ielts-complete-prep-collection', // 【雅思超全备考资源合集】剑桥雅思全套+高分网课真题
      'res-weekly-610-108', // 雅思英语课程｜听力 阅读 写作 口语高分技巧
      'res-weekly-610-601', // 新东方雅思全能7分旗舰外教VIP全程班
      'res-weekly-610-309', // 托福冲110高端旗舰版全套课程
      'res-weekly-610-392', // 雅思旗舰VIP直达7分班
      'res-weekly-610-550', // 雅思资源合集
    ]
  },
  {
    id: 'cet-kaoyan',
    name: '四六级与考研考博英语',
    englishName: 'CET-4/6 & Kaoyan English',
    icon: 'Award',
    description: '大学英语四六级零基础冲刺高分、2026-2027考研英语全程自动更新资源库与高频核心考点讲义。',
    badgeColor: 'border-cyan-500/20 bg-cyan-50 text-cyan-700 dark:bg-cyan-950/40 dark:text-cyan-300',
    resourceIds: [
      'res-weekly-610-026', // 零基础直达六级水平英语学习VIP卓越班
      'kaoyan-2027-english-auto-update', // 01.2027考研英语【此文件夹自动更新】
      'res-weekly-610-285', // 2026考研英语词汇
      'res-weekly-610-022', // 学好英语让你月入50w（完结）
    ]
  },
  {
    id: 'primary-k12',
    name: '小学英语同步培优',
    englishName: 'Primary School English (K12)',
    icon: 'BookOpenCheck',
    description: '人教PEP版/外研版全套课件+音频动画、学而思小学名师体系、小学英语阅读能手与《一本真题80篇》。',
    badgeColor: 'border-orange-500/20 bg-orange-50 text-orange-700 dark:bg-orange-950/40 dark:text-orange-300',
    resourceIds: [
      'xx-00-primary-english', // 【小学英语1-6年级全套资源包】PEP人教版/外研版
      'xueersi-primary-english-collection', // 学而思小学英语大全（1-6年级全套体系）
      'res-sep-primary-2026-english-reading-master-3-6-up', // 2026秋-小学英语阅读能手三四五六上册
      'res-sep-primary-2027-yiben-english-reading-80-v6', // 2027版《一本小学英语阅读真题80篇》（第6版）
      'res-sep-primary-2027-yiben-english-reading-80-v6-mirror', // 一本小学英语阅读80篇备用镜像打卡表
      'res-weekly-610-013', // 小学至高中英语速记方法技巧课程合集
    ]
  },
  {
    id: 'junior-k12',
    name: '初中英语中考通关',
    englishName: 'Junior High & Zhongkao',
    icon: 'CheckSquare',
    description: '沪教牛津《真题的逻辑》、高分突破人教版9年级全一册、人教必刷题、随堂讲与练及名校真题库。',
    badgeColor: 'border-emerald-600/20 bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300',
    resourceIds: [
      'res-sep-junior-2026-autumn-logic-of-real-exam-8up-english-hujiao-oxford', // 2026秋《真题的逻辑》8上英语沪教牛津
      'res-sep-junior-2027-gaofen-tupo-g9-all-in-one-english-renjiao', // 2027版初中《高分突破课时达标讲练测》9年级全一册
      'res-sep-junior-2027-bishuati-g7-up-english-renjiao', // 2027版初中《必刷题》7年级上册
      'res-sep-junior-suitang-jiang-yu-lian-8up-hujiao-english', // 随堂讲与练八上沪教英语
      'xx-09', // 2026版初中【名校题库】8年级上册（英语）
    ]
  },
  {
    id: 'senior-gaokao',
    name: '高中英语高考冲刺',
    englishName: 'Senior High & Gaokao',
    icon: 'Target',
    description: '高考英语GVC语法词汇完形组合特训20套、2027十年高考真题解析PDF、3500核心词与北京四中名师课堂。',
    badgeColor: 'border-red-500/20 bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-300',
    resourceIds: [
      'res-sep-senior-gaokao-english-gvc-grammar-vocab-cloze-20sets', // 高考英语「GVC组合训练20套」
      'res-sep-senior-2027-10-years-gaokao-english-pdf', // 2027十年高考英语.pdf
      'res-sep-senior-2027-unit-reading-comprehension-practice-english-renjiao', // 2027版高中《单元阅读理解提升》
      'senior-high-english-3500-grammar-cloze', // 高中英语高考全套突破：3500核心词汇速记+长难句拆解
      'res-weekly-610-213', // 【北京四中网校】高中英语高清课堂
      'res-weekly-610-519', // 【北京四中网校】高中英语高清课程合集
    ]
  },
  {
    id: 'literature-academic',
    name: '原版名著与科研学术',
    englishName: 'Literature & Academic Writing',
    icon: 'Library',
    description: '跟《哈利·波特》学英语、纽伯瑞百年儿童文学奖全收录、英文科研论文写作圣经与英汉双语原著精译。',
    badgeColor: 'border-yellow-600/20 bg-yellow-50 text-yellow-800 dark:bg-yellow-950/40 dark:text-yellow-300',
    resourceIds: [
      'ximalaya-course-043', // [喜马拉雅课程] X142.孙亮：跟《哈利·波特》学英语
      'book-newbery-medal-collection', // 1922—2024年纽伯瑞儿童文学奖超全合集
      'book-science-research-writing', // 《Science Research Writing for non-native speakers of English》
      'res-book-how-not-to-invest-bilingual', // 《How Not to Invest：投资避坑指南》(精译英汉双语版)
      'res-bundle-october-6-mixed-resources', // 【6合1一键打包豪华合集】Netflix纪录片+国家地理教材等
    ]
  },
  {
    id: 'immersion-media',
    name: '美剧影视沉浸式学英语',
    englishName: 'Movie & TV Immersion',
    icon: 'Film',
    description: '看电影美剧学地道口语与听力！《老友记》全10季4K杜比视界高码率原盘、110部动画电影纯英字幕与迪士尼外教课。',
    badgeColor: 'border-pink-500/20 bg-pink-50 text-pink-700 dark:bg-pink-950/40 dark:text-pink-300',
    resourceIds: [
      'us-drama-friends-4k-dv', // 老友记 全10季 4K杜比视界顶级片源 [830G]
      'res-weekly-610-583', // 【看电影学英语】110部动画电影中英纯英字幕附台词文本
      'res-weekly-610-579', // 跟着迪士尼电影学习英语｜外教精讲课
    ]
  }
];

export interface EnglishCategoryWithResources extends EnglishCategoryDef {
  items: ResourceItem[];
}

export function getEnglishCategories(allResources: ResourceItem[]): EnglishCategoryWithResources[] {
  const resourceMap = new Map<string, ResourceItem>();
  allResources.forEach(r => resourceMap.set(r.id, r));

  return ENGLISH_CATEGORIES_DATA.map(cat => {
    const items = cat.resourceIds
      .map(id => resourceMap.get(id))
      .filter((item): item is ResourceItem => Boolean(item));

    return {
      ...cat,
      items
    };
  });
}

export type ExportFormatType = 'wechat' | 'raw_links' | 'antiban_links' | 'quark_only';

export function generateEnglishExportContent(
  categories: EnglishCategoryWithResources[],
  format: ExportFormatType
): string {
  const totalItems = categories.reduce((sum, c) => sum + c.items.length, 0);

  if (format === 'raw_links') {
    let out = `# 英语学习全网盘资源清单（原网盘链接版 · 共收录 ${totalItems} 部）\n\n`;
    categories.forEach((cat, idx) => {
      out += `## ${idx + 1}. ${cat.name} (${cat.englishName}) · 共 ${cat.items.length} 套\n\n`;
      cat.items.forEach((item, itemIdx) => {
        const codeText = item.extractCode ? ` (提取码: ${item.extractCode})` : '';
        out += `${itemIdx + 1}. **${item.title}**\n`;
        out += `   - 网盘渠道：${item.driveName}\n`;
        out += `   - 网盘链接：${item.driveUrl}${codeText}\n\n`;
      });
    });
    return out;
  }

  if (format === 'antiban_links') {
    let out = `# 英语学习全网盘资源清单（防封落地页版 · 共收录 ${totalItems} 部）\n\n`;
    categories.forEach((cat, idx) => {
      out += `## ${idx + 1}. ${cat.name} (${cat.englishName}) · 共 ${cat.items.length} 套\n\n`;
      cat.items.forEach((item, itemIdx) => {
        out += `${itemIdx + 1}. **${item.title}**\n`;
        out += `   - 规格规格：${item.driveName} · ${item.size || '完整版'}\n`;
        out += `   - 防封专页：https://www.wangpan8.com/resource/${item.id}\n\n`;
      });
    });
    return out;
  }

  if (format === 'quark_only') {
    let out = `# 英语学习【夸克网盘】专属精选资源清单\n\n`;
    categories.forEach((cat, idx) => {
      const quarkItems = cat.items.filter(i => (i.driveName || '').includes('夸克') || i.driveType === 'quark');
      if (quarkItems.length === 0) return;
      out += `## ${idx + 1}. ${cat.name} (夸克 ${quarkItems.length} 套)\n\n`;
      quarkItems.forEach((item, itemIdx) => {
        const codeText = item.extractCode ? ` 提取码【${item.extractCode}】` : '';
        out += `${itemIdx + 1}. **${item.title}**\n`;
        out += `   - 夸克链接：${item.driveUrl}${codeText}\n`;
        out += `   - 防封专页：https://www.wangpan8.com/resource/${item.id}\n\n`;
      });
    });
    return out;
  }

  // 默认：适合微信公众号/社群直接发布的排版版 (WeChat Friendly)
  let out = `🔥【独家重磅整理】全套英语学习资源大合集（分门别类14大门类 · 永久有效）\n\n`;
  out += `各位学友与家长好！本期整理了全网最顶级的英语学习资源库，覆盖少儿启蒙、国际原版教材、经典新概念、口语发音、听力磨耳、考研考公、雅思托福及原版名著，分为14大门类，建议收藏转发备用！\n\n`;

  categories.forEach((cat, idx) => {
    out += `━━━━━━━━━━━━━━━━━━━━\n`;
    out += `📌 【第 ${idx + 1} 类】${cat.name}\n`;
    out += `英文系列：${cat.englishName}（共收录 ${cat.items.length} 套）\n`;
    out += `门类简介：${cat.description}\n`;
    out += `━━━━━━━━━━━━━━━━━━━━\n\n`;

    cat.items.forEach((item, itemIdx) => {
      const codeText = item.extractCode ? ` 提取码：${item.extractCode}` : '（免密转存）';
      out += `【${itemIdx + 1}】${item.title}\n`;
      out += `• 网盘渠道：${item.driveName}（${item.size || '高清精编'}）\n`;
      out += `• 原网盘链接：${item.driveUrl} ${codeText}\n`;
      out += `• 微信防封直达：https://www.wangpan8.com/resource/${item.id}\n\n`;
    });
  });

  out += `\n💡 温馨提示：如果微信内直接点击链接打不开，请点击右上角「···」选择“在浏览器中打开”，或复制链接至浏览器/网盘APP中打开即可高速转存！更多最新英语与全学科资源，欢迎访问网盘吧官网 (www.wangpan8.com)。`;
  return out;
}
