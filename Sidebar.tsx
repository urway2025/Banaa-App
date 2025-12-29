
import React, { useState } from 'react';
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
  Briefcase
} from 'lucide-react';
import { Locale, dictionaries } from '../lib/i18n/dictionaries';

interface SidebarProps {
  locale: Locale;
  isCollapsed: boolean;
  setIsCollapsed: (collapsed: boolean) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ locale, isCollapsed, setIsCollapsed }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const t = dictionaries[locale].nav;

  const navItems = [
    { id: 'home', icon: <Home size={20} />, label: locale === 'en' ? 'Home' : 'الرئيسية', path: `/${locale}` },
    { id: 'dashboard', icon: <LayoutDashboard size={20} />, label: t.dashboard, path: `/${locale}/dashboard` },
    { id: 'profile', icon: <Briefcase size={20} />, label: t.profile, path: `/${locale}/profile` },
    { id: 'design-studio', icon: <Sparkles size={20} />, label: t.designStudio, path: `/${locale}/design-studio` },
    { id: 'bidding', icon: <Gavel size={20} />, label: t.bidding, path: `/${locale}/bidding` },
    { id: 'escrow', icon: <ShieldCheck size={20} />, label: locale === 'en' ? 'Escrow' : 'الضمان', path: `/${locale}/escrow` },
    { id: 'permits', icon: <ClipboardCheck size={20} />, label: t.permits, path: `/${locale}/permits` },
    { id: 'legal', icon: <FileSearch size={20} />, label: t.legal, path: `/${locale}/legal-bot` },
    { id: 'marketplace', icon: <Users size={20} />, label: t.marketplace, path: `/${locale}/marketplace` },
    { id: 'materials', icon: <ShoppingBag size={20} />, label: t.materials, path: `/${locale}/materials` },
  ];

  const handleLangToggle = () => {
    const currentPath = location.pathname;
    const newPath = currentPath.startsWith('/en') 
      ? currentPath.replace('/en', '/ar') 
      : currentPath.replace('/ar', '/en');
    navigate(newPath);
  };

  const SidebarContent = ({ mobile = false }: { mobile?: boolean }) => (
    <div className={`flex flex-col h-full bg-white border-e border-gray-100 transition-all duration-300 ${!mobile && isCollapsed ? 'p-4 w-[100px]' : 'p-6 w-[280px]'}`}>
      <div className={`flex items-center mb-10 px-2 ${!mobile && isCollapsed ? 'justify-center' : 'justify-between'}`}>
        <div className="flex items-center gap-3 cursor-pointer overflow-hidden whitespace-nowrap" onClick={() => navigate(`/${locale}`)}>
          <img src="https://ik.imagekit.io/heuburlud/Banaa%20Logo%20PNG.png" alt="Logo" className="w-20 h-20 object-contain shrink-0" />
          {(!isCollapsed || mobile) && <span className="text-xl font-black text-gray-900 tracking-tight">Bana’a 360</span>}
        </div>
        {!mobile && (
          <button onClick={() => setIsCollapsed(!isCollapsed)} className={`p-2 hover:bg-gray-100 rounded-xl text-gray-400 transition-colors ${isCollapsed ? 'hidden' : 'block'}`}>
            <PanelLeftClose size={20} />
          </button>
        )}
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto no-scrollbar">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <button key={item.id} onClick={() => { navigate(item.path); setIsMobileOpen(false); }} title={isCollapsed && !mobile ? item.label : undefined}
              className={`w-full flex items-center gap-3 py-3.5 rounded-2xl font-bold transition-all group overflow-hidden whitespace-nowrap ${!mobile && isCollapsed ? 'px-0 justify-center' : 'px-4'} ${isActive ? 'bg-blue-600 text-white shadow-lg shadow-blue-100' : 'text-gray-500 hover:bg-gray-50 hover:text-blue-600'}`}>
              <span className={`shrink-0 ${isActive ? 'text-white' : 'text-blue-500 group-hover:text-blue-600'}`}>{item.icon}</span>
              {(!isCollapsed || mobile) && <span className="text-sm">{item.label}</span>}
            </button>
          );
        })}
      </nav>

      <div className={`mt-8 space-y-2 border-t border-gray-50 pt-6 ${!mobile && isCollapsed ? 'items-center' : ''}`}>
        <button onClick={() => navigate(`/${locale}/get-started`)} title={isCollapsed && !mobile ? t.getStarted : undefined}
          className={`w-full bg-blue-50 text-blue-600 py-4 rounded-2xl font-black flex items-center justify-center gap-2 hover:bg-blue-100 transition-all mb-4 ${!mobile && isCollapsed ? 'px-0' : 'px-4'}`}>
          <PlusCircle size={18} className="shrink-0" />
          {(!isCollapsed || mobile) && <span className="text-sm truncate">{t.getStarted}</span>}
        </button>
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
    </div>
  );

  return (
    <>
      {!isMobileOpen && isCollapsed && (
        <button onClick={() => setIsCollapsed(false)} className={`hidden lg:flex fixed top-6 ${locale === 'ar' ? 'right-6' : 'left-6'} z-[60] bg-white p-2.5 rounded-xl border border-gray-100 shadow-xl text-blue-600 hover:bg-blue-50 transition-all`}><PanelLeft size={20} /></button>
      )}
      <div className="lg:hidden fixed top-0 inset-x-0 h-24 bg-white/80 backdrop-blur-md border-b border-gray-100 z-[60] flex items-center justify-between px-6">
        <div className="flex items-center gap-2" onClick={() => navigate(`/${locale}`)}>
          <img src="https://ik.imagekit.io/heuburlud/Banaa%20Logo%20PNG.png" className="w-16 h-16 object-contain" alt="logo" />
          <span className="font-black text-gray-900">Bana’a 360</span>
        </div>
        <button onClick={() => setIsMobileOpen(true)} className="p-2 text-gray-600"><Menu size={24} /></button>
      </div>
      <AnimatePresence>
        {isMobileOpen && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setIsMobileOpen(false)} className="fixed inset-0 bg-gray-900/40 backdrop-blur-sm z-[70] lg:hidden" />
            <motion.div initial={{ x: locale === 'ar' ? '100%' : '-100%' }} animate={{ x: 0 }} exit={{ x: locale === 'ar' ? '100%' : '-100%' }} transition={{ type: 'spring', damping: 25, stiffness: 200 }} className={`fixed inset-y-0 ${locale === 'ar' ? 'right-0' : 'left-0'} w-[280px] z-[80] lg:hidden`}><SidebarContent mobile /><button onClick={() => setIsMobileOpen(false)} className={`absolute top-6 ${locale === 'ar' ? 'left-4' : 'right-4'} p-2 text-gray-400 hover:text-gray-900`}><X size={20} /></button></motion.div>
          </>
        )}
      </AnimatePresence>
      <aside className={`hidden lg:block fixed inset-y-0 ${locale === 'ar' ? 'right-0' : 'left-0'} z-50 transition-all duration-300 ${isCollapsed ? 'w-[100px]' : 'w-[280px]'} overflow-hidden`}>
        <SidebarContent />
      </aside>
    </>
  );
};

export default Sidebar;
