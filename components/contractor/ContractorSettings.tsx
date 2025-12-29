
import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Settings, User, Building2, Book, Globe, ShieldCheck, Mail, Lock, Camera, Save, Loader2, ImagePlus, CheckCircle2, Bell, Plus, Trash2 } from 'lucide-react';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db, auth } from '../../lib/firebase/client';
import { Locale, dictionaries } from '../../lib/i18n/dictionaries';

const ContractorSettings: React.FC<{ locale: Locale }> = ({ locale }) => {
  const t = dictionaries[locale].contractor?.settings || dictionaries['en'].contractor.settings;
  
  const [activeTab, setActiveTab] = useState<'profile' | 'portfolio' | 'account'>('profile');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profile, setProfile] = useState<any>({
    name_en: '',
    name_ar: '',
    category: 'general',
    bio_en: '',
    bio_ar: '',
    licenseNumber: '',
    verified: false,
    rating: 5.0,
    portfolio: [],
    image: ''
  });

  // Refs for file inputs
  const logoInputRef = useRef<HTMLInputElement>(null);
  const portfolioInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const fetchProfile = async () => {
      if (!auth.currentUser) return;
      try {
        const docRef = doc(db, 'contractors', auth.currentUser.uid);
        const snap = await getDoc(docRef);
        if (snap.exists()) {
          setProfile(snap.data());
        } else {
          // Initialize default profile based on Auth display name
          setProfile(prev => ({
            ...prev,
            name_en: auth.currentUser?.displayName || '',
            name_ar: auth.currentUser?.displayName || ''
          }));
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  const handleSave = async () => {
    if (!auth.currentUser) return;
    setSaving(true);
    try {
      const docRef = doc(db, 'contractors', auth.currentUser.uid);
      // Use setDoc with merge: true to handle both create and update
      await setDoc(docRef, profile, { merge: true });
      alert(t.saved);
    } catch (err) {
      console.error('Error saving profile:', err);
    } finally {
      setSaving(false);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>, type: 'logo' | 'portfolio') => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      const result = reader.result as string;
      if (type === 'logo') {
        setProfile({ ...profile, image: result });
      } else {
        setProfile({ ...profile, portfolio: [result, ...(profile.portfolio || [])] });
      }
    };
    reader.readAsDataURL(file);
    
    // Reset input value to allow selecting the same file again if needed
    e.target.value = '';
  };

  const tabs = [
    { id: 'profile', label: t.tabs.profile, icon: <Building2 size={18} /> },
    { id: 'portfolio', label: t.tabs.portfolio, icon: <Camera size={18} /> },
    { id: 'account', label: t.tabs.account, icon: <Lock size={18} /> }
  ];

  if (loading) return <div className="min-h-[60vh] flex items-center justify-center"><Loader2 className="animate-spin text-gray-300" /></div>;

  return (
    <div className="max-w-5xl mx-auto py-12 px-6" dir={locale === 'ar' ? 'rtl' : 'ltr'}>
      <header className="mb-10">
        <h1 className="text-3xl font-black text-gray-900 mb-2">{t.title}</h1>
        <p className="text-gray-500 font-medium">{t.subtitle}</p>
      </header>

      <div className="grid lg:grid-cols-4 gap-8">
        <div className="lg:col-span-1 space-y-2">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`w-full flex items-center gap-3 p-4 rounded-2xl font-bold transition-all ${
                activeTab === tab.id 
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-200' 
                  : 'bg-white text-gray-500 hover:bg-gray-50'
              }`}
            >
              {tab.icon}
              <span className="text-sm">{tab.label}</span>
            </button>
          ))}
        </div>

        <div className="lg:col-span-3 bg-white rounded-[3rem] p-8 md:p-10 border border-gray-100 shadow-sm relative overflow-hidden">
          <AnimatePresence mode="wait">
            {activeTab === 'profile' && (
              <motion.div 
                key="profile"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-8"
              >
                <div className="flex items-center gap-6 mb-8">
                  {/* Hidden Input for Logo */}
                  <input 
                    type="file" 
                    ref={logoInputRef} 
                    onChange={(e) => handleFileSelect(e, 'logo')} 
                    className="hidden" 
                    accept="image/*"
                  />
                  
                  <div 
                    onClick={() => logoInputRef.current?.click()}
                    className="w-24 h-24 bg-gray-100 rounded-[2rem] flex items-center justify-center border-2 border-dashed border-gray-300 cursor-pointer hover:bg-gray-50 transition-colors overflow-hidden relative group"
                  >
                    {profile.image ? (
                      <>
                        <img src={profile.image} alt="Logo" className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-black/30 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                          <Camera className="text-white" size={24} />
                        </div>
                      </>
                    ) : (
                      <ImagePlus className="text-gray-400" size={32} />
                    )}
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900 mb-1">{profile.name_en || 'Company Name'}</h3>
                    <div className="flex items-center gap-2">
                      {profile.verified ? (
                        <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1">
                          <ShieldCheck size={12} /> Verified
                        </span>
                      ) : (
                        <span className="bg-gray-100 text-gray-500 px-3 py-1 rounded-full text-xs font-bold">Unverified</span>
                      )}
                      <span className="bg-amber-100 text-amber-700 px-3 py-1 rounded-full text-xs font-bold">★ {profile.rating}</span>
                    </div>
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2">{t.fields.nameEn}</label>
                    <input 
                      type="text" 
                      value={profile.name_en}
                      onChange={(e) => setProfile({...profile, name_en: e.target.value})}
                      placeholder={t.placeholders.nameEn}
                      className="w-full p-4 bg-gray-50 rounded-2xl font-bold border-none outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2">{t.fields.nameAr}</label>
                    <input 
                      type="text" 
                      value={profile.name_ar}
                      onChange={(e) => setProfile({...profile, name_ar: e.target.value})}
                      placeholder={t.placeholders.nameAr}
                      className="w-full p-4 bg-gray-50 rounded-2xl font-bold border-none outline-none focus:ring-2 focus:ring-blue-500 text-right"
                      dir="rtl"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2">{t.fields.category}</label>
                    <div className="flex gap-4">
                      {['general', 'finishing', 'mep'].map(cat => (
                        <button
                          key={cat}
                          onClick={() => setProfile({...profile, category: cat})}
                          className={`flex-1 py-3 rounded-xl text-sm font-bold border-2 transition-all ${
                            profile.category === cat 
                              ? 'border-blue-600 bg-blue-50 text-blue-700' 
                              : 'border-gray-50 bg-gray-50 text-gray-400 hover:border-gray-200'
                          }`}
                        >
                          {cat.toUpperCase()}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2">{t.fields.bioEn}</label>
                    <textarea 
                      value={profile.bio_en}
                      onChange={(e) => setProfile({...profile, bio_en: e.target.value})}
                      placeholder={t.placeholders.bio}
                      className="w-full p-4 bg-gray-50 rounded-2xl font-medium border-none outline-none focus:ring-2 focus:ring-blue-500 h-32 resize-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2">{t.fields.license}</label>
                    <input 
                      type="text" 
                      value={profile.licenseNumber}
                      onChange={(e) => setProfile({...profile, licenseNumber: e.target.value})}
                      placeholder={t.placeholders.license}
                      className="w-full p-4 bg-gray-50 rounded-2xl font-bold border-none outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'portfolio' && (
              <motion.div 
                key="portfolio"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
              >
                <div className="flex justify-between items-center mb-8">
                  <h3 className="font-black text-gray-900 text-lg">{t.tabs.portfolio}</h3>
                  
                  {/* Hidden Input for Portfolio */}
                  <input 
                    type="file" 
                    ref={portfolioInputRef} 
                    onChange={(e) => handleFileSelect(e, 'portfolio')} 
                    className="hidden" 
                    accept="image/*"
                  />

                  <button 
                    onClick={() => portfolioInputRef.current?.click()}
                    className="bg-blue-600 text-white px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 hover:bg-blue-700 transition-all active:scale-95"
                  >
                    <Plus size={16} /> {t.portfolio.upload}
                  </button>
                </div>

                {profile.portfolio?.length > 0 ? (
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {profile.portfolio.map((img: string, idx: number) => (
                      <div key={idx} className="aspect-square rounded-2xl overflow-hidden relative group">
                        <img src={img} alt="Portfolio" className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                          <button 
                            onClick={() => {
                              const newP = [...profile.portfolio];
                              newP.splice(idx, 1);
                              setProfile({...profile, portfolio: newP});
                            }}
                            className="bg-red-500 text-white p-2 rounded-full"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-20 bg-gray-50 rounded-[2rem] border-2 border-dashed border-gray-200">
                    <Camera size={48} className="mx-auto mb-4 text-gray-300" />
                    <p className="text-gray-400 font-bold">{t.portfolio.empty}</p>
                    <p className="text-xs text-gray-400 mt-1">{t.portfolio.desc}</p>
                  </div>
                )}
              </motion.div>
            )}

            {activeTab === 'account' && (
              <motion.div 
                key="account"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-8"
              >
                <div>
                  <h3 className="font-black text-gray-900 text-lg mb-6">{t.fields.email}</h3>
                  <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-2xl border border-gray-100">
                    <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-blue-600 shadow-sm">
                      <Mail size={20} />
                    </div>
                    <div className="flex-1">
                      <p className="font-bold text-gray-900">{auth.currentUser?.email}</p>
                      <p className="text-xs text-green-600 font-bold flex items-center gap-1 mt-1">
                        <CheckCircle2 size={10} /> Verified
                      </p>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="font-black text-gray-900 text-lg mb-6">{t.notifications.title}</h3>
                  <div className="space-y-4">
                    {['tenders', 'updates'].map((pref) => (
                      <div key={pref} className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl">
                        <div className="flex items-center gap-3">
                          <Bell size={18} className="text-gray-400" />
                          <span className="font-bold text-gray-700">{(t.notifications as any)[pref]}</span>
                        </div>
                        <div className="w-12 h-6 bg-blue-600 rounded-full relative cursor-pointer">
                          <div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full shadow-sm" />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="mt-10 pt-8 border-t border-gray-100 flex justify-end">
            <button 
              onClick={handleSave}
              disabled={saving}
              className="bg-gray-900 text-white px-8 py-4 rounded-2xl font-black flex items-center gap-2 hover:bg-black transition-all active:scale-95 disabled:opacity-50 shadow-xl"
            >
              {saving ? <Loader2 className="animate-spin" size={20} /> : <Save size={20} />}
              {saving ? t.saving : t.save}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContractorSettings;
