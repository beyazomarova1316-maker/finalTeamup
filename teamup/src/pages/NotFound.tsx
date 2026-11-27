import { Link } from 'react-router-dom';
import { Home } from 'lucide-react';
import { useTranslation } from '../hooks/useTranslation';

export default function NotFound() {
  const { t } = useTranslation();

  return (
    <div className="min-h-screen bg-[#FFF5FA] flex items-center justify-center p-6 text-center">
      <div className="max-w-md space-y-5">
        <p className="text-7xl font-extrabold text-[#78436B]">404</p>
        <h1 className="text-2xl font-bold text-[#301934]">{t('notFoundTitle')}</h1>
        <p className="text-slate-600 text-sm">{t('notFoundDesc')}</p>
        <Link
          to="/"
          className="btn bg-[#78436B] hover:bg-[#5E3354] text-white border-none rounded-xl"
        >
          <Home className="w-4 h-4" />
          {t('backHomeBtn')}
        </Link>
      </div>
    </div>
  );
}