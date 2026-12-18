import { useState } from 'react';
import type { SyntheticEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Users,
  Sparkles,
  Send,
  CheckCircle2,
  Trash2,
  Target,
  FolderGit2,
  ExternalLink,
  Phone,
  Mail,
  Globe,
} from 'lucide-react';
import { useAppSelector } from '../store/store';
import {
  useDeleteProjectMutation,
  useGetProjectByIdQuery,
  useGetSentRequestsQuery,
  useSendRequestMutation,
  useUpdateProjectStatusMutation,
} from '../store/apiSlice';
import type { ProjectStatus } from '../types';
import {
  calculateMatch,
  formatDate,
  formatExternalUrl,
  getApiErrorMessage,
} from '../utils/helpers';
import { useTranslation } from '../hooks/useTranslation';
import SkillTag from '../components/SkillTag';
import Modal from '../components/Modal';
import Avatar from '../components/Avatar';

export default function ProjectDetails() {
  const { t, lang } = useTranslation();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const currentUser = useAppSelector((state) => state.teamup.user);
  const { data, isLoading, isError } = useGetProjectByIdQuery(id ?? '', {
    skip: !id,
  });
  const { data: sentData } = useGetSentRequestsQuery(undefined, {
    skip: !currentUser,
  });

  const [sendRequest, { isLoading: isSending }] = useSendRequestMutation();
  const [updateProjectStatus, { isLoading: isUpdatingStatus }] =
    useUpdateProjectStatusMutation();
  const [deleteProject, { isLoading: isDeleting }] = useDeleteProjectMutation();

  const [isApplyOpen, setIsApplyOpen] = useState(false);
  const [whyJoin, setWhyJoin] = useState('');
  const [contribution, setContribution] = useState('');
  const [formError, setFormError] = useState('');

  if (isLoading) {
    return (
      <div className="bg-white rounded-2xl border border-[#D9A6C3]/40 p-12 flex justify-center">
        <span className="loading loading-spinner loading-lg text-[#78436B]" />
      </div>
    );
  }

  if (isError || !data?.project) {
    return (
      <div className="bg-white rounded-2xl border border-[#D9A6C3]/40 p-12 text-center space-y-4">
        <h2 className="text-xl font-bold text-[#301934]">{t('projNotFound')}</h2>
        <Link to="/projects" className="btn btn-sm bg-[#78436B] text-white border-none rounded-xl">
          {t('backToProjects')}
        </Link>
      </div>
    );
  }

  const { project, owner, members } = data;
  const emptySlots = Math.max(0, project.teamSize - project.memberIds.length);
  const isOwner = currentUser?.id === project.ownerId;
  const isMember = currentUser ? project.memberIds.includes(currentUser.id) : false;

  const existingRequest = currentUser
    ? (sentData?.requests ?? []).find((r) => r.projectId === project.id)
    : undefined;

  const matchPercent =
    currentUser && currentUser.skills.length > 0
      ? calculateMatch(currentUser.skills, project.requiredSkills)
      : null;

  const handleApply = async (e: SyntheticEvent) => {
    e.preventDefault();
    setFormError('');

    if (!currentUser) return;
    if (!whyJoin.trim() || !contribution.trim()) {
      setFormError(t('errAnswerBoth'));
      return;
    }

    try {
      await sendRequest({
        projectId: project.id,
        whyJoin: whyJoin.trim(),
        contribution: contribution.trim(),
      }).unwrap();

      setWhyJoin('');
      setContribution('');
      setIsApplyOpen(false);
    } catch (err) {
      setFormError(getApiErrorMessage(err, 'Müraciət göndərilmədi.'));
    }
  };

  const handleStatusChange = async (status: ProjectStatus) => {
    try {
      await updateProjectStatus({ id: project.id, status }).unwrap();
    } catch {
      // handled by RTK Query
    }
  };

  const handleDelete = async () => {
    try {
      await deleteProject(project.id).unwrap();
      navigate('/projects');
    } catch {
      // handled by RTK Query
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <Link
        to="/projects"
        className="inline-flex items-center gap-2 text-sm font-medium text-[#78436B] hover:text-[#301934]"
      >
        <ArrowLeft className="w-4 h-4" />
        {t('backAllProj')}
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-3xl border border-[#D9A6C3]/40 p-6 sm:p-8 shadow-xs space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#78436B]/10 text-[#78436B]">
                  {project.category}
                </span>
                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#FFF5FA] text-[#301934] border border-[#D9A6C3]/40">
                  {project.experienceLevel}
                </span>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-semibold ${
                    project.status === 'Open'
                      ? 'bg-emerald-50 text-emerald-700'
                      : project.status === 'In Progress'
                      ? 'bg-[#D9A6C3]/35 text-[#301934]'
                      : 'bg-slate-200 text-slate-700'
                  }`}
                >
                  {project.status}
                </span>
              </div>

              {matchPercent !== null && (
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-[#301934] text-[#D9A6C3]">
                  <Sparkles className="w-3.5 h-3.5" />
                  {matchPercent}% {t('matchLabel')}
                </span>
              )}
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#301934]">{project.title}</h1>
            <p className="text-slate-600 leading-relaxed">{project.description}</p>

            <div className="p-4 rounded-2xl bg-[#FFF5FA] border border-[#D9A6C3]/40 flex items-start gap-3">
              <Target className="w-5 h-5 text-[#78436B] mt-0.5 shrink-0" />
              <div>
                <p className="text-xs font-bold uppercase text-[#78436B]">{t('projGoalTitle')}</p>
                <p className="text-sm text-[#301934] font-medium mt-0.5">{project.goal}</p>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-bold text-[#301934] mb-2.5">{t('reqSkillsTitle')}</h3>
              <div className="flex flex-wrap gap-2">
                {project.requiredSkills.map((skill) => {
                  const isMatched =
                    currentUser?.skills.some((s) => s.toLowerCase() === skill.toLowerCase()) ??
                    false;
                  return <SkillTag key={skill} skill={skill} matched={isMatched} />;
                })}
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center gap-6 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-[#78436B]" />
                {t('createdAt')} {formatDate(project.createdAt)}
              </span>
              {project.deadline && (
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-[#D9A6C3]" />
                  {t('deadlineLabel')} {formatDate(project.deadline)}
                </span>
              )}
            </div>
          </div>

          <div className="bg-white rounded-3xl border border-[#D9A6C3]/40 p-6 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-[#301934] flex items-center gap-2">
                <Users className="w-5 h-5 text-[#78436B]" />
                {t('teamMembersTitle')} ({members.length}/{project.teamSize})
              </h2>
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-[#D9A6C3]/35 text-[#301934]">
                {emptySlots} {t('emptySlots')}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {members.map((member) => (
                <div
                  key={member.id}
                  className="p-3.5 rounded-2xl border border-[#D9A6C3]/40 space-y-2"
                >
                  <div className="flex items-center gap-3">
                    <Avatar src={member.avatar} name={member.fullName} size="sm" />
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#301934] truncate">
                        {member.fullName}{' '}
                        {member.id === project.ownerId && (
                          <span className="text-xs font-medium text-[#78436B]">{t('ownerTag')}</span>
                        )}
                      </p>
                      <p className="text-xs text-slate-500 truncate">
                        {member.skills.slice(0, 3).join(', ')}
                      </p>
                    </div>
                  </div>

                  {/* GitHub, LinkedIn və komanda üzvləri üçün telefon */}
                  <div className="flex flex-wrap items-center gap-3 pt-1 text-xs">
                    {member.githubUrl && (
                      <a
                        href={formatExternalUrl(member.githubUrl)}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-[#78436B] hover:underline font-medium"
                      >
                        <FolderGit2 className="w-3.5 h-3.5" />
                        GitHub
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                    {member.linkedinUrl && (
                      <a
                        href={formatExternalUrl(member.linkedinUrl)}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-[#301934] hover:underline font-medium"
                      >
                        <Globe className="w-3.5 h-3.5 text-[#78436B]" />
                        LinkedIn
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                    {isMember && member.id !== currentUser?.id && member.phone && (
                      <a
                        href={`tel:${member.phone.replace(/\s+/g, '')}`}
                        className="inline-flex items-center gap-1 text-emerald-700 font-semibold hover:underline"
                      >
                        <Phone className="w-3.5 h-3.5" />
                        {member.phone}
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white rounded-3xl border border-[#D9A6C3]/40 p-6 shadow-xs space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#78436B]">
              {t('projOwnerTitle')}
            </h3>
            {owner && (
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <Avatar src={owner.avatar} name={owner.fullName} size="md" />
                  <div>
                    <p className="font-bold text-[#301934]">{owner.fullName}</p>
                    <p className="text-xs text-slate-500">{owner.university || '-'}</p>
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  {owner.githubUrl && (
                    <a
                      href={formatExternalUrl(owner.githubUrl)}
                      target="_blank"
                      rel="noreferrer"
                      className="btn btn-xs bg-[#301934] hover:bg-[#78436B] text-white border-none rounded-lg w-full"
                    >
                      <FolderGit2 className="w-3.5 h-3.5" />
                      {t('viewGithub')}
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                  {owner.linkedinUrl && (
                    <a
                      href={formatExternalUrl(owner.linkedinUrl)}
                      target="_blank"
                      rel="noreferrer"
                      className="btn btn-xs btn-outline border-[#D9A6C3] text-[#301934] hover:bg-[#FFF5FA] rounded-lg w-full"
                    >
                      <Globe className="w-3.5 h-3.5 text-[#78436B]" />
                      {lang === 'az' ? 'LinkedIn Profili' : 'LinkedIn Profile'}
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>

                {isMember && !isOwner && (owner.phone || owner.email) && (
                  <div className="p-2.5 rounded-xl bg-[#FFF5FA] border border-[#D9A6C3]/40 text-xs space-y-1">
                    {owner.phone && (
                      <a
                        href={`tel:${owner.phone.replace(/\s+/g, '')}`}
                        className="flex items-center gap-1.5 font-semibold text-emerald-700 hover:underline"
                      >
                        <Phone className="w-3.5 h-3.5" />
                        {owner.phone}
                      </a>
                    )}
                    {owner.email && (
                      <a
                        href={`mailto:${owner.email}`}
                        className="flex items-center gap-1.5 text-slate-600 hover:underline"
                      >
                        <Mail className="w-3.5 h-3.5" />
                        {owner.email}
                      </a>
                    )}
                  </div>
                )}
              </div>
            )}

            <div className="pt-4 border-t border-slate-100">
              {!currentUser ? (
                <Link
                  to="/login"
                  className="btn w-full bg-[#78436B] hover:bg-[#5E3354] text-white border-none rounded-xl"
                >
                  {t('loginToApply')}
                </Link>
              ) : isOwner ? (
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-1">
                      {t('changeStatus')}
                    </label>
                    <select
                      value={project.status}
                      disabled={isUpdatingStatus}
                      onChange={(e) =>
                        void handleStatusChange(e.target.value as ProjectStatus)
                      }
                      className="select select-bordered select-sm w-full rounded-xl"
                    >
                      <option value="Open">Open</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Completed">Completed</option>
                    </select>
                  </div>
                  <Link
                    to="/requests"
                    className="btn btn-sm w-full bg-[#78436B] hover:bg-[#5E3354] text-white border-none rounded-xl"
                  >
                    {t('viewIncomingReq')}
                  </Link>
                  <button
                    type="button"
                    disabled={isDeleting}
                    onClick={() => void handleDelete()}
                    className="btn btn-sm btn-outline border-rose-300 text-rose-600 hover:bg-rose-50 w-full rounded-xl"
                  >
                    <Trash2 className="w-4 h-4" />
                    {t('deleteProj')}
                  </button>
                </div>
              ) : isMember ? (
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm font-semibold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  {t('alreadyMember')}
                </div>
              ) : existingRequest ? (
                <div className="p-3 rounded-xl bg-[#FFF5FA] border border-[#D9A6C3] text-[#301934] text-sm text-center">
                  {t('requestSentStatus')}{' '}
                  <strong className="uppercase text-[#78436B]">{existingRequest.status}</strong>
                </div>
              ) : emptySlots === 0 || project.status !== 'Open' ? (
                <button type="button" disabled className="btn w-full rounded-xl">
                  {t('teamFullOrClosed')}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setIsApplyOpen(true)}
                  className="btn w-full bg-[#78436B] hover:bg-[#5E3354] text-white border-none rounded-xl"
                >
                  <Send className="w-4 h-4" />
                  {t('applyToJoinBtn')}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      <Modal
        isOpen={isApplyOpen}
        onClose={() => setIsApplyOpen(false)}
        title={`"${project.title}" ${t('applyModalTitle')}`}
      >
        <form onSubmit={handleApply} className="space-y-4">
          {formError && (
            <div className="p-3 rounded-xl bg-rose-50 text-rose-700 text-xs">{formError}</div>
          )}

          <div>
            <label className="block text-sm font-semibold text-[#301934] mb-1">
              {t('whyJoinQ')}
            </label>
            <textarea
              rows={3}
              value={whyJoin}
              onChange={(e) => setWhyJoin(e.target.value)}
              className="textarea textarea-bordered w-full rounded-xl"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-[#301934] mb-1">
              {t('contributionQ')}
            </label>
            <textarea
              rows={3}
              value={contribution}
              onChange={(e) => setContribution(e.target.value)}
              className="textarea textarea-bordered w-full rounded-xl"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setIsApplyOpen(false)}
              className="btn btn-sm btn-ghost rounded-xl"
            >
              {t('cancelBtn')}
            </button>
            <button
              type="submit"
              disabled={isSending}
              className="btn btn-sm bg-[#78436B] hover:bg-[#5E3354] text-white border-none rounded-xl"
            >
              {isSending ? (
                <span className="loading loading-spinner loading-xs" />
              ) : (
                <Send className="w-3.5 h-3.5" />
              )}
              {t('sendAppBtn')}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}