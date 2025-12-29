
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShieldCheck, FileText, Download, Upload, Plus, X, Search, Lock, ChevronRight, FileArchive, Zap, Landmark, Loader2 } from 'lucide-react';
import { Locale, dictionaries } from '../lib/i18n/dictionaries';
import { db, auth } from '../lib/firebase/client';
import { collection, query, orderBy, onSnapshot, doc, addDoc, serverTimestamp, where } from 'firebase/firestore';
import { onAuthStateChanged } from 'firebase/auth';

interface HomeDoc {
  id: string;
  name_en: string;
  name_ar: string;
  category: string;
  size: string;
  date: string;
  uid: string;
}

const DocumentVault: React.FC<{ locale: Locale }> = ({ locale }) => {
  // Safe dictionary access with fallback to English
  const t = dictionaries[locale]?.vault || dictionaries['en'].vault;
  const [docs, setDocs] = useState<HomeDoc[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('legal');
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, (user) => {
      const userId = user?.uid || 'anonymous';
      const q = query(collection(db, 'homeVault'), where('uid', '==', userId));
      
      const unsubDocs = onSnapshot(q, (snapshot) => {
        setDocs(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as HomeDoc)));
        setLoading(false);
      });
      return () => unsubDocs();
    });
    return () => unsubAuth();
  }, []);

  const handleSimulatedUpload = async () => {
    setIsUploading(true);
    const user = auth.currentUser;
    try {
      const newDoc = {
        name_en: `New ${activeCategory} Document`,
        name_ar: `مستند ${activeCategory} جديد`,
        category: activeCategory,
        size: '1.2 MB',
        date: new Date().toISOString().split('T')[0],
        uid: user?.uid || 'anonymous',
        createdAt: serverTimestamp()
      };
      await addDoc(collection(db, 'homeVault'), newDoc);
    } catch (err) {
      console.error(err);
    } finally {
      setIsUploading(false);
    }
  };

  const categories = ['legal', 'architecture', 'mep', 'permits'];
  const filteredDocs = docs.filter(d => d.category === activeCategory);

  return (
    <div className="max-w-6xl mx-auto py-12 px-6" dir={locale === 'ar' ? 'rtl' : 'ltr'}>
      <header className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black text-gray-900 mb-4 flex items-center gap-3">
            <ShieldCheck className="text-green-600" />
            {t?.title || 'Home Vault'}
          </h1>
          <p className="text-gray-500 max-w-2xl font-medium">{t?.subtitle}</p>
        </div>
        <button 
          onClick={handleSimulatedUpload}
          disabled={isUploading}
          className="bg-gray-900 text-white px-8 py-5 rounded-2xl font-black flex items-center justify-center gap-3 shadow-xl hover:bg-black transition-all active:scale-95 disabled:opacity-50"
        >
          {isUploading ? <Loader2 className="animate-spin" size={20} /> : <Upload size={20} />}
          {t?.addDoc || 'Add Document'}
        </button>
      </header>

      <div className="grid lg:grid-cols-12 gap-12">
        <aside className="lg:col-span-4">
           <div className="bg-white p-4 rounded-[2.5rem] border border-gray-100 shadow-sm space-y-2">
             {categories.map((cat) => (
               <button
                 key={cat}
                 onClick={() => setActiveCategory(cat)}
                 className={`w-full p-6 rounded-2xl flex items-center justify-between transition-all group ${activeCategory === cat ? 'bg-blue-600 text-white shadow-lg shadow-blue-100' : 'hover:bg-gray-50 text-gray-500'}`}
               >
                 <div className="flex items-center gap-4">
                   {cat === 'legal' && <Landmark size={20} />}
                   {cat === 'architecture' && <FileArchive size={20} />}
                   {cat === 'mep' && <Zap size={20} />}
                   {cat === 'permits' && <FileText size={20} />}
                   <span className="font-black text-sm">{(t?.categories as any)?.[cat] || cat}</span>
                 </div>
                 <ChevronRight size={18} className={`${locale === 'ar' ? 'rotate-180' : ''} ${activeCategory === cat ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`} />
               </button>
             ))}
           </div>

           <div className="mt-8 p-8 bg-green-50 rounded-[2.5rem] border border-green-100 flex items-start gap-4">
              <Lock size={20} className="text-green-600 shrink-0 mt-1" />
              <p className="text-xs font-bold text-green-800 leading-relaxed">
                {t?.securityNote}
              </p>
           </div>
        </aside>

        <main className="lg:col-span-8">
          <div className="bg-white rounded-[3rem] p-10 border border-gray-100 shadow-sm h-full min-h-[500px]">
            <AnimatePresence mode="wait">
              {loading ? (
                <div className="h-full flex items-center justify-center">
                   <Loader2 className="animate-spin text-blue-600" size={48} />
                </div>
              ) : filteredDocs.length > 0 ? (
                <motion.div 
                  key={activeCategory}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-4"
                >
                  {filteredDocs.map((doc) => (
                    <div key={doc.id} className="p-8 bg-gray-50 hover:bg-white border border-transparent hover:border-gray-100 rounded-[2rem] transition-all flex items-center justify-between group">
                      <div className="flex items-center gap-6">
                        <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center text-blue-600 shadow-sm border border-gray-50">
                          <FileText size={24} />
                        </div>
                        <div>
                          <h4 className="font-black text-gray-900 mb-1">
                             {locale === 'en' ? (doc.name_en || doc.name) : (doc.name_ar || doc.name)}
                          </h4>
                          <div className="flex items-center gap-4 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                            <span>{t?.fileSize} {doc.size}</span>
                            <span>•</span>
                            <span>{t?.uploaded} {doc.date}</span>
                          </div>
                        </div>
                      </div>
                      <button className="bg-white p-4 rounded-xl text-blue-600 border border-gray-100 hover:bg-blue-600 hover:text-white transition-all shadow-sm">
                        <Download size={20} />
                      </button>
                    </div>
                  ))}
                </motion.div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-gray-300">
                  <FileText size={64} className="opacity-10 mb-6" />
                  <p className="font-black uppercase tracking-widest">{t?.noDocs || 'No documents'}</p>
                </div>
              )}
            </AnimatePresence>
          </div>
        </main>
      </div>
    </div>
  );
};

export default DocumentVault;
