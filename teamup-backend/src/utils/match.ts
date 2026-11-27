export function calculateMatch(userSkills: string[], requiredSkills: string[]): number {
  if (!requiredSkills.length || !userSkills.length) return 0;

  const normalizedUserSkills = new Set(userSkills.map((s) => s.toLowerCase()));
  const matched = requiredSkills.filter((skill) =>
    normalizedUserSkills.has(skill.toLowerCase())
  );

  return Math.round((matched.length / requiredSkills.length) * 100);
}
