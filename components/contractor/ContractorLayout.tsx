
import React, { useState, useEffect } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '../../lib/firebase/client';
import ContractorSidebar from './ContractorSidebar';
import { Locale } from '../../lib/i18n/dictionaries';
import { Loader2 } from 'lucide-react';

const ContractorLayout: React.FC<{ locale: Locale }> = ({ locale }) => {
  const [user, setUser] = useState<any>(undefined);
  const [isCollapsed, setIsCollapsed] = useState(false);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
    });
    return () => unsub();
  }, []);

  if (user === undefined) {
    return <div className="min-h-screen flex items-center justify-center bg-[#F8F9FB]"><Loader2 className="animate-spin text-gray-300" /></div>;
  }

  if (!user) {
    return <Navigate to={`/${locale}/contractor/login`} replace />;
  }

  const desktopPaddingClass = locale === 'ar'
    ? (isCollapsed ? 'lg:pr-[100px]' : 'lg:pr-[280px]')
    : (isCollapsed ? 'lg:pl-[100px]' : 'lg:pl-[280px]');

  return (
    <div className={`flex min-h-screen bg-[#F8F9FB] transition-all duration-300 ${locale === 'ar' ? 'font-arabic' : 'font-inter'}`}>
      <ContractorSidebar locale={locale} isCollapsed={isCollapsed} setIsCollapsed={setIsCollapsed} />
      
      <div className={`flex-1 flex flex-col w-full transition-all duration-300 ${desktopPaddingClass}`}>
        <main className="flex-1 overflow-x-hidden pt-20 lg:pt-0">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default ContractorLayout;
