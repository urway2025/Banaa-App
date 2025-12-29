
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Gavel, Sparkles, TrendingDown, Star, Clock, Trophy, ShieldCheck, AlertCircle, CheckCircle, ArrowRight, LogIn, Loader2 } from 'lucide-react';
import { GoogleGenAI } from "@google/genai";
import { Locale, dictionaries } from '../lib/i18n/dictionaries';
import { db, auth } from '../lib/firebase/client';
import { collection, getDocs, query, orderBy, doc, updateDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { onAuthStateChanged } from 'firebase/auth';
import AuthModal from './AuthModal';

interface Bid {
  id: string;
  contractor_en: string;
  contractor_ar: string;
  amount: number;
  rating: number;
  time: string;
  status: 'winning' | 'review' | 'rejected' | 'accepted';
}

const BiddingHall: React.FC<{ locale: Locale }> = ({ locale }) => {
  const navigate = useNavigate();
  const t = dictionaries[locale].bidding;
  const marketplaceT = dictionaries[locale].marketplace || { verified: 'Verified' };
  const [bids, setBids] = useState<Bid[]>([]);
  const [loading, setLoading] = useState(true);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiPick, setAiPick] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => setUser(u));
    fetchBids();
    return () => unsub();
  }, []);

  const fetchBids = async () => {
    setLoading(true);
    try {
      const q = query(collection(db, 'projectBids'), orderBy('amount', 'asc'));
      const snapshot = await getDocs(q);
      setBids(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Bid)));
    } catch (err) {
      console.error('Error fetching bids:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAcceptBid = async (bid: Bid) => {
    if (!user) {
      setIsAuthOpen(true);
      return;
    }
    
    setActionLoading(bid.id);
    try {
      // 1. Update the specific bid status
      const bidRef = doc(db, 'projectBids', bid.id);
      await updateDoc(bidRef, { status: 'accepted' });

      // 2. Initialize the Active Project record
      const projectId = `proj-${Math.random().toString(36).substr(2, 9)}`;
      await setDoc(doc(db, 'activeProjects', projectId), {
        name: locale === 'en' ? `Home Project (${bid.contractor_en})` : `مشروع بيت (${bid.contractor_ar})`,
        contractorId: bid.id,
        contractorName: locale === 'en' ? bid.contractor_en : bid.contractor_ar,
        uid: user.uid,
        totalValue: bid.amount,
        progress: 10,
        daysRemaining: 365,
        status: 'active',
        location: locale === 'en' ? 'Jabriya, Block 8' : 'الجابرية، قطعة ٨',
        createdAt: serverTimestamp()
      });

      // 3. Initialize Standard Escrow Milestones for this project
      const milestones = [
        { id: 'm1', key: 'deposit', amount: bid.amount * 0.1, status: 'escrow', order: 1 },
        { id: 'm2', key: 'foundation', amount: bid.amount * 0.2, status: 'pending', order: 2 },
        { id: 'm3', key: 'blackbox', amount: bid.amount * 0.3, status: 'pending', order: 3 },
        { id: 'm4', key: 'plastering', amount: bid.amount * 0.2, status: 'pending', order: 4 },
        { id: 'm5', key: 'handover', amount: bid.amount * 0.2, status: 'pending', order: 5 },
      ];

      for (const m of milestones) {
        await setDoc(doc(db, 'activeProjects', projectId, 'milestones', m.id), m);
      }

      // 4. Update local state immediately
      setBids(prev => prev.map(b => b.id === bid.id ? { ...b, status: 'accepted' } : b));
      
    } catch (err) {
      console.error('Error activating project:', err);
      alert('Failed to activate project. Please check database permissions.');
    } finally {
      setActionLoading(null);
    }
  };

  const analyzeBids = async () => {
    setAiLoading(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const bidListStr = bids.map(b => `${b.contractor_en}: ${b.amount} KWD (Rating: ${b.rating}/5)`).join(', ');
      
      const prompt = locale === 'ar' 
        ? `أنت مستشار بناء كويتي خبير. حلل العطاءات التالية لمشروع بناء بيت. وازن بين السعر وتقييم المقاول. اختر "الأفضل قيمة" وبرر اختيارك في جملة واحدة قوية بنص صافي وبدون نجوم.
           العطاءات: ${bidListStr}`
        : `You are an expert Kuwaiti construction consultant. Analyze the following bids for a home build. Balance price vs contractor rating. Pick the "Best Value" and justify your choice in one powerful sentence in PLAIN TEXT without stars.
           Bids: ${bidListStr}`;

      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
      });
      setAiPick(response.text?.replace(/\*/g, '') || '');
    } catch (err) {
      setAiPick('AI Analysis currently unavailable.');
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto py-12 px-6" dir={locale === 'ar' ? 'rtl' : 'ltr'}>
      <header className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black text-gray-900 mb-4 flex items-center gap-3">
            <Gavel className="text-blue-600" />
            {t.title}
          </h1>
          <p className="text-gray-500 max-w-2xl">{t.subtitle}</p>
        </div>
        <button 
          onClick={analyzeBids}
          disabled={aiLoading || bids.length === 0}
          className="bg-blue-600 text-white px-8 py-4 rounded-2xl font-black flex items-center justify-center gap-3 shadow-lg shadow-blue-200 hover:bg-blue-700 transition-all active:scale-95 disabled:opacity-50"
        >
          {aiLoading ? <Loader2 className="animate-spin" size={20} /> : <Sparkles size={20} />}
          {t.compareBtn}
        </button>
      </header>

      <AnimatePresence>
        {aiPick && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mb-12 p-8 bg-gradient-to-br from-blue-600 to-indigo-700 text-white rounded-[3rem] shadow-2xl relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 p-8 opacity-10"><Trophy size={120} /></div>
            <div className="relative z-10">
               <h3 className="text-xs font-black uppercase tracking-widest mb-4 flex items-center gap-2">
                 <Sparkles size={16} /> {t.bestValue}
               </h3>
               <p className="text-2xl font-medium leading-relaxed italic">"{aiPick}"</p>
               <button onClick={() => setAiPick(null)} className="mt-8 text-xs font-bold bg-white/20 px-4 py-2 rounded-full hover:bg-white/30">Dismiss</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="space-y-6">
        {loading ? (
          Array(3).fill(0).map((_, i) => <div key={i} className="h-28 bg-white rounded-[2.5rem] animate-pulse" />)
        ) : (
          bids.map((bid, idx) => (
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.1 }}
              key={bid.id}
              className={`bg-white rounded-[2.5rem] p-8 border-2 transition-all flex flex-col md:flex-row items-center gap-8 ${bid.status === 'winning' || bid.status === 'accepted' ? 'border-blue-500 shadow-xl shadow-blue-50' : 'border-gray-50'}`}
            >
              <div className="flex-1 flex items-center gap-6">
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center font-bold text-xl ${bid.status === 'winning' || bid.status === 'accepted' ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-400'}`}>
                  {bid.status === 'accepted' ? <CheckCircle /> : bid.status === 'winning' ? <Trophy /> : <Clock />}
                </div>
                <div>
                  <h3 className="text-xl font-black text-gray-900">{locale === 'en' ? bid.contractor_en : bid.contractor_ar}</h3>
                  <div className="flex items-center gap-3 text-sm font-bold text-gray-400">
                    <span className="flex items-center gap-1 text-amber-500"><Star size={14} fill="currentColor"/> {bid.rating}</span>
                    <span>•</span>
                    <span className="flex items-center gap-1"><ShieldCheck size={14}/> {marketplaceT.verified}</span>
                  </div>
                </div>
              </div>

              <div className="text-center md:text-right">
                <div className={`text-3xl font-black mb-1 ${bid.status === 'winning' || bid.status === 'accepted' ? 'text-blue-600' : 'text-gray-900'}`}>
                  {bid.amount.toLocaleString()} <span className="text-sm font-normal">{locale === 'en' ? 'KWD' : 'د.ك'}</span>
                </div>
                <div className="text-[10px] font-black uppercase text-gray-400 tracking-widest">{t.time}: {bid.time}</div>
              </div>

              <div className="shrink-0">
                {bid.status === 'accepted' ? (
                  <div className="flex flex-col items-center gap-2">
                    <div className="px-6 py-3 rounded-2xl text-xs font-black uppercase tracking-widest bg-green-500 text-white flex items-center gap-2">
                      <CheckCircle size={14} />
                      {t.acceptedLabel}
                    </div>
                    <button 
                      onClick={() => navigate(`/${locale}/dashboard`)}
                      className="text-[10px] font-black text-blue-600 hover:underline flex items-center gap-1"
                    >
                      {locale === 'en' ? 'View Dashboard' : 'مشاهدة لوحة التحكم'}
                      <ArrowRight size={12} className={locale === 'ar' ? 'rotate-180' : ''} />
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-col gap-2">
                    <div className={`px-6 py-2 rounded-2xl text-center text-[10px] font-black uppercase tracking-widest ${bid.status === 'winning' ? 'bg-blue-600 text-white' : 'bg-gray-50 text-gray-400'}`}>
                      {(t.status as any)[bid.status]}
                    </div>
                    <button 
                      onClick={() => handleAcceptBid(bid)}
                      disabled={actionLoading !== null}
                      className="text-xs font-bold text-blue-600 hover:bg-blue-50 px-4 py-2 rounded-xl transition-colors border border-blue-100 flex items-center gap-2"
                    >
                      {actionLoading === bid.id ? (
                        <Loader2 className="animate-spin" size={14} />
                      ) : !user ? (
                        <LogIn size={14} />
                      ) : null}
                      {actionLoading === bid.id ? t.activating : !user ? t.acceptBtn : t.acceptBtn}
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          ))
        )}
      </div>

      <AuthModal locale={locale} isOpen={isAuthOpen} onClose={() => setIsAuthOpen(false)} />
    </div>
  );
};

export default BiddingHall;
