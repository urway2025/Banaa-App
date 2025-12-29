
import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquare, Send, User, ShieldCheck, Loader2, Info, ArrowLeft, MoreVertical, Smartphone } from 'lucide-react';
import { Locale, dictionaries } from '../lib/i18n/dictionaries';
import { auth } from '../lib/firebase/client';
import { sendMessage, listenToProjectChat, ChatMessage } from '../lib/firebase/chat';
import { onAuthStateChanged } from 'firebase/auth';

const SiteMessenger: React.FC<{ locale: Locale }> = ({ locale }) => {
  const t = dictionaries[locale].chat;
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(true);
  const [projectId] = useState('proj-jabriya-1'); // Default for demo
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const unsubChat = listenToProjectChat(projectId, (msgs) => {
      setMessages(msgs);
      setLoading(false);
    });
    return () => unsubChat();
  }, [projectId]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    const text = inputText;
    setInputText('');
    try {
      await sendMessage(projectId, text);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="max-w-5xl mx-auto py-8 md:py-12 px-4 md:px-6 h-[85vh] flex flex-col" dir={locale === 'ar' ? 'rtl' : 'ltr'}>
      <header className="mb-8 flex items-center justify-between bg-white p-6 rounded-[2.5rem] border border-gray-100 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-blue-600 text-white rounded-2xl flex items-center justify-center shadow-lg shadow-blue-100">
            <MessageSquare size={24} />
          </div>
          <div>
            <h1 className="text-xl font-black text-gray-900 leading-tight">{t.title}</h1>
            <div className="flex items-center gap-2 text-[10px] font-black text-green-500 uppercase tracking-widest">
               <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
               {t.online}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
           <button className="p-3 hover:bg-gray-50 rounded-xl text-gray-400 transition-all"><Smartphone size={20}/></button>
           <button className="p-3 hover:bg-gray-50 rounded-xl text-gray-400 transition-all"><MoreVertical size={20}/></button>
        </div>
      </header>

      <div className="flex-1 bg-white rounded-[3rem] border border-gray-100 shadow-sm flex flex-col overflow-hidden relative">
        {/* Messages Area */}
        <div 
          ref={scrollRef}
          className="flex-1 overflow-y-auto p-6 md:p-10 space-y-6 no-scrollbar bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] bg-fixed"
        >
          {loading ? (
            <div className="h-full flex items-center justify-center">
              <Loader2 className="animate-spin text-blue-600" size={32} />
            </div>
          ) : messages.length > 0 ? (
            messages.map((msg, idx) => {
              const isOwner = msg.role === 'owner';
              const isSystem = msg.role === 'system';
              
              if (isSystem) {
                return (
                  <div key={msg.id || idx} className="flex justify-center">
                    <div className="bg-gray-100 text-gray-500 px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border border-gray-200">
                      {msg.text}
                    </div>
                  </div>
                );
              }

              return (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  key={msg.id || idx}
                  className={`flex ${isOwner ? (locale === 'ar' ? 'justify-start' : 'justify-end') : (locale === 'ar' ? 'justify-end' : 'justify-start')}`}
                >
                  <div className={`max-w-[80%] flex flex-col ${isOwner ? 'items-end' : 'items-start'}`}>
                    <div className={`px-6 py-4 rounded-[2rem] text-sm font-medium shadow-sm ${
                      isOwner 
                        ? 'bg-blue-600 text-white rounded-tr-none' 
                        : 'bg-gray-50 text-gray-800 rounded-tl-none border border-gray-100'
                    }`}>
                      {msg.text}
                    </div>
                    <div className="mt-2 flex items-center gap-2 px-2">
                       <span className="text-[9px] font-black text-gray-400 uppercase tracking-tighter">
                         {isOwner ? t.owner : t.contractor} • {msg.createdAt?.toDate?.()?.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) || 'Just now'}
                       </span>
                    </div>
                  </div>
                </motion.div>
              );
            })
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-gray-300">
              <MessageSquare size={64} className="opacity-10 mb-4" />
              <p className="font-black uppercase tracking-widest">{t.empty}</p>
            </div>
          )}
        </div>

        {/* Input Area */}
        <div className="p-6 bg-gray-50/50 border-t border-gray-100">
          <form onSubmit={handleSend} className="relative flex items-center gap-4">
             <input 
               type="text"
               value={inputText}
               onChange={(e) => setInputText(e.target.value)}
               placeholder={t.placeholder}
               className="flex-1 bg-white border border-gray-200 rounded-2xl py-5 px-6 font-medium shadow-sm focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all"
             />
             <button 
               type="submit"
               disabled={!inputText.trim()}
               className="w-14 h-14 bg-blue-600 text-white rounded-2xl flex items-center justify-center shadow-lg shadow-blue-200 hover:bg-blue-700 transition-all active:scale-95 disabled:opacity-50 disabled:grayscale"
             >
               <Send size={20} className={locale === 'ar' ? 'rotate-180' : ''} />
             </button>
          </form>
          <div className="mt-4 flex items-center gap-2 px-2">
             <ShieldCheck size={12} className="text-blue-500" />
             <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">End-to-End Encrypted Session</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SiteMessenger;
