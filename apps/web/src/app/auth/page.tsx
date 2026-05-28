'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useMutation } from '@tanstack/react-query';
import { post } from '@/lib/api';

export default function AuthPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'signin' | 'register'>('signin');
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    fullName: '',
    confirmPassword: '',
  });

  const loginMutation = useMutation({
    mutationFn: (data: { email: string; password: string }) =>
      post<{ access_token: string; refresh_token: string }>('/api/v1/auth/login', data),
    onSuccess: (data) => {
      localStorage.setItem('access_token', data.access_token);
      localStorage.setItem('refresh_token', data.refresh_token);
      router.push('/');
    },
  });

  const registerMutation = useMutation({
    mutationFn: (data: { username: string; email: string; password: string }) =>
      post<{ access_token: string; refresh_token: string }>('/api/v1/auth/register', data),
    onSuccess: (data) => {
      localStorage.setItem('access_token', data.access_token);
      localStorage.setItem('refresh_token', data.refresh_token);
      router.push('/');
    },
  });

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    loginMutation.mutate({ email: formData.email, password: formData.password });
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      alert('Passwords do not match');
      return;
    }
    registerMutation.mutate({
      username: formData.fullName,
      email: formData.email,
      password: formData.password,
    });
  };

  return (
    <div className="min-h-screen bg-[#f7faf5] text-[#191d19] flex flex-col">
      {/* Visual Background Elements */}
      <div className="fixed inset-0 -z-10 pointer-events-none overflow-hidden opacity-5">
        <div className="absolute -top-20 -left-20 w-96 h-96 border-8 border-[#004328] rounded-full"></div>
        <div className="absolute top-1/2 -right-20 w-80 h-80 border-8 border-[#feae2c] rotate-45"></div>
        <div className="absolute bottom-10 left-1/4 w-40 h-40 border-4 border-[#191d19]"></div>
      </div>

      <main className="flex-grow flex items-center justify-center px-4 py-12 md:py-20">
        <div className="w-full max-w-[480px]">
          {/* Branding / Logo Area */}
          <div className="text-center mb-12">
            <h1 className="text-5xl font-bold text-[#004328] tracking-tighter uppercase mb-2">
              CampusArena
            </h1>
            <p className="text-xs font-bold text-[#835500] uppercase tracking-widest">
              Nigerian Collegiate Esports League
            </p>
          </div>

          {/* Main Auth Card */}
          <div className="bg-white border-4 border-[#191d19] shadow-[6px_6px_0px_0px_#191d19] overflow-hidden">
            {/* Tab Headers */}
            <div className="flex border-b-4 border-[#191d19]">
              <button
                onClick={() => setActiveTab('signin')}
                className={`flex-1 py-4 text-xs font-bold uppercase border-r-4 border-[#191d19] transition-all ${
                  activeTab === 'signin'
                    ? 'bg-[#004328] text-white'
                    : 'bg-[#e6e9e4] text-[#404942] hover:bg-[#e0e3de]'
                }`}
              >
                Sign In
              </button>
              <button
                onClick={() => setActiveTab('register')}
                className={`flex-1 py-4 text-xs font-bold uppercase transition-all ${
                  activeTab === 'register'
                    ? 'bg-[#004328] text-white'
                    : 'bg-[#e6e9e4] text-[#404942] hover:bg-[#e0e3de]'
                }`}
              >
                Create Account
              </button>
            </div>

            <div className="p-4 md:p-6">
              {/* Sign In View */}
              {activeTab === 'signin' && (
                <form onSubmit={handleLogin} className="space-y-5">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-[#191d19] block uppercase">University Email</label>
                    <div className="relative">
                      <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-[#707972]">
                        alternate_email
                      </span>
                      <input
                        type="email"
                        placeholder="student@unilag.edu.ng"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        className="w-full pl-12 pr-4 py-4 border-2 border-[#191d19] text-sm font-mono bg-[#f7faf5] focus:shadow-[4px_4px_0px_0px_#004328] focus:outline-none"
                        required
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-[#191d19] block uppercase">Password</label>
                    <div className="relative">
                      <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-[#707972]">
                        lock
                      </span>
                      <input
                        type="password"
                        placeholder="••••••••"
                        value={formData.password}
                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                        className="w-full pl-12 pr-4 py-4 border-2 border-[#191d19] text-sm font-mono bg-[#f7faf5] focus:shadow-[4px_4px_0px_0px_#004328] focus:outline-none"
                        required
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    disabled={loginMutation.isPending}
                    className="w-full bg-[#feae2c] text-[#291800] text-xs font-bold py-4 border-2 border-[#191d19] shadow-[4px_4px_0px_0px_#191d19] active:translate-y-1 active:shadow-none transition-all uppercase disabled:opacity-50"
                  >
                    {loginMutation.isPending ? 'Entering...' : 'Enter the Arena'}
                  </button>
                  <div className="relative flex py-4 items-center">
                    <div className="flex-grow border-t-2 border-[#bfc9c0]"></div>
                    <span className="flex-shrink mx-4 text-xs font-bold text-[#707972] uppercase">Or</span>
                    <div className="flex-grow border-t-2 border-[#bfc9c0]"></div>
                  </div>
                  <button
                    type="button"
                    className="w-full bg-white text-[#191d19] text-xs font-bold py-4 border-2 border-[#191d19] flex items-center justify-center gap-3 hover:bg-[#f1f4ef] transition-colors uppercase"
                  >
                    <span className="material-symbols-outlined text-sm">login</span>
                    Sign in with Google
                  </button>
                </form>
              )}

              {/* Register View */}
              {activeTab === 'register' && (
                <form onSubmit={handleRegister} className="space-y-5">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-[#191d19] block uppercase">Full Name</label>
                    <input
                      type="text"
                      placeholder="Chinedu Okafor"
                      value={formData.fullName}
                      onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                      className="w-full px-4 py-4 border-2 border-[#191d19] text-sm font-mono bg-[#f7faf5] focus:shadow-[4px_4px_0px_0px_#004328] focus:outline-none"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-[#191d19] block uppercase">University Email (.edu.ng)</label>
                    <input
                      type="email"
                      placeholder="name@uniben.edu.ng"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full px-4 py-4 border-2 border-[#191d19] text-sm font-mono bg-[#f7faf5] focus:shadow-[4px_4px_0px_0px_#004328] focus:outline-none"
                      required
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-[#191d19] block uppercase">Password</label>
                      <input
                        type="password"
                        placeholder="••••••••"
                        value={formData.password}
                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                        className="w-full px-4 py-4 border-2 border-[#191d19] text-sm font-mono bg-[#f7faf5] focus:shadow-[4px_4px_0px_0px_#004328] focus:outline-none"
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-[#191d19] block uppercase">Confirm</label>
                      <input
                        type="password"
                        placeholder="••••••••"
                        value={formData.confirmPassword}
                        onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                        className="w-full px-4 py-4 border-2 border-[#191d19] text-sm font-mono bg-[#f7faf5] focus:shadow-[4px_4px_0px_0px_#004328] focus:outline-none"
                        required
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    disabled={registerMutation.isPending}
                    className="w-full bg-[#004328] text-white text-xs font-bold py-4 border-2 border-[#191d19] shadow-[4px_4px_0px_0px_#191d19] active:translate-y-1 active:shadow-none transition-all uppercase disabled:opacity-50"
                  >
                    {registerMutation.isPending ? 'Creating...' : 'Create Soldier Profile'}
                  </button>
                </form>
              )}
            </div>
          </div>

          {/* Footer Links */}
          <div className="mt-5 flex flex-col sm:flex-row justify-between items-center gap-2">
            <a className="text-xs font-bold text-[#835500] underline decoration-2 underline-offset-4 hover:text-[#633f00] transition-colors uppercase" href="#">
              Forgot Password?
            </a>
            <a className="text-xs font-bold text-[#707972] hover:text-[#191d19] transition-colors uppercase" href="#">
              Terms of Service
            </a>
          </div>

          {/* Aesthetic Accent: Dynamic Player Count */}
          <div className="mt-20 flex items-center justify-center gap-4 opacity-70">
            <div className="h-[2px] w-12 bg-[#bfc9c0]"></div>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#ba1a1a] animate-pulse"></span>
              <span className="text-sm font-mono uppercase tracking-tighter">1,248 Players Online Now</span>
            </div>
            <div className="h-[2px] w-12 bg-[#bfc9c0]"></div>
          </div>
        </div>
      </main>
    </div>
  );
}
