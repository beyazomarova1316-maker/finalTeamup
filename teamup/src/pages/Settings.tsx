import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, Shield, LogOut, CheckCircle2 } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../store/store';
import { clearAuth } from '../store/teamupSlice';
import { apiSlice } from '../store/apiSlice';
import { useTranslation } from '../hooks/useTranslation';

export default function Settings() {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const currentUser = useAppSelector((state) => state.teamup.user);

  const [emailNotify, setEmailNotify] = useState(true);
  const [requestNotify, setRequestNotify] = useState(true);
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const handleLogout = () => {
    dispatch(clearAuth());
    dispatch(apiSlice.util.resetApiState());
    navigate('/');
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#301934]">{t('settingsTitle')}</h1>
        <p className="text-sm text-[#78436B] mt-1">{t('settingsSub')}</p>
      </div>

      {saved && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          {t('settingsSaved')}
        </div>
      )}

      <div className="bg-white rounded-3xl border border-[#D9A6C3]/40 p-6 space-y-5 shadow-xs">
        <h2 className="font-bold text-[#301934] flex items-center gap-2">
          <Shield className="w-5 h-5 text-[#78436B]" />
          {t('accInfoTitle')}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div className="p-3.5 rounded-xl bg-[#FFF5FA] border border-[#D9A6C3]/30">
            <p className="text-xs text-[#78436B]">{t('email')}</p>
            <p className="font-semibold text-[#301934]">{currentUser?.email}</p>
          </div>
          <div className="p-3.5 rounded-xl bg-[#FFF5FA] border border-[#D9A6C3]/30">
            <p className="text-xs text-[#78436B]">{t('roleLabel')}</p>
            <p className="font-semibold text-[#301934]">{currentUser?.role}</p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-[#D9A6C3]/40 p-6 space-y-4 shadow-xs">
        <h2 className="font-bold text-[#301934] flex items-center gap-2">
          <Bell className="w-5 h-5 text-[#78436B]" />
          {t('notificationsTitle')}
        </h2>

        <label className="flex items-center justify-between p-3 rounded-xl bg-[#FFF5FA] cursor-pointer">
          <span className="text-sm text-[#301934]">{t('notifyProj')}</span>
          <input
            type="checkbox"
            checked={emailNotify}
            onChange={(e) => setEmailNotify(e.target.checked)}
            className="toggle toggle-sm"
          />
        </label>

        <label className="flex items-center justify-between p-3 rounded-xl bg-[#FFF5FA] cursor-pointer">
          <span className="text-sm text-[#301934]">{t('notifyReq')}</span>
          <input
            type="checkbox"
            checked={requestNotify}
            onChange={(e) => setRequestNotify(e.target.checked)}
            className="toggle toggle-sm"
          />
        </label>

        <button
          type="button"
          onClick={handleSave}
          className="btn btn-sm bg-[#78436B] hover:bg-[#5E3354] text-white border-none rounded-xl"
        >
          {t('saveBtn')}
        </button>
      </div>

      <div className="bg-white rounded-3xl border border-rose-200 p-6 flex items-center justify-between">
        <div>
          <h3 className="font-bold text-rose-700">{t('endSession')}</h3>
          <p className="text-xs text-slate-500">{t('logoutSafe')}</p>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="btn btn-sm btn-outline border-rose-300 text-rose-600 hover:bg-rose-50 rounded-xl"
        >
          <LogOut className="w-4 h-4" />
          {t('logoutBtn')}
        </button>
      </div>
    </div>
  );
}