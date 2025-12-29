
import React, { useEffect, useState } from 'react';
import { HashRouter as Router, Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, ChevronRight, ChevronLeft, AlertCircle, Database, Copy, ShieldAlert, ExternalLink, ArrowRight, ShoppingBag, ClipboardCheck, FileSearch, Gavel, Calculator } from 'lucide-react';
import Sidebar from './components/Sidebar';
import Hero from './components/Hero';
import Milestones6 from './components/Milestones6';
import Grid24 from './components/Grid24';
import FeatureCards3 from './components/FeatureCards3';
import Footer from './components/Footer';
import DesignStudio from './components/DesignStudio';
import ContractorMarketplace from './components/ContractorMarketplace';
import MaterialsMarketplace from './components/MaterialsMarketplace';
import ProjectDashboard from './components/ProjectDashboard';
import PermitTracker from './components/PermitTracker';
import ContractReviewBot from './components/ContractReviewBot';
import BiddingHall from './components/BiddingHall';
import EscrowTracker from './components/EscrowTracker';
import UserProfile from './components/UserProfile';
import MaintenanceHub from './components/MaintenanceHub';
import BudgetPlanner from './components/BudgetPlanner';
import AssetAnalytics from './components/AssetAnalytics';
import DocumentVault from './components/DocumentVault';
import SafetySentinel from './components/SafetySentinel';
import ProcurementTracker from './components/ProcurementTracker';
import SiteMessenger from './components/SiteMessenger';
import InteractiveSchedule from './components/InteractiveSchedule';
import VariationManager from './components/VariationManager';
import SustainabilityManager from './components/SustainabilityManager';
import AuthModal from './components/AuthModal';

// Contractor Portal Imports
import ContractorLayout from './components/contractor/ContractorLayout';
import ContractorDashboard from './components/contractor/ContractorDashboard';
import ContractorLogin from './components/contractor/ContractorLogin';
import OpportunityBoard from './components/contractor/OpportunityBoard';
import TenderRoom from './components/contractor/TenderRoom';
import ContractorActiveSites from './components/contractor/ContractorActiveSites';
import ContractorSchedule from './components/contractor/ContractorSchedule';
import ContractorFinancials from './components/contractor/ContractorFinancials';
import ContractorProcurement from './components/contractor/ContractorProcurement';
import ContractorSettings from './components/contractor/ContractorSettings';
import ContractorVariations from './components/contractor/ContractorVariations';
import ContractorSafety from './components/contractor/ContractorSafety';

import { Locale, dictionaries } from './lib/i18n/dictionaries';
import { useLandingContent } from './hooks/useLandingContent';
import { seedLandingData } from './lib/firebase/seed';
import { createProjectInquiry } from './lib/firebase/projects';
import { auth } from './lib/firebase/client';
import { onAuthStateChanged } from 'firebase/auth';

/**
 * FeatureShowcase: Interactive teasers for platform modules
 */
const FeatureShowcase: React.FC<{ locale: Locale }> = ({ locale }) => {
  const navigate = useNavigate();
  const d = dictionaries[locale] || dictionaries['en'];
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [pendingPath, setPendingPath] = useState<string | null>(null);

  useEffect(() => {
    // Watch for auth state changes. If user logs in and had a pending path, redirect them.
    const unsub = onAuthStateChanged(auth, (user) => {
      if (user && pendingPath) {
        setIsAuthOpen(false);
        navigate(pendingPath);
        setPendingPath(null);
      }
    });
    return () => unsub();
  }, [pendingPath, navigate]);

  const handleModuleClick = (path: string) => {
    if (auth.currentUser) {
      navigate(path);
    } else {
      setPendingPath(path);
      setIsAuthOpen(true);
    }
  };

  const modules = [
    { 
      id: 'materials', 
      icon: <ShoppingBag size={32} />, 
      title: d.materials?.title || 'Materials', 
      body: d.materials?.subtitle || '', 
      path: `/${locale}/materials`,
      color: 'blue'
    },
    { 
      id: 'budgeter', 
      icon: <Calculator size={32} />, 
      title: d.budgeter?.title || 'Budget Planner', 
      body: d.budgeter?.subtitle || '', 
      path: `/${locale}/budget-planner`,
      color: 'cyan'
    },
    { 
      id: 'legal', 
      icon: <FileSearch size={32} />, 
      title: d.legal?.title || 'Legal Bot', 
      body: d.legal?.subtitle || '', 
      path: `/${locale}/legal-bot`,
      color: 'indigo'
    },
    { 
      id: 'bidding', 
      icon: <Gavel size={32} />, 
      title: d.bidding?.title || 'Bidding', 
      body: d.bidding?.subtitle || '', 
      path: `/${locale}/bidding`,
      color: 'red'
    }
  ];

  return (
    <section className="py-24 px-6 bg-[#F7F8FA]">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-5xl font-black text-gray-900 mb-4">
            {locale === 'en' ? 'Platform Command Center' : 'مركز تحكم المنصة'}
          </h2>
          <p className="text-gray-500 max-w-2xl mx-auto">
            {locale === 'en' ? 'Access our specialized AI tools for every stage of your construction journey.' : 'الوصول إلى أدوات الذكاء الاصطناعي المتخصصة لكل مرحلة من مراحل البناء.'}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-8">
          {modules.map((m) => (
            <motion.div
              whileHover={{ y: -5 }}
              key={m.id}
              onClick={() => handleModuleClick(m.path)}
              className="bg-white p-10 rounded-[3rem] shadow-xl shadow-blue-900/5 border border-gray-100 cursor-pointer group flex flex-col justify-between h-full"
            >
              <div>
                <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mb-8 transition-colors group-hover:bg-blue-600 group-hover:text-white">
                  {m.icon}
                </div>
                <h3 className="text-2xl font-black text-gray-900 mb-4">{m.title}</h3>
                <p className="text-gray-500 leading-relaxed mb-8">{m.body}</p>
              </div>
              <div className="flex items-center gap-2 text-blue-600 font-bold group-hover:gap-4 transition-all">
                {locale === 'en' ? 'Open Module' : 'افتح الأداة'}
                <ArrowRight size={20} className={locale === 'ar' ? 'rotate-180' : ''} />
              </div>
            </motion.div>
          ))}
        </div>
      </div>
      <AuthModal locale={locale} isOpen={isAuthOpen} onClose={() => setIsAuthOpen(false)} />
    </section>
  );
};

const LayoutWrapper: React.FC<{ children: React.ReactNode, locale: Locale }> = ({ children, locale }) => {
  const location = useLocation();
  const [isCollapsed, setIsCollapsed] = useState(() => {
    const saved = localStorage.getItem('sidebar-collapsed');
    return saved === 'true';
  });

  const handleToggleCollapse = (collapsed: boolean) => {
    setIsCollapsed(collapsed);
    localStorage.setItem('sidebar-collapsed', String(collapsed));
  };

  useEffect(() => {
    document.documentElement.dir = locale === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = locale;
  }, [locale]);

  // Check if current page is the landing page
  const isLandingPage = location.pathname === `/${locale}` || location.pathname === '/' || location.pathname === `/${locale}/`;

  // Calculate padding: If landing page, 0 padding. Else, depends on sidebar state.
  const desktopPaddingClass = isLandingPage 
    ? '' 
    : (locale === 'ar'
        ? (isCollapsed ? 'lg:pr-[100px]' : 'lg:pr-[280px]')
        : (isCollapsed ? 'lg:pl-[100px]' : 'lg:pl-[280px]'));

  return (
    <div className={`flex min-h-[100dvh] bg-[#F7F8FA] transition-all duration-300 ${locale === 'ar' ? 'font-arabic' : 'font-inter'}`}>
      <Sidebar 
        locale={locale} 
        isCollapsed={isCollapsed} 
        setIsCollapsed={handleToggleCollapse} 
      />
      <div className={`flex-1 flex flex-col w-full transition-all duration-300 ${desktopPaddingClass}`}>
        <main className="flex-1 pt-28 lg:pt-0 overflow-x-hidden">
          {children}
        </main>
        <Footer locale={locale} />
      </div>
    </div>
  );
};

const HomeContent: React.FC<{ locale: Locale }> = ({ locale }) => {
  const { gridFeatures, loading } = useLandingContent(locale);
  return (
    <div className={loading ? 'opacity-50' : 'opacity-100'}>
      <Hero locale={locale} />
      <FeatureShowcase locale={locale} />
      <Grid24 locale={locale} features={gridFeatures} />
      <Milestones6 locale={locale} />
      <FeatureCards3 locale={locale} />
    </div>
  );
};

const GetStartedPage: React.FC<{ locale: Locale }> = ({ locale }) => {
  const navigate = useNavigate();
  const t = dictionaries[locale].intake;
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [successId, setSuccessId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    type: '',
    location: '',
    plotSize: ''
  });

  const handleNext = () => setStep(s => s + 1);
  const handleBack = () => setStep(s => s - 1);

  const handleSubmit = async () => {
    setLoading(true);
    setError(null);
    try {
      const id = await createProjectInquiry({ ...formData, locale });
      setSuccessId(id);
    } catch (e: any) {
      console.error('Submit failed:', e);
      setError(e.message || 'Submission failed. Please check your Firestore Security Rules.');
    } finally {
      setLoading(false);
    }
  };

  if (successId) {
    return (
      <div className="flex-1 flex items-center justify-center p-6 bg-white min-h-[80vh]">
        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-center max-w-md">
          <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle size={40} />
          </div>
          <h1 className="text-3xl font-bold mb-4">{t.success}</h1>
          <p className="text-gray-500 mb-8">{t.refId}: <span className="font-mono font-bold text-blue-600">{successId}</span></p>
          <button onClick={() => navigate(`/${locale}/profile`)} className="bg-blue-600 text-white px-8 py-3 rounded-full font-bold">
            {locale === 'en' ? 'View My Inquiries' : 'عرض طلباتي'}
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="flex-1 bg-[#F7F8FA] py-12 px-6">
      <div className="max-w-xl mx-auto">
        <button onClick={() => navigate(-1)} className="text-gray-400 mb-8 flex items-center gap-2 hover:text-gray-900 transition-colors">
          {locale === 'en' ? <ChevronLeft size={20} /> : <ChevronRight size={20} />}
          {t.back}
        </button>

        <div className="bg-white rounded-[2.5rem] shadow-xl shadow-blue-900/5 p-8 md:p-12 relative overflow-hidden">
          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-100 text-red-600 rounded-2xl flex flex-col gap-2 text-sm">
              <div className="flex items-center gap-3">
                <AlertCircle size={18} />
                <span className="font-bold">Permission Denied</span>
              </div>
              <p className="opacity-80">Firestore is blocking this write. Please visit the <b>Database Setup</b> page to fix your Rules.</p>
            </div>
          )}

          <div className="mb-10">
            <div className="flex justify-between items-center mb-4">
              <h1 className="text-2xl font-bold text-gray-900">{t.title}</h1>
              <span className="text-sm font-bold text-blue-600 bg-blue-50 px-3 py-1 rounded-full">{t.step} {step}/3</span>
            </div>
            <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
              <motion.div animate={{ width: `${(step / 3) * 100}%` }} className="h-full bg-blue-600 rounded-full" />
            </div>
          </div>

          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div key="step1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                <label className="block text-sm font-bold text-gray-700 mb-4">{t.types.label}</label>
                <div className="grid grid-cols-1 gap-3">
                  {['villa', 'renovation', 'extension', 'investment'].map((typeKey) => (
                    <button
                      key={typeKey}
                      onClick={() => { setFormData({ ...formData, type: typeKey }); handleNext(); }}
                      className={`p-5 rounded-2xl text-start border-2 transition-all ${formData.type === typeKey ? 'border-blue-600 bg-blue-50' : 'border-gray-50 bg-gray-50 hover:border-blue-200'}`}
                    >
                      <span className="font-bold text-gray-900">{(t.types as any)[typeKey]}</span>
                    </button>
                  ))}
                </div>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div key="step2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                <label className="block text-sm font-bold text-gray-700 mb-4">{t.location.label}</label>
                <select
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  className="w-full p-4 bg-gray-50 border-none rounded-2xl text-lg font-medium mb-8"
                >
                  <option value="">{locale === 'en' ? 'Select Governorate' : 'اختر المحافظة'}</option>
                  {Object.keys(t.location).filter(k => k !== 'label').map(locKey => (
                    <option key={locKey} value={locKey}>{(t.location as any)[locKey]}</option>
                  ))}
                </select>

                <div className="flex gap-4">
                  <button onClick={handleBack} className="flex-1 py-4 bg-gray-100 rounded-2xl font-bold">{t.back}</button>
                  <button onClick={handleNext} disabled={!formData.location} className="flex-[2] py-4 bg-blue-600 text-white rounded-2xl font-bold disabled:opacity-50">
                    {t.next}
                  </button>
                </div>
              </motion.div>
            )}

            {step === 3 && (
              <motion.div key="step3" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                <div className="space-y-6 mb-8">
                  <input type="text" placeholder={t.details.name} value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} className="w-full p-4 bg-gray-50 border-none rounded-2xl" />
                  <input type="tel" placeholder={t.details.phone} value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} className="w-full p-4 bg-gray-50 border-none rounded-2xl" />
                  <input type="number" placeholder={t.details.plot} value={formData.plotSize} onChange={(e) => setFormData({ ...formData, plotSize: e.target.value })} className="w-full p-4 bg-gray-50 border-none rounded-2xl" />
                </div>
                <div className="flex gap-4">
                  <button onClick={handleBack} className="flex-1 py-4 bg-gray-100 rounded-2xl font-bold">{t.back}</button>
                  <button onClick={handleSubmit} disabled={loading || !formData.name || !formData.phone} className="flex-[2] py-4 bg-blue-600 text-white rounded-2xl font-bold disabled:opacity-50">
                    {loading ? '...' : t.submit}
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

const AdminSeed = () => {
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const navigate = useNavigate();
  return (
    <div className="flex-1 flex items-center justify-center p-6">
      <div className="bg-white p-12 rounded-[3rem] shadow-xl max-w-lg w-full text-center">
        <Database size={48} className="mx-auto mb-6 text-blue-600" />
        <h1 className="text-3xl font-black mb-4">Database Setup</h1>
        <p className="text-gray-500 mb-8">Click below to push baseline data and configuration to your Firestore instance.</p>
        <div className="space-y-4">
          <button 
            disabled={status === 'loading'}
            onClick={async () => {
              setStatus('loading');
              try { await seedLandingData(); setStatus('success'); } catch(e) { setStatus('error'); }
            }} 
            className="w-full bg-blue-600 text-white py-5 rounded-2xl font-bold shadow-lg transition-all active:scale-95 disabled:opacity-50"
          >
            {status === 'loading' ? 'Pushing Data...' : status === 'success' ? 'Seed Successful' : 'Push Baseline Data'}
          </button>
          
          <button 
            onClick={() => navigate('/en')}
            className="w-full flex items-center justify-center gap-2 text-gray-400 hover:text-gray-600 font-bold py-2 transition-colors"
          >
            <ChevronLeft size={20} />
            Return to Website
          </button>
        </div>
      </div>
    </div>
  );
};

const App: React.FC = () => {
  return (
    <Router>
      <Routes>
        <Route path="/en/*" element={
          <Routes>
            {/* Contractor Portal Routes */}
            <Route path="contractor/login" element={<ContractorLogin locale="en" />} />
            <Route path="contractor" element={<ContractorLayout locale="en" />}>
              <Route index element={<ContractorDashboard locale="en" />} />
              <Route path="opportunities" element={<OpportunityBoard locale="en" />} />
              <Route path="active" element={<ContractorActiveSites locale="en" />} />
              <Route path="schedule" element={<ContractorSchedule locale="en" />} />
              <Route path="financials" element={<ContractorFinancials locale="en" />} />
              <Route path="procurement" element={<ContractorProcurement locale="en" />} />
              <Route path="settings" element={<ContractorSettings locale="en" />} />
              <Route path="variations" element={<ContractorVariations locale="en" />} />
              <Route path="safety" element={<ContractorSafety locale="en" />} />
              <Route path="tender/:id" element={<TenderRoom locale="en" />} />
            </Route>
            
            {/* Client Portal Routes */}
            <Route path="*" element={
              <LayoutWrapper locale="en">
                <Routes>
                  <Route path="/" element={<HomeContent locale="en" />} />
                  <Route path="/profile" element={<UserProfile locale="en" />} />
                  <Route path="/design-studio" element={<DesignStudio locale="en" />} />
                  <Route path="/marketplace" element={<ContractorMarketplace locale="en" />} />
                  <Route path="/materials" element={<MaterialsMarketplace locale="en" />} />
                  <Route path="/bidding" element={<BiddingHall locale="en" />} />
                  <Route path="/escrow" element={<EscrowTracker locale="en" />} />
                  <Route path="/permits" element={<PermitTracker locale="en" />} />
                  <Route path="/legal-bot" element={<ContractReviewBot locale="en" />} />
                  <Route path="/dashboard" element={<ProjectDashboard locale="en" />} />
                  <Route path="/maintenance" element={<MaintenanceHub locale="en" />} />
                  <Route path="/budget-planner" element={<BudgetPlanner locale="en" />} />
                  <Route path="/roi-analytics" element={<AssetAnalytics locale="en" />} />
                  <Route path="/home-vault" element={<DocumentVault locale="en" />} />
                  <Route path="/safety-sentinel" element={<SafetySentinel locale="en" />} />
                  <Route path="/procurement" element={<ProcurementTracker locale="en" />} />
                  <Route path="/messenger" element={<SiteMessenger locale="en" />} />
                  <Route path="/roadmap" element={<InteractiveSchedule locale="en" />} />
                  <Route path="/variations" element={<VariationManager locale="en" />} />
                  <Route path="/eco-build" element={<SustainabilityManager locale="en" />} />
                  <Route path="/get-started" element={<GetStartedPage locale="en" />} />
                </Routes>
              </LayoutWrapper>
            } />
          </Routes>
        } />
        <Route path="/ar/*" element={
          <Routes>
            {/* Contractor Portal Routes */}
            <Route path="contractor/login" element={<ContractorLogin locale="ar" />} />
            <Route path="contractor" element={<ContractorLayout locale="ar" />}>
              <Route index element={<ContractorDashboard locale="ar" />} />
              <Route path="opportunities" element={<OpportunityBoard locale="ar" />} />
              <Route path="active" element={<ContractorActiveSites locale="ar" />} />
              <Route path="schedule" element={<ContractorSchedule locale="ar" />} />
              <Route path="financials" element={<ContractorFinancials locale="ar" />} />
              <Route path="procurement" element={<ContractorProcurement locale="ar" />} />
              <Route path="settings" element={<ContractorSettings locale="ar" />} />
              <Route path="variations" element={<ContractorVariations locale="ar" />} />
              <Route path="safety" element={<ContractorSafety locale="ar" />} />
              <Route path="tender/:id" element={<TenderRoom locale="ar" />} />
            </Route>

            {/* Client Portal Routes */}
            <Route path="*" element={
              <LayoutWrapper locale="ar">
                 <Routes>
                  <Route path="/" element={<HomeContent locale="ar" />} />
                  <Route path="/profile" element={<UserProfile locale="ar" />} />
                  <Route path="/design-studio" element={<DesignStudio locale="ar" />} />
                  <Route path="/marketplace" element={<ContractorMarketplace locale="ar" />} />
                  <Route path="/materials" element={<MaterialsMarketplace locale="ar" />} />
                  <Route path="/bidding" element={<BiddingHall locale="ar" />} />
                  <Route path="/escrow" element={<EscrowTracker locale="ar" />} />
                  <Route path="/permits" element={<PermitTracker locale="ar" />} />
                  <Route path="/legal-bot" element={<ContractReviewBot locale="ar" />} />
                  <Route path="/dashboard" element={<ProjectDashboard locale="ar" />} />
                  <Route path="/maintenance" element={<MaintenanceHub locale="ar" />} />
                  <Route path="/budget-planner" element={<BudgetPlanner locale="ar" />} />
                  <Route path="/roi-analytics" element={<AssetAnalytics locale="ar" />} />
                  <Route path="/home-vault" element={<DocumentVault locale="ar" />} />
                  <Route path="/safety-sentinel" element={<SafetySentinel locale="ar" />} />
                  <Route path="/procurement" element={<ProcurementTracker locale="ar" />} />
                  <Route path="/messenger" element={<SiteMessenger locale="ar" />} />
                  <Route path="/roadmap" element={<InteractiveSchedule locale="ar" />} />
                  <Route path="/variations" element={<VariationManager locale="ar" />} />
                  <Route path="/eco-build" element={<SustainabilityManager locale="ar" />} />
                  <Route path="/get-started" element={<GetStartedPage locale="ar" />} />
                </Routes>
              </LayoutWrapper>
            } />
          </Routes>
        } />
        <Route path="/admin/seed" element={<AdminSeed />} />
        <Route path="*" element={<Navigate to="/en" replace />} />
      </Routes>
    </Router>
  );
};

export default App;
