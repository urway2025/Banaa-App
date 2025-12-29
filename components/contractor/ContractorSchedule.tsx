
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar, Clock, CheckCircle2, AlertTriangle, ChevronRight, Save, Loader2, Building2, PlusCircle } from 'lucide-react';
import { collection, query, where, getDocs, doc, updateDoc, onSnapshot, orderBy, addDoc, serverTimestamp, writeBatch } from 'firebase/firestore';
import { db, auth } from '../../lib/firebase/client';
import { Locale, dictionaries } from '../../lib/i18n/dictionaries';

interface ScheduleTask {
  id: string;
  key: string;
  progress: number;
  status: 'on-track' | 'delayed' | 'completed';
  duration: number;
  uid: string;
}

const defaultPhases = [
  { key: 'excavation', duration: 14, order: 1 },
  { key: 'foundation', duration: 30, order: 2 },
  { key: 'blackbox', duration: 45, order: 3 },
  { key: 'mep', duration: 30, order: 4 },
  { key: 'finishing', duration: 60, order: 5 }
];

const ContractorSchedule: React.FC<{ locale: Locale }> = ({ locale }) => {
  const t = dictionaries[locale].contractor?.schedule || dictionaries['en'].contractor.schedule;
  const sharedT = dictionaries[locale].schedule;
  
  const [projects, setProjects] = useState<any[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [tasks, setTasks] = useState<ScheduleTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<string | null>(null);
  const [initLoading, setInitLoading] = useState(false);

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
    
    // Find owner UID from project
    const project = projects.find(p => p.id === selectedProjectId);
    if (!project) return;

    if (!project.uid) {
        console.warn("Project missing UID, cannot fetch schedule.");
        setLoading(false);
        return;
    }

    // Fetch tasks linked to the Owner's UID (Shared view)
    const q = query(collection(db, 'projectSchedule'), where('uid', '==', project.uid));
    const unsub = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as ScheduleTask));
      // Client-side sort by assumed order (using key index or adding an order field in future)
      const orderMap = { excavation: 1, foundation: 2, blackbox: 3, mep: 4, finishing: 5 };
      data.sort((a, b) => (orderMap[a.key as keyof typeof orderMap] || 99) - (orderMap[b.key as keyof typeof orderMap] || 99));
      setTasks(data);
      setLoading(false);
    });

    return () => unsub();
  }, [selectedProjectId, projects]);

  const handleUpdateTask = async (taskId: string, updates: Partial<ScheduleTask>) => {
    setUpdating(taskId);
    try {
      await updateDoc(doc(db, 'projectSchedule', taskId), updates);
    } catch (err) {
      console.error('Error updating task:', err);
    } finally {
      setUpdating(null);
    }
  };

  const handleInitSchedule = async () => {
    if (!selectedProjectId) return;
    const project = projects.find(p => p.id === selectedProjectId);
    
    if (!project) return;
    if (!project.uid) {
        alert(locale === 'en' ? "Error: Project data incomplete (Missing Owner UID)." : "خطأ: بيانات المشروع غير مكتملة");
        return;
    }

    setInitLoading(true);
    try {
      const batch = writeBatch(db);
      const scheduleRef = collection(db, 'projectSchedule');

      defaultPhases.forEach(phase => {
        const docRef = doc(scheduleRef);
        batch.set(docRef, {
          uid: project.uid,
          projectId: selectedProjectId,
          key: phase.key,
          duration: phase.duration,
          progress: 0,
          status: 'on-track',
          order: phase.order,
          createdAt: serverTimestamp()
        });
      });

      await batch.commit();
    } catch (e: any) {
      console.error("Schedule Init Error:", e);
      alert(locale === 'en' ? `Failed to initialize: ${e.message}` : `فشل الإنشاء: ${e.message}`);
    } finally {
      setInitLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-50 text-green-600 border-green-200';
      case 'delayed': return 'bg-red-50 text-red-600 border-red-200';
      default: return 'bg-blue-50 text-blue-600 border-blue-200';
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

      <div className="bg-white rounded-[3rem] p-10 border border-gray-100 shadow-sm min-h-[400px]">
        {loading ? (
          <div className="py-20 flex justify-center"><Loader2 className="animate-spin text-blue-600" size={48} /></div>
        ) : tasks.length > 0 ? (
          <div className="space-y-8">
            {tasks.map((task) => (
              <motion.div 
                layout
                key={task.id} 
                className="group relative border border-gray-100 rounded-[2.5rem] p-8 hover:shadow-lg hover:border-blue-100 transition-all bg-white"
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 mb-8">
                  <div className="flex items-center gap-6">
                    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center border-2 transition-colors ${
                      task.status === 'completed' ? 'bg-green-100 border-green-200 text-green-600' : 
                      'bg-gray-50 border-gray-100 text-gray-400'
                    }`}>
                      {task.status === 'completed' ? <CheckCircle2 size={24}/> : <Calendar size={24}/>}
                    </div>
                    <div>
                      <h3 className="text-xl font-black text-gray-900 mb-1">{(sharedT.phases as any)[task.key]}</h3>
                      <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">{task.duration} {t.duration}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    {['on-track', 'delayed', 'completed'].map((status) => (
                      <button
                        key={status}
                        onClick={() => handleUpdateTask(task.id, { status: status as any })}
                        className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest border transition-all ${
                          task.status === status 
                            ? getStatusColor(status) 
                            : 'bg-white border-gray-100 text-gray-400 hover:border-gray-200'
                        }`}
                      >
                        {(t.statuses as any)[status]}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex justify-between text-xs font-bold text-gray-500">
                    <span>{t.progress}</span>
                    <span className="text-blue-600">{task.progress}%</span>
                  </div>
                  <div className="relative h-6 bg-gray-100 rounded-full cursor-pointer group/slider">
                    <div 
                      className="absolute inset-y-0 left-0 bg-blue-600 rounded-full transition-all"
                      style={{ width: `${task.progress}%` }}
                    />
                    <input 
                      type="range" 
                      min="0" max="100" step="5"
                      value={task.progress}
                      onChange={(e) => handleUpdateTask(task.id, { progress: parseInt(e.target.value) })}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    />
                  </div>
                </div>

                {updating === task.id && (
                  <div className="absolute top-4 right-4">
                    <Loader2 className="animate-spin text-blue-600" size={16} />
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-center py-20 text-gray-300">
            <Calendar size={64} className="opacity-10 mx-auto mb-6" />
            <p className="font-black uppercase tracking-widest mb-8">{t.noTasks}</p>
            <button 
              onClick={handleInitSchedule}
              disabled={initLoading}
              className="bg-blue-600 text-white px-8 py-4 rounded-2xl font-black flex items-center justify-center gap-2 mx-auto hover:bg-blue-700 transition-all active:scale-95 shadow-xl shadow-blue-200 disabled:opacity-50"
            >
              {initLoading ? <Loader2 className="animate-spin" size={20} /> : <PlusCircle size={20} />}
              {initLoading ? (locale === 'en' ? 'Initializing...' : 'جاري الإنشاء...') : t.initSchedule}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ContractorSchedule;
