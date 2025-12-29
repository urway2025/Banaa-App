
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { X, Mail, Lock, User, LogIn, Sparkles, AlertCircle, UserCircle, Briefcase, ArrowRight } from 'lucide-react';
import { auth } from '../lib/firebase/client';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, GoogleAuthProvider, signInWithPopup, signInAnonymously } from 'firebase/auth';
import { Locale, dictionaries } from '../lib/i18n/dictionaries';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  locale: Locale;
}

const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose, locale }) => {
  const navigate = useNavigate();
  const t = dictionaries[locale].auth;
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        await createUserWithEmailAndPassword(auth, email, password);
      }
      onClose();
    } catch (err: any) {
      console.error(err);
      if (err.code === 'auth/invalid-credential' || err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password') {
        setError(locale === 'en' ? 'Invalid email or password.' : 'البريد الإلكتروني أو كلمة المرور غير صحيحة.');
      } else if (err.code === 'auth/email-already-in-use') {
        setError(locale === 'en' ? 'Email already registered.' : 'البريد الإلكتروني مسجل بالفعل.');
      } else if (err.code === 'auth/weak-password') {
        setError(locale === 'en' ? 'Password should be at least 6 characters.' : 'كلمة المرور يجب أن تكون ٦ أحرف على الأقل');
      } else {
        setError(t.error);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setLoading(true);
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
      onClose();
    } catch (err) {
      console.error(err);
      setError(t.error);
    } finally {
      setLoading(false);
    }
  };

  const handleGuestLogin = async () => {
    setLoading(true);
    try {
      await signInAnonymously(auth);
      onClose();
    } catch (err: any) {
      console.error('Guest Auth Error:', err);
      setError(t.guestError);
    } finally {
      setLoading(false);
    }
  };

  const handleContractorRedirect = () => {
    onClose();
    navigate(`/${locale}/contractor/login`);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            exit={{ opacity: 0 }} 
            onClick={onClose} 
            className="absolute inset-0 bg-gray-900/40 backdrop-blur-md" 
          />
          <motion.div 
            initial={{ scale: 0.9, opacity: 0, y: 20 }} 
            animate={{ scale: 1, opacity: 1, y: 0 }} 
            exit={{ scale: 0.9, opacity: 0, y: 20 }} 
            className="relative w-full max-w-md bg-white rounded-[3rem] p-10 shadow-2xl overflow-hidden max-h-[90vh] overflow-y-auto"
          >
            <div className="absolute top-0 right-0 p-8 opacity-5 -z-10"><Sparkles size={120} /></div>
            
            <header className="mb-8 flex justify-between items-start">
              <div>
                <h2 className="text-3xl font-black text-gray-900 mb-2">
                  {isLogin ? t.loginTitle : t.signupTitle}
                </h2>
                <div className="h-1 w-12 bg-blue-600 rounded-full" />
              </div>
              <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full text-gray-400">
                <X size={20} />
              </button>
            </header>

            {error && (
              <motion.div 
                initial={{ opacity: 0, x: -10 }} 
                animate={{ opacity: 1, x: 0 }} 
                className="mb-6 p-4 bg-red-50 text-red-600 rounded-2xl flex items-center gap-3 text-sm font-bold border border-red-100 leading-tight"
              >
                <AlertCircle size={20} className="shrink-0" />
                <div className="flex-1">
                  {error}
                  {(error.includes('registered') || error.includes('مسجل')) && (
                    <button 
                      onClick={() => { setIsLogin(true); setError(null); }}
                      className="block mt-1 text-xs underline hover:text-red-800"
                    >
                      {locale === 'en' ? 'Switch to Login?' : 'تسجيل الدخول؟'}
                    </button>
                  )}
                </div>
              </motion.div>
            )}

            <form onSubmit={handleAuth} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-black text-gray-400 uppercase tracking-widest px-1">{t.emailLabel}</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                  <input 
                    type="email" 
                    value={email} 
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="w-full pl-12 pr-6 py-4 bg-gray-50 border-none rounded-2xl focus:ring-4 focus:ring-blue-500/10 font-medium text-gray-900 placeholder:text-gray-400"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-black text-gray-400 uppercase tracking-widest px-1">{t.passLabel}</label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                  <input 
                    type="password" 
                    value={password} 
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="w-full pl-12 pr-6 py-4 bg-gray-50 border-none rounded-2xl focus:ring-4 focus:ring-blue-500/10 font-medium text-gray-900 placeholder:text-gray-400"
                  />
                </div>
              </div>

              <button 
                type="submit" 
                disabled={loading}
                className="w-full bg-blue-600 text-white py-5 rounded-2xl font-black shadow-lg shadow-blue-200 hover:bg-blue-700 transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center gap-3"
              >
                {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <LogIn size={20} />}
                {isLogin ? t.loginBtn : t.signupBtn}
              </button>
            </form>

            <div className="my-6 flex items-center gap-4">
              <div className="h-px bg-gray-100 flex-1" />
              <span className="text-[10px] font-bold text-gray-300 uppercase">OR</span>
              <div className="h-px bg-gray-100 flex-1" />
            </div>

            <div className="space-y-3">
              <button 
                onClick={handleGoogleSignIn}
                className="w-full bg-white border border-gray-100 text-gray-700 py-4 rounded-2xl font-bold flex items-center justify-center gap-3 hover:bg-gray-50 transition-all"
              >
                <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="" className="w-5 h-5" />
                {t.googleBtn}
              </button>

              <button 
                onClick={handleGuestLogin}
                className="w-full bg-gray-50 text-gray-600 py-4 rounded-2xl font-bold flex items-center justify-center gap-3 hover:bg-gray-100 transition-all"
              >
                <UserCircle size={20} />
                {t.guestBtn}
              </button>
            </div>

            <footer className="mt-8 text-center space-y-6">
              <button 
                onClick={() => { setIsLogin(!isLogin); setError(null); }}
                className="text-sm font-bold text-blue-600 hover:underline"
              >
                {isLogin ? t.noAccount : t.hasAccount}
              </button>

              <div className="pt-6 border-t border-gray-100">
                <p className="text-xs text-gray-400 font-bold mb-2">
                  {locale === 'en' ? 'Are you a construction partner?' : 'هل أنت مقاول أو شريك بناء؟'}
                </p>
                <button 
                  onClick={handleContractorRedirect}
                  className="w-full text-sm font-black text-gray-900 bg-gray-50 hover:bg-gray-100 py-3 rounded-xl flex items-center justify-center gap-2 transition-all group"
                >
                  <Briefcase size={16} />
                  {locale === 'en' ? "Access Bana'a Pro" : 'دخول منصة المقاولين'}
                  <ArrowRight size={14} className={`text-blue-600 transition-transform group-hover:translate-x-1 ${locale === 'ar' ? 'rotate-180' : ''}`} />
                </button>
              </div>
            </footer>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default AuthModal;
