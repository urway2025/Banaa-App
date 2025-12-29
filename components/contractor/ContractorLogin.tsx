
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, updateProfile, onAuthStateChanged } from 'firebase/auth';
import { auth } from '../../lib/firebase/client';
import { Locale, dictionaries } from '../../lib/i18n/dictionaries';
import { ArrowRight, Loader2, AlertCircle, Lock, Mail, Briefcase, Building2, User } from 'lucide-react';

interface Props {
  locale: Locale;
}

const ContractorLogin: React.FC<Props> = ({ locale }) => {
  const navigate = useNavigate();
  const t = dictionaries[locale].contractor?.login || dictionaries['en'].contractor.login;
  
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Listen for auth state changes to redirect automatically
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        navigate(`/${locale}/contractor`);
      }
    });
    return () => unsubscribe();
  }, [navigate, locale]);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      if (isSignUp) {
        // Register
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        await updateProfile(userCredential.user, {
          displayName: companyName
        });
      } else {
        // Login
        await signInWithEmailAndPassword(auth, email, password);
      }
      // Navigation is handled by the useEffect hook above
    } catch (err: any) {
      console.error("Auth Error:", err.code);
      if (err.code === 'auth/email-already-in-use') {
        setError(locale === 'en' ? 'Email already registered.' : 'البريد الإلكتروني مسجل بالفعل');
      } else if (err.code === 'auth/weak-password') {
        setError(locale === 'en' ? 'Password should be at least 6 characters.' : 'كلمة المرور يجب أن تكون ٦ أحرف على الأقل');
      } else if (err.code === 'auth/invalid-credential' || err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password') {
        setError(locale === 'en' ? 'Invalid email or password.' : 'البريد الإلكتروني أو كلمة المرور غير صحيحة');
      } else {
        setError(locale === 'en' ? 'Authentication failed. Please try again.' : 'فشل تسجيل الدخول. حاول مرة أخرى');
      }
      setLoading(false); // Ensure loading is stopped on error
    }
    // Do not set loading false on success, as we are redirecting
  };

  return (
    <div className="min-h-screen bg-[#F8F9FB] flex items-center justify-center p-6" dir={locale === 'ar' ? 'rtl' : 'ltr'}>
      <motion.div 
        layout
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <div className="bg-white rounded-[2.5rem] p-10 shadow-2xl shadow-blue-900/5 border border-gray-100 relative overflow-hidden">
          {/* Logo & Header */}
          <div className="text-center mb-8">
            <div className="w-14 h-14 bg-gray-900 text-white rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-xl">
              {/* Inverted brightness-0 makes it white (black -> white via invert) */}
              <img src="https://ik.imagekit.io/heuburlud/Bicon%20Black.png" className="w-8 h-8 object-contain filter invert brightness-0" alt="logo" />
            </div>
            <motion.h1 layout className="text-3xl font-black text-gray-900 mb-2">
              {isSignUp 
                ? (locale === 'en' ? 'Partner Registration' : 'تسجيل شريك جديد')
                : t.title}
            </motion.h1>
            <motion.p layout className="text-gray-500 font-medium">
              {isSignUp 
                ? (locale === 'en' ? 'Join the verified network' : 'انضم لشبكة المقاولين المعتمدين')
                : t.subtitle}
            </motion.p>
          </div>

          {error && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="mb-6 p-4 bg-red-50 text-red-600 rounded-2xl flex items-center gap-3 text-sm font-bold border border-red-100">
              <AlertCircle size={20} className="shrink-0" />
              <div className="flex-1">
                {error}
                {(error.includes('registered') || error.includes('مسجل')) && (
                  <button 
                    onClick={() => { setIsSignUp(false); setError(null); }}
                    className="block mt-1 text-xs underline hover:text-red-800"
                  >
                    {locale === 'en' ? 'Switch to Login?' : 'تسجيل الدخول؟'}
                  </button>
                )}
              </div>
            </motion.div>
          )}

          <form onSubmit={handleAuth} className="space-y-4">
            <AnimatePresence>
              {isSignUp && (
                <motion.div 
                  initial={{ opacity: 0, height: 0 }} 
                  animate={{ opacity: 1, height: 'auto' }} 
                  exit={{ opacity: 0, height: 0 }}
                  className="space-y-1 overflow-hidden"
                >
                  <label className="text-xs font-black text-gray-400 uppercase tracking-widest px-1">
                    {locale === 'en' ? 'Company Name' : 'اسم الشركة'}
                  </label>
                  <div className="relative">
                    <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input 
                      type="text" 
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      placeholder={locale === 'en' ? 'e.g. Al-Hamra Construction' : 'مثال: الحمراء للمقاولات'}
                      className="w-full pl-12 pr-6 py-4 bg-gray-50 border-none rounded-2xl focus:ring-4 focus:ring-blue-500/10 font-medium text-gray-900 placeholder:text-gray-400"
                      required={isSignUp}
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="space-y-1">
              <label className="text-xs font-black text-gray-400 uppercase tracking-widest px-1">Email</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <input 
                  type="email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t.emailPlaceholder}
                  className="w-full pl-12 pr-6 py-4 bg-gray-50 border-none rounded-2xl focus:ring-4 focus:ring-blue-500/10 font-medium text-gray-900 placeholder:text-gray-400"
                  required
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-black text-gray-400 uppercase tracking-widest px-1">Password</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <input 
                  type="password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={t.passPlaceholder}
                  className="w-full pl-12 pr-6 py-4 bg-gray-50 border-none rounded-2xl focus:ring-4 focus:ring-blue-500/10 font-medium text-gray-900 placeholder:text-gray-400"
                  required
                />
              </div>
            </div>

            <button 
              type="submit"
              disabled={loading}
              className="w-full bg-gray-900 text-white py-5 rounded-2xl font-black shadow-xl hover:bg-black transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center gap-3 mt-4"
            >
              {loading ? <Loader2 className="animate-spin" /> : <Briefcase size={20} />}
              {isSignUp 
                ? (locale === 'en' ? 'Create Account' : 'إنشاء حساب')
                : t.signIn
              }
            </button>
          </form>

          <div className="mt-8 text-center space-y-4">
            {!isSignUp && (
              <button className="text-sm font-bold text-gray-400 hover:text-gray-600 transition-colors">
                {t.forgot}
              </button>
            )}
            <div className="w-full h-px bg-gray-100" />
            <div className="flex justify-center">
              <button 
                onClick={() => { setIsSignUp(!isSignUp); setError(null); }}
                className="text-sm font-black text-blue-600 hover:text-blue-700 flex items-center gap-2"
              >
                {isSignUp 
                  ? (locale === 'en' ? 'Already verified? Sign In' : 'لديك حساب؟ تسجيل الدخول')
                  : t.noAccount
                }
                <ArrowRight size={16} className={locale === 'ar' ? 'rotate-180' : ''} />
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default ContractorLogin;
