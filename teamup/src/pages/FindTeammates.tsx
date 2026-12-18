import { useMemo, useState } from 'react';
import type { SyntheticEvent } from 'react';
import {
  Search,
  RotateCcw,
  Users,
  GraduationCap,
  Send,
  CheckCircle2,
  FolderGit2,
  ExternalLink,
  Phone,
  Mail,
  Lock,
  Globe,
} from 'lucide-react';
import { useAppSelector } from '../store/store';
import { useGetProjectsQuery, useGetUsersQuery } from '../store/apiSlice';
import { SKILL_CATEGORIES } from '../constants/options';
import type { User } from '../types';
import { useTranslation } from '../hooks/useTranslation';
import UserCard from '../components/UserCard';
import SkillTag from '../components/SkillTag';
import Modal from '../components/Modal';
import Avatar from '../components/Avatar';
import { formatExternalUrl } from '../utils/helpers';

export default function FindTeammates() {
  const { t, lang } = useTranslation();
  const currentUser = useAppSelector((state) => state.teamup.user);

  const [search, setSearch] = useState('');
  const [skillFilter, setSkillFilter] = useState('All');
  const [universityFilter, setUniversityFilter] = useState('');
  const [expFilter, setExpFilter] = useState('All');

  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [inviteTarget, setInviteTarget] = useState<User | null>(null);
  const [selectedProjectId, setSelectedProjectId] = useState('');
  const [inviteNote, setInviteNote] = useState('');
  const [inviteSuccess, setInviteSuccess] = useState('');

  const { data: usersData, isLoading, isFetching } = useGetUsersQuery({
    search: search.trim() || undefined,
    skill: skillFilter,
    university: universityFilter.trim() || undefined,
    experience: expFilter,
  });
  const { data: projectsData } = useGetProjectsQuery();

  const filteredUsers = usersData?.users ?? [];
  const projects = projectsData?.projects ?? [];

  const allSkills = useMemo(() => Object.values(SKILL_CATEGORIES).flat(), []);
  const myOpenProjects = projects.filter(
    (p) => p.ownerId === currentUser?.id && p.status === 'Open'
  );

  const areTeammates = (targetId: string) => {
    if (!currentUser) return false;
    return projects.some(
      (p) => p.memberIds.includes(currentUser.id) && p.memberIds.includes(targetId)
    );
  };

  const clearFilters = () => {
    setSearch('');
    setSkillFilter('All');
    setUniversityFilter('');
    setExpFilter('All');
  };

  const openInviteModal = (user: User) => {
    setInviteTarget(user);
    setSelectedProjectId(myOpenProjects[0]?.id ?? '');
    setInviteNote('');
  };

  const handleSendInvite = (e: SyntheticEvent) => {
    e.preventDefault();
    if (!inviteTarget || !selectedProjectId) return;
    setInviteSuccess(`${inviteTarget.fullName} ${t('inviteSentMsg')}`);
    setInviteTarget(null);
    setTimeout(() => setInviteSuccess(''), 4000);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#301934]">
          {t('teammatesTitle')}
        </h1>
        <p className="text-sm text-[#78436B] mt-1">{t('teammatesSub')}</p>
      </div>

      {inviteSuccess && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{inviteSuccess}</span>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-[#D9A6C3]/40 p-5 shadow-xs space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-[#78436B] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t('searchUserPh')}
              className="input input-bordered w-full pl-10 rounded-xl bg-[#FFF5FA] focus:bg-white"
            />
          </div>

          <select
            value={skillFilter}
            onChange={(e) => setSkillFilter(e.target.value)}
            className="select select-bordered w-full rounded-xl bg-[#FFF5FA]"
          >
            <option value="All">{t('allSkills')}</option>
            {allSkills.map((skill) => (
              <option key={skill} value={skill}>
                {skill}
              </option>
            ))}
          </select>

          <input
            type="text"
            value={universityFilter}
            onChange={(e) => setUniversityFilter(e.target.value)}
            placeholder={t('uniPh')}
            className="input input-bordered w-full rounded-xl bg-[#FFF5FA] focus:bg-white"
          />

          <select
            value={expFilter}
            onChange={(e) => setExpFilter(e.target.value)}
            className="select select-bordered w-full rounded-xl bg-[#FFF5FA]"
          >
            <option value="All">{t('allLevels')}</option>
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Advanced">Advanced</option>
          </select>
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs text-slate-500">
          <span className="inline-flex items-center gap-2">
            <span>
              <strong>{filteredUsers.length}</strong> {t('foundUsers')}
            </span>
            {isFetching && !isLoading && (
              <span className="loading loading-spinner loading-xs text-[#78436B]" />
            )}
          </span>
          <button
            type="button"
            onClick={clearFilters}
            className="btn btn-xs btn-ghost text-[#78436B] rounded-lg"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            {t('clearFilters')}
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className="bg-white rounded-2xl border border-[#D9A6C3]/40 p-12 flex justify-center">
          <span className="loading loading-spinner loading-lg text-[#78436B]" />
        </div>
      ) : filteredUsers.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#D9A6C3]/40 p-12 text-center space-y-3">
          <Users className="w-12 h-12 text-[#D9A6C3] mx-auto" />
          <h3 className="text-lg font-bold text-[#301934]">{t('noUserFound')}</h3>
          <button
            type="button"
            onClick={clearFilters}
            className="btn btn-sm bg-[#78436B] text-white border-none rounded-xl"
          >
            {t('showAll')}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredUsers.map((user) => (
            <UserCard
              key={user.id}
              user={user}
              onViewProfile={setSelectedUser}
              onInvite={openInviteModal}
              showInvite={Boolean(currentUser)}
            />
          ))}
        </div>
      )}

      <Modal
        isOpen={Boolean(selectedUser)}
        onClose={() => setSelectedUser(null)}
        title={t('specialistProfile')}
      >
        {selectedUser && (
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <Avatar src={selectedUser.avatar} name={selectedUser.fullName} size="lg" />
              <div>
                <h3 className="text-lg font-bold text-[#301934]">{selectedUser.fullName}</h3>
                <p className="text-sm text-[#78436B]">{selectedUser.major || t('noMajor')}</p>
                {selectedUser.university && (
                  <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                    <GraduationCap className="w-3.5 h-3.5" />
                    {selectedUser.university} • {selectedUser.experience}
                  </p>
                )}
              </div>
            </div>

            <p className="text-sm text-slate-600 bg-[#FFF5FA] p-3.5 rounded-xl border border-[#D9A6C3]/40">
              {selectedUser.about || t('noAbout')}
            </p>

            {/* GitHub və LinkedIn Layihə/Təcrübə Linkləri (Hər kəsə açıqdır) */}
            <div className="flex flex-wrap gap-2">
              {selectedUser.githubUrl ? (
                <a
                  href={formatExternalUrl(selectedUser.githubUrl)}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-sm bg-[#301934] hover:bg-[#78436B] text-white border-none rounded-xl flex-1"
                >
                  <FolderGit2 className="w-4 h-4" />
                  {t('viewGithub')}
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              ) : (
                <p className="text-xs text-slate-400 italic w-full">{t('noGithubAdded')}</p>
              )}

              {selectedUser.linkedinUrl && (
                <a
                  href={formatExternalUrl(selectedUser.linkedinUrl)}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-sm btn-outline border-[#D9A6C3] text-[#301934] hover:bg-[#FFF5FA] rounded-xl flex-1"
                >
                  <Globe className="w-4 h-4 text-[#78436B]" />
                  {lang === 'az' ? 'LinkedIn Profili' : 'LinkedIn Profile'}
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>

            {/* Əlaqə Məlumatları (Yalnız komanda yoldaşlarına görünür!) */}
            <div className="p-3.5 rounded-xl border border-[#D9A6C3]/50 bg-[#FFF5FA]">
              <p className="text-xs font-bold uppercase text-[#78436B] mb-2">
                {t('contactInfo')}
              </p>
              {areTeammates(selectedUser.id) && (selectedUser.phone || selectedUser.email) ? (
                <div className="space-y-1.5 text-sm text-[#301934]">
                  {selectedUser.phone && (
                    <a
                      href={`tel:${selectedUser.phone.replace(/\s+/g, '')}`}
                      className="flex items-center gap-2 font-semibold hover:text-[#78436B]"
                    >
                      <Phone className="w-4 h-4 text-emerald-600" />
                      {selectedUser.phone}
                    </a>
                  )}
                  {selectedUser.email && (
                    <a
                      href={`mailto:${selectedUser.email}`}
                      className="flex items-center gap-2 text-xs text-slate-600 hover:text-[#78436B]"
                    >
                      <Mail className="w-4 h-4 text-[#78436B]" />
                      {selectedUser.email}
                    </a>
                  )}
                </div>
              ) : (
                <p className="text-xs text-slate-500 flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-[#78436B] shrink-0" />
                  {t('contactLockedNote')}
                </p>
              )}
            </div>

            <div>
              <p className="text-xs font-bold uppercase text-[#78436B] mb-2">{t('skillsLabel')}</p>
              <div className="flex flex-wrap gap-1.5">
                {selectedUser.skills.map((s) => (
                  <SkillTag key={s} skill={s} />
                ))}
              </div>
            </div>

            {selectedUser.interests.length > 0 && (
              <div>
                <p className="text-xs font-bold uppercase text-[#78436B] mb-2">
                  {t('interestsLabel')}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {selectedUser.interests.map((i) => (
                    <span
                      key={i}
                      className="text-xs px-2.5 py-1 rounded-full bg-slate-100 text-slate-700"
                    >
                      {i}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>

      <Modal
        isOpen={Boolean(inviteTarget)}
        onClose={() => setInviteTarget(null)}
        title={`${inviteTarget?.fullName ?? ''} — ${t('inviteTitle')}`}
      >
        {myOpenProjects.length === 0 ? (
          <p className="text-sm text-slate-600">{t('noOpenProjForInvite')}</p>
        ) : (
          <form onSubmit={handleSendInvite} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-[#301934] mb-1">
                {t('whichProjInvite')}
              </label>
              <select
                value={selectedProjectId}
                onChange={(e) => setSelectedProjectId(e.target.value)}
                className="select select-bordered w-full rounded-xl"
              >
                {myOpenProjects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-[#301934] mb-1">
                {t('shortMsgOpt')}
              </label>
              <textarea
                rows={3}
                value={inviteNote}
                onChange={(e) => setInviteNote(e.target.value)}
                className="textarea textarea-bordered w-full rounded-xl"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setInviteTarget(null)}
                className="btn btn-sm btn-ghost rounded-xl"
              >
                {t('cancelBtn')}
              </button>
              <button
                type="submit"
                className="btn btn-sm bg-[#78436B] hover:bg-[#5E3354] text-white border-none rounded-xl"
              >
                <Send className="w-3.5 h-3.5" />
                {t('sendInviteBtn')}
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}