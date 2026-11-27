import { NavLink, Link, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  FolderKanban,
  Users,
  User as UserIcon,
  Inbox,
  PlusCircle,
  Settings,
  ShieldCheck,
  LogOut,
  X,
  Moon,
  Sun,
  Globe,
} from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../store/store';
import { clearAuth, toggleLanguage, toggleTheme } from '../store/teamupSlice';
import { apiSlice, useGetReceivedRequestsQuery } from '../store/apiSlice';
import { useTranslation } from '../hooks/useTranslation';
import { getInitials } from '../utils/helpers';
import Logo from './Logo';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function Sidebar({ isOpen, onClose }: SidebarProps) {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { t, lang } = useTranslation();

  const { user: currentUser, theme } = useAppSelector((state) => state.teamup);
  const { data: receivedData } = useGetReceivedRequestsQuery(undefined, {
    skip: !currentUser,
  });

  const pendingIncomingCount = (receivedData?.requests ?? []).filter(
    (r) => r.status === 'Pending'
  ).length;

  const handleLogout = () => {
    dispatch(clearAuth());
    dispatch(apiSlice.util.resetApiState());
    onClose();
    navigate('/');
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
      isActive
        ? 'bg-[#78436B] text-white shadow-md'
        : 'text-[#D9A6C3] hover:bg-[#78436B]/25 hover:text-white'
    }`;

  return (
    <>
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 bg-[#301934]/60 z-40 lg:hidden"
        />
      )}

      <aside
        className={`fixed top-0 left-0 z-50 h-screen w-64 shrink-0 bg-[#301934] text-white flex flex-col justify-between border-r border-[#78436B]/40 transition-transform duration-200 lg:sticky lg:top-0 lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="overflow-y-auto">
          <div className="h-16 px-5 flex items-center justify-between border-b border-[#78436B]/40">
            <Link to="/" className="flex items-center gap-2.5 font-extrabold text-lg">
              <Logo size="sm" />
              <span>TEAMUP</span>
            </Link>
            <button
              type="button"
              onClick={onClose}
              className="lg:hidden p-1.5 rounded-lg text-[#D9A6C3] hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="px-4 py-5">
            <p className="px-3 mb-2 text-xs font-semibold uppercase tracking-wider text-[#D9A6C3]/60">
              {t('sideMenu')}
            </p>
            <nav className="space-y-1">
              <NavLink to="/dashboard" onClick={onClose} className={navLinkClass}>
                <span className="flex items-center gap-3">
                  <LayoutDashboard className="w-4 h-4" />
                  {t('sideDashboard')}
                </span>
              </NavLink>

              <NavLink to="/projects" end onClick={onClose} className={navLinkClass}>
                <span className="flex items-center gap-3">
                  <FolderKanban className="w-4 h-4" />
                  {t('sideProjects')}
                </span>
              </NavLink>

              <NavLink to="/projects/create" onClick={onClose} className={navLinkClass}>
                <span className="flex items-center gap-3">
                  <PlusCircle className="w-4 h-4" />
                  {t('sideCreateProject')}
                </span>
              </NavLink>

              <NavLink to="/teammates" onClick={onClose} className={navLinkClass}>
                <span className="flex items-center gap-3">
                  <Users className="w-4 h-4" />
                  {t('sideTeammates')}
                </span>
              </NavLink>

              <NavLink to="/requests" onClick={onClose} className={navLinkClass}>
                <span className="flex items-center gap-3">
                  <Inbox className="w-4 h-4" />
                  {t('sideRequests')}
                </span>
                {pendingIncomingCount > 0 && (
                  <span className="px-2 py-0.5 text-xs font-bold rounded-full bg-[#D9A6C3] text-[#301934]">
                    {pendingIncomingCount}
                  </span>
                )}
              </NavLink>

              <NavLink to="/profile" onClick={onClose} className={navLinkClass}>
                <span className="flex items-center gap-3">
                  <UserIcon className="w-4 h-4" />
                  {t('sideProfile')}
                </span>
              </NavLink>

              <NavLink to="/settings" onClick={onClose} className={navLinkClass}>
                <span className="flex items-center gap-3">
                  <Settings className="w-4 h-4" />
                  {t('sideSettings')}
                </span>
              </NavLink>

              {currentUser?.role === 'ADMIN' && (
                <div className="pt-3 mt-3 border-t border-[#78436B]/40">
                  <p className="px-3 mb-2 text-xs font-semibold uppercase tracking-wider text-[#D9A6C3]">
                    {t('sideAdmin')}
                  </p>
                  <NavLink to="/admin" onClick={onClose} className={navLinkClass}>
                    <span className="flex items-center gap-3">
                      <ShieldCheck className="w-4 h-4" />
                      {t('sideAdminPanel')}
                    </span>
                  </NavLink>
                </div>
              )}
            </nav>
          </div>
        </div>

        <div className="p-4 border-t border-[#78436B]/40 space-y-1.5">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => dispatch(toggleTheme())}
              className="flex-1 flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium text-[#D9A6C3] hover:bg-[#78436B]/25 transition-colors cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              {theme === 'dark' ? t('lightMode') : t('darkMode')}
            </button>

            <button
              type="button"
              onClick={() => dispatch(toggleLanguage())}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold text-[#D9A6C3] hover:bg-[#78436B]/25 transition-colors cursor-pointer"
            >
              <Globe className="w-4 h-4" />
              {lang.toUpperCase()}
            </button>
          </div>

          {currentUser && (
            <div className="flex items-center gap-3 px-2 pt-1">
              <div className="w-9 h-9 rounded-xl bg-[#78436B] text-[#FFF5FA] flex items-center justify-center text-xs font-bold shrink-0">
                {getInitials(currentUser.fullName)}
              </div>
              <div className="overflow-hidden">
                <p className="text-sm font-semibold truncate">{currentUser.fullName}</p>
                <p className="text-xs text-[#D9A6C3]/80 truncate">{currentUser.email}</p>
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3.5 py-2 rounded-xl text-sm font-medium text-rose-300 hover:bg-rose-500/15 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            {t('sideLogout')}
          </button>
        </div>
      </aside>
    </>
  );
}