'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { post } from '@/lib/api';
import { setAuth } from '@/lib/auth';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await post('/api/v1/auth/login', { email, password }) as {
        access_token: string;
        refresh_token: string;
        user: any;
      };
      setAuth(response.access_token, response.refresh_token, response.user);
      router.push('/');
    } catch (err: any) {
      // Handle specific error messages
      if (err.message?.includes('Invalid email or password') || err.status === 401) {
        setError('Invalid email or password');
      } else if (err.status === 404) {
        setError('No account found with this email');
      } else if (err.status === 500) {
        setError('Something went wrong. Please try again.');
      } else if (err.name === 'TypeError' || err.message?.includes('fetch')) {
        setError('Cannot connect to server. Check your connection.');
      } else {
        setError('Invalid email or password');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f7faf5] flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="bg-white border-4 border-[#191d19] shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] p-8">
          <h1 className="text-3xl font-bold text-[#004328] mb-2 text-center">CAMPUSARENA</h1>
          <p className="text-[#404942] text-center mb-8">Sign in to your account</p>

          {error && (
            <div className="bg-[#ba1a1a] text-white border-2 border-[#191d19] p-3 mb-4 text-sm font-bold">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-bold text-[#191d19] mb-2">EMAIL</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full border-2 border-[#191d19] p-3 font-mono focus:outline-none focus:border-[#004328]"
                placeholder="your.email@university.edu.ng"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-[#191d19] mb-2">PASSWORD</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full border-2 border-[#191d19] p-3 font-mono focus:outline-none focus:border-[#004328]"
                placeholder="••••••••"
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#004328] text-white border-2 border-[#191d19] p-3 font-bold text-sm shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-x-1 active:translate-y-1 active:shadow-none transition-all disabled:opacity-50"
            >
              {loading ? 'SIGNING IN...' : 'SIGN IN'}
            </button>
          </form>

          <p className="text-center mt-6 text-sm text-[#404942]">
            New to CampusArena?{' '}
            <a href="/register" className="text-[#004328] font-bold hover:underline">
              Create account
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
