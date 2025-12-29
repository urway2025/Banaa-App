
import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  LayoutDashboard, 
  Briefcase, 
  Calendar, 
  DollarSign, 
  Settings, 
  LogOut, 
  Menu, 
  X, 
  Globe, 
  Map, 
  Truck,
  PanelLeftClose,
  PanelLeft,
  Users,
  Layers,
  ShieldAlert
} from 'lucide-react';
import { auth } from '../../lib/firebase/client';
import { signOut } from 'firebase/auth';
import { Locale, dictionaries } from '../../lib/i18n/dictionaries';

interface SidebarProps {
  locale: Locale;
  isCollapsed: boolean;
  setIsCollapsed: (collapsed: boolean) => void;
}

const ContractorSidebar: React.FC<SidebarProps> = ({ locale, isCollapsed, setIsCollapsed }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const t = dictionaries[locale].contractor?.nav || dictionaries['en'].contractor.nav;

  const navItems = [
    { id: 'dashboard', icon: <LayoutDashboard size={20} />, label: t.dashboard, path: `/${locale}/contractor` },
    { id: 'tenders', icon: <Briefcase size={20} />, label: t.tenders, path: `/${locale}/contractor/opportunities` },
    { id: 'active', icon: <Map size={20} />, label: t.active, path: `/${locale}/contractor/active` },
    { id: 'schedule', icon: <Calendar size={20} />, label: t.schedule, path: `/${locale}/contractor/schedule` },
    { id: 'variations', icon: <Layers size={20} />, label: t.variations, path: `/${locale}/contractor/variations` },
    { id: 'safety', icon: <ShieldAlert size={20} />, label: t.safety, path: `/${locale}/contractor/safety` },
    { id: 'procurement', icon: <Truck size={20} />, label: t.procurement, path: `/${locale}/contractor/procurement` },
    { id: 'financials', icon: <DollarSign size={20} />, label: t.financials, path: `/${locale}/contractor/financials` },
    { id: 'settings', icon: <Settings size={20} />, label: t.settings, path: `/${locale}/contractor/settings` },
    { id: 'marketplace', icon: <Users size={20} />, label: t.marketplace || 'Marketplace', path: `/${locale}/marketplace` },
  ];

  const handleLangToggle = () => {
    const currentPath = location.pathname;
    const newPath = currentPath.startsWith('/en') 
      ? currentPath.replace('/en', '/ar') 
      : currentPath.replace('/ar', '/en');
    navigate(newPath);
  };

  const handleLogout = () => {
    signOut(auth).then(() => navigate(`/${locale}/contractor/login`));
  };

  const SidebarContent = ({ mobile = false }: { mobile?: boolean }) => (
    <div 
      className={`flex flex-col h-full bg-white border-e border-gray-100 transition-all duration-300 ${!mobile && isCollapsed ? 'p-4 w-[100px]' : 'p-6 w-[280px]'}`}
      dir={locale === 'ar' ? 'rtl' : 'ltr'}
    >
      <div className={`flex flex-col items-center mb-10 px-2 ${!mobile && isCollapsed ? 'justify-center' : ''}`}>
        <div 
          className={`flex ${(!isCollapsed || mobile) ? 'flex-col' : ''} items-center gap-3 cursor-pointer overflow-hidden whitespace-nowrap`} 
          onClick={() => navigate(`/${locale}/contractor`)}
        >
          <div className="w-12 h-12 bg-gray-900 text-white rounded-xl flex items-center justify-center shadow-lg">
             <img src="https://ik.imagekit.io/heuburlud/Bicon%20Black.png" className="w-6 h-6 object-contain filter invert brightness-0" alt="logo" />
          </div>
          {(!isCollapsed || mobile) && (
            <div className="flex flex-col items-center text-center">
              <span className="text-xl font-black text-gray-900 tracking-tight">Bana’a Pro</span>
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Contractor OS</span>
            </div>
          )}
        </div>
        {!mobile && (
          <button 
            onClick={() => setIsCollapsed(!isCollapsed)} 
            className={`mt-6 p-2 hover:bg-gray-100 rounded-xl text-gray-400 transition-colors ${isCollapsed ? 'hidden' : 'block'}`}
          >
            <PanelLeftClose size={20} className={locale === 'ar' ? 'rotate-180' : ''} />
          </button>
        )}
      </div>

      <nav className="flex-1 space-y-2 overflow-y-auto no-scrollbar">
        {navItems.map((item) => {
          // Exact match for dashboard, startsWith for others to handle sub-routes
          const isActive = item.path === `/${locale}/contractor` 
            ? location.pathname === item.path 
            : location.pathname.startsWith(item.path);

          return (
            <button 
              key={item.id} 
              onClick={() => { navigate(item.path); setIsMobileOpen(false); }} 
              title={isCollapsed && !mobile ? item.label : undefined}
              className={`w-full flex items-center gap-3 py-3 rounded-xl font-bold transition-all group overflow-hidden whitespace-nowrap ${!mobile && isCollapsed ? 'px-0 justify-center' : 'px-4'} ${isActive ? 'bg-gray-900 text-white shadow-lg shadow-gray-200' : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'}`}
            >
              <span className={`shrink-0 ${isActive ? 'text-white' : 'text-gray-400 group-hover:text-gray-900'}`}>{item.icon}</span>
              {(!isCollapsed || mobile) && <span className="text-sm">{item.label}</span>}
            </button>
          );
        })}
      </nav>

      <div className={`mt-8 space-y-2 border-t border-gray-50 pt-6 ${!mobile && isCollapsed ? 'items-center' : ''}`}>
        {(!isCollapsed || mobile) ? (
          <>
            <button onClick={handleLangToggle} className="w-full flex items-center justify-between px-4 py-3 rounded-xl text-xs font-bold text-gray-400 hover:bg-gray-50 transition-all">
              <div className="flex items-center gap-2"><Globe size={16} />{locale === 'en' ? 'العربية' : 'English'}</div>
              <span className="uppercase opacity-50">{locale === 'en' ? 'ar' : 'en'}</span>
            </button>
            <button onClick={handleLogout} className="w-full flex items-center gap-2 px-4 py-3 rounded-xl text-xs font-bold text-red-500 hover:bg-red-50 transition-all">
              <LogOut size={16} />{t.logout}
            </button>
          </>
        ) : (
          <>
            <button onClick={handleLangToggle} className="w-full flex justify-center py-3 rounded-xl text-gray-400 hover:bg-gray-50"><Globe size={20} /></button>
            <button onClick={handleLogout} className="w-full flex justify-center py-3 rounded-xl text-red-500 hover:bg-red-50"><LogOut size={20} /></button>
          </>
        )}
      </div>
    </div>
  );

  return (
    <>
      {!isMobileOpen && isCollapsed && (
        <button 
          onClick={() => setIsCollapsed(false)} 
          className={`hidden lg:flex fixed top-6 ${locale === 'ar' ? 'right-6' : 'left-6'} z-[60] bg-white p-2.5 rounded-xl border border-gray-100 shadow-xl text-gray-600 hover:bg-gray-50 transition-all`}
        >
          <PanelLeft size={20} className={locale === 'ar' ? 'rotate-180' : ''} />
        </button>
      )}

      <div className="lg:hidden fixed top-0 inset-x-0 h-20 bg-white/90 backdrop-blur-md border-b border-gray-100 z-[60] flex items-center justify-between px-6" dir={locale === 'ar' ? 'rtl' : 'ltr'}>
        <div className="flex items-center gap-2" onClick={() => navigate(`/${locale}/contractor`)}>
          <div className="w-8 h-8 bg-gray-900 text-white rounded-lg flex items-center justify-center">
             <img src="https://ik.imagekit.io/heuburlud/Bicon%20Black.png" className="w-4 h-4 object-contain filter invert brightness-0" alt="logo" />
          </div>
          <span className="font-black text-gray-900">Bana’a Pro</span>
        </div>
        <button onClick={() => setIsMobileOpen(true)} className="p-2 text-gray-600 bg-gray-50 rounded-lg"><Menu size={24} /></button>
      </div>

      <AnimatePresence>
        {isMobileOpen && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setIsMobileOpen(false)} className="fixed inset-0 bg-gray-900/40 backdrop-blur-sm z-[70] lg:hidden" />
            <motion.div initial={{ x: locale === 'ar' ? '100%' : '-100%' }} animate={{ x: 0 }} exit={{ x: locale === 'ar' ? '100%' : '-100%' }} transition={{ type: 'spring', damping: 25, stiffness: 200 }} className={`fixed inset-y-0 ${locale === 'ar' ? 'right-0' : 'left-0'} w-[280px] z-[80] lg:hidden`}>
              <SidebarContent mobile />
              <button onClick={() => setIsMobileOpen(false)} className={`absolute top-4 ${locale === 'ar' ? 'left-4' : 'right-4'} p-2 text-gray-400 hover:text-gray-900`}>
                <X size={20} />
              </button>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <aside className={`hidden lg:block fixed inset-y-0 ${locale === 'ar' ? 'right-0' : 'left-0'} z-50 transition-all duration-300 ${isCollapsed ? 'w-[100px]' : 'w-[280px]'} overflow-hidden shadow-xl shadow-blue-900/5`}>
        <SidebarContent />
      </aside>
    </>
  );
};

export default ContractorSidebar;
