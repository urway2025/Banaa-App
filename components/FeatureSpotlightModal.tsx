
import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { X, CheckCircle2 } from 'lucide-react';
import { Locale, dictionaries } from '../lib/i18n/dictionaries';
import { GridFeature } from '../types';

interface ModalProps {
  feature: GridFeature;
  locale: Locale;
  onClose: () => void;
}

const FeatureSpotlightModal: React.FC<ModalProps> = ({ feature, locale, onClose }) => {
  const t = dictionaries[locale].modal;

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-gray-900/40 backdrop-blur-sm"
      />
      
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="relative w-full max-w-2xl bg-white rounded-[2rem] shadow-2xl overflow-hidden"
      >
        <button 
          onClick={onClose}
          className="absolute top-6 right-6 p-2 rounded-full bg-gray-50 text-gray-400 hover:text-gray-900 hover:bg-gray-100 transition-all z-10"
        >
          <X size={20} />
        </button>

        <div className="p-8 md:p-12">
          <h2 className="text-3xl font-bold text-gray-900 mb-8">{feature.title}</h2>
          
          <div className="space-y-8">
            <section>
              <h3 className="text-sm font-bold text-blue-600 uppercase tracking-widest mb-4">
                {t.techDetails}
              </h3>
              <ul className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {feature.details.map((detail, idx) => (
                  <li key={idx} className="flex items-start gap-3 text-gray-600">
                    <CheckCircle2 size={18} className="text-blue-500 mt-1 shrink-0" />
                    <span>{detail}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section>
              <h3 className="text-sm font-bold text-blue-600 uppercase tracking-widest mb-4">
                {t.whatYouGet}
              </h3>
              <ul className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {feature.whatYouGet.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-3 text-gray-600">
                    <CheckCircle2 size={18} className="text-green-500 mt-1 shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>

            <div className="pt-6">
              <button 
                onClick={onClose}
                className="w-full bg-[#1E77FF] text-white font-bold py-4 rounded-2xl hover:bg-blue-700 transition-all transform active:scale-95"
              >
                {t.cta}
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default FeatureSpotlightModal;
