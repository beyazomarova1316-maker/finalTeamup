import { X } from 'lucide-react';

interface SkillTagProps {
  skill: string;
  matched?: boolean;
  active?: boolean;
  onClick?: () => void;
  onRemove?: () => void;
}

export default function SkillTag({
  skill,
  matched = false,
  active = false,
  onClick,
  onRemove,
}: SkillTagProps) {
  const baseClass =
    'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium transition-all';

  let colorClass = 'bg-[#FFF5FA] text-[#301934] border border-[#D9A6C3]/60';
  if (matched) {
    colorClass = 'bg-emerald-50 text-emerald-700 border border-emerald-200';
  } else if (active) {
    colorClass = 'bg-[#78436B] text-white border border-[#78436B] shadow-xs';
  } else if (onClick) {
    colorClass =
      'bg-white text-[#301934] border border-[#D9A6C3] hover:border-[#78436B] hover:bg-[#FFF5FA] cursor-pointer';
  }

  return (
    <span onClick={onClick} className={`${baseClass} ${colorClass}`}>
      {skill}
      {onRemove && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onRemove();
          }}
          className="hover:text-rose-500 cursor-pointer"
          aria-label={`Sil ${skill}`}
        >
          <X className="w-3 h-3" />
        </button>
      )}
    </span>
  );
}