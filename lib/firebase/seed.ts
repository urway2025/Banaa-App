
import { doc, setDoc, collection } from 'firebase/firestore';
import { db } from './client';
import { dictionaries } from '../i18n/dictionaries';
import { GRID_FEATURES_DATA } from '../../constants';

const CONTRACTORS_SEED = [
  { id: 'kw-built-1', name_en: 'Al-Ghanim Construction', name_ar: 'الغانم للمقاولات', category: 'general', rating: 4.9, projectsCount: 142, image: 'https://logo.clearbit.com/alghanim.com', verified: true },
  { id: 'kw-built-2', name_en: 'Combined Group', name_ar: 'المجموعة المشتركة', category: 'general', rating: 4.8, projectsCount: 89, image: 'https://logo.clearbit.com/cgc-kw.com', verified: true },
  { id: 'kw-built-3', name_en: 'Gulf Consult', name_ar: 'دار مستشارو الخليج', category: 'finishing', rating: 4.7, projectsCount: 56, image: 'https://logo.clearbit.com/gulfconsult.net', verified: true }
];

const MATERIALS_SEED = [
  { id: 'mat-1', name_en: 'Rebar Steel (12mm)', name_ar: 'حديد تسليح (١٢ ملم)', category: 'structural', price: 185.5, trend: 'up', supplier_en: 'United Steel Kuwait', supplier_ar: 'كويت ستيل', stockStatus: 'in-stock' },
  { id: 'mat-2', name_en: 'Portland Cement (50kg)', name_ar: 'أسمنت بورتلاند (٥٠ كجم)', category: 'structural', price: 1.25, trend: 'stable', supplier_en: 'Kuwait Cement Co.', supplier_ar: 'أسمنت الكويت', stockStatus: 'in-stock' }
];

const MATERIAL_ORDERS_SEED = [
  { id: 'ord-1', projectId: 'proj-jabriya-1', uid: 'anonymous', materialName_en: 'Portland Cement (50kg)', materialName_ar: 'أسمنت بورتلاند (٥٠ كجم)', supplier_en: 'Kuwait Cement Co.', supplier_ar: 'أسمنت الكويت', price: 1.25, status: 'processing', eta: '24hrs', createdAt: new Date() },
  { id: 'ord-2', projectId: 'proj-jabriya-1', uid: 'anonymous', materialName_en: 'Rebar Steel (12mm)', materialName_ar: 'حديد تسليح (١٢ ملم)', supplier_en: 'United Steel Kuwait', supplier_ar: 'كويت ستيل', price: 185.5, status: 'processing', eta: '48hrs', createdAt: new Date() }
];

const VAULT_SEED = [
  { id: 'v-1', name_en: 'Ownership Deed (V829)', name_ar: 'صك الملكية (V829)', category: 'legal', size: '2.4 MB', date: '2024-05-20', uid: 'anonymous' },
  { id: 'v-2', name_en: 'Final Architectural Plans', name_ar: 'المخططات المعمارية النهائية', category: 'architecture', size: '15.8 MB', date: '2024-04-12', uid: 'anonymous' },
  { id: 'v-3', name_en: 'MEW Power Connection App', name_ar: 'طلب توصيل الكهرباء', category: 'mep', size: '1.1 MB', date: '2024-05-18', uid: 'anonymous' },
  { id: 'v-4', name_en: 'Municipality Build License', name_ar: 'رخصة بناء البلدية', category: 'permits', size: '0.8 MB', date: '2024-03-01', uid: 'anonymous' }
];

const WARRANTY_SEED = [
  { id: 'w-1', key: 'structural', total: 10, left: 9.2, status: 'active', uid: 'anonymous' },
  { id: 'w-2', key: 'mep', total: 2, left: 1.8, status: 'active', uid: 'anonymous' },
  { id: 'w-3', key: 'ac', total: 5, left: 4.5, status: 'active', uid: 'anonymous' }
];

const NOTIFICATIONS_SEED = [
  { id: 'n-1', type: 'permit', title_en: 'Permit Approved', title_ar: 'تمت الموافقة على التصريح', body_en: 'Kuwait Municipality has approved your site plan.', body_ar: 'وافقت بلدية الكويت على مخطط الموقع الخاص بك.', read: false, uid: 'anonymous', createdAt: new Date() },
  { id: 'n-2', type: 'order', title_en: 'Material Dispatched', title_ar: 'تم خروج الشحنة', body_en: 'Your cement order is on its way to Jabriya.', body_ar: 'شحنة الأسمنت في طريقها إلى الجابرية.', read: false, uid: 'anonymous', createdAt: new Date() }
];

const CHAT_SEED = [
  { id: 'm-1', text: 'Welcome to your project chat! I am your supervisor from Al-Ghanim Construction.', role: 'contractor', uid: 'anonymous', projectId: 'proj-jabriya-1', createdAt: new Date() },
  { id: 'm-2', text: 'Thank you. Please update me when the foundation pouring starts.', role: 'owner', uid: 'anonymous', projectId: 'proj-jabriya-1', createdAt: new Date() }
];

const SCHEDULE_SEED = [
  { id: 's-1', key: 'excavation', progress: 100, status: 'completed', duration: 15, uid: 'anonymous', order: 1 },
  { id: 's-2', key: 'foundation', progress: 80, status: 'on-track', duration: 30, uid: 'anonymous', order: 2 },
  { id: 's-3', key: 'blackbox', progress: 0, status: 'on-track', duration: 120, uid: 'anonymous', order: 3 },
  { id: 's-4', key: 'mep', progress: 0, status: 'on-track', duration: 60, uid: 'anonymous', order: 4 },
  { id: 's-5', key: 'finishing', progress: 0, status: 'on-track', duration: 180, uid: 'anonymous', order: 5 }
];

const VARIATIONS_SEED = [
  { id: 'vo-1', title_en: 'Add Basement Guest Suite', title_ar: 'إضافة جناح ضيوف بالسرداب', desc_en: 'Increase basement excavation area and add internal finishes for extra room.', desc_ar: 'زيادة مساحة حفر السرداب وإضافة تشطيبات داخلية لغرفة إضافية.', cost: 8500, timeImpact: 14, status: 'pending', uid: 'anonymous' },
  { id: 'vo-2', title_en: 'Upgrade Italian Marble', title_ar: 'ترقية الرخام الإيطالي', desc_en: 'Switch from standard tiling to high-grade Carrara marble for Diwaniya.', desc_ar: 'تغيير نوع السيراميك العادي إلى رخام كارارا عالي الجودة للديوانية.', cost: 3200, timeImpact: 5, status: 'approved', uid: 'anonymous' }
];

const GREEN_AUDIT_SEED = {
  id: 'ga-1',
  wallType: 'aac',
  windowType: 'double',
  acType: 'vrf',
  roofInsulation: 'foam',
  score: 88,
  aiRecommendations: 'Excellent envelope choice. Upgrading to Triple Glazed windows could reduce cooling load by another 8% in peak July heat. Consider installing 12 photovoltaic panels on the south roof.',
  uid: 'anonymous',
  createdAt: new Date()
};

export const seedLandingData = async () => {
  try {
    console.log('[SEED] Starting Firestore seed process...');

    await setDoc(doc(db, 'siteContent', 'landing'), {
      en: dictionaries.en,
      ar: dictionaries.ar,
      updatedAt: new Date().toISOString()
    });

    for (const f of GRID_FEATURES_DATA.en) await setDoc(doc(db, 'gridFeatures_en', f.id), f);
    for (const f of GRID_FEATURES_DATA.ar) await setDoc(doc(db, 'gridFeatures_ar', f.id), f);
    for (const c of CONTRACTORS_SEED) await setDoc(doc(db, 'contractors', c.id), c);
    for (const m of MATERIALS_SEED) await setDoc(doc(db, 'materials', m.id), m);
    for (const o of MATERIAL_ORDERS_SEED) await setDoc(doc(db, 'materialOrders', o.id), o);
    
    // Seed Phase 9 content
    for (const s of SCHEDULE_SEED) await setDoc(doc(db, 'projectSchedule', s.id), s);
    for (const vo of VARIATIONS_SEED) await setDoc(doc(db, 'changeOrders', vo.id), vo);
    
    // Seed Vault, Warranties, Notifications and Chat
    for (const v of VAULT_SEED) await setDoc(doc(db, 'homeVault', v.id), v);
    for (const w of WARRANTY_SEED) await setDoc(doc(db, 'projectWarranties', w.id), w);
    for (const n of NOTIFICATIONS_SEED) await setDoc(doc(db, 'notifications', n.id), n);
    for (const msg of CHAT_SEED) await setDoc(doc(db, 'siteMessages', msg.id), msg);

    // Seed Phase 10: Sustainability
    await setDoc(doc(db, 'greenAudits', GREEN_AUDIT_SEED.id), GREEN_AUDIT_SEED);

    console.log('[SEED] Firestore seed 100% complete!');
    return true;
  } catch (error: any) {
    console.error('[SEED] Error during seed:', error);
    throw error;
  }
};
