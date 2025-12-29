
import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Home, 
  Sparkles, 
  Gavel, 
  ShieldCheck, 
  ClipboardCheck, 
  FileSearch, 
  Users, 
  ShoppingBag, 
  LayoutDashboard, 
  Globe, 
  Menu, 
  X, 
  PlusCircle,
  Database,
  PanelLeftClose,
  PanelLeft,
  Briefcase,
  HeartPulse,
  LogOut,
  User as UserIcon,
  LogIn,
  Calculator,
  TrendingUp,
  Archive,
  ShieldAlert,
  Truck,
  Bell,
  MessageSquare,
  Calendar,
  Layers,
  Leaf,
  ArrowRight
} from 'lucide-react';
import { auth } from '../lib/firebase/client';
import { onAuthStateChanged, signOut, User } from 'firebase/auth';
import { Locale, dictionaries } from '../lib/i18n/dictionaries';
import AuthModal from './AuthModal';
import NotificationsCenter from './NotificationsCenter';

interface SidebarProps {
  locale: Locale;
  isCollapsed: boolean;
  setIsCollapsed: (collapsed: boolean) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ locale, isCollapsed, setIsCollapsed }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const t = dictionaries[locale].nav;
  const authT = dictionaries[locale].auth;

  const brandName = locale === 'en' ? "Bana’a 360" : "بناء ٣٦٠";
  const tagline = locale === 'en' ? "Design • Price • Build" : "تصميم • تسعير • بناء";

  // Determine if we are on the landing page (root or /en /ar without sub-routes)
  const isLandingPage = location.pathname === `/${locale}` || location.pathname === '/' || location.pathname === `/${locale}/`;

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      // Only update if the user state actually changes (avoiding potential loop issues)
      setCurrentUser(prev => {
        if (prev?.uid === user?.uid) return prev;
        return user;
      });
    });
    return () => unsub();
  }, []);

  // Auto-redirect to dashboard ONLY when user logs in or on initial load.
  // Removed 'isLandingPage' from dependency array to allow explicit navigation to Home.
  useEffect(() => {
    if (currentUser && isLandingPage) {
      navigate(`/${locale}/dashboard`);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser]); 

  const navItems = [
    { id: 'home', icon: <Home size={20} />, label: locale === 'en' ? 'Home' : 'الرئيسية', path: `/${locale}` },
    { id: 'dashboard', icon: <LayoutDashboard size={20} />, label: t.dashboard, path: `/${locale}/dashboard` },
    // Moved Marketplace and Materials higher up for visibility
    { id: 'marketplace', icon: <Users size={20} />, label: t.marketplace, path: `/${locale}/marketplace` },
    { id: 'materials', icon: <ShoppingBag size={20} />, label: t.materials, path: `/${locale}/materials` },
    { id: 'sustainability', icon: <Leaf size={20} />, label: t.sustainability, path: `/${locale}/eco-build` },
    { id: 'roadmap', icon: <Calendar size={20} />, label: t.roadmap, path: `/${locale}/roadmap` },
    { id: 'variations', icon: <Layers size={20} />, label: t.variations, path: `/${locale}/variations` },
    { id: 'messenger', icon: <MessageSquare size={20} />, label: t.messenger, path: `/${locale}/messenger` },
    { id: 'procurement', icon: <Truck size={20} />, label: t.procurement, path: `/${locale}/procurement` },
    { id: 'safety', icon: <ShieldAlert size={20} />, label: t.safety, path: `/${locale}/safety-sentinel` },
    { id: 'roi', icon: <TrendingUp size={20} />, label: t.roi, path: `/${locale}/roi-analytics` },
    { id: 'vault', icon: <Archive size={20} />, label: t.vault, path: `/${locale}/home-vault` },
    { id: 'budgeter', icon: <Calculator size={20} />, label: t.budgeter, path: `/${locale}/budget-planner` },
    { id: 'maintenance', icon: <HeartPulse size={20} />, label: t.maintenance, path: `/${locale}/maintenance` },
    { id: 'profile', icon: <Briefcase size={20} />, label: t.profile, path: `/${locale}/profile` },
    { id: 'design-studio', icon: <Sparkles size={20} />, label: t.designStudio, path: `/${locale}/design-studio` },
    { id: 'bidding', icon: <Gavel size={20} />, label: t.bidding, path: `/${locale}/bidding` },
    { id: 'escrow', icon: <ShieldCheck size={20} />, label: locale === 'en' ? 'Escrow' : 'الضمان', path: `/${locale}/escrow` },
    { id: 'permits', icon: <ClipboardCheck size={20} />, label: t.permits, path: `/${locale}/permits` },
    { id: 'legal', icon: <FileSearch size={20} />, label: t.legal, path: `/${locale}/legal-bot` },
  ];

  const handleLangToggle = () => {
    const currentPath = location.pathname;
    const newPath = currentPath.startsWith('/en') 
      ? currentPath.replace('/en', '/ar') 
      : currentPath.replace('/ar', '/en');
    navigate(newPath);
  };

  const handleLogout = () => {
    signOut(auth).then(() => {
      navigate(`/${locale}`);
    });
  };

  const handleSignInOrDashboard = () => {
    if (currentUser) {
      navigate(`/${locale}/dashboard`);
    } else {
      setIsAuthOpen(true);
    }
  };

  const SidebarContent = ({ mobile = false }: { mobile?: boolean }) => (
    <div className={`flex flex-col h-full bg-white border-e border-gray-100 transition-all duration-300 ${!mobile && isCollapsed ? 'p-4 w-[100px]' : 'p-6 w-[280px]'}`}>
      <div className={`flex flex-col items-center mb-12 px-2 ${!mobile && isCollapsed ? 'justify-center' : ''}`}>
        <div 
          className={`flex ${(!isCollapsed || mobile) ? 'flex-col' : ''} items-center gap-4 cursor-pointer overflow-hidden whitespace-nowrap group`} 
          onClick={() => navigate(`/${locale}`)}
        >
          <img 
            src="https://ik.imagekit.io/heuburlud/a1opn7o8.png" 
            alt="Logo" 
            className={`${(!isCollapsed || mobile) ? 'w-20 h-20' : 'w-10 h-10'} object-contain shrink-0 transition-all duration-300 group-hover:scale-105`} 
          />
          {(!isCollapsed || mobile) && (
            <div className="flex flex-col items-center text-center">
              <span className="text-3xl font-black text-gray-900 tracking-tight leading-none">{brandName}</span>
              <span className="text-xs font-bold text-blue-600 uppercase tracking-widest mt-2">{tagline}</span>
            </div>
          )}
        </div>
        {!mobile && (
          <button 
            onClick={() => setIsCollapsed(!isCollapsed)} 
            className={`mt-4 p-2 hover:bg-gray-100 rounded-xl text-gray-400 transition-colors ${isCollapsed ? 'hidden' : 'block'}`}
          >
            <PanelLeftClose size={20} />
          </button>
        )}
      </div>

      <nav className={`flex-1 space-y-1 overflow-y-auto no-scrollbar ${!mobile && isCollapsed ? 'pt-4' : ''}`}>
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <button key={item.id} onClick={() => { navigate(item.path); setIsMobileOpen(false); }} title={isCollapsed && !mobile ? item.label : undefined}
              className={`w-full flex items-center gap-3 py-3 rounded-2xl font-bold transition-all group overflow-hidden whitespace-nowrap ${!mobile && isCollapsed ? 'px-0 justify-center' : 'px-4'} ${isActive ? 'bg-blue-600 text-white shadow-lg shadow-blue-100' : 'text-gray-500 hover:bg-gray-50 hover:text-blue-600'}`}>
              <span className={`shrink-0 ${isActive ? 'text-white' : 'text-blue-500 group-hover:text-blue-600'}`}>{item.icon}</span>
              {(!isCollapsed || mobile) && <span className="text-sm">{item.label}</span>}
            </button>
          );
        })}
      </nav>

      <div className={`mt-8 space-y-2 border-t border-gray-50 pt-6 ${!mobile && isCollapsed ? 'items-center' : ''}`}>
        
        {currentUser ? (
          <div className={`w-full bg-gray-50 rounded-2xl p-4 flex flex-col gap-4 ${!mobile && isCollapsed ? 'items-center' : ''}`}>
             <div className="flex items-center gap-3">
               <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white shrink-0">
                  <UserIcon size={20} />
               </div>
               {(!isCollapsed || mobile) && (
                 <div className="overflow-hidden">
                   <p className="text-sm font-black text-gray-900 truncate">{currentUser.displayName || currentUser.email?.split('@')[0]}</p>
                   <p className="text-[10px] text-gray-400 truncate">{currentUser.email}</p>
                 </div>
               )}
             </div>
             <button onClick={handleLogout} className="w-full flex items-center justify-center gap-2 py-2 text-xs font-black text-red-500 hover:bg-red-50 rounded-xl transition-all">
                <LogOut size={14} />
                {(!isCollapsed || mobile) && authT.logout}
             </button>
          </div>
        ) : (
          <button 
            onClick={() => setIsAuthOpen(true)}
            className={`w-full bg-blue-600 text-white py-4 rounded-2xl font-black flex items-center justify-center gap-2 hover:bg-blue-700 transition-all mb-4 ${!mobile && isCollapsed ? 'px-0' : 'px-4'}`}
          >
            <LogIn size={18} className="shrink-0" />
            {(!isCollapsed || mobile) && <span className="text-sm truncate">{t.login}</span>}
          </button>
        )}

        <div className="h-2" />

        {(!isCollapsed || mobile) ? (
          <>
            <button onClick={handleLangToggle} className="w-full flex items-center justify-between px-4 py-3 rounded-xl text-xs font-bold text-gray-400 hover:bg-gray-50 transition-all">
              <div className="flex items-center gap-2"><Globe size={16} />{t.langSwitch}</div>
              <span className="uppercase opacity-50">{locale === 'en' ? 'ar' : 'en'}</span>
            </button>
            <button onClick={() => navigate('/admin/seed')} className="w-full flex items-center gap-2 px-4 py-3 rounded-xl text-xs font-bold text-gray-400 hover:bg-gray-50 transition-all">
              <Database size={16} />Database Setup
            </button>
          </>
        ) : (
          <button onClick={handleLangToggle} title={t.langSwitch} className="w-full flex justify-center py-3 rounded-xl text-gray-400 hover:bg-gray-50"><Globe size={20} /></button>
        )}
      </div>
      <AuthModal locale={locale} isOpen={isAuthOpen} onClose={() => setIsAuthOpen(false)} />
    </div>
  );

  return (
    <>
      <div className={`hidden lg:flex fixed top-[30px] ${locale === 'ar' ? 'left-[30px]' : 'right-[30px]'} z-[100] gap-4 items-center`}>
        {/* Sign In / Dashboard Button & Language Switch - Only visible if specified or on landing */}
        {isLandingPage && (
          <>
            <button
              onClick={handleLangToggle}
              className="p-3 bg-white border border-gray-100 rounded-xl hover:bg-blue-50 hover:text-blue-600 transition-all shadow-sm flex items-center gap-2 font-bold text-sm text-gray-700 group"
            >
              <Globe size={20} className="text-gray-400 group-hover:text-blue-600" />
              {t.langSwitch}
            </button>
            <button
              onClick={handleSignInOrDashboard}
              className="p-3 bg-white border border-gray-100 rounded-xl hover:bg-blue-50 hover:text-blue-600 transition-all shadow-sm flex items-center gap-2 font-bold text-sm text-gray-700 group"
            >
              {currentUser ? <LayoutDashboard size={20} className="text-blue-600"/> : <LogIn size={20} className="text-gray-400 group-hover:text-blue-600" />}
              {currentUser ? t.dashboard : t.login}
            </button>
          </>
        )}
        <NotificationsCenter locale={locale} />
      </div>

      {/* Show Toggle Panel button only if Sidebar is allowed (not landing page) */}
      {!isMobileOpen && isCollapsed && !isLandingPage && (
        <button 
          onClick={() => setIsCollapsed(false)} 
          className={`hidden lg:flex fixed top-[112px] ${locale === 'ar' ? 'right-[30px]' : 'left-[30px]'} z-[60] bg-white p-2.5 rounded-xl border border-gray-100 shadow-xl text-blue-600 hover:bg-blue-50 transition-all active:scale-95`}
        >
          <PanelLeft size={20} />
        </button>
      )}

      {/* Mobile Header */}
      <div className="lg:hidden fixed top-0 inset-x-0 h-28 bg-white/80 backdrop-blur-md border-b border-gray-100 z-[60] flex items-center justify-between px-6">
        <div className="flex items-center gap-3" onClick={() => navigate(`/${locale}`)}>
          <img src="https://ik.imagekit.io/heuburlud/a1opn7o8.png" className="w-10 h-10 object-contain" alt="logo" />
          <div>
             <span className="block font-black text-gray-900 text-xl leading-none">{brandName}</span>
             <span className="text-[10px] font-bold text-blue-600 uppercase tracking-widest">{tagline}</span>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <NotificationsCenter locale={locale} />
          {/* On Landing Page Mobile, show Login button instead of Menu, or next to it */}
          {isLandingPage ? (
             <button 
                onClick={handleSignInOrDashboard}
                className="p-3 bg-white border border-gray-100 rounded-xl text-blue-600 shadow-sm"
             >
                {currentUser ? <LayoutDashboard size={20} /> : <LogIn size={20} />}
             </button>
          ) : (
             <button onClick={() => setIsMobileOpen(true)} className="p-2 text-gray-600 bg-gray-50 rounded-xl"><Menu size={20} /></button>
          )}
        </div>
      </div>

      <AnimatePresence>
        {isMobileOpen && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setIsMobileOpen(false)} className="fixed inset-0 bg-gray-900/40 backdrop-blur-sm z-[70] lg:hidden" />
            <motion.div initial={{ x: locale === 'ar' ? '100%' : '-100%' }} animate={{ x: 0 }} exit={{ x: locale === 'ar' ? '100%' : '-100%' }} transition={{ type: 'spring', damping: 25, stiffness: 200 }} className={`fixed inset-y-0 ${locale === 'ar' ? 'right-0' : 'left-0'} w-[280px] z-[80] lg:hidden`}><SidebarContent mobile /><button onClick={() => setIsMobileOpen(false)} className={`absolute top-6 ${locale === 'ar' ? 'left-4' : 'right-4'} p-2 text-gray-400 hover:text-gray-900`}><X size={20} /></button></motion.div>
          </>
        )}
      </AnimatePresence>
      
      {/* Desktop Sidebar Aside - Hidden on Landing Page */}
      {!isLandingPage && (
        <aside className={`hidden lg:block fixed inset-y-0 ${locale === 'ar' ? 'right-0' : 'left-0'} z-50 transition-all duration-300 ${isCollapsed ? 'w-[100px]' : 'w-[280px]'} overflow-hidden`}>
          <SidebarContent />
        </aside>
      )}
      
      {/* Auth Modal is always rendered but controlled via state */}
      <AuthModal locale={locale} isOpen={isAuthOpen} onClose={() => setIsAuthOpen(false)} />
    </>
  );
};

export default Sidebar;
