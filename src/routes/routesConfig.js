/**
 * Routes Configuration - Happy MPM Website
 * ระบบจัดการเส้นทาง (Routes) อย่างเป็นทางการ
 * 
 * โครงสร้าง:
 * - id: รหัสเฉพาะของหน้า
 * - path: เส้นทาง URL
 * - name: ชื่อหน้าอย่างเป็นทางการ (th/en)
 * - component: ชื่อ Component ที่ใช้
 * - category: หมวดหมู่ของหน้า
 * - showInNav: แสดงใน Navigation หรือไม่
 * - isDynamic: เป็นหน้า dynamic หรือไม่ (มี parameter)
 */

export const ROUTE_CATEGORIES = {
  MAIN: 'main',           // หน้าหลัก
  ABOUT: 'about',         // เกี่ยวกับเรา
  BUSINESS: 'business',   // ธุรกิจ
  NEWS: 'news',           // ข่าวสาร
  KNOWLEDGE: 'knowledge', // ความรู้
  PRODUCT: 'product',     // ผลิตภัณฑ์
  CONTACT: 'contact',     // ติดต่อ
};

export const routes = [
  // ==================== หน้าหลัก (Main Pages) ====================
  {
    id: 'home',
    path: '/',
    name: {
      th: 'หน้าแรก',
      en: 'Home',
      id: 'Beranda',
      ms: 'Halaman Utama',
      ar: 'الرئيسية',
    },
    component: 'App',
    category: ROUTE_CATEGORIES.MAIN,
    showInNav: true,
    isDynamic: false,
    icon: 'home',
    description: {
      th: 'หน้าแรกของเว็บไซต์ Happy MPM',
      en: 'Happy MPM Homepage',
    },
  },

  // ==================== เกี่ยวกับเรา (About Pages) ====================
  {
    id: 'history',
    path: '/history',
    name: {
      th: 'ความเป็นมา',
      en: 'Our History',
      id: 'Sejarah Kami',
      ms: 'Sejarah Kami',
      ar: 'تاريخنا',
    },
    component: 'History',
    category: ROUTE_CATEGORIES.ABOUT,
    showInNav: true,
    isDynamic: false,
    icon: 'clock',
    description: {
      th: 'ประวัติความเป็นมาของ Happy MPM',
      en: 'History of Happy MPM',
    },
  },
  {
    id: 'vision',
    path: '/vision',
    name: {
      th: 'วิสัยทัศน์',
      en: 'Vision & Mission',
      id: 'Visi & Misi',
      ms: 'Visi & Misi',
      ar: 'الرؤية والرسالة',
    },
    component: 'Vision',
    category: ROUTE_CATEGORIES.ABOUT,
    showInNav: true,
    isDynamic: false,
    icon: 'eye',
    description: {
      th: 'วิสัยทัศน์และพันธกิจของ Happy MPM',
      en: 'Vision and Mission of Happy MPM',
    },
  },
  {
    id: 'awards',
    path: '/awards',
    name: {
      th: 'เกียรติรางวัล',
      en: 'Awards & Recognition',
      id: 'Penghargaan',
      ms: 'Anugerah',
      ar: 'الجوائز',
    },
    component: 'AwardsDetail',
    category: ROUTE_CATEGORIES.ABOUT,
    showInNav: true,
    isDynamic: false,
    icon: 'trophy',
    description: {
      th: 'รางวัลและความสำเร็จของ Happy MPM',
      en: 'Awards and achievements of Happy MPM',
    },
  },
  {
    id: 'executive',
    path: '/executive',
    name: {
      th: 'ทีมผู้บริหาร',
      en: 'Executive Team',
      id: 'Tim Eksekutif',
      ms: 'Pasukan Eksekutif',
      ar: 'فريق الإدارة',
    },
    component: 'ExecutiveDetail',
    category: ROUTE_CATEGORIES.ABOUT,
    showInNav: true,
    isDynamic: false,
    icon: 'users',
    description: {
      th: 'ทีมผู้บริหารของ Happy MPM',
      en: 'Happy MPM Executive Team',
    },
  },
  {
    id: 'social-activity',
    path: '/social-activity',
    name: {
      th: 'กิจกรรมเพื่อสังคม (CSR)',
      en: 'Social Activities (CSR)',
      id: 'Aktivitas Sosial (CSR)',
      ms: 'Aktiviti Sosial (CSR)',
      ar: 'الأنشطة الاجتماعية',
    },
    component: 'SocialActivity',
    category: ROUTE_CATEGORIES.ABOUT,
    showInNav: true,
    isDynamic: false,
    icon: 'heart',
    description: {
      th: 'กิจกรรมเพื่อสังคมของ Happy MPM',
      en: 'Happy MPM Social Activities',
    },
  },
  {
    id: 'social-activity-detail',
    path: '/social-activity/:id',
    name: {
      th: 'รายละเอียดกิจกรรมเพื่อสังคม',
      en: 'Social Activity Detail',
      id: 'Detail Aktivitas Sosial',
      ms: 'Butiran Aktiviti Sosial',
      ar: 'تفاصيل النشاط الاجتماعي',
    },
    component: 'SocialActivityDetail',
    category: ROUTE_CATEGORIES.ABOUT,
    showInNav: false,
    isDynamic: true,
    paramName: 'id',
    icon: 'heart',
    description: {
      th: 'รายละเอียดกิจกรรมเพื่อสังคมของ Happy MPM',
      en: 'Happy MPM Social Activity Detail',
    },
  },

  // ==================== ธุรกิจ (Business Pages) ====================
  {
    id: 'join-our-business',
    path: '/join-our-business',
    name: {
      th: 'ร่วมธุรกิจกับเรา',
      en: 'Join Our Business',
      id: 'Bergabung dengan Bisnis Kami',
      ms: 'Sertai Perniagaan Kami',
      ar: 'انضم إلى أعمالنا',
    },
    component: 'JoinOurBusiness',
    category: ROUTE_CATEGORIES.BUSINESS,
    showInNav: true,
    isDynamic: false,
    icon: 'briefcase',
    description: {
      th: 'สมัครเป็นนักธุรกิจ Happy MPM',
      en: 'Join Happy MPM Business',
    },
  },
  {
    id: 'business-tool',
    path: '/business-tool/:id',
    name: {
      th: 'เครื่องมือธุรกิจ',
      en: 'Business Tools',
      id: 'Alat Bisnis',
      ms: 'Alat Perniagaan',
      ar: 'أدوات الأعمال',
    },
    component: 'BusinessToolDetail',
    category: ROUTE_CATEGORIES.BUSINESS,
    showInNav: false,
    isDynamic: true,
    paramName: 'id',
    icon: 'tools',
    description: {
      th: 'เครื่องมือสำหรับนักธุรกิจ',
      en: 'Tools for Business Partners',
    },
    subPages: [
      { id: 1, name: { th: 'แผนธุรกิจ', en: 'Business Plan' } },
      { id: 2, name: { th: 'กฎระเบียบการตลาดออนไลน์', en: 'Online Marketing Policy' } },
      { id: 3, name: { th: 'ปฏิทินกิจกรรม', en: 'Event Calendar' } },
      { id: 4, name: { th: 'โปรโมชั่นสำหรับนักธุรกิจ', en: 'Business Promotions' } },
      { id: 5, name: { th: 'คู่มือการบรรยาย', en: 'Presentation Guide' } },
      { id: 6, name: { th: 'รางวัลการเดินทาง', en: 'Travel Rewards' } },
    ],
  },
  {
    id: 'calendar-of-events',
    path: '/calendar-of-events',
    name: {
      th: 'ปฏิทินกิจกรรม',
      en: 'Calendar of Events',
      id: 'Kalender Acara',
      ms: 'Kalendar Acara',
      ar: 'تقويم الفعاليات',
    },
    component: 'CalendarOfEvents',
    category: ROUTE_CATEGORIES.BUSINESS,
    showInNav: true,
    isDynamic: false,
    icon: 'calendar',
    description: {
      th: 'ปฏิทินกิจกรรมและการอบรม',
      en: 'Events and Training Calendar',
    },
  },
  {
    id: 'all-promotions',
    path: '/all-promotions',
    name: {
      th: 'โปรโมชันทั้งหมด',
      en: 'All Promotions',
      id: 'Semua Promosi',
      ms: 'Semua Promosi',
      ar: 'جميع العروض',
    },
    component: 'AllPromotions',
    category: ROUTE_CATEGORIES.BUSINESS,
    showInNav: true,
    isDynamic: false,
    icon: 'tag',
    description: {
      th: 'โปรโมชันทั้งหมดสำหรับนักธุรกิจ',
      en: 'All Promotions for Business Partners',
    },
  },

  // ==================== ข่าวสาร (News Pages) ====================
  {
    id: 'all-news',
    path: '/all-news',
    name: {
      th: 'ข่าวสารทั้งหมด',
      en: 'All News',
      id: 'Semua Berita',
      ms: 'Semua Berita',
      ar: 'جميع الأخبار',
    },
    component: 'AllNews',
    category: ROUTE_CATEGORIES.NEWS,
    showInNav: true,
    isDynamic: false,
    icon: 'newspaper',
    description: {
      th: 'ข่าวสารและบทความทั้งหมด',
      en: 'All News and Articles',
    },
  },
  {
    id: 'news-article',
    path: '/news-article/:id',
    name: {
      th: 'บทความข่าว',
      en: 'News Article',
      id: 'Artikel Berita',
      ms: 'Artikel Berita',
      ar: 'مقالة إخبارية',
    },
    component: 'NewsArticleDetail',
    category: ROUTE_CATEGORIES.NEWS,
    showInNav: false,
    isDynamic: true,
    paramName: 'id',
    icon: 'file-text',
    description: {
      th: 'รายละเอียดบทความข่าว',
      en: 'News Article Detail',
    },
  },

  // ==================== ความรู้ (Knowledge Pages) ====================
  {
    id: 'knowledge-base-all',
    path: '/knowledge-base/all',
    name: {
      th: 'บทความความรู้ทั้งหมด',
      en: 'All Knowledge Base',
      id: 'Semua Basis Pengetahuan',
      ms: 'Semua Pangkalan Pengetahuan',
      ar: 'جميع قاعدة المعرفة',
    },
    component: 'AllKnowledgeBase',
    category: ROUTE_CATEGORIES.KNOWLEDGE,
    showInNav: true,
    isDynamic: false,
    icon: 'book',
    description: {
      th: 'คลังความรู้และบทความทั้งหมด',
      en: 'All Knowledge Base Articles',
    },
  },
  {
    id: 'knowledge-base-detail',
    path: '/knowledge-base/:slug',
    name: {
      th: 'บทความความรู้',
      en: 'Knowledge Article',
      id: 'Artikel Pengetahuan',
      ms: 'Artikel Pengetahuan',
      ar: 'مقالة المعرفة',
    },
    component: 'KnowledgeBaseDetail',
    category: ROUTE_CATEGORIES.KNOWLEDGE,
    showInNav: false,
    isDynamic: true,
    paramName: 'slug',
    icon: 'book-open',
    description: {
      th: 'รายละเอียดบทความความรู้',
      en: 'Knowledge Article Detail',
    },
  },

  // ==================== สาขา (Branches) ====================
  {
    id: 'branches',
    path: '/branches',
    name: {
      th: 'สาขา',
      en: 'Branches',
      id: 'Cabang',
      ms: 'Cawangan',
      ar: 'الفروع',
    },
    component: 'BranchesNew',
    category: ROUTE_CATEGORIES.CONTACT,
    showInNav: true,
    isDynamic: false,
    icon: 'map-pin',
    description: {
      th: 'สาขาสำนักงานทั่วประเทศ',
      en: 'Office Branches Nationwide',
    },
  },
];

// ==================== Helper Functions ====================

/**
 * ดึง Route จาก ID
 * @param {string} id - Route ID
 * @returns {object|undefined} Route object
 */
export const getRouteById = (id) => {
  return routes.find((route) => route.id === id);
};

/**
 * ดึง Route จาก Path
 * @param {string} path - Route path
 * @returns {object|undefined} Route object
 */
export const getRouteByPath = (path) => {
  return routes.find((route) => route.path === path);
};

/**
 * ดึง Routes ตาม Category
 * @param {string} category - Route category
 * @returns {array} Array of routes
 */
export const getRoutesByCategory = (category) => {
  return routes.filter((route) => route.category === category);
};

/**
 * ดึง Routes ที่แสดงใน Navigation
 * @returns {array} Array of routes that show in nav
 */
export const getNavRoutes = () => {
  return routes.filter((route) => route.showInNav);
};

/**
 * ดึงชื่อ Route ตามภาษา
 * @param {string} id - Route ID
 * @param {string} lang - Language code (th, en, id, ms, ar)
 * @returns {string} Route name in specified language
 */
export const getRouteName = (id, lang = 'th') => {
  const route = getRouteById(id);
  if (!route) return '';
  return route.name[lang] || route.name.th;
};

/**
 * สร้าง Path สำหรับ Dynamic Route
 * @param {string} id - Route ID
 * @param {object} params - Parameters for dynamic route
 * @returns {string} Generated path
 */
export const generatePath = (id, params = {}) => {
  const route = getRouteById(id);
  if (!route) return '/';
  
  let path = route.path;
  Object.keys(params).forEach((key) => {
    path = path.replace(`:${key}`, params[key]);
  });
  
  return path;
};

/**
 * ตรวจสอบว่า Path ตรงกับ Route ไหน
 * @param {string} currentPath - Current URL path
 * @returns {object|undefined} Matched route
 */
export const matchRoute = (currentPath) => {
  // Try exact match first
  const exactMatch = routes.find((route) => route.path === currentPath);
  if (exactMatch) return exactMatch;

  // Try dynamic routes
  for (const route of routes) {
    if (route.isDynamic) {
      const pathPattern = route.path.replace(/:[^/]+/g, '[^/]+');
      const regex = new RegExp(`^${pathPattern}$`);
      if (regex.test(currentPath)) {
        return route;
      }
    }
  }

  return undefined;
};

/**
 * สร้าง Breadcrumb จาก Path
 * @param {string} currentPath - Current URL path
 * @param {string} lang - Language code
 * @returns {array} Array of breadcrumb items
 */
export const generateBreadcrumb = (currentPath, lang = 'th') => {
  const breadcrumbs = [
    { name: lang === 'th' ? 'หน้าแรก' : 'Home', path: '/' },
  ];

  const matchedRoute = matchRoute(currentPath);
  if (matchedRoute && matchedRoute.id !== 'home') {
    breadcrumbs.push({
      name: matchedRoute.name[lang] || matchedRoute.name.th,
      path: currentPath,
    });
  }

  return breadcrumbs;
};

// ==================== Route Statistics ====================

export const routeStats = {
  totalRoutes: routes.length,
  staticRoutes: routes.filter((r) => !r.isDynamic).length,
  dynamicRoutes: routes.filter((r) => r.isDynamic).length,
  navRoutes: routes.filter((r) => r.showInNav).length,
  categories: Object.values(ROUTE_CATEGORIES),
};

// ==================== Export All Routes as Constants ====================

export const ROUTES = {
  HOME: '/',
  HISTORY: '/history',
  VISION: '/vision',
  AWARDS: '/awards',
  AWARD_DETAIL: '/awards/:id',
  EXECUTIVE: '/executive',
  SOCIAL_ACTIVITY: '/social-activity',
  SOCIAL_ACTIVITY_DETAIL: '/social-activity/:id',
  JOIN_OUR_BUSINESS: '/join-our-business',
  BUSINESS_TOOL: '/business-tool/:id',
  CALENDAR_OF_EVENTS: '/calendar-of-events',
  ALL_PROMOTIONS: '/all-promotions',
  ALL_NEWS: '/all-news',
  NEWS_ARTICLE: '/news-article/:id',
  KNOWLEDGE_BASE_ALL: '/knowledge-base/all',
  KNOWLEDGE_BASE_DETAIL: '/knowledge-base/:slug',
  BRANCHES: '/branches',
  // Travel Rewards Routes
  TRAVEL_REWARDS: '/travel-rewards',
  TRAVEL_REWARDS_ABOUT: '/travel-rewards/about',
  TRAVEL_REWARDS_HABSBURG: '/travel-rewards/habsburg',
};

export default routes;

