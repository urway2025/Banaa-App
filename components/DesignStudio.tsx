
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Calculator, Info, CheckCircle2, ArrowRight } from 'lucide-react';
import { GoogleGenAI } from "@google/genai";
import { useNavigate } from 'react-router-dom';
import { Locale, dictionaries } from '../lib/i18n/dictionaries';
import { saveDesignSession } from '../lib/firebase/design';

const DesignStudio: React.FC<{ locale: Locale }> = ({ locale }) => {
  const navigate = useNavigate();
  const t = dictionaries[locale].studio;
  const [style, setStyle] = useState('modern');
  const [plotSize, setPlotSize] = useState(400);
  const [luxury, setLuxury] = useState('standard');
  const [loading, setLoading] = useState(false);
  const [aiResult, setAiResult] = useState<string | null>(null);
  const [estimate, setEstimate] = useState<number | null>(null);
  const [savedId, setSavedId] = useState<string | null>(null);

  useEffect(() => {
    setAiResult(null);
    setEstimate(null);
    setSavedId(null);
  }, [locale]);

  const calculateEstimate = () => {
    const baseRates: Record<string, number> = { standard: 220, presidential: 280, ultra: 380 };
    const builtArea = plotSize * 1.7; 
    return Math.round(builtArea * (baseRates[luxury] || 220));
  };

  const generateDesign = async () => {
    setLoading(true);
    setAiResult(null);
    setSavedId(null);
    
    const calculatedPrice = calculateEstimate();
    setEstimate(calculatedPrice);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      const systemMsg = locale === 'ar' 
        ? "أنت مهندس معماري عالمي متخصص في تصميم البيوت الكويتية الفاخرة. تجنب استخدام النجوم أو أي رموز مارك-داون. رد بنص صافي فقط."
        : "You are a world-class architect specializing in luxury Kuwaiti home design. DO NOT use stars or any markdown formatting. Respond in clean plain text only.";

      const prompt = locale === 'ar' ? `
        قم بإنشاء ملخص معماري احترافي لبيت بالمواصفات التالية:
        - النمط المعماري: ${t.styles[style as keyof typeof t.styles]}
        - مساحة القسيمة: ${plotSize} متر مربع
        - مستوى التشطيب: ${t.luxury[luxury as keyof typeof t.luxury]}
        
        متطلبات الملخص:
        1. ناقش مواد العزل الحراري المحددة والمواد المناسبة للمناخ الصحراوي الكويتي.
        2. اقترح تحسينات في التوزيع المعماري تناسب الثقافة الكويتية (ديوانية).
        3. صف الرؤية الجمالية.
        
        ملاحظة هامة: يجب أن يكون الرد بنص صافي بدون نجوم.
      ` : `
        Generate a professional architectural brief for a home with these specifications:
        - Architectural Style: ${t.styles[style as keyof typeof t.styles]}
        - Plot Size: ${plotSize} sqm
        - Finishing Level: ${t.luxury[luxury as keyof typeof t.luxury]}
        
        Requirements:
        1. Discuss specific thermal insulation and materials suitable for the Kuwaiti desert climate.
        2. Suggest layout optimizations for Kuwaiti culture (Diwaniya).
        3. Describe the aesthetic vision.
        
        IMPORTANT: Use PLAIN TEXT ONLY. NO STARS.
      `;

      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
        config: {
          systemInstruction: systemMsg,
          temperature: 0.7,
        }
      });

      const brief = response.text?.replace(/\*/g, '') || '';
      setAiResult(brief);

      const id = await saveDesignSession({
        style,
        plotSize,
        luxuryLevel: luxury,
        estimate: calculatedPrice,
        aiBrief: brief,
        locale
      });
      setSavedId(id);
    } catch (err) {
      console.error('AI Generation error:', err);
      setAiResult(locale === 'ar' ? "تعذر الاتصال بخدمات الذكاء الاصطناعي." : "Could not connect to AI services.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto py-12 px-6" dir={locale === 'ar' ? 'rtl' : 'ltr'}>
      <header className="mb-12 text-center">
        <h1 className="text-4xl font-black text-gray-900 mb-4 flex items-center justify-center gap-3">
          <Sparkles className="text-blue-500" />
          {t.title}
        </h1>
        <p className="text-gray-500 max-w-2xl mx-auto">{t.subtitle}</p>
      </header>

      <div className="grid lg:grid-cols-12 gap-12">
        <aside className="lg:col-span-4 space-y-8">
          <div className="bg-white p-8 rounded-[2rem] shadow-xl shadow-blue-900/5 border border-gray-100">
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-3">{t.styleLabel}</label>
                <div className="grid grid-cols-2 gap-2">
                  {Object.keys(t.styles).map((s) => (
                    <button
                      key={s}
                      onClick={() => setStyle(s)}
                      className={`px-3 py-3 text-xs font-bold rounded-xl border-2 transition-all ${style === s ? 'border-blue-600 bg-blue-50 text-blue-700' : 'border-gray-50 bg-gray-50 text-gray-500'}`}
                    >
                      {(t.styles as any)[s]}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-3">{t.sizeLabel}</label>
                <input 
                  type="range" min="200" max="1000" step="50"
                  value={plotSize}
                  onChange={(e) => setPlotSize(parseInt(e.target.value))}
                  className="w-full h-2 bg-gray-100 rounded-lg appearance-none cursor-pointer accent-blue-600"
                />
                <div className="text-center mt-2 font-black text-blue-600">
                  {plotSize} {locale === 'en' ? 'm²' : 'م²'}
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-3">{t.luxuryLabel}</label>
                <select 
                  value={luxury}
                  onChange={(e) => setLuxury(e.target.value)}
                  className="w-full p-4 bg-gray-50 border-none rounded-2xl text-sm font-bold focus:ring-2 focus:ring-blue-500"
                >
                  {Object.keys(t.luxury).map((l) => (
                    <option key={l} value={l}>{(t.luxury as any)[l]}</option>
                  ))}
                </select>
              </div>

              <button 
                onClick={generateDesign}
                disabled={loading}
                className="w-full bg-[#1E77FF] text-white py-5 rounded-2xl font-bold shadow-lg shadow-blue-200 hover:shadow-xl hover:bg-blue-700 transition-all disabled:opacity-50 flex items-center justify-center gap-3 active:scale-95"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    <Sparkles size={18} />
                    {t.generateBtn}
                  </>
                )}
              </button>
            </div>
          </div>
        </aside>

        <main className="lg:col-span-8">
          <AnimatePresence mode="wait">
            {!aiResult && !loading && (
              <motion.div 
                key="empty"
                initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                className="h-full min-h-[400px] border-4 border-dashed border-gray-100 rounded-[3rem] flex flex-col items-center justify-center text-gray-300 p-12 text-center"
              >
                <Calculator size={64} className="mb-6 opacity-20" />
                <p className="font-bold text-xl uppercase tracking-widest">{locale === 'en' ? 'Awaiting Configuration' : 'في انتظار البيانات'}</p>
              </motion.div>
            )}

            {(aiResult || loading) && (
              <motion.div 
                key="result"
                initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                className="space-y-8"
              >
                <div className="bg-blue-600 text-white p-8 rounded-[2.5rem] shadow-2xl shadow-blue-500/20 relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-8 opacity-10">
                    <Calculator size={120} />
                  </div>
                  <div className="relative z-10">
                    <p className="text-blue-100 font-bold uppercase tracking-wider text-xs mb-2">{t.estimateTitle}</p>
                    <div className="text-4xl md:text-5xl font-black mb-4">
                      {loading ? '...' : estimate?.toLocaleString()} <span className="text-xl">{locale === 'en' ? 'KWD' : 'د.ك'}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-blue-100 bg-blue-700/50 w-fit px-3 py-1 rounded-full">
                      <Info size={14} />
                      {t.disclaimer}
                    </div>
                  </div>
                </div>

                <div className="bg-white p-10 rounded-[2.5rem] shadow-xl shadow-blue-900/5 border border-gray-100">
                  <div className="flex items-center justify-between mb-8">
                    <h3 className="text-xl font-black text-gray-900 flex items-center gap-3">
                      <div className="w-8 h-8 bg-blue-50 text-blue-600 rounded-lg flex items-center justify-center">
                        <Sparkles size={18} />
                      </div>
                      {t.briefTitle}
                    </h3>
                  </div>
                  
                  <div className="prose prose-blue max-w-none text-gray-600 leading-relaxed space-y-4 mb-10">
                    {loading ? (
                      <div className="space-y-4 animate-pulse">
                        <div className="h-4 bg-gray-100 rounded w-3/4"></div>
                        <div className="h-4 bg-gray-100 rounded w-full"></div>
                        <div className="h-4 bg-gray-100 rounded w-5/6"></div>
                      </div>
                    ) : (
                      aiResult?.split('\n').map((para, i) => para.trim() && <p key={i}>{para}</p>)
                    )}
                  </div>

                  {aiResult && !loading && (
                    <motion.button 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      onClick={() => navigate(`/${locale}/marketplace`)}
                      className="w-full bg-blue-50 text-blue-600 py-6 rounded-3xl font-black flex items-center justify-center gap-3 hover:bg-blue-600 hover:text-white transition-all group"
                    >
                      {t.inviteCta}
                      <ArrowRight className={`group-hover:translate-x-2 transition-transform ${locale === 'ar' ? 'rotate-180' : ''}`} />
                    </motion.button>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
};

export default DesignStudio;
