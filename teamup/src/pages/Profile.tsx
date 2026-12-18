import { useState } from 'react';
import type { ChangeEvent, SyntheticEvent } from 'react';
import {
  Edit3,
  Save,
  GraduationCap,
  Award,
  FolderKanban,
  CheckCircle2,
  Phone,
  FolderGit2,
  ExternalLink,
  Globe,
  AlertCircle,
  Camera,
  Trash2,
} from 'lucide-react';
import { useAppSelector } from '../store/store';
import {
  useGetProjectsQuery,
  useUpdateProfileMutation,
} from '../store/apiSlice';
import { INTEREST_OPTIONS, SKILL_CATEGORIES } from '../constants/options';
import type { ExperienceLevel } from '../types';
import {
  compressAvatarImage,
  formatExternalUrl,
  getApiErrorMessage,
} from '../utils/helpers';
import { useTranslation } from '../hooks/useTranslation';
import SkillTag from '../components/SkillTag';
import ProjectCard from '../components/ProjectCard';
import Avatar from '../components/Avatar';

export default function Profile() {
  const { t, lang } = useTranslation();
  const currentUser = useAppSelector((state) => state.teamup.user);
  const { data: projectsData } = useGetProjectsQuery();
  const [updateProfile, { isLoading: isSaving }] = useUpdateProfileMutation();

  const [isEditing, setIsEditing] = useState(false);
  const [savedMsg, setSavedMsg] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const [fullName, setFullName] = useState(currentUser?.fullName ?? '');
  const [avatar, setAvatar] = useState(currentUser?.avatar ?? '');
  const [university, setUniversity] = useState(currentUser?.university ?? '');
  const [major, setMajor] = useState(currentUser?.major ?? '');
  const [phone, setPhone] = useState(currentUser?.phone ?? '');
  const [githubUrl, setGithubUrl] = useState(currentUser?.githubUrl ?? '');
  const [linkedinUrl, setLinkedinUrl] = useState(currentUser?.linkedinUrl ?? '');
  const [about, setAbout] = useState(currentUser?.about ?? '');
  const [skills, setSkills] = useState<string[]>(currentUser?.skills ?? []);
  const [interests, setInterests] = useState<string[]>(currentUser?.interests ?? []);
  const [experience, setExperience] = useState<ExperienceLevel>(
    currentUser?.experience ?? 'Beginner'
  );

  if (!currentUser) return null;

  const handleToggleEdit = () => {
    if (!isEditing) {
      setFullName(currentUser.fullName ?? '');
      setAvatar(currentUser.avatar ?? '');
      setUniversity(currentUser.university ?? '');
      setMajor(currentUser.major ?? '');
      setPhone(currentUser.phone ?? '');
      setGithubUrl(currentUser.githubUrl ?? '');
      setLinkedinUrl(currentUser.linkedinUrl ?? '');
      setAbout(currentUser.about ?? '');
      setSkills(currentUser.skills ?? []);
      setInterests(currentUser.interests ?? []);
      setExperience(currentUser.experience ?? 'Beginner');
    }
    setIsEditing(!isEditing);
  };

  const handlePhotoChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg('');
    try {
      const compressed = await compressAvatarImage(file);
      setAvatar(compressed);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Şəkil yüklənmədi.');
    }
  };

  const projects = projectsData?.projects ?? [];
  const myProjects = projects.filter((p) => p.memberIds.includes(currentUser.id));

  const toggleItem = (list: string[], setList: (v: string[]) => void, item: string) => {
    setList(list.includes(item) ? list.filter((i) => i !== item) : [...list, item]);
  };

  const handleSave = async (e: SyntheticEvent) => {
    e.preventDefault();
    setErrorMsg('');

    try {
      await updateProfile({
        fullName: fullName.trim() || currentUser.fullName,
        avatar: avatar || '',
        university: university.trim(),
        major: major.trim(),
        phone: phone.trim(),
        githubUrl: githubUrl.trim(),
        linkedinUrl: linkedinUrl.trim(),
        about: about.trim(),
        skills,
        interests,
        experience,
      }).unwrap();

      setIsEditing(false);
      setSavedMsg(true);
      setTimeout(() => setSavedMsg(false), 3000);
    } catch (err) {
      setErrorMsg(getApiErrorMessage(err, 'Profil yenilənmədi.'));
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {savedMsg && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          {t('profileUpdated')}
        </div>
      )}

      {errorMsg && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-sm flex items-center gap-2">
          <AlertCircle className="w-4 h-4" />
          {errorMsg}
        </div>
      )}

      <div className="bg-white rounded-3xl border border-[#D9A6C3]/40 p-6 sm:p-8 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-4">
            <Avatar
              src={isEditing ? avatar : currentUser.avatar}
              name={currentUser.fullName}
              size="xl"
            />
            <div>
              <h1 className="text-2xl font-extrabold text-[#301934]">{currentUser.fullName}</h1>
              <p className="text-sm text-[#78436B]">{currentUser.email}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleToggleEdit}
            className="btn btn-sm bg-[#78436B] hover:bg-[#5E3354] text-white border-none rounded-xl"
          >
            <Edit3 className="w-4 h-4" />
            {isEditing ? t('cancelEditBtn') : t('editProfileBtn')}
          </button>
        </div>

        {!isEditing ? (
          <div className="space-y-5">
            <div className="flex flex-wrap gap-4 text-sm text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <GraduationCap className="w-4 h-4 text-[#78436B]" />
                {currentUser.university || t('noUni')} — {currentUser.major || t('noMajorShort')}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Award className="w-4 h-4 text-[#78436B]" />
                {currentUser.experience}
              </span>
              {currentUser.phone && (
                <span className="inline-flex items-center gap-1.5">
                  <Phone className="w-4 h-4 text-[#78436B]" />
                  {currentUser.phone}
                </span>
              )}
            </div>

            <div className="flex flex-wrap gap-3">
              {currentUser.githubUrl && (
                <a
                  href={formatExternalUrl(currentUser.githubUrl)}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-xs bg-[#301934] hover:bg-[#78436B] text-white border-none rounded-lg"
                >
                  <FolderGit2 className="w-3.5 h-3.5" />
                  {t('viewGithub')}
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
              {currentUser.linkedinUrl && (
                <a
                  href={formatExternalUrl(currentUser.linkedinUrl)}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-xs btn-outline border-[#D9A6C3] text-[#301934] rounded-lg"
                >
                  <Globe className="w-3.5 h-3.5" />
                  LinkedIn / Portfolio
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>

            <p className="text-slate-700 bg-[#FFF5FA] p-4 rounded-2xl border border-[#D9A6C3]/30 text-sm">
              {currentUser.about || t('emptyAbout')}
            </p>

            <div>
              <h3 className="text-xs font-bold uppercase text-[#78436B] mb-2">{t('skillsLabel')}</h3>
              <div className="flex flex-wrap gap-2">
                {currentUser.skills.map((skill) => (
                  <SkillTag key={skill} skill={skill} />
                ))}
              </div>
            </div>

            {currentUser.interests.length > 0 && (
              <div>
                <h3 className="text-xs font-bold uppercase text-[#78436B] mb-2">
                  {t('interestsLabel')}
                </h3>
                <div className="flex flex-wrap gap-2">
                  {currentUser.interests.map((interest) => (
                    <span
                      key={interest}
                      className="text-xs px-3 py-1 rounded-full bg-slate-100 text-[#301934]"
                    >
                      {interest}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <form onSubmit={handleSave} className="space-y-5">
            <div className="flex flex-wrap items-center gap-3 p-3.5 rounded-2xl bg-[#FFF5FA] border border-[#D9A6C3]/40">
              <label className="btn btn-xs bg-[#78436B] hover:bg-[#5E3354] text-white border-none rounded-lg cursor-pointer">
                <Camera className="w-3.5 h-3.5" />
                {lang === 'az' ? 'Profil şəkli yüklə' : 'Upload photo'}
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => void handlePhotoChange(e)}
                  className="hidden"
                />
              </label>
              {avatar && (
                <button
                  type="button"
                  onClick={() => setAvatar('')}
                  className="btn btn-xs btn-outline border-rose-300 text-rose-600 rounded-lg"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  {lang === 'az' ? 'Şəkli sil' : 'Remove photo'}
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-[#301934] mb-1">
                  {t('fullName')}
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="input input-bordered w-full rounded-xl"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#301934] mb-1">
                  {t('university')}
                </label>
                <input
                  type="text"
                  value={university}
                  onChange={(e) => setUniversity(e.target.value)}
                  className="input input-bordered w-full rounded-xl"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#301934] mb-1">{t('major')}</label>
                <input
                  type="text"
                  value={major}
                  onChange={(e) => setMajor(e.target.value)}
                  className="input input-bordered w-full rounded-xl"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#301934] mb-1">
                  {t('reqLevel')}
                </label>
                <select
                  value={experience}
                  onChange={(e) => setExperience(e.target.value as ExperienceLevel)}
                  className="select select-bordered w-full rounded-xl"
                >
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-[#301934] mb-1">
                  {t('phoneLabel')}
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+994 50 123 45 67"
                  className="input input-bordered w-full rounded-xl"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#301934] mb-1">
                  {t('githubLabel')}
                </label>
                <input
                  type="text"
                  value={githubUrl}
                  onChange={(e) => setGithubUrl(e.target.value)}
                  placeholder="https://github.com/..."
                  className="input input-bordered w-full rounded-xl"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-[#301934] mb-1">
                {t('linkedinLabel')}
              </label>
              <input
                type="text"
                value={linkedinUrl}
                onChange={(e) => setLinkedinUrl(e.target.value)}
                placeholder="https://linkedin.com/in/..."
                className="input input-bordered w-full rounded-xl"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#301934] mb-1">{t('aboutMe')}</label>
              <textarea
                rows={3}
                value={about}
                onChange={(e) => setAbout(e.target.value)}
                className="textarea textarea-bordered w-full rounded-xl"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#301934] mb-2">
                {t('skillsLabel')}
              </label>
              <div className="bg-[#FFF5FA] p-4 rounded-2xl border border-[#D9A6C3]/40 space-y-2">
                {Object.values(SKILL_CATEGORIES)
                  .flat()
                  .map((skill) => (
                    <span key={skill} className="inline-block mr-1.5 mb-1.5">
                      <SkillTag
                        skill={skill}
                        active={skills.includes(skill)}
                        onClick={() => toggleItem(skills, setSkills, skill)}
                      />
                    </span>
                  ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-[#301934] mb-2">
                {t('interestsLabel')}
              </label>
              <div className="flex flex-wrap gap-1.5">
                {INTEREST_OPTIONS.map((i) => (
                  <SkillTag
                    key={i}
                    skill={i}
                    active={interests.includes(i)}
                    onClick={() => toggleItem(interests, setInterests, i)}
                  />
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={isSaving}
              className="btn bg-[#78436B] hover:bg-[#5E3354] text-white border-none rounded-xl"
            >
              {isSaving ? (
                <span className="loading loading-spinner loading-xs" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              {t('saveChangesBtn')}
            </button>
          </form>
        )}
      </div>

      <div>
        <h2 className="text-xl font-bold text-[#301934] mb-4 flex items-center gap-2">
          <FolderKanban className="w-5 h-5 text-[#78436B]" />
          {t('myProjectsList')} ({myProjects.length})
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {myProjects.map((proj) => (
            <ProjectCard
              key={proj.id}
              project={proj}
              owner={proj.owner}
              currentUser={currentUser}
            />
          ))}
        </div>
      </div>
    </div>
  );
}