import { User } from 'lucide-react';

interface AvatarProps {
  src?: string | null;
  name: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  variant?: 'dark' | 'sidebar';
}

export default function Avatar({
  src,
  name,
  size = 'md',
  variant = 'dark',
}: AvatarProps) {
  const sizeClasses: Record<NonNullable<AvatarProps['size']>, string> = {
    xs: 'w-9 h-9 rounded-full',
    sm: 'w-10 h-10 rounded-full',
    md: 'w-12 h-12 rounded-full',
    lg: 'w-14 h-14 rounded-full',
    xl: 'w-20 h-20 rounded-full',
  };

  const iconSizes: Record<NonNullable<AvatarProps['size']>, string> = {
    xs: 'w-5 h-5',
    sm: 'w-5 h-5',
    md: 'w-6 h-6',
    lg: 'w-7 h-7',
    xl: 'w-10 h-10',
  };

  const bgClass =
    variant === 'sidebar'
      ? 'bg-[#78436B] text-[#FFF5FA] border border-[#D9A6C3]/30'
      : 'bg-[#301934] text-[#D9A6C3] border border-[#D9A6C3]/40';

  return (
    <div
      className={`${sizeClasses[size]} ${bgClass} overflow-hidden flex items-center justify-center shrink-0`}
    >
      {src ? (
        <img src={src} alt={name} className="w-full h-full object-cover" />
      ) : (
        <User className={iconSizes[size]} />
      )}
    </div>
  );
}