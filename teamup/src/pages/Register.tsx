import { useState } from 'react';
import type { SyntheticEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User as UserIcon, Mail, Lock, AlertCircle, Globe } from 'lucide-react';
import { useAppDispatch } from '../store/store';
import { toggleLanguage } from '../store/teamupSlice';
import { useRegisterMutation } from '../store/apiSlice';
import { useTranslation } from '../hooks/useTranslation';
import { getApiErrorMessage } from '../utils/helpers';
import Logo from '../components/Logo';

export default function Register() {
  const { t, lang } = useTranslation();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');

  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [register, { isLoading }] = useRegisterMutation();

  const handleSubmit = async (e: SyntheticEvent) => {
    e.preventDefault();
    setError('');

    if (!fullName.trim() || !email.trim() || !password || !confirmPassword) {
      setError(t('errAllFields'));
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      setError(t('errBadEmail'));
      return;
    }

    if (password.length < 6) {
      setError(t('errShortPass'));
      return;
    }

    if (password !== confirmPassword) {
      setError(t('errPassMismatch'));
      return;
    }

    try {
      await register({
        fullName: fullName.trim(),
        email: email.trim(),
        password,
      }).unwrap();

      navigate('/profile-setup');
    } catch (err) {
      setError(getApiErrorMessage(err, t('errEmailExists')));
    }
  };

  return (
    <div className="min-h-screen bg-[#301934] flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-3xl shadow-2xl p-8 border border-[#D9A6C3]/40 relative">
        <button
          type="button"
          onClick={() => dispatch(toggleLanguage())}
          className="absolute top-5 right-5 btn btn-xs btn-ghost text-[#78436B] font-bold rounded-lg"
        >
          <Globe className="w-3.5 h-3.5" />
          {lang === 'az' ? 'EN' : 'AZ'}
        </button>

        <div className="text-center mb-7">
          <Link
            to="/"
            className="inline-flex items-center gap-2 font-extrabold text-2xl text-[#301934] mb-2"
          >
            <Logo />
            TeamUp
          </Link>
          <h1 className="text-xl font-bold text-[#301934] mt-2">{t('regTitle')}</h1>
          <p className="text-sm text-[#78436B] mt-1">{t('regSubtitle')}</p>
        </div>

        {error && (
          <div className="mb-5 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-[#301934] mb-1.5">
              {t('fullName')}
            </label>
            <div className="relative">
              <UserIcon className="w-4 h-4 text-[#78436B] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Beyaz Omarova"
                className="input input-bordered w-full pl-10 rounded-xl bg-[#FFF5FA] focus:bg-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-[#301934] mb-1.5">{t('email')}</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#78436B] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="numune@example.com"
                className="input input-bordered w-full pl-10 rounded-xl bg-[#FFF5FA] focus:bg-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-[#301934] mb-1.5">
              {t('password')}
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#78436B] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="input input-bordered w-full pl-10 rounded-xl bg-[#FFF5FA] focus:bg-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-[#301934] mb-1.5">
              {t('confirmPassword')}
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#78436B] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                className="input input-bordered w-full pl-10 rounded-xl bg-[#FFF5FA] focus:bg-white"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="btn w-full bg-[#78436B] hover:bg-[#5E3354] text-white border-none rounded-xl h-11"
          >
            {isLoading && <span className="loading loading-spinner loading-xs" />}
            {t('createAccBtn')}
          </button>
        </form>

        <p className="text-center text-sm text-slate-600 mt-6">
          {t('hasAccount')}{' '}
          <Link to="/login" className="font-semibold text-[#78436B] hover:underline">
            {t('loginLink')}
          </Link>
        </p>
      </div>
    </div>
  );
}
