
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Lock, Unlock, CreditCard, ChevronRight, CheckCircle, Info, ShieldCheck, Landmark, Loader2, ArrowUpRight } from 'lucide-react';
import { Locale, dictionaries } from '../lib/i18n/dictionaries';
import { db, auth } from '../lib/firebase/client';
import { collection, onSnapshot, doc, updateDoc, query, orderBy, getDocs, increment, serverTimestamp, addDoc } from 'firebase/firestore';

interface Milestone {
  id: string;
  key: string;
  amount: number;
  status: 'released' | 'escrow' | 'pending';
  order: number;
}

const EscrowTracker: React.FC<{ locale: Locale }> = ({ locale }) => {
  const t = dictionaries[locale].escrow;
  const [milestones, setMilestones] = useState<Milestone[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [projectId, setProjectId] = useState<string | null>(null);

  useEffect(() => {
    const fetchProject = async () => {
      const q = query(collection(db, 'activeProjects'), orderBy('createdAt', 'desc'));
      const snapshot = await getDocs(q);
      if (!snapshot.empty) {
        const pId = snapshot.docs[0].id;
        setProjectId(pId);
        
        const unsub = onSnapshot(
          query(collection(db, 'activeProjects', pId, 'milestones'), orderBy('order', 'asc')),
          (mSnapshot) => {
            setMilestones(mSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Milestone)));
            setLoading(false);
          }
        );
        return () => unsub();
      } else {
        setLoading(false);
      }
    };
    fetchProject();
  }, []);

  const handleRelease = async () => {
    const nextInEscrow = milestones.find(m => m.status === 'escrow');
    if (!nextInEscrow || !projectId) return;

    setActionLoading(true);
    try {
      const user = auth.currentUser;
      const milestoneRef = doc(db, 'activeProjects', projectId, 'milestones', nextInEscrow.id);
      const projectRef = doc(db, 'activeProjects', projectId);

      // 1. Mark milestone as released
      await updateDoc(milestoneRef, { status: 'released' });
      
      // 2. Increment project progress in Dashboard
      await updateDoc(projectRef, { 
        progress: increment(20),
        lastTransaction: serverTimestamp()
      });

      // 3. Trigger Global Notification
      await addDoc(collection(db, 'notifications'), {
        type: 'payment',
        title_en: 'Funds Released',
        title_ar: 'تم صرف الدفعة',
        body_en: `${nextInEscrow.amount} KWD released to contractor for ${(t.milestones as any)[nextInEscrow.key]}.`,
        body_ar: `تم صرف ${nextInEscrow.amount} د.ك للمقاول مقابل ${(t.milestones as any)[nextInEscrow.key]}.`,
        read: false,
        uid: user?.uid || 'anonymous',
        createdAt: serverTimestamp()
      });

      // 4. Move next to escrow if exists
      const nextPending = milestones.find(m => m.status === 'pending' && m.order > nextInEscrow.order);
      if (nextPending) {
        await updateDoc(doc(db, 'activeProjects', projectId, 'milestones', nextPending.id), { status: 'escrow' });
      }
    } catch (err) {
      console.error('Release failed:', err);
    } finally {
      setActionLoading(false);
    }
  };

  const totalProject = milestones.reduce((acc, m) => acc + m.amount, 0);
  const totalReleased = milestones.filter(m => m.status === 'released').reduce((acc, m) => acc + m.amount, 0);
  const totalInEscrow = milestones.filter(m => m.status === 'escrow').reduce((acc, m) => acc + m.amount, 0);

  const stats = [
    { label: t.totalProject, value: totalProject.toLocaleString(), color: 'text-gray-900', icon: <Landmark size={20}/> },
    { label: t.inEscrow, value: totalInEscrow.toLocaleString(), color: 'text-blue-600', icon: <Lock size={20}/> },
    { label: t.released, value: totalReleased.toLocaleString(), color: 'text-green-600', icon: <Unlock size={20}/> }
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="animate-spin text-blue-600" size={48} />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto py-12 px-6" dir={locale === 'ar' ? 'rtl' : 'ltr'}>
      <header className="mb-12">
        <div className="flex items-center gap-4 mb-4">
          <div className="w-12 h-12 bg-green-600 text-white rounded-2xl flex items-center justify-center shadow-lg shadow-green-100">
            <ShieldCheck size={24} />
          </div>
          <div>
            <h1 className="text-4xl font-black text-gray-900 leading-tight">{t.title}</h1>
            <p className="text-gray-500 font-medium">{t.subtitle}</p>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
        {stats.map((s, idx) => (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
            key={idx} 
            className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm hover:shadow-xl transition-all"
          >
            <div className="flex items-center gap-3 text-gray-400 mb-4">
              {s.icon}
              <span className="text-[10px] font-black uppercase tracking-widest">{s.label}</span>
            </div>
            <div className={`text-3xl font-black ${s.color}`}>
              {s.value} <span className="text-sm font-normal">{locale === 'en' ? 'KWD' : 'د.ك'}</span>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid lg:grid-cols-12 gap-12">
        <div className="lg:col-span-8 space-y-4">
          {milestones.length > 0 ? milestones.map((m, idx) => (
            <motion.div 
              layout
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.05 }}
              key={m.id}
              className={`p-8 rounded-[2.5rem] border-2 transition-all flex items-center justify-between ${m.status === 'escrow' ? 'bg-blue-50 border-blue-200' : 'bg-white border-gray-50'}`}
            >
              <div className="flex items-center gap-6">
                <div className={`w-12 h-12 rounded-full flex items-center justify-center border-4 border-white shadow-sm ${m.status === 'released' ? 'bg-green-500 text-white' : m.status === 'escrow' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-400'}`}>
                  {m.status === 'released' ? <CheckCircle size={20}/> : <Lock size={18}/>}
                </div>
                <div>
                  <h3 className="font-black text-gray-900">{(t.milestones as any)[m.key]}</h3>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">{m.amount.toLocaleString()} KWD</span>
                    {m.status === 'released' && <span className="text-[10px] font-black text-green-500 uppercase flex items-center gap-1"><ArrowUpRight size={10}/> Paid</span>}
                  </div>
                </div>
              </div>
              
              <div className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest inline-block ${m.status === 'released' ? 'text-green-600 bg-green-50' : m.status === 'escrow' ? 'text-blue-600 bg-blue-100' : 'text-gray-300 bg-gray-50'}`}>
                {(t.status as any)[m.status]}
              </div>
            </motion.div>
          )) : (
            <div className="text-center py-20 bg-white rounded-[3rem] border-4 border-dashed border-gray-100 text-gray-200 flex flex-col items-center">
              <Landmark size={64} className="mb-4 opacity-10" />
              <p className="text-xl font-black uppercase tracking-widest">No Active Escrow Account</p>
            </div>
          )}
        </div>

        <div className="lg:col-span-4">
          <div className="bg-gray-900 text-white p-10 rounded-[3rem] shadow-2xl sticky top-32 overflow-hidden">
            <div className="absolute top-0 right-0 p-8 opacity-5 -z-0"><ShieldCheck size={140} /></div>
            
            <h3 className="text-lg font-black mb-6 flex items-center gap-3 relative z-10">
              <CreditCard size={24} className="text-blue-500" />
              {t.nextPayment}
            </h3>
            
            <div className="bg-white/5 border border-white/10 p-6 rounded-3xl mb-8 relative z-10">
              <div className="text-[10px] font-black text-blue-400 uppercase tracking-widest mb-2">Authorized Fund</div>
              <div className="text-3xl font-black">{milestones.find(m => m.status === 'escrow')?.amount?.toLocaleString() || '0'} <span className="text-sm font-medium">KWD</span></div>
              <div className="mt-4 flex items-center gap-2 text-[10px] text-gray-400 font-bold uppercase">
                <ShieldCheck size={12} className="text-green-500"/> Verified Milestone
              </div>
            </div>

            <button 
              onClick={handleRelease}
              disabled={actionLoading || !milestones.some(m => m.status === 'escrow')}
              className="w-full bg-blue-600 text-white py-5 rounded-2xl font-black shadow-xl shadow-blue-500/20 hover:bg-blue-700 transition-all active:scale-95 flex items-center justify-center gap-3 disabled:opacity-50 relative z-10"
            >
              {actionLoading ? <Loader2 className="animate-spin" size={20} /> : <Unlock size={20} />}
              {t.releaseBtn}
            </button>

            <div className="mt-8 p-5 bg-white/5 border border-white/10 rounded-2xl flex items-start gap-4 relative z-10">
              <Info size={16} className="shrink-0 mt-1 text-blue-400" />
              <p className="text-[11px] leading-relaxed opacity-60 font-medium">
                {t.warning} {locale === 'en' ? 'Funds are only released to the contractor once quality checks are signed off.' : 'يتم صرف الأموال للمقاول فقط بعد التوقيع على فحوصات الجودة.'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EscrowTracker;
