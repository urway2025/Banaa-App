
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Truck, Package, Search, Plus, Building2, CheckCircle2, Loader2, ShoppingCart, ArrowRight } from 'lucide-react';
import { collection, query, where, getDocs, addDoc, serverTimestamp, onSnapshot, orderBy } from 'firebase/firestore';
import { db, auth } from '../../lib/firebase/client';
import { Locale, dictionaries } from '../../lib/i18n/dictionaries';

interface Material {
  id: string;
  name_en: string;
  name_ar: string;
  supplier_en: string;
  supplier_ar: string;
  price: number;
}

interface Order {
  id: string;
  materialName_en: string;
  materialName_ar: string;
  status: 'processing' | 'dispatched' | 'transit' | 'delivered';
  createdAt: any;
  projectId: string;
}

const ContractorProcurement: React.FC<{ locale: Locale }> = ({ locale }) => {
  const t = dictionaries[locale].contractor?.procurement || dictionaries['en'].contractor.procurement;
  
  const [activeTab, setActiveTab] = useState<'catalog' | 'history'>('catalog');
  const [projects, setProjects] = useState<any[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState<string>('');
  const [materials, setMaterials] = useState<Material[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [ordering, setOrdering] = useState<string | null>(null);

  useEffect(() => {
    const init = async () => {
      if (!auth.currentUser) return;
      
      // Fetch Projects
      const q = query(collection(db, 'activeProjects'), where('contractorId', '==', auth.currentUser.uid));
      const snap = await getDocs(q);
      const projData = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      setProjects(projData);
      if (projData.length > 0) setSelectedProjectId(projData[0].id);

      // Fetch Materials
      const matSnap = await getDocs(collection(db, 'materials'));
      setMaterials(matSnap.docs.map(d => ({ id: d.id, ...d.data() } as Material)));

      // Listen for Orders
      const orderQ = query(collection(db, 'materialOrders'), where('uid', '==', auth.currentUser.uid)); // Assuming contractor orders also have their uid
      const unsub = onSnapshot(orderQ, (s) => {
        const orderData = s.docs.map(d => ({ id: d.id, ...d.data() } as Order));
        orderData.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
        setOrders(orderData);
        setLoading(false);
      });

      return () => unsub();
    };
    init();
  }, []);

  const handleOrder = async (material: Material) => {
    if (!selectedProjectId || !auth.currentUser) return;
    setOrdering(material.id);
    try {
      await addDoc(collection(db, 'materialOrders'), {
        projectId: selectedProjectId,
        uid: auth.currentUser.uid, // Contractor UID
        materialName_en: material.name_en,
        materialName_ar: material.name_ar,
        supplier_en: material.supplier_en,
        supplier_ar: material.supplier_ar,
        price: material.price,
        status: 'processing',
        eta: '48hrs', // Mock
        createdAt: serverTimestamp()
      });
      alert(t.success);
    } catch (err) {
      console.error(err);
    } finally {
      setOrdering(null);
    }
  };

  return (
    <div className="max-w-7xl mx-auto py-12 px-6" dir={locale === 'ar' ? 'rtl' : 'ltr'}>
      <header className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-3xl font-black text-gray-900 mb-2">{t.title}</h1>
          <p className="text-gray-500 font-medium">{t.subtitle}</p>
        </div>
        
        <div className="flex bg-white p-1 rounded-2xl border border-gray-100 shadow-sm">
          <button 
            onClick={() => setActiveTab('catalog')}
            className={`px-6 py-3 rounded-xl font-bold text-sm transition-all ${activeTab === 'catalog' ? 'bg-blue-600 text-white shadow-md' : 'text-gray-500 hover:bg-gray-50'}`}
          >
            {t.catalog}
          </button>
          <button 
            onClick={() => setActiveTab('history')}
            className={`px-6 py-3 rounded-xl font-bold text-sm transition-all ${activeTab === 'history' ? 'bg-blue-600 text-white shadow-md' : 'text-gray-500 hover:bg-gray-50'}`}
          >
            {t.myOrders}
          </button>
        </div>
      </header>

      <AnimatePresence mode="wait">
        {activeTab === 'catalog' ? (
          <motion.div 
            key="catalog"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
          >
            {/* Project Selector */}
            {projects.length > 0 ? (
              <div className="mb-8 flex items-center gap-4 bg-white p-4 rounded-2xl w-fit border border-gray-100 shadow-sm">
                <Building2 size={20} className="text-gray-400" />
                <select 
                  value={selectedProjectId} 
                  onChange={(e) => setSelectedProjectId(e.target.value)}
                  className="bg-transparent font-bold text-gray-700 outline-none cursor-pointer"
                >
                  {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </div>
            ) : (
              <div className="mb-8 p-4 bg-yellow-50 text-yellow-700 rounded-xl font-bold text-sm">
                No active projects found. You need an active project to place orders.
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {materials.map((mat) => (
                <div key={mat.id} className="bg-white p-6 rounded-[2rem] border border-gray-100 hover:shadow-xl transition-all group">
                  <div className="flex justify-between items-start mb-4">
                    <div className="w-12 h-12 bg-gray-50 rounded-2xl flex items-center justify-center text-blue-600">
                      <Package size={24} />
                    </div>
                    <span className="text-lg font-black text-gray-900">{mat.price} KWD</span>
                  </div>
                  <h3 className="font-bold text-gray-900 text-lg mb-1">{locale === 'en' ? mat.name_en : mat.name_ar}</h3>
                  <p className="text-xs text-gray-400 font-bold uppercase tracking-widest mb-6">
                    {locale === 'en' ? mat.supplier_en : mat.supplier_ar}
                  </p>
                  <button 
                    onClick={() => handleOrder(mat)}
                    disabled={ordering === mat.id || !selectedProjectId}
                    className="w-full bg-gray-50 text-gray-900 py-3 rounded-xl font-bold flex items-center justify-center gap-2 group-hover:bg-blue-600 group-hover:text-white transition-all active:scale-95 disabled:opacity-50"
                  >
                    {ordering === mat.id ? <Loader2 className="animate-spin" size={18} /> : <ShoppingCart size={18} />}
                    {t.orderNow}
                  </button>
                </div>
              ))}
            </div>
          </motion.div>
        ) : (
          <motion.div 
            key="history"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-4"
          >
            {orders.length > 0 ? orders.map((order) => (
              <div key={order.id} className="bg-white p-6 rounded-[2rem] border border-gray-100 flex flex-col md:flex-row items-center justify-between gap-6">
                <div className="flex items-center gap-6">
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${order.status === 'delivered' ? 'bg-green-50 text-green-600' : 'bg-blue-50 text-blue-600'}`}>
                    <Truck size={24} />
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900">{locale === 'en' ? order.materialName_en : order.materialName_ar}</h3>
                    <p className="text-xs text-gray-400 font-bold uppercase tracking-widest">
                      {order.createdAt?.toDate().toLocaleDateString()} • {t.orderStatuses[order.status]}
                    </p>
                  </div>
                </div>
                
                {/* Status Steps */}
                <div className="flex items-center gap-2">
                  {['processing', 'dispatched', 'transit', 'delivered'].map((step, i) => {
                    const statusOrder = ['processing', 'dispatched', 'transit', 'delivered'];
                    const currentIdx = statusOrder.indexOf(order.status);
                    const isDone = i <= currentIdx;
                    
                    return (
                      <React.Fragment key={step}>
                        <div className={`w-2 h-2 rounded-full ${isDone ? 'bg-green-500' : 'bg-gray-200'}`} title={step} />
                        {i < 3 && <div className={`w-8 h-0.5 ${i < currentIdx ? 'bg-green-500' : 'bg-gray-200'}`} />}
                      </React.Fragment>
                    );
                  })}
                </div>
              </div>
            )) : (
              <div className="py-20 text-center text-gray-400">
                <Package size={48} className="mx-auto mb-4 opacity-20" />
                <p>{t.noOrders}</p>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ContractorProcurement;
