export interface SettingDef {
  key: string;
  category: 'physics' | 'traffic' | 'rewards' | 'xp' | 'shop' | 'friends' | 'ui' | 'system';
  value: unknown;
  min?: number;
  max?: number;
  description: string;
}

export const DEFAULT_SETTINGS: SettingDef[] = [
  { key: 'wallet.startingBalance', category: 'rewards', value: 5000, min: 0, max: 50000, description: 'الرصيد الابتدائي عند إنشاء حساب جديد' },
  { key: 'wallet.guestMaxMigrate', category: 'rewards', value: 15000, min: 0, max: 100000, description: 'الحد الأقصى للرصيد المرحّل من متصفح الزائر عند ربطه بحساب' },
  { key: 'garage.refuelCost', category: 'rewards', value: 500, min: 0, max: 10000, description: 'تكلفة تعبئة الوقود في الكراج' },
  { key: 'garage.repairCost', category: 'rewards', value: 400, min: 0, max: 10000, description: 'تكلفة الصيانة في الكراج' },
  { key: 'xp.formula', category: 'xp', value: 'floor(100 * d * (1 + c + f)) + B', description: 'معادلة حساب خبرة الجولة' },
  { key: 'xp.levelFormula', category: 'xp', value: '500 + 12 * L^2', description: 'معادلة الخبرة المطلوبة من المستوى L إلى L+1' },
  { key: 'xp.maxLevel', category: 'xp', value: 100, min: 10, max: 500, description: 'الحد الأقصى للمستوى' },
  { key: 'xp.cleanBonus', category: 'xp', value: 0.2, min: 0, max: 2, description: 'معامل القيادة دون حوادث (c)' },
  { key: 'xp.coopBonus', category: 'xp', value: 0.15, min: 0, max: 2, description: 'معامل اللعب مع صديق (f)' },
  { key: 'xp.firstRunBonus', category: 'xp', value: 500, min: 0, max: 5000, description: 'مكافأة أول جولة في اليوم' },
  { key: 'xp.dailyFullKm', category: 'xp', value: 200, min: 10, max: 2000, description: 'الكيلومترات اليومية بخبرة كاملة (100%)' },
  { key: 'xp.dailyReducedKm', category: 'xp', value: 400, min: 10, max: 4000, description: 'الحد الأقصى للكيلومترات اليومية بخبرة 25%' },
  { key: 'vehicles.defaultResellPct', category: 'shop', value: 0.5, min: 0.1, max: 1, description: 'نسبة استرجاع السعر عند بيع المركبة للمتجر' },
  { key: 'friends.inviteTtlSec', category: 'friends', value: 60, min: 15, max: 600, description: 'مدة صلاحية دعوة اللعب بالثواني' },
  { key: 'coop.linkTtlHours', category: 'friends', value: 2, min: 1, max: 48, description: 'مدة صلاحية رابط اللعب المشترك بالساعات' },
  { key: 'physics.trafficDensity', category: 'traffic', value: 0.6, min: 0.1, max: 1.5, description: 'كثافة المرور الافتراضية' },
  { key: 'auth.allowGoogle', category: 'system', value: true, description: 'إظهار تسجيل الدخول عبر Google' },
  { key: 'auth.allowFacebook', category: 'system', value: true, description: 'إظهار تسجيل الدخول عبر Facebook' },
  { key: 'auth.allowEmail', category: 'system', value: true, description: 'إظهار تسجيل الدخول عبر البريد الإلكتروني' },
  { key: 'auth.allowGuest', category: 'system', value: true, description: 'السماح بالدخول كزائر' },
  { key: 'auth.guestCanCoop', category: 'system', value: false, description: 'السماح للزائر باللعب الثنائي مع صديق' },
  { key: 'system.maintenanceMode', category: 'system', value: false, description: 'وضع الصيانة العام للمنصة' },
];

export const DEFAULT_ROLES = [
  {
    slug: 'owner',
    nameAr: 'مالك',
    nameEn: 'Owner',
    permissions: ['*'],
  },
  {
    slug: 'admin',
    nameAr: 'مدير',
    nameEn: 'Admin',
    permissions: ['dashboard.view', 'players.*', 'vehicles.*', 'maps.*', 'settings.*', 'content.*', 'shop.*', 'editor3d.*', 'audit.view'],
  },
  {
    slug: 'moderator',
    nameAr: 'مشرف',
    nameEn: 'Moderator',
    permissions: ['dashboard.view', 'players.view', 'players.hide', 'players.ban', 'friends.moderate'],
  },
  {
    slug: 'support',
    nameAr: 'دعم',
    nameEn: 'Support',
    permissions: ['dashboard.view', 'players.view', 'players.edit_profile', 'wallet.view'],
  },
  {
    slug: 'content_editor',
    nameAr: 'محرر محتوى',
    nameEn: 'Content Editor',
    permissions: ['dashboard.view', 'content.*', 'maps.view', 'maps.edit', 'editor3d.*'],
  },
  {
    slug: 'shop_manager',
    nameAr: 'مدير متجر',
    nameEn: 'Shop Manager',
    permissions: ['dashboard.view', 'shop.*', 'vehicles.view', 'vehicles.edit'],
  },
  {
    slug: 'player',
    nameAr: 'لاعب',
    nameEn: 'Player',
    permissions: ['play', 'profile.self', 'shop.buy', 'friends.use'],
  },
  {
    slug: 'guest',
    nameAr: 'زائر',
    nameEn: 'Guest',
    permissions: ['play', 'profile.guest'],
  },
];
