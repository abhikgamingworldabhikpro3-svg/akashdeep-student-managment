import React, { useState } from 'react';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../firebase';
import { useNavigate } from 'react-router-dom';
import { BookOpen } from 'lucide-react';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await signInWithEmailAndPassword(auth, email, password);
      navigate('/');
    } catch {
      setError('Failed to log in. Please check your credentials.');
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen p-4">
      <div className="glossy-neo-card w-full max-w-md">
        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 rounded-full glossy-neo flex items-center justify-center mb-4 text-primary">
            <BookOpen size={32} />
          </div>
          <h1 className="text-2xl font-bold text-slate-800 text-center">Akashdeep Math Classes</h1>
          <p className="text-slate-500 mt-2">Sign in to your account</p>
        </div>

        {error && (
          <div className="bg-red-100 text-red-700 p-3 rounded-xl mb-4 text-sm text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="flex flex-col gap-4">
          <div className="flex flex-col">
            <label className="text-sm font-medium text-slate-600 mb-1 ml-2">Email</label>
            <input
              type="email"
              required
              className="glossy-neo-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="student@example.com"
            />
          </div>
          <div className="flex flex-col">
            <label className="text-sm font-medium text-slate-600 mb-1 ml-2">Password</label>
            <input
              type="password"
              required
              className="glossy-neo-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />
          </div>
          
          <button type="submit" className="glossy-neo-btn mt-4">
            Sign In
          </button>
        </form>
      </div>
    </div>
  );
}
