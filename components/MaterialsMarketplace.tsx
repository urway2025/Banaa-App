
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingBag, TrendingUp, TrendingDown, Sparkles, Box, Info, Truck, CheckCircle, X, ShoppingCart, Loader2, AlertCircle, Filter } from 'lucide-react';
import { GoogleGenAI } from "@google/genai";
import { Locale, dictionaries } from '../lib/i18n/dictionaries';
import { db, auth } from '../lib/firebase/client';
import { collection, getDocs, query, where, onSnapshot } from 'firebase/firestore';
import { addToMaterialInquiry, removeFromMaterialInquiry } from '../lib/firebase/materials';
import { createMaterialOrder } from '../lib/firebase/procurement';
import { onAuthStateChanged } from 'firebase/auth';

interface Material {
  id: string;
  name_en: string;
  name_ar: string;
  category: string;
  price: number;
  trend: 'up' | 'down' | 'stable';
  supplier_en: string;
  supplier_ar: string;
  stockStatus: 'in-stock' | 'low-stock';
}

const MaterialsMarketplace: React.FC<{ locale: Locale }> = ({ locale }) => {
  const t = dictionaries[locale].materials;
  const [materials, setMaterials] = useState<Material[]>([]);
  const [loading, setLoading] = useState(true);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiInsight, setAiInsight] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState('all');
  const [authError, setAuthError] = useState<string | null>(null);
  
  // Cart state
  const [cartItems, setCartItems] = useState<any[]>([]);
  const [showCart, setShowCart] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [projectId, setProjectId] = useState<string>('proj-jabriya-1'); // Default for demo

  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, (user) => {
      if (user) {
        const cartQuery = query(collection(db, 'materialInquiries'), where('uid', '==', user.uid));
        const unsubCart = onSnapshot(cartQuery, (snapshot) => {
          setCartItems(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
        });
        return () => unsubCart();
      } else {
        setCartItems([]);
      }
    });

    const fetchMaterials = async () => {
      setLoading(true);
      try {
        const q = activeCategory === 'all' 
          ? collection(db, 'materials') 
          : query(collection(db, 'materials'), where('category', '==', activeCategory));
        
        const snapshot = await getDocs(q);
        setMaterials(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Material)));
      } catch (err) {
        console.error('Error fetching materials:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchMaterials();
    return () => unsubAuth();
  }, [activeCategory]);

  const handleAddToCart = async (material: Material) => {
    if (!auth.currentUser) {
      setAuthError(t.procurement.loginRequired);
      setTimeout(() => setAuthError(null), 4000);
      return;
    }
    try {
      await addToMaterialInquiry(projectId, material);
    } catch (err) {
      console.error(err);
    }
  };

  const handleFinalOrder = async () => {
    setIsSubmitting(true);
    try {
      // Create an order record for each item in the cart
      for (const item of cartItems) {
        await createMaterialOrder(projectId, {
          name_en: item.name_en,
          name_ar: item.name_ar,
          supplier_en: item.supplier_en,
          supplier_ar: item.supplier_ar,
          price: item.price
        });
        // Remove from inquiry (cart) after ordering
        await removeFromMaterialInquiry(item.id);
      }
      alert(locale === 'en' ? 'Orders processed! Head to Procurement Command to track.' : 'تمت معالجة الطلبات! توجه إلى مركز قيادة التوريد للتتبع.');
      setShowCart(false);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const totalCost = cartItems.reduce((acc, item) => acc + item.price, 0);

  return (
    <div className="max-w-7xl mx-auto py-12 px-6 pb-32" dir={locale === 'ar' ? 'rtl' : 'ltr'}>
      <header className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black text-gray-900 mb-4 flex items-center gap-3">
            <ShoppingBag className="text-blue-600" />
            {t.title}
          </h1>
          <p className="text-gray-500 max-w-2xl">{t.subtitle}</p>
        </div>
      </header>

      {/* Materials Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        {loading ? (
          Array(8).fill(0).map((_, i) => <div key={i} className="bg-white h-80 rounded-[2.5rem] animate-pulse" />)
        ) : (
          materials.map((item) => {
            const isInCart = cartItems.some(i => i.materialId === item.id);
            return (
              <motion.div
                layout
                key={item.id}
                className="bg-white rounded-[2.5rem] p-8 border border-gray-100 shadow-sm hover:shadow-2xl hover:shadow-blue-900/5 transition-all group relative overflow-hidden flex flex-col h-full"
              >
                <div className="flex justify-between items-start mb-6 shrink-0">
                  <div className={`p-3 rounded-2xl ${item.stockStatus === 'in-stock' ? 'bg-green-50 text-green-600' : 'bg-orange-50 text-orange-600'}`}>
                    <Box size={20} />
                  </div>
                </div>

                <div className="flex-grow flex flex-col">
                  <h3 className="text-lg font-black text-gray-900 mb-1 leading-tight">{locale === 'en' ? item.name_en : item.name_ar}</h3>
                  <p className="text-xs text-gray-400 font-bold mb-6 uppercase tracking-tighter">{locale === 'en' ? item.supplier_en : item.supplier_ar}</p>

                  <div className="bg-gray-50 rounded-2xl p-5 mb-6">
                    <div className="text-2xl font-black text-gray-900">
                      {item.price.toLocaleString()} <span className="text-xs font-normal">{locale === 'en' ? 'KWD' : 'د.ك'}</span>
                    </div>
                  </div>
                </div>

                <button 
                  onClick={() => handleAddToCart(item)}
                  disabled={isInCart}
                  className={`w-full py-4 rounded-xl font-bold transition-all active:scale-95 flex items-center justify-center gap-2 shrink-0 ${isInCart ? 'bg-green-100 text-green-600' : 'bg-[#F7F8FA] group-hover:bg-blue-600 group-hover:text-white'}`}
                >
                  {isInCart ? <CheckCircle size={18} /> : null}
                  {isInCart ? t.procurement.inCart : t.procurement.addToInquiry}
                </button>
              </motion.div>
            );
          })
        )}
      </div>

      {/* Floating Inquiry Bar */}
      <AnimatePresence>
        {cartItems.length > 0 && !showCart && (
          <motion.div 
            initial={{ y: 100 }}
            animate={{ y: 0 }}
            exit={{ y: 100 }}
            className="fixed bottom-10 left-1/2 -translate-x-1/2 z-[60] w-full max-w-lg px-6"
          >
            <div className="bg-white/80 backdrop-blur-xl border border-blue-100 shadow-2xl p-4 rounded-[2rem] flex items-center justify-between gap-6">
              <div className="flex items-center gap-4 px-2">
                <div className="w-12 h-12 bg-blue-600 text-white rounded-2xl flex items-center justify-center relative">
                  <ShoppingCart size={20} />
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-[10px] font-black rounded-full flex items-center justify-center border-2 border-white">{cartItems.length}</span>
                </div>
                <div>
                   <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">{t.procurement.itemsSelected}</p>
                   <p className="text-lg font-black text-gray-900">{totalCost.toLocaleString()} <span className="text-sm font-medium">KWD</span></p>
                </div>
              </div>
              <button 
                onClick={() => setShowCart(true)}
                className="bg-blue-600 text-white px-8 py-4 rounded-2xl font-black text-sm hover:bg-blue-700 transition-all active:scale-95"
              >
                {t.procurement.viewCart}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Cart Modal */}
      <AnimatePresence>
        {showCart && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowCart(false)} className="absolute inset-0 bg-gray-900/40 backdrop-blur-md" />
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} className="relative w-full max-w-xl bg-white rounded-[3rem] p-8 md:p-12 shadow-2xl">
              <button onClick={() => setShowCart(false)} className="absolute top-8 right-8 p-2 rounded-full hover:bg-gray-100 text-gray-400"><X size={20}/></button>
              
              <h2 className="text-2xl font-black mb-8">{t.procurement.summary}</h2>

              <div className="space-y-4 max-h-[40vh] overflow-y-auto no-scrollbar mb-8 px-2">
                {cartItems.map((item) => (
                  <div key={item.id} className="bg-gray-50 p-6 rounded-3xl flex items-center justify-between group">
                    <div>
                      <h4 className="font-bold text-gray-900">{locale === 'en' ? item.name_en : item.name_ar}</h4>
                      <p className="text-xs font-bold text-gray-400">{locale === 'en' ? item.supplier_en : item.supplier_ar}</p>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="font-black text-gray-900">{item.price.toLocaleString()} KWD</span>
                      <button 
                        onClick={() => removeFromMaterialInquiry(item.id)}
                        className="text-red-500 p-2 hover:bg-red-50 rounded-xl"
                      >
                        <X size={16} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="border-t border-gray-100 pt-8 mb-8">
                <div className="flex justify-between items-center mb-6 px-2">
                  <span className="text-gray-400 font-bold uppercase tracking-widest">{t.procurement.totalEst}</span>
                  <span className="text-3xl font-black text-blue-600">{totalCost.toLocaleString()} <span className="text-sm">KWD</span></span>
                </div>
                <button 
                  onClick={handleFinalOrder}
                  disabled={isSubmitting}
                  className="w-full bg-blue-600 text-white py-5 rounded-2xl font-black shadow-lg shadow-blue-100 hover:bg-blue-700 transition-all active:scale-95 flex items-center justify-center gap-3 disabled:opacity-50"
                >
                  {isSubmitting ? <Loader2 className="animate-spin" /> : <Truck size={20} />}
                  {t.procurement.submitInquiry}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default MaterialsMarketplace;
