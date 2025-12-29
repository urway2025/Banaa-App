
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar, Clock, AlertTriangle, CheckCircle2, ChevronRight, Info, Loader2, Landmark } from 'lucide-react';
import { Locale, dictionaries } from '../lib/i18n/dictionaries';
import { db, auth } from '../lib/firebase/client';
import { collection, query, where, onSnapshot, orderBy } from 'firebase/firestore';
import { onAuthStateChanged } from 'firebase/auth';

interface ScheduleTask {
  id: string;
  key: string;
  progress: number;
  status: 'on-track' | 'delayed' | 'completed';
  duration: number;
  uid: string;
}

const InteractiveSchedule: React.FC<{ locale: Locale }> = ({ locale }) => {
  const t = dictionaries[locale].schedule;
  const [tasks, setTasks] = useState<ScheduleTask[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, (user) => {
      const userId = user?.uid || 'anonymous';
      const q = query(collection(db, 'projectSchedule'), where('uid', '==', userId));
      
      const unsub = onSnapshot(q, (snapshot) => {
        const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as ScheduleTask));
        data.sort((a, b) => (a as any).order - (b as any).order);
        setTasks(data);
        setLoading(false);
      });
      return () => unsub();
    });
    return () => unsubAuth();
  }, []);

  const totalDays = tasks.reduce((acc, curr) => acc + curr.duration, 0);
  const remainingDays = tasks.filter(t => t.status !== 'completed').reduce((acc, curr) => acc + curr.duration, 0);

  return (
    <div className="max-w-7xl mx-auto py-12 px-6" dir={locale === 'ar' ? 'rtl' : 'ltr'}>
      <header className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black text-gray-900 mb-4 flex items-center gap-3">
            <Calendar className="text-blue-600" />
            {t.title}
          </h1>
          <p className="text-gray-500 max-w-2xl font-medium">{t.subtitle}</p>
        </div>
        <div className="bg-white p-6 rounded-[2rem] shadow-xl border border-gray-100 flex items-center gap-6">
           <div className="text-center px-4 border-e border-gray-100">
             <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">{t.daysRemaining}</p>
             <p className="text-3xl font-black text-blue-600">{remainingDays}</p>
           </div>
           <div className="text-center px-4">
             <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">{t.totalDuration}</p>
             <p className="text-3xl font-black text-gray-900">{totalDays}</p>
           </div>
        </div>
      </header>

      <div className="bg-white rounded-[3rem] p-10 border border-gray-100 shadow-sm relative overflow-hidden">
        {loading ? (
          <div className="py-20 flex justify-center"><Loader2 className="animate-spin text-blue-600" size={48} /></div>
        ) : tasks.length > 0 ? (
          <div className="space-y-12">
            {tasks.map((task, idx) => (
              <div key={task.id} className="relative group">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-6">
                  <div className="flex items-center gap-4">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center border-2 ${
                      task.status === 'completed' ? 'bg-green-50 border-green-200 text-green-600' :
                      task.status === 'delayed' ? 'bg-red-50 border-red-200 text-red-600' :
                      'bg-blue-50 border-blue-200 text-blue-600'
                    }`}>
                      {task.status === 'completed' ? <CheckCircle2 size={20}/> : <Clock size={20}/>}
                    </div>
                    <div>
                      <h3 className="text-lg font-black text-gray-900">{(t.phases as any)[task.key]}</h3>
                      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{task.duration} Days Duration</p>
                    </div>
                  </div>
                  <div className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2 ${
                     task.status === 'completed' ? 'bg-green-500 text-white' :
                     task.status === 'delayed' ? 'bg-red-500 text-white' :
                     'bg-blue-600 text-white'
                  }`}>
                    {task.status === 'delayed' && <AlertTriangle size={12}/>}
                    {(t as any)[task.status === 'on-track' ? 'onTrack' : task.status]}
                  </div>
                </div>

                <div className="relative h-4 bg-gray-100 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${task.progress}%` }}
                    className={`h-full relative ${
                      task.status === 'completed' ? 'bg-green-500' :
                      task.status === 'delayed' ? 'bg-red-500' :
                      'bg-blue-600'
                    }`}
                  >
                    <div className="absolute inset-0 bg-white/20 animate-pulse" />
                  </motion.div>
                </div>
                
                <div className="mt-2 flex justify-between">
                   <span className="text-[9px] font-black text-gray-400 uppercase">Phase Start</span>
                   <span className="text-[9px] font-black text-gray-400 uppercase">Phase Finish</span>
                </div>

                {idx !== tasks.length - 1 && (
                  <div className="mt-8 flex justify-center">
                    <div className="w-px h-8 bg-gray-100" />
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="py-20 text-center text-gray-300">
            <Landmark size={64} className="opacity-10 mx-auto mb-6" />
            <p className="font-black uppercase tracking-widest">No Active Schedule Found</p>
          </div>
        )}
      </div>

      <div className="mt-12 p-8 bg-blue-50 rounded-[2.5rem] border border-blue-100 flex items-start gap-4">
        <Info className="text-blue-600 shrink-0 mt-1" />
        <p className="text-sm font-medium text-blue-900 leading-relaxed italic">
          {locale === 'en' 
            ? 'Note: Delays in structural phases may impact finishing milestones. Site weather patterns are being cross-referenced with your timeline.'
            : 'ملاحظة: التأخير في المراحل الإنشائية قد يؤثر على مواعيد التشطيب النهائية. يتم ربط أنماط الطقس مع جدولك الزمني.'}
        </p>
      </div>
    </div>
  );
};

export default InteractiveSchedule;
