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

export function compressAvatarImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('Yalnız şəkil faylı seçin.'));
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    const img = new Image();

    img.onload = () => {
      const targetSize = 240;
      const canvas = document.createElement('canvas');
      canvas.width = targetSize;
      canvas.height = targetSize;

      const ctx = canvas.getContext('2d');
      if (!ctx) {
        URL.revokeObjectURL(objectUrl);
        reject(new Error('Şəkil emal edilə bilmədi.'));
        return;
      }

      const minSide = Math.min(img.width, img.height);
      const sx = (img.width - minSide) / 2;
      const sy = (img.height - minSide) / 2;

      ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, targetSize, targetSize);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
      URL.revokeObjectURL(objectUrl);
      resolve(dataUrl);
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Şəkil oxunmadı.'));
    };

    img.src = objectUrl;
  });
}
