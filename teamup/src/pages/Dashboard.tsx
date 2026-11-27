import { Link } from 'react-router-dom';
import {
  FolderKanban,
  Users,
  Inbox,
  PlusCircle,
  Search,
  Sparkles,
  ArrowRight,
  Clock,
} from 'lucide-react';
import { useAppSelector } from '../store/store';
import {
  useGetProjectsQuery,
  useGetReceivedRequestsQuery,
  useGetSentRequestsQuery,
  useGetUsersQuery,
} from '../store/apiSlice';
import { useTranslation } from '../hooks/useTranslation';
import ProjectCard from '../components/ProjectCard';
import { calculateMatch, formatDate, getInitials } from '../utils/helpers';

export default function Dashboard() {
  const { t } = useTranslation();
  const currentUser = useAppSelector((state) => state.teamup.user);

  const { data: projectsData, isLoading: projectsLoading } = useGetProjectsQuery();
  const { data: usersData } = useGetUsersQuery();
  const { data: receivedData } = useGetReceivedRequestsQuery(undefined, {
    skip: !currentUser,
  });
  const { data: sentData } = useGetSentRequestsQuery(undefined, {
    skip: !currentUser,
  });

  if (!currentUser) return null;

  const projects = projectsData?.projects ?? [];
  const users = usersData?.users ?? [];
  const receivedRequests = receivedData?.requests ?? [];
  const sentRequests = sentData?.requests ?? [];

  const myProjects = projects.filter((p) => p.ownerId === currentUser.id);
  const joinedProjects = projects.filter(
    (p) => p.memberIds.includes(currentUser.id) && p.ownerId !== currentUser.id
  );

  const pendingIncoming = receivedRequests.filter((r) => r.status === 'Pending');

  const uniqueTeammateIds = new Set<string>();
  projects
    .filter((p) => p.memberIds.includes(currentUser.id))
    .forEach((p) =>
      p.memberIds.forEach((id) => {
        if (id !== currentUser.id) uniqueTeammateIds.add(id);
      })
    );

  const recommendedProjects = projects
    .filter((p) => p.ownerId !== currentUser.id && p.status === 'Open')
    .map((p) => ({
      project: p,
      score: calculateMatch(currentUser.skills, p.requiredSkills),
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((item) => item.project);

  const recommendedTeammates = users
    .filter((u) => u.id !== currentUser.id && u.role !== 'ADMIN' && u.isActive)
    .slice(0, 3);

  const recentActivities = [
    ...receivedRequests.map((r) => ({
      id: `rec-${r.id}`,
      senderName: r.applicant.fullName,
      projectTitle: r.project.title,
      status: r.status,
      createdAt: r.createdAt,
    })),
    ...sentRequests.map((r) => ({
      id: `sent-${r.id}`,
      senderName: currentUser.fullName,
      projectTitle: r.project.title,
      status: r.status,
      createdAt: r.createdAt,
    })),
  ]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 4);

  return (
    <div className="space-y-8">
      <div className="bg-linear-to-r from-[#301934] to-[#78436B] text-white rounded-3xl p-6 sm:p-8 shadow-md flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#D9A6C3] mb-2">
            <Sparkles className="w-4 h-4" />
            {t('dashWelcome')} {currentUser.fullName.split(' ')[0]}!
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold">{t('dashHeadline')}</h1>
          <p className="text-[#FFF5FA]/80 text-sm mt-1.5 max-w-xl">{t('dashSub')}</p>
        </div>

        <div className="flex flex-wrap gap-3 shrink-0">
          <Link
            to="/projects/create"
            className="btn bg-[#D9A6C3] hover:bg-[#c98eb0] text-[#301934] font-bold border-none rounded-xl"
          >
            <PlusCircle className="w-4 h-4" />
            {t('createProjBtn')}
          </Link>
          <Link
            to="/teammates"
            className="btn btn-outline border-[#D9A6C3]/50 text-[#FFF5FA] hover:bg-[#301934] rounded-xl"
          >
            <Search className="w-4 h-4" />
            {t('findMemberBtn')}
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-[#D9A6C3]/40 p-5 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-[#301934] text-[#D9A6C3] flex items-center justify-center">
            <FolderKanban className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">{t('statMyProj')}</p>
            <p className="text-2xl font-extrabold text-[#301934]">{myProjects.length}</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#D9A6C3]/40 p-5 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-[#78436B]/15 text-[#78436B] flex items-center justify-center">
            <Sparkles className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">{t('statJoinedProj')}</p>
            <p className="text-2xl font-extrabold text-[#301934]">{joinedProjects.length}</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#D9A6C3]/40 p-5 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-[#D9A6C3]/35 text-[#78436B] flex items-center justify-center">
            <Inbox className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">{t('statPendingReq')}</p>
            <p className="text-2xl font-extrabold text-[#301934]">{pendingIncoming.length}</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#D9A6C3]/40 p-5 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-[#FFF5FA] border border-[#D9A6C3] text-[#301934] flex items-center justify-center">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">{t('statTeammates')}</p>
            <p className="text-2xl font-extrabold text-[#301934]">{uniqueTeammateIds.size}</p>
          </div>
        </div>
      </div>

      <section>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-xl font-bold text-[#301934]">{t('recProjTitle')}</h2>
            <p className="text-xs text-slate-500">{t('recProjSub')}</p>
          </div>
          <Link
            to="/projects"
            className="text-sm font-semibold text-[#78436B] hover:text-[#301934] inline-flex items-center gap-1"
          >
            {t('seeAll')} <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {projectsLoading ? (
          <div className="bg-white rounded-2xl border border-[#D9A6C3]/40 p-8 flex justify-center">
            <span className="loading loading-spinner loading-md text-[#78436B]" />
          </div>
        ) : recommendedProjects.length === 0 ? (
          <div className="bg-white rounded-2xl border border-[#D9A6C3]/40 p-8 text-center text-slate-500 text-sm">
            {t('noRecProj')}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {recommendedProjects.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                owner={project.owner}
                currentUser={currentUser}
              />
            ))}
          </div>
        )}
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-[#D9A6C3]/40 p-6 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-[#301934]">{t('recMembersTitle')}</h2>
            <Link to="/teammates" className="text-xs font-semibold text-[#78436B] hover:underline">
              {t('allLabel')}
            </Link>
          </div>
          <div className="space-y-3">
            {recommendedTeammates.map((member) => (
              <div
                key={member.id}
                className="flex items-center justify-between p-3 rounded-xl bg-[#FFF5FA] border border-[#D9A6C3]/30"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#301934] text-[#D9A6C3] font-bold text-xs flex items-center justify-center">
                    {getInitials(member.fullName)}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-[#301934]">{member.fullName}</p>
                    <p className="text-xs text-slate-500">
                      {member.skills.slice(0, 3).join(', ')}
                    </p>
                  </div>
                </div>
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-[#78436B]/10 text-[#78436B]">
                  {member.experience}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#D9A6C3]/40 p-6 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-[#301934]">{t('recentActTitle')}</h2>
            <Link to="/requests" className="text-xs font-semibold text-[#78436B] hover:underline">
              {t('seeRequests')}
            </Link>
          </div>
          {recentActivities.length === 0 ? (
            <p className="text-sm text-slate-500 py-6 text-center">{t('noActivity')}</p>
          ) : (
            <div className="space-y-3">
              {recentActivities.map((act) => (
                <div
                  key={act.id}
                  className="flex items-start justify-between gap-3 p-3 rounded-xl bg-[#FFF5FA] border border-[#D9A6C3]/30"
                >
                  <div className="flex items-start gap-2.5">
                    <Clock className="w-4 h-4 text-[#78436B] mt-0.5 shrink-0" />
                    <div className="text-xs text-slate-700">
                      <span className="font-semibold">{act.senderName}</span> {t('appliedTo')}{' '}
                      <strong>{act.projectTitle}</strong>
                      <p className="text-slate-400 mt-0.5">{formatDate(act.createdAt)}</p>
                    </div>
                  </div>
                  <span
                    className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                      act.status === 'Accepted'
                        ? 'bg-emerald-50 text-emerald-700'
                        : act.status === 'Rejected'
                        ? 'bg-rose-50 text-rose-700'
                        : 'bg-[#D9A6C3]/35 text-[#301934]'
                    }`}
                  >
                    {act.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
