
import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Truck, Box, Clock, MessageSquare, Package, MapPin, Loader2, CheckCircle, Navigation, ShieldCheck } from 'lucide-react';
import { Locale, dictionaries } from '../lib/i18n/dictionaries';
import { auth } from '../lib/firebase/client';
import { listenToOrders, MaterialOrder } from '../lib/firebase/materialOrders';
import { onAuthStateChanged } from 'firebase/auth';

const ProcurementTracker: React.FC<{ locale: Locale }> = ({ locale }) => {
  const t = dictionaries[locale].procurement;
  const [orders, setOrders] = useState<MaterialOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeOrderId, setActiveOrderId] = useState<string | null>(null);

  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, (user) => {
      // Listen for both logged in users and demo "anonymous" data
      const userId = user?.uid || 'anonymous';
      const unsubOrders = listenToOrders(userId, (data) => {
        setOrders(data);
        setLoading(false);
      });
      return () => unsubOrders();
    });
    return () => unsubAuth();
  }, []);

  // Sync active order data with live list
  const activeOrder = useMemo(() => 
    orders.find(o => o.id === activeOrderId), 
    [orders, activeOrderId]
  );

  // Auto-select first order if none selected
  useEffect(() => {
    if (!activeOrderId && orders.length > 0) {
      setActiveOrderId(orders[0].id || null);
    }
  }, [orders, activeOrderId]);

  const getStatusStep = (status: string) => {
    const s = status?.toLowerCase() || '';
    if (s === 'processing') return 1;
    if (s === 'dispatched') return 2;
    if (s === 'transit') return 3;
    if (s === 'delivered') return 5;
    return 1;
  };

  const steps = [
    { key: 'processing', icon: <Box size={18} /> },
    { key: 'dispatched', icon: <Package size={18} /> },
    { key: 'transit', icon: <Navigation size={18} /> },
    { key: 'delivered', icon: <CheckCircle size={18} /> }
  ];

  return (
    <div className="max-w-7xl mx-auto py-12 px-6" dir={locale === 'ar' ? 'rtl' : 'ltr'}>
      <header className="mb-12">
        <h1 className="text-4xl font-black text-gray-900 mb-4 flex items-center gap-3">
          <Truck className="text-blue-600" />
          {t.title}
        </h1>
        <p className="text-gray-500 max-w-2xl">{t.subtitle}</p>
      </header>

      <div className="grid lg:grid-cols-12 gap-12 relative">
        {/* Sidebar with Orders */}
        <div className="lg:col-span-5 space-y-6 relative z-[40] pointer-events-auto">
          <h3 className="text-sm font-black text-gray-400 uppercase tracking-widest px-2">{t.activeOrders}</h3>
          <div className="space-y-4">
            {loading ? (
              Array(3).fill(0).map((_, i) => <div key={i} className="h-28 bg-white rounded-[2rem] animate-pulse" />)
            ) : orders.length > 0 ? (
              orders.map((order) => (
                <button
                  key={order.id}
                  type="button"
                  onClick={(e) => {
                    console.log("Selected Order ID:", order.id);
                    setActiveOrderId(order.id || null);
                  }}
                  className={`w-full p-6 rounded-[2rem] text-left transition-all flex items-center justify-between border-2 cursor-pointer outline-none relative hover:scale-[1.01] active:scale-[0.98] ${
                    activeOrderId === order.id 
                      ? 'bg-white border-blue-600 shadow-2xl shadow-blue-900/10 z-50' 
                      : 'bg-gray-50 border-transparent hover:border-gray-200 z-10'
                  }`}
                >
                  <div className="flex items-center gap-4 pointer-events-none">
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 transition-colors ${
                      activeOrderId === order.id ? 'bg-blue-600 text-white' : 'bg-white text-gray-400 border border-gray-100'
                    }`}>
                      <Package size={20} />
                    </div>
                    <div>
                      <h4 className="font-black text-gray-900 leading-tight">
                        {locale === 'en' ? order.materialName_en : order.materialName_ar}
                      </h4>
                      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-1">
                        {locale === 'en' ? order.supplier_en : order.supplier_ar}
                      </p>
                    </div>
                  </div>
                  <div className="text-right pointer-events-none">
                    <div className="text-[10px] font-black text-blue-600 mb-1 uppercase tracking-tighter">
                      {(t.status as any)[order.status]}
                    </div>
                    <div className="text-[10px] font-bold text-gray-400">ETA: {order.eta}</div>
                  </div>
                </button>
              ))
            ) : (
              <div className="py-20 bg-gray-50 rounded-[3rem] border-4 border-dashed border-gray-100 flex flex-col items-center justify-center text-gray-300">
                <Box size={48} className="mb-4 opacity-20" />
                <p className="font-black uppercase tracking-widest">No active shipments</p>
              </div>
            )}
          </div>
        </div>

        {/* Detailed Timeline View */}
        <main className="lg:col-span-7">
          <AnimatePresence mode="wait">
            {activeOrder ? (
              <motion.div 
                key={activeOrder.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="bg-white rounded-[3rem] p-8 md:p-12 shadow-xl shadow-blue-900/5 border border-gray-100"
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
                   <div>
                     <span className="text-[10px] font-black uppercase text-blue-600 bg-blue-50 px-3 py-1 rounded-full mb-3 inline-block">
                        {t.orderId}: {activeOrder.id?.slice(0, 8)}
                     </span>
                     <h2 className="text-3xl font-black text-gray-900 leading-tight">
                       {locale === 'en' ? activeOrder.materialName_en : activeOrder.materialName_ar}
                     </h2>
                     <p className="text-gray-500 font-medium">via {locale === 'en' ? activeOrder.supplier_en : activeOrder.supplier_ar}</p>
                   </div>
                   <button type="button" className="bg-gray-900 text-white px-6 py-4 rounded-2xl font-black flex items-center gap-2 hover:bg-black transition-all active:scale-95 shadow-lg shrink-0">
                      <MessageSquare size={18} />
                      {t.chat}
                   </button>
                </div>

                {/* Vertical Visual Timeline */}
                <div className="space-y-12 relative mb-12 px-2">
                  {steps.map((step, idx) => {
                    const stepNum = idx + 1;
                    const activeStepNum = getStatusStep(activeOrder.status);
                    
                    const isCompleted = stepNum < activeStepNum;
                    const isCurrent = stepNum === activeStepNum;
                    const isFuture = stepNum > activeStepNum;

                    return (
                      <div key={step.key} className="relative flex gap-8 items-start">
                        {/* Connecting Line */}
                        {idx !== steps.length - 1 && (
                          <div className={`absolute top-14 ${locale === 'ar' ? 'right-7' : 'left-7'} bottom-[-48px] w-0.5 ${isCompleted ? 'bg-green-500' : 'bg-gray-100'}`} />
                        )}

                        {/* Node Circle: Current stage is blue and spinning */}
                        <motion.div 
                          animate={isCurrent ? { scale: [1, 1.08, 1] } : {}}
                          transition={isCurrent ? { repeat: Infinity, duration: 2 } : {}}
                          className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 z-10 border-4 border-white shadow-sm transition-all duration-500 
                            ${isCurrent ? 'bg-blue-600 text-white shadow-xl shadow-blue-200' : 
                              isCompleted ? 'bg-green-500 text-white' : 
                              'bg-gray-100 text-gray-300'}`}
                        >
                          {isCurrent ? <Loader2 className="animate-spin" size={24} /> : 
                           isCompleted ? <CheckCircle size={24} /> : 
                           step.icon}
                        </motion.div>

                        {/* Label: Future stages are faded */}
                        <div className={`pt-2 transition-all duration-500 ${isFuture ? 'opacity-30' : 'opacity-100'}`}>
                           <h4 className={`font-black uppercase tracking-widest text-[10px] mb-1 ${isCurrent ? 'text-blue-600' : isCompleted ? 'text-green-600' : 'text-gray-400'}`}>
                              {(t.status as any)[step.key]}
                           </h4>
                           <p className="text-sm text-gray-800 font-black">
                              {isCurrent ? t.activeStage : 
                               isCompleted ? t.completed : 
                               t.upcoming}
                           </p>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="bg-gray-50 p-6 rounded-[2rem] flex items-center gap-4">
                     <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-blue-600 shadow-sm"><Clock size={20}/></div>
                     <div>
                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{t.eta}</p>
                        <p className="text-sm font-black text-gray-900">{activeOrder.eta}</p>
                     </div>
                  </div>
                  <div className="bg-gray-50 p-6 rounded-[2rem] flex items-center gap-4">
                     <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-blue-600 shadow-sm"><MapPin size={20}/></div>
                     <div>
                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{locale === 'en' ? 'Site Location' : 'موقع التسليم'}</p>
                        <p className="text-sm font-black text-gray-900">{locale === 'en' ? 'Jabriya, Industrial' : 'الجابرية، منطقة التشوين'}</p>
                     </div>
                  </div>
                </div>
              </motion.div>
            ) : (
              <div className="h-full min-h-[500px] border-4 border-dashed border-gray-100 rounded-[3.5rem] flex flex-col items-center justify-center p-12 text-center text-gray-300">
                <Truck size={80} className="mb-6 opacity-10" />
                <p className="font-bold text-xl uppercase tracking-widest">Choose a shipment to track</p>
              </div>
            )}
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
};

export default ProcurementTracker;
