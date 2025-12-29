
import React from 'react';
import { motion } from 'framer-motion';
import { Locale, dictionaries } from '../lib/i18n/dictionaries';
import { Zap, Users, Layout } from 'lucide-react';

const icons = [Zap, Users, Layout];

const FeatureCards3: React.FC<{ locale: Locale }> = ({ locale }) => {
  const dict = dictionaries[locale];
  const t = dict.features3;

  return (
    <section className="py-24 px-6 bg-white">
      <div className="max-w-7xl 2xl:max-w-[1600px] mx-auto">
        <div className="text-center mb-16">
          <motion.div 
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            className="inline-block bg-blue-50 text-blue-600 font-bold px-6 py-2 rounded-full text-xs tracking-widest uppercase mb-4"
          >
            {dict.strip}
          </motion.div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {t.map((card, idx) => {
            const Icon = icons[idx];
            return (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
                className="bg-gray-50 p-10 rounded-[2.5rem] border border-gray-100 hover:bg-white hover:shadow-2xl hover:scale-[1.02] transition-all cursor-default flex flex-col h-full"
              >
                <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center text-blue-600 shadow-sm mb-8 shrink-0">
                  <Icon size={28} />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-4">{card.title}</h3>
                <p className="text-gray-600 leading-relaxed text-lg flex-grow">
                  {card.body}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default FeatureCards3;
