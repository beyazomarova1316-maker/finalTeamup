import { Link } from 'react-router-dom';
import { Mail, Globe } from 'lucide-react';
import { useTranslation } from '../hooks/useTranslation';
import Logo from './Logo';

export default function Footer() {
  const { t } = useTranslation();

  return (
    <footer className="bg-[#301934] text-[#D9A6C3] border-t border-[#78436B]/40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <Link to="/" className="flex items-center gap-2 font-extrabold text-white text-xl mb-3">
              <Logo size="sm" />
              TeamUp
            </Link>
            <p className="text-sm text-[#FFF5FA]/75 leading-relaxed">{t('footerDesc')}</p>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-3">{t('footerLinks')}</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/projects" className="hover:text-white transition-colors">
                  {t('footerViewProjects')}
                </Link>
              </li>
              <li>
                <Link to="/teammates" className="hover:text-white transition-colors">
                  {t('footerFindTeammate')}
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-white transition-colors">
                  {t('footerRegister')}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-3">{t('footerContact')}</h4>
            <ul className="space-y-2 text-sm text-[#FFF5FA]/75">
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#D9A6C3]" />
                info@teamup.az
              </li>
              <li className="flex items-center gap-2">
                <Globe className="w-4 h-4 text-[#D9A6C3]" />
                {t('footerCity')}
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-[#78436B]/40 text-center text-xs text-[#D9A6C3]/70">
          © {new Date().getFullYear()} {t('footerRights')}
        </div>
      </div>
    </footer>
  );
}