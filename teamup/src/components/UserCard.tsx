import { GraduationCap, UserPlus, Eye } from 'lucide-react';
import type { User } from '../types';
import { getInitials } from '../utils/helpers';
import { useTranslation } from '../hooks/useTranslation';
import SkillTag from './SkillTag';

interface UserCardProps {
  user: User;
  onViewProfile: (user: User) => void;
  onInvite?: (user: User) => void;
  showInvite?: boolean;
}

export default function UserCard({
  user,
  onViewProfile,
  onInvite,
  showInvite = true,
}: UserCardProps) {
  const { t } = useTranslation();

  return (
    <div className="bg-white rounded-2xl border border-[#D9A6C3]/40 p-6 shadow-xs hover:shadow-md hover:border-[#78436B]/60 transition-all flex flex-col justify-between">
      <div>
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-[#301934] text-[#D9A6C3] font-bold flex items-center justify-center shrink-0">
              {getInitials(user.fullName)}
            </div>
            <div>
              <h3 className="font-bold text-[#301934]">{user.fullName}</h3>
              <p className="text-xs text-[#78436B]">{user.major || t('noMajor')}</p>
            </div>
          </div>
          <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-[#FFF5FA] text-[#78436B] border border-[#D9A6C3]">
            {user.experience}
          </span>
        </div>

        {user.university && (
          <div className="flex items-center gap-1.5 text-xs text-slate-600 mb-3">
            <GraduationCap className="w-4 h-4 text-[#78436B]" />
            <span>{user.university}</span>
          </div>
        )}

        <p className="text-sm text-slate-600 mb-4 line-clamp-2">
          {user.about || t('noAbout')}
        </p>

        <div className="flex flex-wrap gap-1.5 mb-5">
          {user.skills.slice(0, 5).map((skill) => (
            <SkillTag key={skill} skill={skill} />
          ))}
          {user.skills.length > 5 && (
            <span className="text-xs text-slate-500 px-1.5 py-1">
              +{user.skills.length - 5}
            </span>
          )}
        </div>
      </div>

      <div className="pt-4 border-t border-slate-100 flex items-center gap-2">
        <button
          type="button"
          onClick={() => onViewProfile(user)}
          className="btn btn-sm btn-outline border-[#D9A6C3] text-[#301934] hover:bg-[#FFF5FA] flex-1 rounded-xl"
        >
          <Eye className="w-4 h-4" />
          {t('viewProfileBtn')}
        </button>
        {showInvite && onInvite && (
          <button
            type="button"
            onClick={() => onInvite(user)}
            className="btn btn-sm bg-[#78436B] hover:bg-[#5E3354] text-white border-none flex-1 rounded-xl"
          >
            <UserPlus className="w-4 h-4" />
            {t('inviteBtn')}
          </button>
        )}
      </div>
    </div>
  );
}