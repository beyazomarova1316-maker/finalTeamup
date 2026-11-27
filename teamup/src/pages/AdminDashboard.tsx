import { useState } from 'react';
import {
  ShieldCheck,
  Users,
  FolderKanban,
  Inbox,
  Search,
  Ban,
  CheckCircle,
  Trash2,
} from 'lucide-react';
import {
  useAdminUpdateProjectStatusMutation,
  useDeleteAdminProjectMutation,
  useDeleteUserMutation,
  useGetAdminProjectsQuery,
  useGetAdminStatsQuery,
  useGetAdminUsersQuery,
  useToggleUserStatusMutation,
} from '../store/apiSlice';
import type { ProjectStatus } from '../types';
import { getInitials } from '../utils/helpers';
import { useTranslation } from '../hooks/useTranslation';

export default function AdminDashboard() {
  const { t } = useTranslation();

  const [tab, setTab] = useState<'users' | 'projects'>('users');
  const [searchQuery, setSearchQuery] = useState('');

  const { data: stats } = useGetAdminStatsQuery();
  const { data: usersData, isLoading: loadingUsers } = useGetAdminUsersQuery({
    search: tab === 'users' && searchQuery.trim() ? searchQuery.trim() : undefined,
  });
  const { data: projectsData, isLoading: loadingProjects } =
    useGetAdminProjectsQuery({
      search:
        tab === 'projects' && searchQuery.trim() ? searchQuery.trim() : undefined,
    });

  const [toggleUserStatus] = useToggleUserStatusMutation();
  const [deleteUser] = useDeleteUserMutation();
  const [adminUpdateProjectStatus] = useAdminUpdateProjectStatusMutation();
  const [deleteAdminProject] = useDeleteAdminProjectMutation();

  const filteredUsers = usersData?.users ?? [];
  const filteredProjects = projectsData?.projects ?? [];

  const totalUsersCount = stats?.totalUsers ?? filteredUsers.length;
  const activeUsersCount =
    stats?.activeUsers ?? filteredUsers.filter((u) => u.isActive).length;
  const totalProjectsCount = stats?.totalProjects ?? filteredProjects.length;
  const pendingRequestsCount = stats?.pendingRequests ?? 0;

  return (
    <div className="space-y-6">
      <div className="bg-linear-to-r from-[#301934] to-[#78436B] text-white rounded-3xl p-6 sm:p-8 shadow-md">
        <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#D9A6C3] mb-2">
          <ShieldCheck className="w-4 h-4" />
          {t('adminBadge')}
        </span>
        <h1 className="text-2xl sm:text-3xl font-extrabold">{t('adminTitle')}</h1>
        <p className="text-sm text-[#FFF5FA]/80 mt-1">{t('adminSub')}</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-[#D9A6C3]/40 p-5 flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-[#301934] text-[#D9A6C3] flex items-center justify-center">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-slate-500">{t('adminTotalUsers')}</p>
            <p className="text-2xl font-extrabold text-[#301934]">{totalUsersCount}</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#D9A6C3]/40 p-5 flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <CheckCircle className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-slate-500">{t('adminActiveUsers')}</p>
            <p className="text-2xl font-extrabold text-[#301934]">{activeUsersCount}</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#D9A6C3]/40 p-5 flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-[#78436B]/15 text-[#78436B] flex items-center justify-center">
            <FolderKanban className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-slate-500">{t('adminTotalProj')}</p>
            <p className="text-2xl font-extrabold text-[#301934]">{totalProjectsCount}</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#D9A6C3]/40 p-5 flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-[#D9A6C3]/35 text-[#301934] flex items-center justify-center">
            <Inbox className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-slate-500">{t('adminPendingReq')}</p>
            <p className="text-2xl font-extrabold text-[#301934]">{pendingRequestsCount}</p>
          </div>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex gap-2 bg-white p-1.5 rounded-2xl border border-[#D9A6C3]/40 w-fit">
          <button
            type="button"
            onClick={() => setTab('users')}
            className={`btn btn-sm rounded-xl border-none ${
              tab === 'users'
                ? 'bg-[#78436B] text-white'
                : 'bg-transparent text-[#301934] hover:bg-[#FFF5FA]'
            }`}
          >
            {t('tabUsers')} ({totalUsersCount})
          </button>
          <button
            type="button"
            onClick={() => setTab('projects')}
            className={`btn btn-sm rounded-xl border-none ${
              tab === 'projects'
                ? 'bg-[#78436B] text-white'
                : 'bg-transparent text-[#301934] hover:bg-[#FFF5FA]'
            }`}
          >
            {t('tabProjects')} ({totalProjectsCount})
          </button>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-[#78436B] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t('searchTablePh')}
            className="input input-bordered input-sm w-full pl-9 rounded-xl bg-white"
          />
        </div>
      </div>

      {tab === 'users' ? (
        <div className="bg-white rounded-2xl border border-[#D9A6C3]/40 overflow-x-auto shadow-xs">
          {loadingUsers ? (
            <div className="p-10 flex justify-center">
              <span className="loading loading-spinner loading-md text-[#78436B]" />
            </div>
          ) : (
            <table className="table">
              <thead>
                <tr className="bg-[#FFF5FA] text-[#301934]">
                  <th>{t('thUser')}</th>
                  <th>{t('thRole')}</th>
                  <th>{t('thUni')}</th>
                  <th>{t('thStatus')}</th>
                  <th className="text-right">{t('thActions')}</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((u) => (
                  <tr key={u.id}>
                    <td>
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-[#301934] text-[#D9A6C3] text-xs font-bold flex items-center justify-center">
                          {getInitials(u.fullName)}
                        </div>
                        <div>
                          <p className="font-bold text-[#301934]">{u.fullName}</p>
                          <p className="text-xs text-slate-500">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                          u.role === 'ADMIN'
                            ? 'bg-[#301934] text-[#D9A6C3]'
                            : 'bg-[#FFF5FA] text-[#78436B]'
                        }`}
                      >
                        {u.role}
                      </span>
                    </td>
                    <td className="text-xs text-slate-600">{u.university || '-'}</td>
                    <td>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                          u.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                        }`}
                      >
                        {u.isActive ? t('activeStatus') : t('blockedStatus')}
                      </span>
                    </td>
                    <td className="text-right">
                      {u.role !== 'ADMIN' ? (
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => void toggleUserStatus(u.id)}
                            className="btn btn-xs btn-outline border-[#D9A6C3] text-[#301934] rounded-lg"
                          >
                            <Ban className="w-3.5 h-3.5" />
                            {u.isActive ? t('blockBtn') : t('activateBtn')}
                          </button>
                          <button
                            type="button"
                            onClick={() => void deleteUser(u.id)}
                            className="btn btn-xs btn-outline border-rose-300 text-rose-600 rounded-lg"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <span className="text-xs text-slate-400">{t('protectedLabel')}</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-[#D9A6C3]/40 overflow-x-auto shadow-xs">
          {loadingProjects ? (
            <div className="p-10 flex justify-center">
              <span className="loading loading-spinner loading-md text-[#78436B]" />
            </div>
          ) : (
            <table className="table">
              <thead>
                <tr className="bg-[#FFF5FA] text-[#301934]">
                  <th>{t('thProject')}</th>
                  <th>{t('thOwner')}</th>
                  <th>{t('thMembers')}</th>
                  <th>{t('thStatus')}</th>
                  <th className="text-right">{t('thDelete')}</th>
                </tr>
              </thead>
              <tbody>
                {filteredProjects.map((p) => (
                  <tr key={p.id}>
                    <td>
                      <p className="font-bold text-[#301934]">{p.title}</p>
                      <p className="text-xs text-[#78436B]">{p.category}</p>
                    </td>
                    <td className="text-xs text-slate-600">{p.owner?.fullName ?? t('unknown')}</td>
                    <td className="text-xs font-semibold">
                      {p.memberIds.length}/{p.teamSize}
                    </td>
                    <td>
                      <select
                        value={p.status}
                        onChange={(e) =>
                          void adminUpdateProjectStatus({
                            id: p.id,
                            status: e.target.value as ProjectStatus,
                          })
                        }
                        className="select select-bordered select-xs rounded-lg"
                      >
                        <option value="Open">Open</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Completed">Completed</option>
                      </select>
                    </td>
                    <td className="text-right">
                      <button
                        type="button"
                        onClick={() => void deleteAdminProject(p.id)}
                        className="btn btn-xs btn-outline border-rose-300 text-rose-600 rounded-lg"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        {t('deleteBtn')}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
}
