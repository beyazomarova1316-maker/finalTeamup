import { Link } from 'react-router-dom';
import { Users, Calendar, ArrowRight, Sparkles } from 'lucide-react';
import type { Project, ProjectOwnerSummary, User } from '../types';
import { calculateMatch, formatDate } from '../utils/helpers';
import { useTranslation } from '../hooks/useTranslation';
import SkillTag from './SkillTag';

interface ProjectCardProps {
  project: Project;
  owner?: User | ProjectOwnerSummary;
  currentUser?: User | null;
}

export default function ProjectCard({ project, owner, currentUser }: ProjectCardProps) {
  const { t } = useTranslation();

  const matchPercent =
    currentUser && currentUser.skills.length > 0
      ? calculateMatch(currentUser.skills, project.requiredSkills)
      : null;

  const statusStyles: Record<Project['status'], string> = {
    Open: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    'In Progress': 'bg-[#D9A6C3]/35 text-[#301934] border-[#D9A6C3]',
    Completed: 'bg-slate-100 text-slate-600 border-slate-200',
  };

  return (
    <div className="bg-white rounded-2xl border border-[#D9A6C3]/40 p-6 shadow-xs hover:shadow-md hover:border-[#78436B]/60 transition-all flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between gap-2 mb-3 flex-wrap">
          <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-[#78436B]/10 text-[#78436B]">
            {project.category}
          </span>
          <div className="flex items-center gap-2">
            {matchPercent !== null && (
              <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-[#301934] text-[#D9A6C3]">
                <Sparkles className="w-3 h-3" />
                {matchPercent}% {t('matchPercent')}
              </span>
            )}
            <span
              className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${
                statusStyles[project.status]
              }`}
            >
              {project.status}
            </span>
          </div>
        </div>

        <h3 className="text-lg font-bold text-[#301934] mb-2 line-clamp-1">{project.title}</h3>
        <p className="text-sm text-slate-600 mb-4 line-clamp-2">{project.description}</p>

        <div className="flex flex-wrap gap-1.5 mb-5">
          {project.requiredSkills.slice(0, 4).map((skill) => {
            const isMatched =
              currentUser?.skills.some((s) => s.toLowerCase() === skill.toLowerCase()) ??
              false;
            return <SkillTag key={skill} skill={skill} matched={isMatched} />;
          })}
          {project.requiredSkills.length > 4 && (
            <span className="text-xs text-slate-500 px-2 py-1">
              +{project.requiredSkills.length - 4}
            </span>
          )}
        </div>
      </div>

      <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
        <div className="text-xs text-slate-500 space-y-1">
          <div className="font-medium text-[#301934]">
            {t('ownerLabel')} {owner?.fullName ?? t('unknown')}
          </div>
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1">
              <Users className="w-3.5 h-3.5 text-[#78436B]" />
              {project.memberIds.length}/{project.teamSize} {t('members')}
            </span>
            {project.deadline && (
              <span className="inline-flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                {formatDate(project.deadline)}
              </span>
            )}
          </div>
        </div>

        <Link
          to={`/projects/${project.id}`}
          className="btn btn-sm bg-[#78436B] hover:bg-[#5E3354] text-white border-none rounded-xl"
        >
          {t('detailsBtn')}
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}