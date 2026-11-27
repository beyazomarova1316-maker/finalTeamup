export function calculateMatch(userSkills: string[], requiredSkills: string[]): number {
  if (!requiredSkills.length || !userSkills.length) return 0;

  const normalizedUserSkills = userSkills.map((s) => s.toLowerCase());
  const matched = requiredSkills.filter((skill) =>
    normalizedUserSkills.includes(skill.toLowerCase())
  );

  return Math.round((matched.length / requiredSkills.length) * 100);
}

export function formatDate(isoString: string): string {
  return new Date(isoString).toLocaleDateString('az-AZ', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function getInitials(name: string): string {
  return name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

export function formatExternalUrl(url?: string): string {
  if (!url) return '';
  const trimmed = url.trim();
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) return trimmed;
  return `https://${trimmed}`;
}

export function getApiErrorMessage(err: unknown, fallback: string): string {
  if (typeof err === 'object' && err !== null) {
    const maybeFetchErr = err as {
      data?: { message?: string };
      error?: string;
      message?: string;
    };
    if (maybeFetchErr.data?.message) {
      return maybeFetchErr.data.message;
    }
    if (maybeFetchErr.message) {
      return maybeFetchErr.message;
    }
  }
  return fallback;
}
