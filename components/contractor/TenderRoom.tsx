
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Building2, MapPin, Ruler, FileText, Download, Gavel, Loader2, Lock } from 'lucide-react';
import { doc, getDoc, addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db, auth } from '../../lib/firebase/client';
import { Locale, dictionaries } from '../../lib/i18n/dictionaries';

const TenderRoom: React.FC<{ locale: Locale }> = ({ locale }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [project, setProject] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [bidAmount, setBidAmount] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchProject = async () => {
      if (!id) return;
      const docRef = doc(db, 'projects', id);
      const snap = await getDoc(docRef);
      if (snap.exists()) {
        setProject({ id: snap.id, ...snap.data() });
      }
      setLoading(false);
    };
    fetchProject();
  }, [id]);

  const submitBid = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.currentUser || !bidAmount) return;
    
    setSubmitting(true);
    try {
      await addDoc(collection(db, 'projectBids'), {
        projectId: id,
        uid: auth.currentUser.uid,
        amount: parseFloat(bidAmount),
        contractor_en: auth.currentUser.displayName || 'Contractor', // Placeholder, typically fetched from profile
        contractor_ar: auth.currentUser.displayName || 'المقاول',
        rating: 4.8, // Placeholder
        status: 'review',
        createdAt: serverTimestamp(),
        time: new Date().toLocaleTimeString()
      });
      alert('Bid Submitted Successfully!');
      navigate(`/${locale}/contractor/opportunities`);
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center"><Loader2 className="animate-spin text-gray-300" /></div>;
  if (!project) return <div className="p-12 text-center">Project not found</div>;

  return (
    <div className="max-w-5xl mx-auto py-12 px-6" dir={locale === 'ar' ? 'rtl' : 'ltr'}>
      <button 
        onClick={() => navigate(-1)} 
        className="mb-8 flex items-center gap-2 text-gray-400 hover:text-gray-900 font-bold transition-colors"
      >
        <ArrowLeft size={18} className={locale === 'ar' ? 'rotate-180' : ''} />
        Back to Board
      </button>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-white p-10 rounded-[3rem] border border-gray-100 shadow-sm">
            <div className="flex items-start justify-between mb-8">
              <div>
                <span className="px-4 py-2 bg-blue-50 text-blue-600 rounded-xl text-xs font-black uppercase tracking-widest mb-4 inline-block">
                  Open for Bidding
                </span>
                <h1 className="text-3xl font-black text-gray-900 mb-2">
                  {project.type ? (dictionaries[locale].intake?.types as any)[project.type] : 'Home Construction'}
                </h1>
                <p className="text-gray-500 font-medium flex items-center gap-2">
                  <MapPin size={16} /> {project.location}
                </p>
              </div>
              <div className="w-16 h-16 bg-gray-50 rounded-2xl flex items-center justify-center text-gray-400">
                <Building2 size={28} />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-8">
              <div className="p-6 bg-gray-50 rounded-2xl">
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Plot Size</p>
                <p className="text-xl font-black text-gray-900 flex items-center gap-2">
                  <Ruler size={18} className="text-blue-500"/> {project.plotSize} m²
                </p>
              </div>
              <div className="p-6 bg-gray-50 rounded-2xl">
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Client Budget</p>
                <p className="text-xl font-black text-gray-900 flex items-center gap-2">
                  <Lock size={18} className="text-gray-400"/> Hidden
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-sm font-black text-gray-900 uppercase tracking-widest">Tender Documents</h3>
              <div className="flex items-center justify-between p-4 border border-gray-100 rounded-2xl hover:bg-blue-50 hover:border-blue-100 transition-all group cursor-pointer">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-blue-100 text-blue-600 rounded-xl flex items-center justify-center">
                    <FileText size={18} />
                  </div>
                  <div>
                    <p className="font-bold text-gray-900 text-sm">Bill of Quantities (BOQ)</p>
                    <p className="text-xs text-gray-400">PDF • 2.4 MB</p>
                  </div>
                </div>
                <button className="text-gray-300 group-hover:text-blue-600 transition-colors">
                  <Download size={20} />
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-1">
          <div className="bg-gray-900 text-white p-8 rounded-[2.5rem] shadow-2xl sticky top-8">
            <h3 className="text-lg font-black mb-6 flex items-center gap-3">
              <Gavel className="text-blue-500" />
              Submit Proposal
            </h3>
            
            <form onSubmit={submitBid} className="space-y-6">
              <div>
                <label className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 block">Bid Amount (KWD)</label>
                <input 
                  type="number" 
                  value={bidAmount}
                  onChange={(e) => setBidAmount(e.target.value)}
                  placeholder="0.00"
                  className="w-full bg-white/10 border border-white/10 rounded-2xl p-4 text-white placeholder:text-gray-600 font-bold focus:ring-2 focus:ring-blue-500 outline-none"
                  required
                />
              </div>
              
              <div className="p-4 bg-white/5 rounded-2xl text-[10px] text-gray-400 leading-relaxed">
                By submitting this bid, you agree to the Bana'a Platform Terms of Service and Escrow Agreement.
              </div>

              <button 
                type="submit"
                disabled={submitting}
                className="w-full bg-blue-600 text-white py-4 rounded-2xl font-black hover:bg-blue-700 transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {submitting ? <Loader2 className="animate-spin" /> : 'Place Bid'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TenderRoom;
