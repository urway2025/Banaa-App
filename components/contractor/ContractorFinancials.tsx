
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Building2, ChevronRight, DollarSign, Lock, Unlock, Clock, AlertCircle, CheckCircle2, ArrowUpRight, Loader2 } from 'lucide-react';
import { collection, query, where, getDocs, doc, onSnapshot, addDoc, serverTimestamp } from 'firebase/firestore';
import { db, auth } from '../../lib/firebase/client';
import { Locale, dictionaries } from '../../lib/i18n/dictionaries';

interface Milestone {
  id: string;
  key: string;
  amount: number;
  status: 'released' | 'escrow' | 'pending';
  order: number;
}

const ContractorFinancials: React.FC<{ locale: Locale }> = ({ locale }) => {
  const t = dictionaries[locale].contractor?.financials || dictionaries['en'].contractor.financials;
  const sharedT = dictionaries[locale].escrow;
  
  const [projects, setProjects] = useState<any[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [milestones, setMilestones] = useState<Milestone[]>([]);
  const [loading, setLoading] = useState(true);
  const [requesting, setRequesting] = useState<string | null>(null);

  useEffect(() => {
    const fetchProjects = async () => {
      if (!auth.currentUser) return;
      try {
        const q = query(
          collection(db, 'activeProjects'), 
          where('contractorId', '==', auth.currentUser.uid)
        );
        const snapshot = await getDocs(q);
        const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setProjects(data);
        if (data.length > 0) {
          setSelectedProjectId(data[0].id);
        } else {
          setLoading(false);
        }
      } catch (err) {
        console.error(err);
        setLoading(false);
      }
    };
    fetchProjects();
  }, []);

  useEffect(() => {
    if (!selectedProjectId) return;
    
    // Listen to milestones real-time (Shared with Client Escrow Tracker)
    const q = query(collection(db, 'activeProjects', selectedProjectId, 'milestones'));
    const unsub = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Milestone));
      data.sort((a, b) => a.order - b.order);
      setMilestones(data);
      setLoading(false);
    });

    return () => unsub();
  }, [selectedProjectId]);

  const handleRequestRelease = async (milestone: Milestone) => {
    if (!selectedProjectId) return;
    setRequesting(milestone.id);
    
    try {
      const project = projects.find(p => p.id === selectedProjectId);
      if (!project) return;

      // In a real app, this would trigger a push notification or update a 'requests' collection
      // For now, we simulate by adding a notification for the owner
      await addDoc(collection(db, 'notifications'), {
        type: 'payment',
        title_en: 'Payment Requested',
        title_ar: 'طلب دفعة جديدة',
        body_en: `Contractor requested release of ${milestone.amount} KWD for ${(sharedT.milestones as any)[milestone.key]}.`,
        body_ar: `طلب المقاول صرف ${milestone.amount} د.ك مقابل ${(sharedT.milestones as any)[milestone.key]}.`,
        read: false,
        uid: project.uid, // Notify the owner
        createdAt: serverTimestamp()
      });

      alert(t.alert.success);
    } catch (err) {
      console.error(err);
    } finally {
      setRequesting(null);
    }
  };

  const totalValue = milestones.reduce((acc, m) => acc + m.amount, 0);
  const totalReceived = milestones.filter(m => m.status === 'released').reduce((acc, m) => acc + m.amount, 0);
  const pendingValue = totalValue - totalReceived;

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'released': return 'bg-green-100 text-green-700 border-green-200';
      case 'escrow': return 'bg-blue-100 text-blue-700 border-blue-200';
      default: return 'bg-gray-100 text-gray-500 border-gray-200';
    }
  };

  return (
    <div className="max-w-7xl mx-auto py-12 px-6" dir={locale === 'ar' ? 'rtl' : 'ltr'}>
      <header className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-3xl font-black text-gray-900 mb-2">{t.title}</h1>
          <p className="text-gray-500 font-medium">{t.subtitle}</p>
        </div>
        
        {/* Project Selector */}
        {projects.length > 0 && (
          <div className="relative">
            <Building2 className={`absolute top-1/2 -translate-y-1/2 text-gray-400 ${locale === 'ar' ? 'right-4' : 'left-4'}`} size={18} />
            <select
              value={selectedProjectId || ''}
              onChange={(e) => setSelectedProjectId(e.target.value)}
              className={`appearance-none bg-white border border-gray-100 shadow-sm rounded-2xl py-3 px-12 font-bold text-gray-700 outline-none focus:ring-2 focus:ring-blue-500 min-w-[250px] cursor-pointer`}
            >
              {projects.map(p => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
            <ChevronRight className={`absolute top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none ${locale === 'ar' ? 'left-4 rotate-180' : 'right-4 rotate-90'}`} size={16} />
          </div>
        )}
      </header>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm">
          <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">{t.totalValue}</p>
          <div className="text-3xl font-black text-gray-900">{totalValue.toLocaleString()} <span className="text-sm font-medium">KWD</span></div>
        </div>
        <div className="bg-green-50 p-8 rounded-[2.5rem] border border-green-100 shadow-sm">
          <p className="text-[10px] font-black text-green-600 uppercase tracking-widest mb-2">{t.received}</p>
          <div className="text-3xl font-black text-green-700">{totalReceived.toLocaleString()} <span className="text-sm font-medium">KWD</span></div>
        </div>
        <div className="bg-blue-50 p-8 rounded-[2.5rem] border border-blue-100 shadow-sm">
          <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest mb-2">{t.pending}</p>
          <div className="text-3xl font-black text-blue-700">{pendingValue.toLocaleString()} <span className="text-sm font-medium">KWD</span></div>
        </div>
      </div>

      <div className="bg-white rounded-[3rem] p-10 border border-gray-100 shadow-sm">
        <h3 className="text-xl font-black text-gray-900 mb-8 flex items-center gap-3">
          <DollarSign className="text-blue-600" />
          {t.milestones}
        </h3>

        {loading ? (
          <div className="py-20 flex justify-center"><Loader2 className="animate-spin text-blue-600" size={48} /></div>
        ) : milestones.length > 0 ? (
          <div className="space-y-4">
            {milestones.map((m) => (
              <motion.div 
                layout
                key={m.id}
                className="p-6 rounded-[2rem] border border-gray-50 hover:border-gray-200 bg-gray-50/50 transition-all flex flex-col md:flex-row md:items-center justify-between gap-6"
              >
                <div className="flex items-center gap-6">
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center border-2 ${
                    m.status === 'released' ? 'bg-green-50 border-green-200 text-green-600' : 
                    m.status === 'escrow' ? 'bg-blue-50 border-blue-200 text-blue-600' :
                    'bg-white border-gray-200 text-gray-300'
                  }`}>
                    {m.status === 'released' ? <Unlock size={20}/> : <Lock size={20}/>}
                  </div>
                  <div>
                    <h4 className="font-black text-gray-900 text-lg">{(sharedT.milestones as any)[m.key]}</h4>
                    <p className="text-sm font-bold text-gray-500">{m.amount.toLocaleString()} KWD</p>
                  </div>
                </div>

                <div className="flex items-center gap-4 self-end md:self-auto">
                  <div className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest border ${getStatusColor(m.status)}`}>
                    {(t.status as any)[m.status]}
                  </div>
                  
                  {m.status === 'escrow' && (
                    <button 
                      onClick={() => handleRequestRelease(m)}
                      disabled={requesting === m.id}
                      className="bg-gray-900 text-white px-6 py-2 rounded-xl text-xs font-bold flex items-center gap-2 hover:bg-black transition-all active:scale-95 disabled:opacity-50"
                    >
                      {requesting === m.id ? <Loader2 className="animate-spin" size={14}/> : <ArrowUpRight size={14}/>}
                      {requesting === m.id ? t.requested : t.requestRelease}
                    </button>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="py-20 text-center text-gray-300">
            <DollarSign size={64} className="opacity-10 mx-auto mb-6" />
            <p className="font-black uppercase tracking-widest">No milestones found.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ContractorFinancials;
