import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Inbox,
  Send,
  Check,
  X,
  Trash2,
  Eye,
  FolderGit2,
  ExternalLink,
  Phone,
  Mail,
  AlertCircle,
  Globe,
} from 'lucide-react';
import {
  useCancelRequestMutation,
  useGetReceivedRequestsQuery,
  useGetSentRequestsQuery,
  useRespondToRequestMutation,
} from '../store/apiSlice';
import type { User } from '../types';
import {
  formatDate,
  formatExternalUrl,
  getApiErrorMessage,
} from '../utils/helpers';
import { useTranslation } from '../hooks/useTranslation';
import Modal from '../components/Modal';
import SkillTag from '../components/SkillTag';
import Avatar from '../components/Avatar';

export default function Requests() {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState<'received' | 'sent'>('received');
  const [viewApplicant, setViewApplicant] = useState<User | null>(null);
  const [actionError, setActionError] = useState('');

  const { data: receivedData, isLoading: loadingReceived } =
    useGetReceivedRequestsQuery();
  const { data: sentData, isLoading: loadingSent } = useGetSentRequestsQuery();
  const [respondToRequest, { isLoading: isResponding }] =
    useRespondToRequestMutation();
  const [cancelRequest, { isLoading: isCancelling }] =
    useCancelRequestMutation();

  const receivedRequests = receivedData?.requests ?? [];
  const sentRequests = sentData?.requests ?? [];

  const handleRespond = async (id: string, status: 'Accepted' | 'Rejected') => {
    setActionError('');
    try {
      await respondToRequest({ id, status }).unwrap();
    } catch (err) {
      setActionError(getApiErrorMessage(err, 'Əməliyyat yerinə yetirilmədi.'));
    }
  };

  const handleCancel = async (id: string) => {
    setActionError('');
    try {
      await cancelRequest(id).unwrap();
    } catch (err) {
      setActionError(getApiErrorMessage(err, 'Müraciət ləğv edilmədi.'));
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#301934]">{t('requestsTitle')}</h1>
        <p className="text-sm text-[#78436B] mt-1">{t('requestsSub')}</p>
      </div>

      {actionError && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-sm flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{actionError}</span>
        </div>
      )}

      <div className="flex gap-2 bg-white p-1.5 rounded-2xl border border-[#D9A6C3]/40 w-fit">
        <button
          type="button"
          onClick={() => setActiveTab('received')}
          className={`btn btn-sm rounded-xl border-none ${
            activeTab === 'received'
              ? 'bg-[#78436B] text-white'
              : 'bg-transparent text-[#301934] hover:bg-[#FFF5FA]'
          }`}
        >
          <Inbox className="w-4 h-4" />
          {t('tabReceived')} ({receivedRequests.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('sent')}
          className={`btn btn-sm rounded-xl border-none ${
            activeTab === 'sent'
              ? 'bg-[#78436B] text-white'
              : 'bg-transparent text-[#301934] hover:bg-[#FFF5FA]'
          }`}
        >
          <Send className="w-4 h-4" />
          {t('tabSent')} ({sentRequests.length})
        </button>
      </div>

      {activeTab === 'received' && (
        <div className="space-y-4">
          {loadingReceived ? (
            <div className="bg-white rounded-2xl border border-[#D9A6C3]/40 p-10 flex justify-center">
              <span className="loading loading-spinner loading-md text-[#78436B]" />
            </div>
          ) : receivedRequests.length === 0 ? (
            <div className="bg-white rounded-2xl border border-[#D9A6C3]/40 p-10 text-center text-slate-500 text-sm">
              {t('noReceivedReq')}
            </div>
          ) : (
            receivedRequests.map((req) => {
              const { applicant, project } = req;
              if (!applicant || !project) return null;

              return (
                <div
                  key={req.id}
                  className="bg-white rounded-2xl border border-[#D9A6C3]/40 p-6 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-5"
                >
                  <div className="space-y-3 flex-1">
                    <div className="flex flex-wrap items-center gap-3">
                      <Avatar src={applicant.avatar} name={applicant.fullName} size="sm" />
                      <div>
                        <p className="font-bold text-[#301934]">{applicant.fullName}</p>
                        <p className="text-xs text-[#78436B]">
                          {t('projectLabel')} <strong>{project.title}</strong> •{' '}
                          {formatDate(req.createdAt)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setViewApplicant(applicant)}
                        className="btn btn-xs btn-ghost text-[#78436B]"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        {t('viewProfileLink')}
                      </button>

                      {applicant.githubUrl && (
                        <a
                          href={formatExternalUrl(applicant.githubUrl)}
                          target="_blank"
                          rel="noreferrer"
                          className="btn btn-xs bg-[#301934] hover:bg-[#78436B] text-white border-none rounded-lg"
                        >
                          <FolderGit2 className="w-3.5 h-3.5" />
                          GitHub
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}

                      {applicant.linkedinUrl && (
                        <a
                          href={formatExternalUrl(applicant.linkedinUrl)}
                          target="_blank"
                          rel="noreferrer"
                          className="btn btn-xs btn-outline border-[#D9A6C3] text-[#301934] hover:bg-[#FFF5FA] rounded-lg"
                        >
                          <Globe className="w-3.5 h-3.5 text-[#78436B]" />
                          LinkedIn
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {applicant.skills.map((s) => (
                        <SkillTag key={s} skill={s} />
                      ))}
                    </div>

                    <div className="bg-[#FFF5FA] p-3.5 rounded-xl border border-[#D9A6C3]/30 text-xs text-slate-700 space-y-1">
                      <p>
                        <strong>{t('reasonLabel')}</strong> {req.whyJoin}
                      </p>
                      <p>
                        <strong>{t('contribLabel')}</strong> {req.contribution}
                      </p>
                    </div>

                    {req.status === 'Accepted' && (applicant.phone || applicant.email) && (
                      <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 flex flex-wrap items-center gap-4 text-xs text-emerald-800">
                        <span className="font-bold">{t('contactInfo')}:</span>
                        {applicant.phone && (
                          <a
                            href={`tel:${applicant.phone.replace(/\s+/g, '')}`}
                            className="inline-flex items-center gap-1.5 font-semibold hover:underline"
                          >
                            <Phone className="w-3.5 h-3.5" />
                            {applicant.phone}
                          </a>
                        )}
                        {applicant.email && (
                          <a
                            href={`mailto:${applicant.email}`}
                            className="inline-flex items-center gap-1.5 hover:underline"
                          >
                            <Mail className="w-3.5 h-3.5" />
                            {applicant.email}
                          </a>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {req.status === 'Pending' ? (
                      <>
                        <button
                          type="button"
                          disabled={isResponding}
                          onClick={() => void handleRespond(req.id, 'Accepted')}
                          className="btn btn-sm bg-emerald-600 hover:bg-emerald-700 text-white border-none rounded-xl"
                        >
                          <Check className="w-4 h-4" />
                          {t('acceptBtn')}
                        </button>
                        <button
                          type="button"
                          disabled={isResponding}
                          onClick={() => void handleRespond(req.id, 'Rejected')}
                          className="btn btn-sm btn-outline border-rose-300 text-rose-600 hover:bg-rose-50 rounded-xl"
                        >
                          <X className="w-4 h-4" />
                          {t('rejectBtn')}
                        </button>
                      </>
                    ) : (
                      <span
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold ${
                          req.status === 'Accepted'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-rose-50 text-rose-700 border border-rose-200'
                        }`}
                      >
                        {req.status === 'Accepted' ? t('acceptedLabel') : t('rejectedLabel')}
                      </span>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {activeTab === 'sent' && (
        <div className="space-y-4">
          {loadingSent ? (
            <div className="bg-white rounded-2xl border border-[#D9A6C3]/40 p-10 flex justify-center">
              <span className="loading loading-spinner loading-md text-[#78436B]" />
            </div>
          ) : sentRequests.length === 0 ? (
            <div className="bg-white rounded-2xl border border-[#D9A6C3]/40 p-10 text-center text-slate-500 text-sm">
              {t('noSentReq')}
            </div>
          ) : (
            sentRequests.map((req) => {
              const { project, owner } = req;
              if (!project) return null;

              return (
                <div
                  key={req.id}
                  className="bg-white rounded-2xl border border-[#D9A6C3]/40 p-5 shadow-xs space-y-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <Link
                        to={`/projects/${project.id}`}
                        className="font-bold text-[#301934] hover:text-[#78436B]"
                      >
                        {project.title}
                      </Link>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {t('sentAt')} {formatDate(req.createdAt)}
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          req.status === 'Accepted'
                            ? 'bg-emerald-50 text-emerald-700'
                            : req.status === 'Rejected'
                            ? 'bg-rose-50 text-rose-700'
                            : 'bg-[#D9A6C3]/35 text-[#301934]'
                        }`}
                      >
                        {req.status}
                      </span>

                      {req.status === 'Pending' && (
                        <button
                          type="button"
                          disabled={isCancelling}
                          onClick={() => void handleCancel(req.id)}
                          className="btn btn-xs btn-outline border-rose-300 text-rose-600 hover:bg-rose-50 rounded-lg"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          {t('cancelReqBtn')}
                        </button>
                      )}
                    </div>
                  </div>

                  {req.status === 'Accepted' && owner && (owner.phone || owner.email) && (
                    <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 flex flex-wrap items-center gap-4 text-xs text-emerald-800">
                      <span className="font-bold">{t('ownerContactLabel')}</span>
                      {owner.phone && (
                        <a
                          href={`tel:${owner.phone.replace(/\s+/g, '')}`}
                          className="inline-flex items-center gap-1.5 font-semibold hover:underline"
                        >
                          <Phone className="w-3.5 h-3.5" />
                          {owner.phone}
                        </a>
                      )}
                      {owner.email && (
                        <a
                          href={`mailto:${owner.email}`}
                          className="inline-flex items-center gap-1.5 hover:underline"
                        >
                          <Mail className="w-3.5 h-3.5" />
                          {owner.email}
                        </a>
                      )}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}

      <Modal
        isOpen={Boolean(viewApplicant)}
        onClose={() => setViewApplicant(null)}
        title={viewApplicant?.fullName ?? 'Profil'}
      >
        {viewApplicant && (
          <div className="space-y-4 text-sm">
            <div className="flex items-center gap-3">
              <Avatar src={viewApplicant.avatar} name={viewApplicant.fullName} size="md" />
              <p className="text-[#78436B] font-medium">
                {viewApplicant.university} • {viewApplicant.major} ({viewApplicant.experience})
              </p>
            </div>
            <p className="text-slate-600">{viewApplicant.about}</p>
            <div className="flex flex-wrap gap-2">
              {viewApplicant.githubUrl && (
                <a
                  href={formatExternalUrl(viewApplicant.githubUrl)}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-sm bg-[#301934] hover:bg-[#78436B] text-white border-none rounded-xl flex-1"
                >
                  <FolderGit2 className="w-4 h-4" />
                  {t('viewGithub')}
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
              {viewApplicant.linkedinUrl && (
                <a
                  href={formatExternalUrl(viewApplicant.linkedinUrl)}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-sm btn-outline border-[#D9A6C3] text-[#301934] hover:bg-[#FFF5FA] rounded-xl flex-1"
                >
                  <Globe className="w-4 h-4 text-[#78436B]" />
                  LinkedIn
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
            <div className="flex flex-wrap gap-1.5 pt-2">
              {viewApplicant.skills.map((s) => (
                <SkillTag key={s} skill={s} />
              ))}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}