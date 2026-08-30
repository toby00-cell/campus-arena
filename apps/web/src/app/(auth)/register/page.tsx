'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { post, get } from '@/lib/api';
import { setAuth } from '@/lib/auth';

interface University {
  id: string;
  name: string;
  short_name: string;
}

export default function RegisterPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [universityId, setUniversityId] = useState('');
  const [studentLevel, setStudentLevel] = useState('');
  const [error, setError] = useState('');
  const [emailError, setEmailError] = useState('');
  const [usernameError, setUsernameError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [loading, setLoading] = useState(false);
  const [universities, setUniversities] = useState<University[]>([]);
  const [universitiesLoading, setUniversitiesLoading] = useState(true);

  const studentLevels = ['100L', '200L', '300L', '400L', '500L', '600L', 'PG'];

  // Password strength calculator
  const getPasswordStrength = (pwd: string) => {
    let strength = 0;
    if (pwd.length >= 8) strength++;
    if (pwd.length >= 12) strength++;
    if (/[A-Z]/.test(pwd)) strength++;
    if (/[0-9]/.test(pwd)) strength++;
    if (/[^A-Za-z0-9]/.test(pwd)) strength++;
    return strength;
  };

  const passwordStrength = getPasswordStrength(password);
  const strengthLabel = passwordStrength <= 2 ? 'Weak' : passwordStrength <= 3 ? 'Medium' : 'Strong';
  const strengthColor = passwordStrength <= 2 ? 'text-[#ba1a1a]' : passwordStrength <= 3 ? 'text-[#feae2c]' : 'text-[#004328]';

  useEffect(() => {
    const fetchUniversities = async () => {
      try {
        const data = await get<University[]>('/api/v1/universities');
        setUniversities(data);
      } catch (err) {
        console.error('Failed to fetch universities:', err);
      } finally {
        setUniversitiesLoading(false);
      }
    };
    fetchUniversities();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setEmailError('');
    setUsernameError('');
    setPasswordError('');

    // Client-side validation
    if (password.length < 8) {
      setPasswordError('Password must be at least 8 characters');
      return;
    }
    if (!/[A-Z]/.test(password)) {
      setPasswordError('Password must contain at least 1 uppercase letter');
      return;
    }
    if (!/[0-9]/.test(password)) {
      setPasswordError('Password must contain at least 1 number');
      return;
    }

    setLoading(true);

    try {
      const response = await post('/api/v1/auth/register', {
        email,
        username,
        password,
        university_id: universityId,
        student_level: studentLevel,
      }) as {
        access_token: string;
        refresh_token: string;
        user: any;
      };
      setAuth(response.access_token, response.refresh_token, response.user);
      router.push('/');
    } catch (err: any) {
      // Handle specific error messages
      if (err.message?.includes('Email already registered')) {
        setEmailError('Email already registered');
      } else if (err.message?.includes('Username already taken')) {
        setUsernameError('Username already taken');
      } else if (err.status === 500) {
        setError('Something went wrong. Please try again.');
      } else if (err.name === 'TypeError' || err.message?.includes('fetch')) {
        setError('Cannot connect to server. Check your connection.');
      } else {
        setError(err.message || 'Registration failed');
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
          <p className="text-[#404942] text-center mb-8">Create your account</p>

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
                onChange={(e) => {
                  setEmail(e.target.value);
                  setEmailError('');
                }}
                className={`w-full border-2 p-3 font-mono focus:outline-none focus:border-[#004328] ${emailError ? 'border-[#ba1a1a]' : 'border-[#191d19]'}`}
                placeholder="your.email@university.edu.ng"
                required
              />
              {emailError && (
                <p className="text-xs text-[#ba1a1a] mt-1 font-bold">{emailError}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-bold text-[#191d19] mb-2">USERNAME</label>
              <input
                type="text"
                value={username}
                onChange={(e) => {
                  setUsername(e.target.value);
                  setUsernameError('');
                }}
                className={`w-full border-2 p-3 font-mono focus:outline-none focus:border-[#004328] ${usernameError ? 'border-[#ba1a1a]' : 'border-[#191d19]'}`}
                placeholder="gamer123"
                required
              />
              {usernameError && (
                <p className="text-xs text-[#ba1a1a] mt-1 font-bold">{usernameError}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-bold text-[#191d19] mb-2">PASSWORD</label>
              <input
                type="password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setPasswordError('');
                }}
                className={`w-full border-2 p-3 font-mono focus:outline-none focus:border-[#004328] ${passwordError ? 'border-[#ba1a1a]' : 'border-[#191d19]'}`}
                placeholder="••••••••"
                required
              />
              {password && (
                <p className={`text-xs mt-1 font-bold ${strengthColor}`}>
                  Strength: {strengthLabel}
                </p>
              )}
              {passwordError && (
                <p className="text-xs text-[#ba1a1a] mt-1 font-bold">{passwordError}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-bold text-[#191d19] mb-2">UNIVERSITY</label>
              {universitiesLoading ? (
                <div className="w-full border-2 border-[#191d19] p-3 text-sm text-[#404942]">Loading universities...</div>
              ) : (
                <select
                  value={universityId}
                  onChange={(e) => setUniversityId(e.target.value)}
                  className="w-full border-2 border-[#191d19] p-3 font-mono focus:outline-none focus:border-[#004328] bg-white"
                  required
                >
                  <option value="">Select your university</option>
                  {universities.map((uni) => (
                    <option key={uni.id} value={uni.id}>
                      {uni.name} ({uni.short_name})
                    </option>
                  ))}
                </select>
              )}
            </div>

            <div>
              <label className="block text-sm font-bold text-[#191d19] mb-2">STUDENT LEVEL</label>
              <select
                value={studentLevel}
                onChange={(e) => setStudentLevel(e.target.value)}
                className="w-full border-2 border-[#191d19] p-3 font-mono focus:outline-none focus:border-[#004328] bg-white"
                required
              >
                <option value="">Select your level</option>
                {studentLevels.map((level) => (
                  <option key={level} value={level}>
                    {level}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#004328] text-white border-2 border-[#191d19] p-3 font-bold text-sm shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-x-1 active:translate-y-1 active:shadow-none transition-all disabled:opacity-50"
            >
              {loading ? 'CREATING ACCOUNT...' : 'CREATE ACCOUNT'}
            </button>
          </form>

          <p className="text-center mt-6 text-sm text-[#404942]">
            Already have an account?{' '}
            <a href="/login" className="text-[#004328] font-bold hover:underline">
              Sign in
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
