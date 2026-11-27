import { useState } from 'react';
import type { SyntheticEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, KeyRound, AlertCircle, CheckCircle2, ArrowLeft, Globe } from 'lucide-react';
import { useAppDispatch } from '../store/store';
import { toggleLanguage } from '../store/teamupSlice';
import {
  useForgotPasswordMutation,
  useResetPasswordMutation,
} from '../store/apiSlice';
import { useTranslation } from '../hooks/useTranslation';
import { getApiErrorMessage } from '../utils/helpers';
import Logo from '../components/Logo';

export default function ForgotPassword() {
  const { t, lang } = useTranslation();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const [forgotPassword, { isLoading: isSendingCode }] = useForgotPasswordMutation();
  const [resetPassword, { isLoading: isResetting }] = useResetPasswordMutation();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [email, setEmail] = useState('');
  const [generatedCode, setGeneratedCode] = useState('');
  const [codeInput, setCodeInput] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');

  const handleSendCode = async (e: SyntheticEvent) => {
    e.preventDefault();
    setError('');

    try {
      const res = await forgotPassword({ email: email.trim() }).unwrap();
      setGeneratedCode(res.demoCode ?? '');
      setStep(2);
    } catch (err) {
      setError(getApiErrorMessage(err, t('errNoEmailFound')));
    }
  };

  const handleReset = async (e: SyntheticEvent) => {
    e.preventDefault();
    setError('');

    if (!codeInput.trim()) {
      setError(t('errWrongCode'));
      return;
    }
    if (newPassword.length < 6) {
      setError(t('errShortPass'));
      return;
    }
    if (newPassword !== confirmPassword) {
      setError(t('errPassMismatch'));
      return;
    }

    try {
      await resetPassword({
        email: email.trim(),
        code: codeInput.trim(),
        newPassword,
      }).unwrap();
      setStep(3);
    } catch (err) {
      setError(getApiErrorMessage(err, t('errWrongCode')));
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

        <div className="text-center mb-6">
          <Link to="/" className="inline-flex items-center gap-2 font-extrabold text-2xl text-[#301934]">
            <Logo />
            TeamUp
          </Link>
          <h1 className="text-xl font-bold text-[#301934] mt-3">{t('forgotTitle')}</h1>
          <p className="text-sm text-[#78436B] mt-1">
            {step === 1 && t('forgotStep1')}
            {step === 2 && t('forgotStep2')}
            {step === 3 && t('forgotStep3')}
          </p>
        </div>

        {error && (
          <div className="mb-5 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {step === 1 && (
          <form onSubmit={handleSendCode} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-[#301934] mb-1.5">{t('email')}</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#78436B] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="beyaz@example.com"
                  className="input input-bordered w-full pl-10 rounded-xl bg-[#FFF5FA] focus:bg-white"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isSendingCode}
              className="btn w-full bg-[#78436B] hover:bg-[#5E3354] text-white border-none rounded-xl h-11"
            >
              {isSendingCode && <span className="loading loading-spinner loading-xs" />}
              {t('sendCodeBtn')}
            </button>
          </form>
        )}

        {step === 2 && (
          <form onSubmit={handleReset} className="space-y-4">
            {generatedCode && (
              <div className="p-3.5 rounded-xl bg-[#FFF5FA] border border-[#D9A6C3] text-xs text-[#301934]">
                <strong>{t('demoCodeNote')}</strong>{' '}
                <span className="font-extrabold text-[#78436B] text-sm tracking-wider">
                  {generatedCode}
                </span>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-[#301934] mb-1.5">{t('verifyCode')}</label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-[#78436B] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={codeInput}
                  onChange={(e) => setCodeInput(e.target.value)}
                  placeholder="123456"
                  className="input input-bordered w-full pl-10 rounded-xl bg-[#FFF5FA] focus:bg-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-[#301934] mb-1.5">{t('newPass')}</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#78436B] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="••••••••"
                  className="input input-bordered w-full pl-10 rounded-xl bg-[#FFF5FA] focus:bg-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-[#301934] mb-1.5">
                {t('confirmNewPass')}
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
              disabled={isResetting}
              className="btn w-full bg-[#78436B] hover:bg-[#5E3354] text-white border-none rounded-xl h-11"
            >
              {isResetting && <span className="loading loading-spinner loading-xs" />}
              {t('resetPassBtn')}
            </button>
          </form>
        )}

        {step === 3 && (
          <div className="text-center space-y-4">
            <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
            <p className="text-sm text-slate-600">{t('resetSuccessDesc')}</p>
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="btn w-full bg-[#78436B] hover:bg-[#5E3354] text-white border-none rounded-xl"
            >
              {t('goLoginBtn')}
            </button>
          </div>
        )}

        <div className="text-center mt-6">
          <Link
            to="/login"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#78436B] hover:underline"
          >
            <ArrowLeft className="w-4 h-4" />
            {t('backToLogin')}
          </Link>
        </div>
      </div>
    </div>
  );
}
