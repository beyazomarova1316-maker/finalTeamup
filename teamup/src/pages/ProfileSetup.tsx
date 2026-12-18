import { useState } from 'react';
import type { ChangeEvent, SyntheticEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  GraduationCap,
  Sparkles,
  Heart,
  Award,
  AlertCircle,
  Phone,
  FolderGit2,
  Globe,
  Camera,
  Trash2,
} from 'lucide-react';
import { useAppSelector } from '../store/store';
import { useUpdateProfileMutation } from '../store/apiSlice';
import { INTEREST_OPTIONS, SKILL_CATEGORIES } from '../constants/options';
import type { ExperienceLevel } from '../types';
import { useTranslation } from '../hooks/useTranslation';
import { compressAvatarImage, getApiErrorMessage } from '../utils/helpers';
import SkillTag from '../components/SkillTag';
import Avatar from '../components/Avatar';

export default function ProfileSetup() {
  const { t, lang } = useTranslation();
  const navigate = useNavigate();
  const currentUser = useAppSelector((state) => state.teamup.user);
  const [updateProfile, { isLoading }] = useUpdateProfileMutation();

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
  const [error, setError] = useState('');

  const handlePhotoChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    try {
      const compressed = await compressAvatarImage(file);
      setAvatar(compressed);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Şəkil yüklənmədi.');
    }
  };

  const toggleItem = (list: string[], setList: (v: string[]) => void, item: string) => {
    setList(list.includes(item) ? list.filter((i) => i !== item) : [...list, item]);
  };

  const handleSubmit = async (e: SyntheticEvent) => {
    e.preventDefault();
    setError('');

    if (!currentUser) return;
    if (!fullName.trim() || !university.trim() || !major.trim()) {
      setError(t('errSetupInfo'));
      return;
    }
    if (skills.length === 0) {
      setError(t('errSetupSkill'));
      return;
    }

    try {
      await updateProfile({
        fullName: fullName.trim(),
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

      navigate('/dashboard');
    } catch (err) {
      setError(getApiErrorMessage(err, 'Profil yadda saxlanılmadı.'));
    }
  };

  return (
    <div className="min-h-screen bg-[#FFF5FA] py-10 px-4">
      <div className="max-w-3xl mx-auto bg-white rounded-3xl border border-[#D9A6C3]/50 shadow-sm p-6 sm:p-10">
        <div className="mb-8">
          <span className="text-xs font-bold uppercase tracking-wider text-[#78436B]">
            {t('setupTag')}
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#301934] mt-1">
            {t('setupTitle')}
          </h1>
          <p className="text-sm text-[#78436B] mt-1">{t('setupSubtitle')}</p>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-8">
          <section className="space-y-4">
            <h2 className="flex items-center gap-2 text-lg font-bold text-[#301934]">
              <GraduationCap className="w-5 h-5 text-[#78436B]" />
              {t('setupSec1')}
            </h2>

            {/* Profil Şəkli */}
            <div className="flex flex-wrap items-center gap-4 p-4 rounded-2xl bg-[#FFF5FA] border border-[#D9A6C3]/40">
              <Avatar src={avatar} name={fullName || 'User'} size="xl" />
              <div className="space-y-2">
                <p className="text-sm font-semibold text-[#301934]">
                  {lang === 'az' ? 'Profil şəkli (İstəyə bağlı)' : 'Profile photo (Optional)'}
                </p>
                <div className="flex flex-wrap gap-2">
                  <label className="btn btn-xs bg-[#78436B] hover:bg-[#5E3354] text-white border-none rounded-lg cursor-pointer">
                    <Camera className="w-3.5 h-3.5" />
                    {lang === 'az' ? 'Şəkil seç' : 'Choose photo'}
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
                      {lang === 'az' ? 'Şəkli sil' : 'Remove'}
                    </button>
                  )}
                </div>
              </div>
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
                  className="input input-bordered w-full rounded-xl bg-[#FFF5FA] focus:bg-white"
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
                  placeholder="ADNSU, BDU, ADA"
                  className="input input-bordered w-full rounded-xl bg-[#FFF5FA] focus:bg-white"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#301934] mb-1">{t('major')}</label>
                <input
                  type="text"
                  value={major}
                  onChange={(e) => setMajor(e.target.value)}
                  className="input input-bordered w-full rounded-xl bg-[#FFF5FA] focus:bg-white"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#301934] mb-1">
                  {t('phoneLabel')}
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-[#78436B] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+994 50 123 45 67"
                    className="input input-bordered w-full pl-10 rounded-xl bg-[#FFF5FA] focus:bg-white"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-[#301934] mb-1">
                  {t('githubLabel')}
                </label>
                <div className="relative">
                  <FolderGit2 className="w-4 h-4 text-[#78436B] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={githubUrl}
                    onChange={(e) => setGithubUrl(e.target.value)}
                    placeholder="https://github.com/istifadeci"
                    className="input input-bordered w-full pl-10 rounded-xl bg-[#FFF5FA] focus:bg-white"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-[#301934] mb-1">
                  {t('linkedinLabel')}
                </label>
                <div className="relative">
                  <Globe className="w-4 h-4 text-[#78436B] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={linkedinUrl}
                    onChange={(e) => setLinkedinUrl(e.target.value)}
                    placeholder="https://linkedin.com/in/..."
                    className="input input-bordered w-full pl-10 rounded-xl bg-[#FFF5FA] focus:bg-white"
                  />
                </div>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-[#301934] mb-1">{t('aboutMe')}</label>
              <textarea
                rows={3}
                value={about}
                onChange={(e) => setAbout(e.target.value)}
                className="textarea textarea-bordered w-full rounded-xl bg-[#FFF5FA] focus:bg-white"
              />
            </div>
          </section>

          <section className="space-y-4">
            <h2 className="flex items-center gap-2 text-lg font-bold text-[#301934]">
              <Sparkles className="w-5 h-5 text-[#78436B]" />
              {t('setupSec2')} ({skills.length} {t('selectedCount')})
            </h2>
            <div className="space-y-4 bg-[#FFF5FA] p-5 rounded-2xl border border-[#D9A6C3]/50">
              {Object.entries(SKILL_CATEGORIES).map(([category, items]) => (
                <div key={category}>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#78436B] mb-2">
                    {category}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {items.map((skill) => (
                      <SkillTag
                        key={skill}
                        skill={skill}
                        active={skills.includes(skill)}
                        onClick={() => toggleItem(skills, setSkills, skill)}
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="space-y-3">
            <h2 className="flex items-center gap-2 text-lg font-bold text-[#301934]">
              <Heart className="w-5 h-5 text-[#78436B]" />
              {t('setupSec3')}
            </h2>
            <div className="flex flex-wrap gap-2">
              {INTEREST_OPTIONS.map((interest) => (
                <SkillTag
                  key={interest}
                  skill={interest}
                  active={interests.includes(interest)}
                  onClick={() => toggleItem(interests, setInterests, interest)}
                />
              ))}
            </div>
          </section>

          <section className="space-y-3">
            <h2 className="flex items-center gap-2 text-lg font-bold text-[#301934]">
              <Award className="w-5 h-5 text-[#78436B]" />
              {t('setupSec4')}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {(['Beginner', 'Intermediate', 'Advanced'] as ExperienceLevel[]).map((level) => (
                <button
                  key={level}
                  type="button"
                  onClick={() => setExperience(level)}
                  className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                    experience === level
                      ? 'border-[#78436B] bg-[#78436B]/10 text-[#301934] shadow-xs'
                      : 'border-[#D9A6C3]/50 bg-white hover:border-[#78436B]'
                  }`}
                >
                  <p className="font-bold text-sm">{level}</p>
                  <p className="text-xs text-[#78436B] mt-0.5">
                    {level === 'Beginner' && t('expBegDesc')}
                    {level === 'Intermediate' && t('expIntDesc')}
                    {level === 'Advanced' && t('expAdvDesc')}
                  </p>
                </button>
              ))}
            </div>
          </section>

          <button
            type="submit"
            disabled={isLoading}
            className="btn btn-lg w-full bg-[#78436B] hover:bg-[#5E3354] text-white border-none rounded-2xl"
          >
            {isLoading ? (
              <span className="loading loading-spinner loading-sm" />
            ) : (
              <CheckCircle2 className="w-5 h-5" />
            )}
            {t('saveContinueBtn')}
          </button>
        </form>
      </div>
    </div>
  );
}
