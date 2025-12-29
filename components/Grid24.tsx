
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Locale, dictionaries } from '../lib/i18n/dictionaries';
import { GridFeature } from '../types';
import * as LucideIcons from 'lucide-react';
import FeatureSpotlightModal from './FeatureSpotlightModal';

const colorMap: Record<string, string> = {
  blue: 'bg-blue-50 text-blue-600 border-blue-100',
  green: 'bg-green-50 text-green-600 border-green-100',
  red: 'bg-red-50 text-red-600 border-red-100',
  purple: 'bg-purple-50 text-purple-600 border-purple-100',
  yellow: 'bg-yellow-50 text-yellow-600 border-yellow-100',
  indigo: 'bg-indigo-50 text-indigo-600 border-indigo-100',
  orange: 'bg-orange-50 text-orange-600 border-orange-100',
  cyan: 'bg-cyan-50 text-cyan-600 border-cyan-100',
};

const Grid24: React.FC<{ locale: Locale, features: GridFeature[] }> = ({ locale, features }) => {
  const [selectedFeature, setSelectedFeature] = useState<GridFeature | null>(null);
  const t = dictionaries[locale];

  return (
    <section className="py-24 px-6 bg-white">
      <div className="max-w-7xl 2xl:max-w-[1600px] mx-auto">
        <div className="text-center mb-16">
           <span className="text-blue-500 font-bold uppercase tracking-widest text-xs">{t.strip}</span>
           <h2 className="text-3xl md:text-4xl font-extrabold text-gray-900 mt-2">{t.gridTitle}</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 2xl:grid-cols-5 gap-6">
          {features.map((feature, idx) => {
            const IconComponent = (LucideIcons as any)[feature.icon] || LucideIcons.Layout;
            const colorClass = colorMap[feature.colorKey] || colorMap.blue;
            
            return (
              <motion.div
                key={feature.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: (idx % 8) * 0.05 }}
                onClick={() => setSelectedFeature(feature)}
                className="group cursor-pointer bg-white p-8 rounded-3xl border border-gray-100 shadow-sm hover:shadow-2xl hover:shadow-blue-50 transition-all hover:scale-[1.02] flex flex-col h-full"
              >
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-6 border shrink-0 ${colorClass}`}>
                  <IconComponent size={24} />
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors">
                  {feature.title}
                </h3>
                <p className="text-gray-500 text-sm leading-relaxed flex-grow">
                  {feature.body}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>

      <AnimatePresence>
        {selectedFeature && (
          <FeatureSpotlightModal 
            feature={selectedFeature} 
            locale={locale} 
            onClose={() => setSelectedFeature(null)} 
          />
        )}
      </AnimatePresence>
    </section>
  );
};

export default Grid24;
