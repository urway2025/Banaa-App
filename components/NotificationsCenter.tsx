
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, X, ShieldAlert, CreditCard, Truck, FileCheck, CheckCircle, Loader2 } from 'lucide-react';
import { Locale, dictionaries } from '../lib/i18n/dictionaries';
import { db, auth } from '../lib/firebase/client';
import { collection, query, where, onSnapshot, doc, updateDoc, writeBatch, getDocs, orderBy, limit } from 'firebase/firestore';
import { onAuthStateChanged } from 'firebase/auth';

interface AppNotification {
  id: string;
  type: 'safety' | 'payment' | 'order' | 'permit';
  title_en: string;
  title_ar: string;
  body_en: string;
  body_ar: string;
  read: boolean;
  createdAt: any;
}

const NotificationsCenter: React.FC<{ locale: Locale }> = ({ locale }) => {
  const t = dictionaries[locale].notifications;
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, (user) => {
      const userId = user?.uid || 'anonymous';
      const q = query(
        collection(db, 'notifications'), 
        where('uid', '==', userId),
        limit(10)
      );
      
      const unsub = onSnapshot(q, (snapshot) => {
        const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as AppNotification));
        data.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
        setNotifications(data);
        setLoading(false);
      });
      return () => unsub();
    });
    return () => unsubAuth();
  }, []);

  const markAllAsRead = async () => {
    const unread = notifications.filter(n => !n.read);
    if (unread.length === 0) return;
    
    const batch = writeBatch(db);
    unread.forEach(n => {
      batch.update(doc(db, 'notifications', n.id), { read: true });
    });
    await batch.commit();
  };

  const markAsRead = async (id: string) => {
    await updateDoc(doc(db, 'notifications', id), { read: true });
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'safety': return <ShieldAlert className="text-red-500" />;
      case 'payment': return <CreditCard className="text-green-500" />;
      case 'order': return <Truck className="text-blue-500" />;
      case 'permit': return <FileCheck className="text-purple-500" />;
      default: return <Bell />;
    }
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <div className="relative">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-3 bg-white border border-gray-100 rounded-xl hover:bg-blue-50 hover:text-blue-600 transition-all shadow-sm"
      >
        <Bell size={20} />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-[10px] font-black text-white rounded-full flex items-center justify-center border-2 border-white animate-bounce">
            {unreadCount}
          </span>
        )}
      </button>

      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 z-[140] bg-gray-900/10"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 10 }}
              className={`absolute top-full mt-4 ${locale === 'ar' ? 'left-0' : 'right-0'} w-80 md:w-96 bg-white rounded-[2rem] shadow-2xl border border-gray-100 z-[150] overflow-hidden`}
            >
              <header className="p-6 border-b border-gray-50 flex items-center justify-between">
                <h3 className="font-black text-gray-900 text-sm flex items-center gap-2">
                  <Bell size={16} className="text-blue-600" />
                  {t.title}
                </h3>
                {unreadCount > 0 && (
                  <button onClick={markAllAsRead} className="text-[10px] font-black text-blue-600 hover:underline">
                    {t.markRead}
                  </button>
                )}
              </header>

              <div className="max-h-[400px] overflow-y-auto no-scrollbar">
                {loading ? (
                  <div className="py-12 flex justify-center"><Loader2 className="animate-spin text-blue-600" /></div>
                ) : notifications.length > 0 ? (
                  notifications.map((n) => (
                    <div 
                      key={n.id} 
                      onClick={() => markAsRead(n.id)}
                      className={`p-6 border-b border-gray-50 hover:bg-gray-50 transition-colors cursor-pointer flex gap-4 ${n.read ? 'opacity-60' : ''}`}
                    >
                      <div className="w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center shrink-0">
                        {getIcon(n.type)}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-1">
                           <h4 className="text-xs font-black text-gray-900">{locale === 'en' ? n.title_en : n.title_ar}</h4>
                           {!n.read && <div className="w-1.5 h-1.5 bg-blue-600 rounded-full" />}
                        </div>
                        <p className="text-[11px] text-gray-500 leading-relaxed">{locale === 'en' ? n.body_en : n.body_ar}</p>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="py-20 text-center text-gray-300">
                    <CheckCircle size={40} className="mx-auto mb-4 opacity-10" />
                    <p className="text-xs font-bold uppercase tracking-widest">{t.empty}</p>
                  </div>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};

export default NotificationsCenter;
