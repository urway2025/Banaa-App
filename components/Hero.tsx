
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Locale, dictionaries } from '../lib/i18n/dictionaries';
import { auth } from '../lib/firebase/client';
import { onAuthStateChanged } from 'firebase/auth';
import AuthModal from './AuthModal';

const Hero: React.FC<{ locale: Locale }> = ({ locale }) => {
  const navigate = useNavigate();
  const t = dictionaries[locale].hero;
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [pendingStart, setPendingStart] = useState(false);

  const brandName = locale === 'en' ? "Bana’a 360" : "بناء ٣٦٠";
  const tagline = locale === 'en' ? "DESIGN • PRICE • BUILD" : "تصميم • تسعير • بناء";

  useEffect(() => {
    // Watch for auth state changes. If user logs in (or continues as guest) 
    // and they had clicked "Start", redirect them immediately.
    const unsub = onAuthStateChanged(auth, (user) => {
      if (user && pendingStart) {
        setPendingStart(false);
        setIsAuthOpen(false);
        navigate(`/${locale}/get-started`);
      }
    });
    return () => unsub();
  }, [pendingStart, locale, navigate]);

  const handleStartProject = () => {
    if (auth.currentUser) {
      navigate(`/${locale}/get-started`);
    } else {
      setPendingStart(true);
      setIsAuthOpen(true);
    }
  };

  return (
    <section className="relative min-h-[90vh] flex items-center justify-center px-6 overflow-hidden bg-white">
      {/* Background Orbs */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-50 rounded-full blur-3xl -z-10 opacity-60"></div>
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-cyan-50 rounded-full blur-3xl -z-10 opacity-60"></div>

      <div className="max-w-4xl 2xl:max-w-6xl mx-auto text-center">
        
        {/* Logo Lockup */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="flex flex-col md:flex-row items-center justify-center gap-5 mb-12"
        >
          <img 
            src="https://ik.imagekit.io/heuburlud/a1opn7o8.png"
            alt="Bana'a 360 Logo"
            className="w-20 h-20 md:w-24 md:h-24 object-contain drop-shadow-xl"
          />
          <div className="flex flex-col items-center md:items-start">
             <span className="text-4xl md:text-5xl font-black text-gray-900 leading-none tracking-tight mb-2">{brandName}</span>
             <span className="text-blue-600 font-bold tracking-[0.2em] text-sm md:text-base uppercase">{tagline}</span>
          </div>
        </motion.div>

        <motion.span
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="inline-block text-gray-400 font-bold tracking-widest uppercase text-xs 2xl:text-sm mb-4"
        >
          {t.eyebrow}
        </motion.span>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="text-4xl md:text-6xl 2xl:text-7xl font-extrabold text-gray-900 leading-tight mb-6 2xl:mb-8"
        >
          {t.title}
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="text-lg md:text-xl 2xl:text-2xl text-gray-600 mb-10 2xl:mb-14 max-w-2xl 2xl:max-w-3xl mx-auto leading-relaxed"
        >
          {t.subtitle}
        </motion.p>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-4"
        >
          <button 
            onClick={handleStartProject}
            className="w-full sm:w-auto bg-[#1E77FF] text-white text-lg font-bold px-10 py-4 rounded-full shadow-blue-200 shadow-2xl hover:bg-blue-700 transition-all transform hover:scale-105 active:scale-95"
          >
            {t.ctaPrimary}
          </button>
          <button 
            className="w-full sm:w-auto bg-gray-50 text-gray-700 text-lg font-bold px-10 py-4 rounded-full border border-gray-100 hover:bg-gray-100 transition-all"
            onClick={() => {
              document.getElementById('milestones')?.scrollIntoView({ behavior: 'smooth' });
            }}
          >
            {t.ctaSecondary}
          </button>
        </motion.div>
      </div>

      <AuthModal 
        isOpen={isAuthOpen} 
        onClose={() => setIsAuthOpen(false)} 
        locale={locale} 
      />
    </section>
  );
};

export default Hero;
