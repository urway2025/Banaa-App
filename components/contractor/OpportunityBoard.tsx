
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Search, MapPin, Calendar, ArrowRight, Filter, Building2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { collection, query, where, getDocs, orderBy } from 'firebase/firestore';
import { db } from '../../lib/firebase/client';
import { Locale, dictionaries } from '../../lib/i18n/dictionaries';

const OpportunityBoard: React.FC<{ locale: Locale }> = ({ locale }) => {
  const navigate = useNavigate();
  const t = dictionaries[locale].contractor?.tenders || { title: 'Opportunity Board', subtitle: 'Find new projects to bid on.', noProjects: 'No active tenders found.' };
  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOpportunities = async () => {
      try {
        // Fetch projects with status 'new' or 'bidding'
        const q = query(collection(db, 'projects'), orderBy('createdAt', 'desc'));
        const snapshot = await getDocs(q);
        const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setProjects(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchOpportunities();
  }, []);

  return (
    <div className="max-w-7xl mx-auto py-12 px-6" dir={locale === 'ar' ? 'rtl' : 'ltr'}>
      <header className="mb-10 flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-black text-gray-900 mb-2">{t.title}</h1>
          <p className="text-gray-500 font-medium">{t.subtitle}</p>
        </div>
        <div className="flex gap-2">
          <button className="p-3 bg-white border border-gray-100 rounded-xl text-gray-400 hover:text-blue-600 transition-all shadow-sm">
            <Filter size={20} />
          </button>
        </div>
      </header>

      <div className="grid gap-6">
        {loading ? (
          [1, 2, 3].map(i => <div key={i} className="h-40 bg-white rounded-[2rem] animate-pulse" />)
        ) : projects.length > 0 ? (
          projects.map((proj, idx) => (
            <motion.div
              key={proj.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              onClick={() => navigate(`/${locale}/contractor/tender/${proj.id}`)}
              className="bg-white p-8 rounded-[2rem] border border-gray-100 shadow-sm hover:shadow-xl hover:border-blue-100 transition-all cursor-pointer group"
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="flex items-start gap-6">
                  <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center shrink-0">
                    <Building2 size={24} />
                  </div>
                  <div>
                    <div className="flex items-center gap-3 mb-2">
                      <span className="px-3 py-1 bg-green-50 text-green-600 rounded-lg text-[10px] font-black uppercase tracking-widest">
                        New Tender
                      </span>
                      <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest flex items-center gap-1">
                        <Calendar size={12} /> Posted 2d ago
                      </span>
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 mb-1 group-hover:text-blue-600 transition-colors">
                      {proj.type ? (dictionaries[locale].intake?.types as any)[proj.type] : 'Home Project'} - {proj.plotSize}m²
                    </h3>
                    <p className="text-sm text-gray-500 font-medium flex items-center gap-2">
                      <MapPin size={14} /> {proj.location}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4 pl-4 border-l border-gray-100 md:border-l-0 md:pl-0">
                  <div className="text-right hidden md:block">
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Est. Value</p>
                    <p className="text-lg font-black text-gray-900">~120k KWD</p>
                  </div>
                  <button className="w-12 h-12 rounded-full bg-gray-50 flex items-center justify-center text-gray-400 group-hover:bg-blue-600 group-hover:text-white transition-all">
                    <ArrowRight size={20} className={locale === 'ar' ? 'rotate-180' : ''} />
                  </button>
                </div>
              </div>
            </motion.div>
          ))
        ) : (
          <div className="text-center py-20 text-gray-400 font-medium bg-white rounded-[3rem] border border-gray-100 border-dashed">
            {t.noProjects}
          </div>
        )}
      </div>
    </div>
  );
};

export default OpportunityBoard;
