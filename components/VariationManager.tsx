
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Layers, CheckCircle2, XCircle, Clock, TrendingUp, AlertCircle, ShieldCheck, ChevronRight, Loader2 } from 'lucide-react';
import { Locale, dictionaries } from '../lib/i18n/dictionaries';
import { db, auth } from '../lib/firebase/client';
import { collection, query, where, onSnapshot, doc, updateDoc, addDoc, serverTimestamp } from 'firebase/firestore';
import { onAuthStateChanged } from 'firebase/auth';

interface ChangeOrder {
  id: string;
  title_en: string;
  title_ar: string;
  desc_en: string;
  desc_ar: string;
  cost: number;
  timeImpact: number;
  status: 'pending' | 'approved' | 'rejected';
  uid: string;
}

const VariationManager: React.FC<{ locale: Locale }> = ({ locale }) => {
  const t = dictionaries[locale].variations;
  const [variations, setVariations] = useState<ChangeOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, (user) => {
      const userId = user?.uid || 'anonymous';
      const q = query(collection(db, 'changeOrders'), where('uid', '==', userId));
      
      const unsub = onSnapshot(q, (snapshot) => {
        setVariations(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as ChangeOrder)));
        setLoading(false);
      });
      return () => unsub();
    });
    return () => unsubAuth();
  }, []);

  const handleUpdateStatus = async (id: string, newStatus: 'approved' | 'rejected') => {
    setActionLoading(id);
    const user = auth.currentUser;
    try {
      await updateDoc(doc(db, 'changeOrders', id), { status: newStatus });
      
      // Send Global Notification
      await addDoc(collection(db, 'notifications'), {
        type: 'payment',
        title_en: `Change Order ${newStatus.toUpperCase()}`,
        title_ar: `تم ${newStatus === 'approved' ? 'اعتماد' : 'رفض'} أمر التغيير`,
        body_en: `A construction variation has been ${newStatus}.`,
        body_ar: `تم تحديث حالة طلب التعديل إلى ${newStatus === 'approved' ? 'مقبول' : 'مرفوض'}.`,
        read: false,
        uid: user?.uid || 'anonymous',
        createdAt: serverTimestamp()
      });
    } catch (err) {
      console.error(err);
    } finally {
      setActionLoading(null);
    }
  };

  return (
    <div className="max-w-7xl mx-auto py-12 px-6" dir={locale === 'ar' ? 'rtl' : 'ltr'}>
      <header className="mb-12">
        <h1 className="text-4xl font-black text-gray-900 mb-4 flex items-center gap-3">
          <Layers className="text-blue-600" />
          {t.title}
        </h1>
        <p className="text-gray-500 max-w-2xl font-medium">{t.subtitle}</p>
      </header>

      <div className="grid lg:grid-cols-12 gap-12">
        <div className="lg:col-span-8 space-y-6">
          <AnimatePresence mode="popLayout">
            {loading ? (
              Array(2).fill(0).map((_, i) => <div key={i} className="h-48 bg-white animate-pulse rounded-[3rem]" />)
            ) : variations.length > 0 ? (
              variations.map((vo) => (
                <motion.div
                  layout
                  key={vo.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-white p-10 rounded-[3rem] border border-gray-100 shadow-sm relative overflow-hidden"
                >
                  <div className="flex flex-col md:flex-row md:items-start justify-between gap-8">
                    <div className="flex-1">
                      <div className="flex items-center gap-4 mb-4">
                        <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${
                          vo.status === 'approved' ? 'bg-green-500 text-white' :
                          vo.status === 'rejected' ? 'bg-red-500 text-white' :
                          'bg-blue-600 text-white'
                        }`}>
                          {(t as any)[vo.status]}
                        </span>
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">ID: {vo.id.slice(0, 6)}</span>
                      </div>
                      <h3 className="text-2xl font-black text-gray-900 mb-3">{locale === 'en' ? vo.title_en : vo.title_ar}</h3>
                      <p className="text-gray-500 leading-relaxed font-medium mb-8">
                        {locale === 'en' ? vo.desc_en : vo.desc_ar}
                      </p>
                      
                      <div className="grid grid-cols-2 gap-4">
                        <div className="bg-gray-50 p-6 rounded-[2rem] flex items-center gap-4">
                          <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-blue-600 shadow-sm"><TrendingUp size={20}/></div>
                          <div>
                            <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest">{t.costImpact}</p>
                            <p className="text-lg font-black text-gray-900">+{vo.cost.toLocaleString()} KWD</p>
                          </div>
                        </div>
                        <div className="bg-gray-50 p-6 rounded-[2rem] flex items-center gap-4">
                          <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-blue-600 shadow-sm"><Clock size={20}/></div>
                          <div>
                            <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest">{t.timeImpact}</p>
                            <p className="text-lg font-black text-gray-900">+{vo.timeImpact} Days</p>
                          </div>
                        </div>
                      </div>
                    </div>

                    {vo.status === 'pending' && (
                      <div className="flex flex-col gap-3 w-full md:w-auto">
                        <button 
                          onClick={() => handleUpdateStatus(vo.id, 'approved')}
                          disabled={actionLoading === vo.id}
                          className="w-full md:w-48 bg-blue-600 text-white py-4 rounded-2xl font-black flex items-center justify-center gap-3 hover:bg-blue-700 transition-all shadow-lg shadow-blue-200"
                        >
                          {actionLoading === vo.id ? <Loader2 className="animate-spin" size={18}/> : <CheckCircle2 size={18}/>}
                          {t.approveBtn}
                        </button>
                        <button 
                          onClick={() => handleUpdateStatus(vo.id, 'rejected')}
                          disabled={actionLoading === vo.id}
                          className="w-full md:w-48 bg-gray-50 text-gray-500 py-4 rounded-2xl font-black flex items-center justify-center gap-3 hover:bg-red-50 hover:text-red-500 transition-all border border-gray-100"
                        >
                          <XCircle size={18}/>
                          {t.rejectBtn}
                        </button>
                      </div>
                    )}
                  </div>
                </motion.div>
              ))
            ) : (
              <div className="py-20 bg-gray-50 rounded-[3rem] border-4 border-dashed border-gray-100 flex flex-col items-center justify-center text-gray-300">
                 <AlertCircle size={48} className="opacity-10 mb-4" />
                 <p className="font-black uppercase tracking-widest">{t.noVariations}</p>
              </div>
            )}
          </AnimatePresence>
        </div>

        <aside className="lg:col-span-4">
           <div className="bg-gray-900 text-white p-10 rounded-[3rem] shadow-2xl sticky top-32 overflow-hidden">
             <div className="absolute top-0 right-0 p-8 opacity-5"><ShieldCheck size={140} /></div>
             <div className="relative z-10">
                <h3 className="text-lg font-black mb-8 flex items-center gap-3">
                  <ShieldCheck className="text-blue-500" /> Legal Safeguard
                </h3>
                <p className="text-sm text-gray-400 font-medium leading-relaxed mb-8">
                  {t.requestNote} {locale === 'en' 
                    ? 'Unauthorized site modifications are not covered by the escrow release policy.' 
                    : 'التعديلات غير المصرح بها في الموقع لا تخضع لسياسة صرف الدفعات من حساب الضمان.'}
                </p>
                <div className="space-y-4">
                  <div className="flex items-center justify-between text-xs font-bold text-gray-500">
                    <span>Approved Variations</span>
                    <span className="text-white">{variations.filter(v => v.status === 'approved').length}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs font-bold text-gray-500">
                    <span>Total Financial Impact</span>
                    <span className="text-blue-400">+{variations.filter(v => v.status === 'approved').reduce((a,b) => a+b.cost, 0).toLocaleString()} KWD</span>
                  </div>
                </div>
             </div>
           </div>
        </aside>
      </div>
    </div>
  );
};

export default VariationManager;
