
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { User, Briefcase, Clock, CheckCircle2, AlertCircle, MapPin, Ruler, ShoppingBag, Truck } from 'lucide-react';
import { Locale, dictionaries } from '../lib/i18n/dictionaries';
import { db, auth } from '../lib/firebase/client';
import { collection, getDocs, query, orderBy, where, onSnapshot } from 'firebase/firestore';
import { onAuthStateChanged } from 'firebase/auth';

const UserProfile: React.FC<{ locale: Locale }> = ({ locale }) => {
  const t = dictionaries[locale].profile;
  const intakeDict = dictionaries[locale].intake;
  const [inquiries, setInquiries] = useState<any[]>([]);
  const [materials, setMaterials] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'builds' | 'materials'>('builds');

  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, (user) => {
      if (user) {
        fetchInquiries(user.uid);
        listenToMaterials(user.uid);
      } else {
        setInquiries([]);
        setMaterials([]);
        setLoading(false);
      }
    });
    return () => unsubAuth();
  }, []);

  const fetchInquiries = async (uid: string) => {
    setLoading(true);
    try {
      // Removed orderBy from Firestore to fix failed-precondition error
      const q = query(collection(db, 'projects'), where('uid', '==', uid));
      const snapshot = await getDocs(q);
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      // Sort client-side
      data.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
      setInquiries(data);
    } catch (err) {
      console.error('Error fetching inquiries:', err);
    } finally {
      setLoading(false);
    }
  };

  const listenToMaterials = (uid: string) => {
    // Removed orderBy from Firestore to fix failed-precondition error
    const q = query(collection(db, 'materialInquiries'), where('uid', '==', uid));
    return onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      // Sort client-side
      data.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
      setMaterials(data);
    });
  };

  return (
    <div className="max-w-6xl mx-auto py-12 px-6" dir={locale === 'ar' ? 'rtl' : 'ltr'}>
      <header className="mb-12 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-6">
          <div className="w-20 h-20 bg-blue-600 rounded-[2rem] flex items-center justify-center text-white shadow-xl shadow-blue-100 shrink-0">
            <User size={40} />
          </div>
          <div>
            <h1 className="text-4xl font-black text-gray-900 mb-2">{t.title}</h1>
            <p className="text-gray-500">{t.subtitle}</p>
          </div>
        </div>
      </header>

      {/* Profile Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-gray-100 mb-10 overflow-x-auto no-scrollbar">
        <button 
          onClick={() => setActiveTab('builds')}
          className={`px-6 py-4 text-sm font-black transition-all relative ${activeTab === 'builds' ? 'text-blue-600' : 'text-gray-400 hover:text-gray-600'}`}
        >
          {t.inquiriesTab}
          {activeTab === 'builds' && <motion.div layoutId="profileTabLine" className="absolute bottom-0 left-0 right-0 h-1 bg-blue-600 rounded-t-full" />}
        </button>
        <button 
          onClick={() => setActiveTab('materials')}
          className={`px-6 py-4 text-sm font-black transition-all relative ${activeTab === 'materials' ? 'text-blue-600' : 'text-gray-400 hover:text-gray-600'}`}
        >
          {t.materialsTab}
          {activeTab === 'materials' && <motion.div layoutId="profileTabLine" className="absolute bottom-0 left-0 right-0 h-1 bg-blue-600 rounded-t-full" />}
        </button>
      </div>

      <div className="grid lg:grid-cols-12 gap-12">
        <main className="lg:col-span-8">
          <AnimatePresence mode="wait">
            {activeTab === 'builds' ? (
              <motion.div key="builds" initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 10 }} className="space-y-6">
                {loading ? (
                  Array(2).fill(0).map((_, i) => <div key={i} className="h-40 bg-white rounded-[2.5rem] animate-pulse" />)
                ) : inquiries.length > 0 ? (
                  inquiries.map((proj) => (
                    <div key={proj.id} className="bg-white rounded-[2.5rem] p-8 border border-gray-100 shadow-sm hover:shadow-xl transition-all">
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-6">
                        <div>
                          <div className="flex items-center gap-2 mb-2">
                            <span className="text-[10px] font-black uppercase text-blue-600 bg-blue-50 px-3 py-1 rounded-full">{t.card.ref} {proj.id.slice(0, 6)}</span>
                            <span className="text-[10px] font-black uppercase text-gray-400">{t.card.date} {proj.createdAt?.toDate?.()?.toLocaleDateString()}</span>
                          </div>
                          <h3 className="text-2xl font-black text-gray-900">{(intakeDict.types as any)[proj.type] || proj.type}</h3>
                        </div>
                        <div className="flex items-center gap-2 px-4 py-2 bg-gray-50 rounded-2xl text-sm font-bold text-gray-600 border border-gray-100">
                          <Clock size={16} className="text-blue-500" />
                          {(t.status as any)[proj.status] || t.status.new}
                        </div>
                      </div>
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                        <div className="flex items-center gap-3 text-gray-500">
                          <MapPin size={18} className="text-blue-400 shrink-0" />
                          <span className="text-sm font-bold">{(intakeDict.location as any)[proj.location] || proj.location}</span>
                        </div>
                        <div className="flex items-center gap-3 text-gray-500">
                          <Ruler size={18} className="text-blue-400 shrink-0" />
                          <span className="text-sm font-bold">{proj.plotSize} {locale === 'en' ? 'sqm' : 'م٢'}</span>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-20 bg-white rounded-[3.5rem] border-4 border-dashed border-gray-100 text-gray-200">
                    <AlertCircle size={48} className="mx-auto mb-4" />
                    <p className="text-xl font-bold uppercase tracking-widest">{t.noInquiries}</p>
                  </div>
                )}
              </motion.div>
            ) : (
              <motion.div key="materials" initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 10 }} className="space-y-6">
                {materials.length > 0 ? (
                  materials.map((mat) => (
                    <div key={mat.id} className="bg-white rounded-[2.5rem] p-8 border border-gray-100 shadow-sm flex flex-col md:flex-row items-center justify-between gap-6">
                      <div className="flex items-center gap-6">
                        <div className="w-14 h-14 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center shrink-0">
                          <ShoppingBag size={24} />
                        </div>
                        <div>
                          <h3 className="text-lg font-black text-gray-900">{locale === 'en' ? mat.name_en : mat.name_ar}</h3>
                          <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">{t.card.supplier} {locale === 'en' ? mat.supplier_en : mat.supplier_ar}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                         <div className="text-right">
                            <p className="text-xl font-black text-blue-600">{mat.price.toLocaleString()} KWD</p>
                            <div className="flex items-center gap-1 text-[10px] font-bold text-green-500 justify-end"><Truck size={12} /> Inquiry Sent</div>
                         </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-20 bg-white rounded-[3.5rem] border-4 border-dashed border-gray-100 text-gray-200">
                    <ShoppingBag size={48} className="mx-auto mb-4" />
                    <p className="text-xl font-bold uppercase tracking-widest">{t.noMaterials}</p>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        <aside className="lg:col-span-4">
          <div className="bg-gray-900 rounded-[3rem] p-10 text-white shadow-2xl sticky top-32">
            <h3 className="text-xl font-black mb-8 flex items-center gap-3">
              <Briefcase className="text-blue-500" />
              Build Summary
            </h3>
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <span className="text-gray-400 text-sm font-medium">Build Projects</span>
                <span className="text-2xl font-black">{inquiries.length}</span>
              </div>
              <div className="h-0.5 bg-white/5" />
              <div className="flex justify-between items-center">
                <span className="text-gray-400 text-sm font-medium">Material Inquiries</span>
                <span className="text-2xl font-black text-blue-400">{materials.length}</span>
              </div>
              <div className="h-0.5 bg-white/5" />
              <div className="flex justify-between items-center">
                <span className="text-gray-400 text-sm font-medium">Verified Status</span>
                <span className="text-green-500 font-bold uppercase text-xs tracking-widest">Active</span>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default UserProfile;
