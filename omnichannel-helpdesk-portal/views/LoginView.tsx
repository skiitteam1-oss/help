
import React, { useState } from 'react';
import { DeviceMode, UserRole } from '../types';
import { LogIn, ShieldCheck, User as UserIcon } from 'lucide-react';

interface LoginViewProps {
  onLogin: (email: string) => void;
  deviceMode: DeviceMode;
}

const LoginView: React.FC<LoginViewProps> = ({ onLogin, deviceMode }) => {
  const [email, setEmail] = useState('employee@company.com');
  const [password, setPassword] = useState('password123');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onLogin(email);
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-full p-6 bg-gradient-to-br from-indigo-50 to-white">
      <div className="w-full max-w-md space-y-8 animate-fade-in">
        <div className="text-center">
          <div className="inline-flex items-center justify-center p-3 bg-indigo-600 rounded-2xl shadow-lg mb-4 text-white">
            <ShieldCheck className="w-10 h-10" />
          </div>
          <h2 className={`font-bold tracking-tight text-slate-900 ${deviceMode === 'MOBILE' ? 'text-2xl' : 'text-3xl'}`}>
            Secure IT Access
          </h2>
          <p className="mt-2 text-slate-500 text-sm">Sign in to your corporate helpdesk account</p>
        </div>

        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1 px-1">Email Address</label>
              <input
                type="email"
                required
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition outline-none"
                placeholder="john.doe@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1 px-1">Password</label>
              <input
                type="password"
                required
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition outline-none"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full flex items-center justify-center gap-2 bg-indigo-600 text-white py-3 px-4 rounded-xl font-semibold hover:bg-indigo-700 transition-all shadow-md active:scale-95"
          >
            <LogIn className="w-5 h-5" />
            Sign In
          </button>
        </form>

        <div className="pt-6 border-t border-slate-100">
          <p className="text-center text-[10px] text-slate-400 font-semibold uppercase tracking-widest mb-4">Quick Role Switcher (Demo Only)</p>
          <div className="grid grid-cols-2 gap-3">
            <button 
              onClick={() => { setEmail('employee@company.com'); }}
              className={`flex flex-col items-center gap-2 p-3 rounded-xl border transition ${email === 'employee@company.com' ? 'border-indigo-600 bg-indigo-50 text-indigo-700' : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'}`}
            >
              <UserIcon className="w-5 h-5" />
              <span className="text-[10px] font-bold">Employee</span>
            </button>
            <button 
              onClick={() => { setEmail('it@company.com'); }}
              className={`flex flex-col items-center gap-2 p-3 rounded-xl border transition ${email === 'it@company.com' ? 'border-indigo-600 bg-indigo-50 text-indigo-700' : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'}`}
            >
              <ShieldCheck className="w-5 h-5" />
              <span className="text-[10px] font-bold">IT Team</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginView;
