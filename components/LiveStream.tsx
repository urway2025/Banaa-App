
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Video, Maximize2, Settings, Users, ThermometerSun, Zap, ShieldCheck, X, Activity, Radio } from 'lucide-react';
import { Locale, dictionaries } from '../lib/i18n/dictionaries';

const LiveStream: React.FC<{ locale: Locale, onClose?: () => void }> = ({ locale, onClose }) => {
  const t = dictionaries[locale].camera;
  const [isFullscreen, setIsFullscreen] = useState(false);

  return (
    <div className={`bg-black rounded-[2.5rem] overflow-hidden relative shadow-2xl group ${isFullscreen ? 'fixed inset-0 z-[200] rounded-none' : 'h-[500px]'}`} dir="ltr">
      {/* Video Feed (Simulated) */}
      <img 
        src="https://images.unsplash.com/photo-1541888946425-d81bb19480c5?auto=format&fit=crop&q=80&w=1200" 
        className="w-full h-full object-cover opacity-60 mix-blend-screen"
        alt="Live Site Feed"
      />
      
      {/* Scanning Line Animation */}
      <motion.div 
        animate={{ top: ['0%', '100%', '0%'] }}
        transition={{ duration: 10, repeat: Infinity, ease: 'linear' }}
        className="absolute inset-x-0 h-0.5 bg-blue-500/30 blur-sm pointer-events-none z-10"
      />

      {/* Overlays */}
      <div className="absolute inset-0 p-8 flex flex-col justify-between z-20 pointer-events-none">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-4">
            <div className="bg-red-600 px-3 py-1 rounded-lg flex items-center gap-2">
              <div className="w-2 h-2 bg-white rounded-full animate-pulse" />
              <span className="text-[10px] font-black text-white uppercase tracking-widest">{t.active}</span>
            </div>
            <div className="bg-black/40 backdrop-blur-md px-3 py-1 rounded-lg text-white font-mono text-[10px]">
              {new Date().toLocaleTimeString()} • CAM 01
            </div>
          </div>
          
          <div className="flex items-center gap-2 pointer-events-auto">
            <button className="p-3 bg-white/10 hover:bg-white/20 rounded-xl text-white backdrop-blur-md transition-all">
              <Settings size={18} />
            </button>
            {onClose && (
              <button onClick={onClose} className="p-3 bg-white/10 hover:bg-white/20 rounded-xl text-white backdrop-blur-md transition-all">
                <X size={18} />
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pointer-events-auto">
          {[
            { label: t.temp, value: '41°C', icon: <ThermometerSun size={14} />, color: 'text-orange-400' },
            { label: t.labor, value: '6', icon: <Users size={14} />, color: 'text-blue-400' },
            { label: t.crane, value: 'Active', icon: <Activity size={14} />, color: 'text-green-400' },
            { label: locale === 'en' ? 'Uptime' : 'التشغيل', value: '18d 4h', icon: <Radio size={14} />, color: 'text-indigo-400' }
          ].map((stat, i) => (
            <div key={i} className="bg-black/40 backdrop-blur-xl border border-white/10 p-4 rounded-2xl">
              <div className="flex items-center gap-2 mb-1 text-[8px] font-black text-white/50 uppercase tracking-widest">
                {stat.icon} {stat.label}
              </div>
              <div className={`text-sm font-black ${stat.color}`}>{stat.value}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Controls Overlay on Hover */}
      <div className="absolute bottom-10 right-10 flex gap-4 opacity-0 group-hover:opacity-100 transition-opacity z-30">
        <button onClick={() => setIsFullscreen(!isFullscreen)} className="bg-white/10 backdrop-blur-md text-white p-4 rounded-2xl hover:bg-white/20 transition-all">
          <Maximize2 size={24} />
        </button>
      </div>

      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none opacity-20">
        <div className="w-24 h-24 border border-blue-500 rounded-full animate-ping" />
      </div>
    </div>
  );
};

export default LiveStream;
