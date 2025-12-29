
import React from 'react';
import { motion } from 'framer-motion';
import { Locale, dictionaries } from '../lib/i18n/dictionaries';
import { Palette, Gavel, FileCheck, Landmark, Video, HeartPulse } from 'lucide-react';

const icons = [Palette, Gavel, FileCheck, Landmark, Video, HeartPulse];
const colors = [
  'bg-cyan-50 text-cyan-500', 
  'bg-pink-50 text-pink-500', 
  'bg-amber-50 text-amber-500', 
  'bg-green-50 text-green-500', 
  'bg-purple-50 text-purple-500', 
  'bg-blue-50 text-blue-500'
];

const Milestones6: React.FC<{ locale: Locale }> = ({ locale }) => {
  const t = dictionaries[locale].milestones;

  return (
    <section id="milestones" className="py-24 px-6 bg-[#F7F8FA]">
      <div className="max-w-7xl mx-auto">
        <h2 className="text-3xl md:text-4xl font-bold text-center text-gray-900 mb-16">
          {t.title}
          <div className="w-24 h-1 bg-blue-500 mx-auto mt-4 rounded-full"></div>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12 lg:gap-16">
          {t.steps.map((step, idx) => {
            const Icon = icons[idx];
            return (
              <motion.div
                key={step.step}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
                className="relative flex flex-col items-center text-center group"
              >
                {/* Icon Container */}
                <div className={`relative w-24 h-24 ${colors[idx]} rounded-full flex items-center justify-center mb-6 transition-transform group-hover:scale-110`}>
                  <Icon size={40} />
                  {/* Step Badge */}
                  <div className="absolute top-0 right-0 w-8 h-8 bg-blue-500 text-white rounded-full flex items-center justify-center font-bold text-sm border-2 border-white shadow-md">
                    {step.step}
                  </div>
                </div>

                <h3 className="text-xl font-bold text-gray-900 mb-3">{step.title}</h3>
                <p className="text-gray-600 leading-relaxed max-w-xs">{step.body}</p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default Milestones6;
