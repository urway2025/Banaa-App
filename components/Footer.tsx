
import React from 'react';
import { Locale, dictionaries } from '../lib/i18n/dictionaries';

const Footer: React.FC<{ locale: Locale }> = ({ locale }) => {
  const t = dictionaries[locale].footer;
  const brandName = locale === 'en' ? "Bana’a 360" : "بناء ٣٦٠";

  return (
    <footer className="bg-white border-t border-gray-100 py-12 px-6">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6 text-gray-500">
        <div className="flex items-center gap-3 grayscale opacity-70 hover:grayscale-0 hover:opacity-100 transition-all cursor-pointer">
           <img 
            src="https://ik.imagekit.io/heuburlud/a1opn7o8.png" 
            alt="Bana’a 360" 
            className="w-12 h-12 object-contain"
            onError={(e) => {
              (e.target as HTMLImageElement).src = 'https://picsum.photos/96/96';
            }}
          />
          <span className="font-bold tracking-tight text-lg">{brandName}</span>
        </div>
        
        <p className="text-sm font-medium">
          {t.rights}
        </p>
      </div>
    </footer>
  );
};

export default Footer;
