
import React, { useState, useEffect } from 'react';
import { Mail, Lock, User, ShieldCheck, Sparkles, ArrowRight, Loader2, ArrowLeft } from 'lucide-react';
import { UserProfile } from '../../types';
import { auth, db } from '../../services/firebase';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  updateProfile 
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';

interface AuthScreenProps {
  onLogin: (user: UserProfile) => void;
  onBackToLanding: () => void;
  initialIsSignup?: boolean;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({ onLogin, onBackToLanding, initialIsSignup = false }) => {
  const [isLogin, setIsLogin] = useState(!initialIsSignup);
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
  });
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setIsLogin(!initialIsSignup);
  }, [initialIsSignup]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    const adminEmail = 'smegeniepro@gmail.com';

    try {
      if (isLogin) {
        const userCredential = await signInWithEmailAndPassword(auth, formData.email, formData.password);
        const userDoc = await getDoc(doc(db, 'users', userCredential.user.uid));
        
        if (userDoc.exists()) {
          onLogin(userDoc.data() as UserProfile);
        } else {
          // Fallback if auth exists but doc doesn't
          const isTargetAdmin = userCredential.user.email?.toLowerCase() === adminEmail;
          const fallbackUser: UserProfile = {
            id: userCredential.user.uid,
            name: userCredential.user.displayName || 'User',
            email: userCredential.user.email || '',
            designation: isTargetAdmin ? 'Platform Administrator' : '',
            company: isTargetAdmin ? 'SMEGenie HQ' : '',
            role: isTargetAdmin ? 'SUPER_ADMIN' : 'USER',
            plan: isTargetAdmin ? 'ENTERPRISE' : 'FREE',
            joinedAt: Date.now(),
            status: 'ACTIVE'
          };
          onLogin(fallbackUser);
        }
      } else {
        if (!formData.name) throw new Error("Please enter your name");
        
        const userCredential = await createUserWithEmailAndPassword(auth, formData.email, formData.password);
        await updateProfile(userCredential.user, { displayName: formData.name });

        const isTargetAdmin = formData.email.toLowerCase() === adminEmail;

        const newUser: UserProfile = {
          id: userCredential.user.uid,
          name: formData.name,
          email: formData.email,
          designation: isTargetAdmin ? 'Platform Administrator' : '',
          company: isTargetAdmin ? 'SMEGenie HQ' : '',
          role: isTargetAdmin ? 'SUPER_ADMIN' : 'USER',
          plan: isTargetAdmin ? 'ENTERPRISE' : 'FREE',
          joinedAt: Date.now(),
          status: 'ACTIVE',
        };

        await setDoc(doc(db, 'users', userCredential.user.uid), newUser);
        onLogin(newUser);
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Authentication failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6">
      <div className="max-w-md w-full">
        <button 
          onClick={onBackToLanding}
          className="flex items-center gap-2 text-slate-400 hover:text-blue-600 font-black text-[10px] uppercase tracking-widest mb-8 transition-colors self-start"
        >
          <ArrowLeft size={14} /> Back to Home
        </button>

        <div className="text-center mb-10">
          <div className="w-16 h-16 bg-blue-600 rounded-[2rem] flex items-center justify-center text-white shadow-xl shadow-blue-200 mx-auto mb-4">
            <Sparkles size={32} fill="currentColor" />
          </div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">SMEGenie</h1>
          <p className="text-slate-500 font-medium italic">Professional Management Suite</p>
        </div>

        <div className="bg-white rounded-[3rem] p-10 shadow-2xl border border-slate-100 animate-in fade-in zoom-in-95 duration-500">
          <div className="flex bg-slate-100 p-1.5 rounded-2xl mb-8">
            <button
              onClick={() => setIsLogin(true)}
              className={`flex-1 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${isLogin ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500'}`}
            >
              Sign In
            </button>
            <button
              onClick={() => setIsLogin(false)}
              className={`flex-1 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${!isLogin ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500'}`}
            >
              Create Account
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Full Name</label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
                  <input
                    type="text"
                    required
                    className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none font-bold text-slate-700 transition-all"
                    placeholder="John Doe"
                    value={formData.name}
                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                  />
                </div>
              </div>
            )}

            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
                <input
                  type="email"
                  required
                  className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none font-bold text-slate-700 transition-all"
                  placeholder="john@example.com"
                  value={formData.email}
                  onChange={e => setFormData({ ...formData, email: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Password</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
                <input
                  type="password"
                  required
                  className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none font-bold text-slate-700 transition-all"
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={e => setFormData({ ...formData, password: e.target.value })}
                />
              </div>
            </div>

            {error && (
              <div className="p-3 bg-red-50 text-red-600 rounded-xl text-xs font-bold text-center">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-blue-600 text-white py-5 rounded-2xl font-black uppercase tracking-[0.2em] text-xs shadow-xl shadow-blue-200 hover:bg-blue-700 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-2 mt-4"
            >
              {isLoading ? <Loader2 className="animate-spin" size={18} /> : (
                <>
                  {isLogin ? 'Welcome Back' : 'Join the Tribe'}
                  <ArrowRight size={18} />
                </>
              )}
            </button>
          </form>

          <div className="mt-8 text-center space-y-2">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
              {isLogin ? "Don't have an account?" : "Already have an account?"}
            </p>
            <button
              onClick={() => setIsLogin(!isLogin)}
              className="text-xs font-black text-blue-600 hover:underline transition-all"
            >
              {isLogin ? 'Register Now' : 'Sign In instead'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
