import { useState } from 'react';
import type { SyntheticEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, AlertCircle, Eye, EyeOff, Globe } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../store/store';
import { toggleLanguage } from '../store/teamupSlice';
import { useLoginMutation } from '../store/apiSlice';
import { useTranslation } from '../hooks/useTranslation';
import { getApiErrorMessage } from '../utils/helpers';
import Logo from '../components/Logo';

export default function Login() {
  const { t, lang } = useTranslation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');

  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [login, { isLoading }] = useLoginMutation();
  useAppSelector((state) => state.teamup.lang);

  const performLogin = async (targetEmail: string, targetPass: string) => {
    setError('');
    if (!targetEmail.trim() || !targetPass.trim()) {
      setError(t('errEmptyLogin'));
      return;
    }

    try {
      const res = await login({
        email: targetEmail.trim(),
        password: targetPass,
      }).unwrap();

      if (res.user.role === 'ADMIN') {
        navigate('/admin');
      } else if (!res.user.profileCompleted) {
        navigate('/profile-setup');
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      setError(getApiErrorMessage(err, t('errWrongCreds')));
    }
  };

  const handleSubmit = (e: SyntheticEvent) => {
    e.preventDefault();
    void performLogin(email, password);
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

        <div className="text-center mb-8">
          <Link
            to="/"
            className="inline-flex items-center gap-2 font-extrabold text-2xl text-[#301934] mb-2"
          >
            <Logo />
            TeamUp
          </Link>
          <h1 className="text-xl font-bold text-[#301934] mt-2">{t('welcome')}</h1>
          <p className="text-sm text-[#78436B] mt-1">{t('loginSubtitle')}</p>
        </div>

        {error && (
          <div className="mb-5 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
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
            <label className="block text-sm font-medium text-[#301934] mb-1.5">{t('password')}</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#78436B] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type={showPass ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="input input-bordered w-full pl-10 pr-10 rounded-xl bg-[#FFF5FA] focus:bg-white"
              />
              <button
                type="button"
                onClick={() => setShowPass(!showPass)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#78436B] hover:text-[#301934] cursor-pointer"
              >
                {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="flex justify-end">
            <Link to="/forgot-password" className="text-xs font-semibold text-[#78436B] hover:underline">
              {t('forgotLink')}
            </Link>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="btn w-full bg-[#78436B] hover:bg-[#5E3354] text-white border-none rounded-xl h-11"
          >
            {isLoading && <span className="loading loading-spinner loading-xs" />}
            {t('loginBtn')}
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-slate-100">
          <p className="text-xs text-slate-400 text-center mb-3">{t('quickDemo')}</p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={isLoading}
              onClick={() => void performLogin('beyaz@example.com', '123456')}
              className="btn btn-xs btn-outline border-[#D9A6C3] text-[#301934] hover:bg-[#FFF5FA] rounded-lg"
            >
              {t('demoUser')}
            </button>
            <button
              type="button"
              disabled={isLoading}
              onClick={() => void performLogin('admin@teamup.az', 'admin123')}
              className="btn btn-xs btn-outline border-[#78436B] text-[#78436B] hover:bg-[#78436B] hover:text-white rounded-lg"
            >
              {t('demoAdmin')}
            </button>
          </div>
        </div>

        <p className="text-center text-sm text-slate-600 mt-6">
          {t('noAccount')}{' '}
          <Link to="/register" className="font-semibold text-[#78436B] hover:underline">
            {t('registerLink')}
          </Link>
        </p>
      </div>
    </div>
  );
}
