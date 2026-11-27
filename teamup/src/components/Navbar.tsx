import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Menu, X, LayoutDashboard, LogOut, Moon, Sun, Globe } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../store/store';
import { clearAuth, toggleLanguage, toggleTheme } from '../store/teamupSlice';
import { apiSlice } from '../store/apiSlice';
import { useTranslation } from '../hooks/useTranslation';
import Logo from './Logo';

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { t, lang } = useTranslation();

  const { user: currentUser, theme } = useAppSelector((state) => state.teamup);

  const handleLogout = () => {
    dispatch(clearAuth());
    dispatch(apiSlice.util.resetApiState());
    setMobileOpen(false);
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 bg-[#301934]/95 backdrop-blur-md text-white border-b border-[#78436B]/40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5 font-extrabold text-xl tracking-tight">
          <Logo />
          <span>TeamUp</span>
        </Link>

        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#D9A6C3]">
          <Link to="/" className="hover:text-white transition-colors">
            {t('navHome')}
          </Link>
          <a href="/#about" className="hover:text-white transition-colors">
            {t('navAbout')}
          </a>
          <a href="/#how-it-works" className="hover:text-white transition-colors">
            {t('navHowItWorks')}
          </a>
          <Link to="/projects" className="hover:text-white transition-colors">
            {t('navProjects')}
          </Link>
          <Link to="/teammates" className="hover:text-white transition-colors">
            {t('navTeammates')}
          </Link>
        </nav>

        <div className="hidden md:flex items-center gap-2">
          <button
            type="button"
            onClick={() => dispatch(toggleLanguage())}
            className="btn btn-sm btn-ghost text-[#D9A6C3] hover:text-white rounded-xl font-bold text-xs"
            title="AZ / EN"
          >
            <Globe className="w-4 h-4" />
            {lang === 'az' ? 'EN' : 'AZ'}
          </button>

          <button
            type="button"
            onClick={() => dispatch(toggleTheme())}
            className="btn btn-sm btn-ghost text-[#D9A6C3] hover:text-white rounded-xl"
            title={theme === 'dark' ? t('lightMode') : t('darkMode')}
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          {currentUser ? (
            <>
              <Link
                to={currentUser.role === 'ADMIN' ? '/admin' : '/dashboard'}
                className="btn btn-sm bg-[#78436B] hover:bg-[#5E3354] text-white border-none rounded-xl px-4"
              >
                <LayoutDashboard className="w-4 h-4" />
                {t('navPanel')}
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="btn btn-sm btn-ghost text-[#D9A6C3] hover:text-white rounded-xl"
              >
                <LogOut className="w-4 h-4" />
                {t('navLogout')}
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="btn btn-sm btn-ghost text-[#D9A6C3] hover:text-white rounded-xl"
              >
                {t('navLogin')}
              </Link>
              <Link
                to="/register"
                className="btn btn-sm bg-[#78436B] hover:bg-[#5E3354] text-white border-none rounded-xl px-4"
              >
                {t('navRegister')}
              </Link>
            </>
          )}
        </div>

        <div className="flex md:hidden items-center gap-1">
          <button
            type="button"
            onClick={() => dispatch(toggleLanguage())}
            className="px-2 py-1.5 rounded-lg text-xs font-bold text-[#D9A6C3] hover:text-white"
          >
            {lang === 'az' ? 'EN' : 'AZ'}
          </button>
          <button
            type="button"
            onClick={() => dispatch(toggleTheme())}
            className="p-2 rounded-lg text-[#D9A6C3] hover:text-white"
          >
            {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            className="p-2 rounded-lg text-[#D9A6C3] hover:text-white hover:bg-[#78436B]/30"
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden bg-[#301934] border-t border-[#78436B]/40 px-4 py-4 space-y-3">
          <Link to="/" onClick={() => setMobileOpen(false)} className="block py-2 text-[#FFF5FA]">
            {t('navHome')}
          </Link>
          <Link
            to="/projects"
            onClick={() => setMobileOpen(false)}
            className="block py-2 text-[#FFF5FA]"
          >
            {t('navProjects')}
          </Link>
          <Link
            to="/teammates"
            onClick={() => setMobileOpen(false)}
            className="block py-2 text-[#FFF5FA]"
          >
            {t('navTeammates')}
          </Link>
          <div className="pt-3 border-t border-[#78436B]/40 flex flex-col gap-2">
            {currentUser ? (
              <>
                <Link
                  to={currentUser.role === 'ADMIN' ? '/admin' : '/dashboard'}
                  onClick={() => setMobileOpen(false)}
                  className="btn btn-sm bg-[#78436B] text-white border-none rounded-xl"
                >
                  {t('navPanelFull')}
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="btn btn-sm btn-outline border-[#D9A6C3] text-[#FFF5FA] rounded-xl"
                >
                  {t('navLogout')}
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="btn btn-sm btn-outline text-white border-[#78436B] rounded-xl"
                >
                  {t('navLogin')}
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="btn btn-sm bg-[#78436B] text-white border-none rounded-xl"
                >
                  {t('navRegister')}
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}