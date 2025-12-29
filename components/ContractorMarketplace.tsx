
import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShieldCheck, Star, Briefcase, ChevronRight, Search, X } from 'lucide-react';
import { Locale, dictionaries } from '../lib/i18n/dictionaries';
import { db } from '../lib/firebase/client';
import { collection, getDocs, query, where } from 'firebase/firestore';

interface Contractor {
  id: string;
  name_en: string;
  name_ar: string;
  category: string;
  rating: number;
  projectsCount: number;
  image: string;
  verified: boolean;
}

const ContractorMarketplace: React.FC<{ locale: Locale }> = ({ locale }) => {
  const t = dictionaries[locale].marketplace;
  const [contractors, setContractors] = useState<Contractor[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const fetchContractors = async () => {
      setLoading(true);
      try {
        const q = activeCategory === 'all' 
          ? collection(db, 'contractors') 
          : query(collection(db, 'contractors'), where('category', '==', activeCategory));
        
        const snapshot = await getDocs(q);
        const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Contractor));
        setContractors(data);
      } catch (err) {
        console.error('Error fetching contractors:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchContractors();
  }, [activeCategory]);

  // Client-side filtering for real-time responsiveness
  const filteredContractors = useMemo(() => {
    if (!searchTerm.trim()) return contractors;
    const lowerSearch = searchTerm.toLowerCase();
    return contractors.filter(c => 
      c.name_en.toLowerCase().includes(lowerSearch) || 
      c.name_ar.includes(searchTerm)
    );
  }, [contractors, searchTerm]);

  return (
    <div className="max-w-7xl mx-auto py-12 px-6" dir={locale === 'ar' ? 'rtl' : 'ltr'}>
      <header className="mb-12">
        <h1 className="text-4xl font-black text-gray-900 mb-4">{t.title}</h1>
        <p className="text-gray-500 max-w-2xl">{t.subtitle}</p>
      </header>

      {/* Filters Bar */}
      <div className="flex flex-col md:flex-row gap-6 mb-12">
        <div className="flex-1 relative group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-blue-600 transition-colors" size={20} />
          <input 
            type="text" 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={locale === 'en' ? 'Search companies...' : 'ابحث عن شركات...'}
            className="w-full pl-12 pr-12 py-4 bg-white border border-gray-100 rounded-2xl shadow-sm focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all outline-none text-gray-900 font-medium"
          />
          {searchTerm && (
            <button 
              onClick={() => setSearchTerm('')}
              className="absolute right-4 top-1/2 -translate-y-1/2 p-1 hover:bg-gray-100 rounded-full text-gray-400 hover:text-gray-600"
            >
              <X size={16} />
            </button>
          )}
        </div>
        <div className="flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar">
          <button 
            onClick={() => setActiveCategory('all')}
            className={`px-6 py-4 rounded-2xl font-bold whitespace-nowrap transition-all ${activeCategory === 'all' ? 'bg-blue-600 text-white shadow-lg shadow-blue-200' : 'bg-white text-gray-500 border border-gray-100 hover:border-blue-200'}`}
          >
            {t.filterAll}
          </button>
          {Object.keys(t.categories).map((cat) => (
            <button 
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-6 py-4 rounded-2xl font-bold whitespace-nowrap transition-all ${activeCategory === cat ? 'bg-blue-600 text-white shadow-lg shadow-blue-200' : 'bg-white text-gray-500 border border-gray-100 hover:border-blue-200'}`}
            >
              {(t.categories as any)[cat]}
            </button>
          ))}
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        <AnimatePresence mode="popLayout">
          {loading ? (
            Array(6).fill(0).map((_, i) => (
              <div key={i} className="bg-white rounded-[2.5rem] p-8 h-96 animate-pulse border border-gray-50 shadow-sm" />
            ))
          ) : filteredContractors.length > 0 ? (
            filteredContractors.map((contractor) => (
              <motion.div
                layout
                key={contractor.id}
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 20 }}
                transition={{ duration: 0.3 }}
                className="group bg-white rounded-[2.5rem] border border-gray-100 shadow-sm hover:shadow-2xl hover:shadow-blue-900/5 transition-all p-8 flex flex-col"
              >
                <div className="flex items-start justify-between mb-6">
                  <div className="w-16 h-16 bg-gray-50 rounded-2xl overflow-hidden border border-gray-100 p-2 flex items-center justify-center">
                    <img 
                      src={contractor.image} 
                      alt="" 
                      className="w-full h-full object-contain"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = `https://ui-avatars.com/api/?name=${encodeURIComponent(contractor.name_en)}&background=random`;
                      }}
                    />
                  </div>
                  {contractor.verified && (
                    <div className="flex items-center gap-1.5 text-blue-600 bg-blue-50 px-3 py-1.5 rounded-full text-xs font-bold border border-blue-100/50">
                      <ShieldCheck size={14} />
                      {t.verified}
                    </div>
                  )}
                </div>

                <h3 className="text-xl font-bold text-gray-900 mb-2">
                  {locale === 'en' ? contractor.name_en : contractor.name_ar}
                </h3>
                <p className="text-gray-500 text-sm font-medium mb-6">
                  {(t.categories as any)[contractor.category]}
                </p>

                <div className="grid grid-cols-2 gap-4 mb-8">
                  <div className="bg-gray-50 rounded-2xl p-4">
                    <div className="flex items-center gap-2 text-amber-500 mb-1">
                      <Star size={16} fill="currentColor" />
                      <span className="font-black text-lg text-gray-900">{contractor.rating}</span>
                    </div>
                    <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">{t.rating}</span>
                  </div>
                  <div className="bg-gray-50 rounded-2xl p-4">
                    <div className="flex items-center gap-2 text-blue-600 mb-1">
                      <Briefcase size={16} />
                      <span className="font-black text-lg text-gray-900">{contractor.projectsCount}</span>
                    </div>
                    <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">{t.projects}</span>
                  </div>
                </div>

                <button className="w-full bg-[#F7F8FA] group-hover:bg-blue-600 group-hover:text-white group-hover:shadow-lg group-hover:shadow-blue-200 text-gray-900 py-4 rounded-2xl font-bold transition-all flex items-center justify-center gap-2 active:scale-95">
                  {t.requestQuote}
                  <ChevronRight size={18} className={`transition-transform group-hover:translate-x-1 ${locale === 'ar' ? 'rotate-180 group-hover:-translate-x-1' : ''}`} />
                </button>
              </motion.div>
            ))
          ) : (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="col-span-full py-20 text-center"
            >
              <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6 text-gray-300">
                <Search size={40} />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">
                {locale === 'en' ? 'No contractors found' : 'لم يتم العثور على مقاولين'}
              </h3>
              <p className="text-gray-500">
                {locale === 'en' ? 'Try adjusting your search or filters' : 'حاول تغيير البحث أو الفلاتر'}
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default ContractorMarketplace;
