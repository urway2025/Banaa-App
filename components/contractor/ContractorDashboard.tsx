
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Briefcase, TrendingUp, CheckCircle2, ShieldCheck, MapPin, ChevronRight, Bell } from 'lucide-react';
import { collection, query, where, getDocs, orderBy, limit } from 'firebase/firestore';
import { db, auth } from '../../lib/firebase/client';
import { Locale, dictionaries } from '../../lib/i18n/dictionaries';

interface DashboardStats {
  activeJobs: number;
  pendingBids: number;
  winRate: number;
  safetyScore: number;
}

const ContractorDashboard: React.FC<{ locale: Locale }> = ({ locale }) => {
  const t = dictionaries[locale].contractor?.dashboard || dictionaries['en'].contractor.dashboard;
  const [stats, setStats] = useState<DashboardStats>({ activeJobs: 0, pendingBids: 0, winRate: 0, safetyScore: 94 });
  const [recentProjects, setRecentProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      if (!auth.currentUser) return;
      const uid = auth.currentUser.uid;

      try {
        // Fetch Stats (Simulated aggregation for Phase 1)
        const activeQ = query(collection(db, 'activeProjects'), where('contractorId', '==', uid)); // Assuming linked via contractorId
        const activeSnap = await getDocs(activeQ);
        
        const bidsQ = query(collection(db, 'projectBids'), where('uid', '==', uid));
        const bidsSnap = await getDocs(bidsQ);

        // Fetch Recent Opportunities (Feed)
        const projectsQ = query(collection(db, 'projects'), orderBy('createdAt', 'desc'), limit(3));
        const projectsSnap = await getDocs(projectsQ);

        setStats({
          activeJobs: activeSnap.size,
          pendingBids: bidsSnap.size,
          winRate: 32, // Placeholder logic for now
          safetyScore: 98 // Placeholder logic
        });

        setRecentProjects(projectsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      } catch (err) {
        console.error("Dashboard fetch error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const kpiCards = [
    { label: t.stats.activeJobs, value: stats.activeJobs, icon: <Briefcase size={20} />, color: 'bg-blue-600 text-white' },
    { label: t.stats.pendingBids, value: stats.pendingBids, icon: <TrendingUp size={20} />, color: 'bg-white text-gray-900 border border-gray-100' },
    { label: t.stats.winRate, value: `${stats.winRate}%`, icon: <CheckCircle2 size={20} />, color: 'bg-white text-gray-900 border border-gray-100' },
    { label: t.stats.safetyScore, value: `${stats.safetyScore}/100`, icon: <ShieldCheck size={20} />, color: 'bg-green-500 text-white' },
  ];

  return (
    <div className="max-w-7xl mx-auto py-12 px-6" dir={locale === 'ar' ? 'rtl' : 'ltr'}>
      <header className="mb-10 flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-black text-gray-900 mb-1">{t.welcome} {auth.currentUser?.email?.split('@')[0]}</h1>
          <p className="text-gray-500 font-medium">{t.overview}</p>
        </div>
        <button className="p-3 rounded-xl bg-white border border-gray-100 text-gray-400 hover:text-blue-600 transition-colors shadow-sm relative">
          <Bell size={20} />
          <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full" />
        </button>
      </header>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-12">
        {kpiCards.map((card, idx) => (
          <motion.div 
            key={idx}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.05 }}
            className={`p-6 rounded-[2rem] shadow-sm flex flex-col justify-between h-40 ${card.color}`}
          >
            <div className="flex justify-between items-start">
              <div className={`p-2 rounded-xl bg-white/20 backdrop-blur-md w-fit`}>
                {card.icon}
              </div>
              <span className="text-[10px] font-black uppercase tracking-widest opacity-70">{card.label}</span>
            </div>
            <div className="text-3xl font-black">{card.value}</div>
          </motion.div>
        ))}
      </div>

      <div className="grid lg:grid-cols-12 gap-8">
        
        {/* Main Content: Live Feed */}
        <div className="lg:col-span-8 space-y-8">
          <div className="bg-white rounded-[2.5rem] p-8 border border-gray-100 shadow-sm">
            <div className="flex items-center justify-between mb-8">
              <h3 className="text-lg font-black text-gray-900">{t.liveTenders}</h3>
              <button className="text-xs font-bold text-blue-600 hover:underline">View All</button>
            </div>
            
            <div className="space-y-4">
              {loading ? (
                [1,2].map(i => <div key={i} className="h-24 bg-gray-50 rounded-3xl animate-pulse" />)
              ) : recentProjects.length > 0 ? (
                recentProjects.map(proj => (
                  <div key={proj.id} className="group p-6 rounded-[2rem] bg-gray-50 hover:bg-blue-50 transition-colors cursor-pointer flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-3 mb-1">
                        <span className="px-3 py-1 bg-white rounded-full text-[10px] font-black text-gray-400 uppercase tracking-widest border border-gray-100">
                          {proj.type || 'Villa'}
                        </span>
                        <span className="text-xs font-bold text-gray-500 flex items-center gap-1">
                          <MapPin size={12} /> {proj.location}
                        </span>
                      </div>
                      <h4 className="text-lg font-bold text-gray-900 group-hover:text-blue-700 transition-colors">{proj.name || 'Untitled Project'}</h4>
                    </div>
                    <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center text-gray-300 group-hover:text-blue-600 shadow-sm group-hover:shadow-md transition-all">
                      <ChevronRight size={20} className={locale === 'ar' ? 'rotate-180' : ''} />
                    </div>
                  </div>
                ))
              ) : (
                <div className="py-12 text-center text-gray-400 font-medium">{t.noTenders}</div>
              )}
            </div>
          </div>
        </div>

        {/* Sidebar: Map & Revenue */}
        <div className="lg:col-span-4 space-y-8">
          <div className="bg-gray-900 rounded-[2.5rem] p-8 text-white h-64 relative overflow-hidden group">
            <div className="absolute inset-0 opacity-40 bg-[url('https://api.mapbox.com/styles/v1/mapbox/dark-v10/static/47.9774,29.3759,9,0/400x400?access_token=pk.xxx')] bg-cover bg-center transition-transform duration-700 group-hover:scale-110" />
            <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-transparent to-transparent" />
            <div className="relative z-10 h-full flex flex-col justify-end">
              <h3 className="text-lg font-black mb-1">{t.mapView}</h3>
              <p className="text-xs text-gray-400 font-medium">3 Active Sites in Kuwait City</p>
            </div>
          </div>

          <div className="bg-white rounded-[2.5rem] p-8 border border-gray-100 shadow-sm">
             <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-4">{t.revenue}</h3>
             <div className="text-3xl font-black text-gray-900 mb-2">45,200 <span className="text-sm text-gray-500">KWD</span></div>
             <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
               <div className="h-full bg-green-500 w-[70%]" />
             </div>
             <p className="mt-2 text-[10px] text-gray-400 font-bold">70% of monthly target</p>
          </div>
        </div>

      </div>
    </div>
  );
};

export default ContractorDashboard;
