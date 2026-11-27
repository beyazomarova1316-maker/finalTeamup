import { useState } from 'react';
import type { SyntheticEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { PlusCircle, AlertCircle, Sparkles } from 'lucide-react';
import { useAppSelector } from '../store/store';
import { useCreateProjectMutation } from '../store/apiSlice';
import { PROJECT_CATEGORIES, SKILL_CATEGORIES } from '../constants/options';
import type { ExperienceLevel } from '../types';
import { useTranslation } from '../hooks/useTranslation';
import { getApiErrorMessage } from '../utils/helpers';
import SkillTag from '../components/SkillTag';

export default function CreateProject() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const currentUser = useAppSelector((state) => state.teamup.user);
  const [createProject, { isLoading }] = useCreateProjectMutation();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [goal, setGoal] = useState('');
  const [category, setCategory] = useState(PROJECT_CATEGORIES[0]);
  const [experienceLevel, setExperienceLevel] = useState<ExperienceLevel>('Beginner');
  const [teamSize, setTeamSize] = useState(4);
  const [deadline, setDeadline] = useState('');
  const [requiredSkills, setRequiredSkills] = useState<string[]>([]);
  const [error, setError] = useState('');

  const toggleSkill = (skill: string) => {
    setRequiredSkills(
      requiredSkills.includes(skill)
        ? requiredSkills.filter((s) => s !== skill)
        : [...requiredSkills, skill]
    );
  };

  const handleSubmit = async (e: SyntheticEvent) => {
    e.preventDefault();
    setError('');

    if (!currentUser) return;
    if (!title.trim() || !description.trim() || !goal.trim()) {
      setError(t('errCreateEmpty'));
      return;
    }
    if (requiredSkills.length === 0) {
      setError(t('errCreateSkill'));
      return;
    }
    if (teamSize < 2 || teamSize > 20) {
      setError(t('errCreateSize'));
      return;
    }

    try {
      const res = await createProject({
        title: title.trim(),
        description: description.trim(),
        goal: goal.trim(),
        category,
        requiredSkills,
        teamSize,
        experienceLevel,
        deadline: deadline || undefined,
      }).unwrap();

      navigate(`/projects/${res.project.id}`);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Layihə yaradıla bilmədi.'));
    }
  };

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#301934]">{t('createTitle')}</h1>
        <p className="text-sm text-[#78436B] mt-1">{t('createSub')}</p>
      </div>

      <div className="bg-white rounded-3xl border border-[#D9A6C3]/40 shadow-xs p-6 sm:p-8">
        {error && (
          <div className="mb-6 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-semibold text-[#301934] mb-1.5">
              {t('projName')}
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Online Shopping Website"
              className="input input-bordered w-full rounded-xl"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-[#301934] mb-1.5">
              {t('projDesc')}
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="textarea textarea-bordered w-full rounded-xl"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-[#301934] mb-1.5">
              {t('projGoal')}
            </label>
            <input
              type="text"
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              className="input input-bordered w-full rounded-xl"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-[#301934] mb-1.5">
                {t('category')}
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="select select-bordered w-full rounded-xl"
              >
                {PROJECT_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#301934] mb-1.5">
                {t('reqLevel')}
              </label>
              <select
                value={experienceLevel}
                onChange={(e) => setExperienceLevel(e.target.value as ExperienceLevel)}
                className="select select-bordered w-full rounded-xl"
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-[#301934] mb-1.5">
                {t('teamSizeLabel')}
              </label>
              <input
                type="number"
                min={2}
                max={20}
                value={teamSize}
                onChange={(e) => setTeamSize(Number(e.target.value))}
                className="input input-bordered w-full rounded-xl"
              />
              <p className="text-xs text-slate-400 mt-1">
                {t('teamSizeHint1')} {Math.max(0, teamSize - 1)}
              </p>
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#301934] mb-1.5">
                {t('deadlineOpt')}
              </label>
              <input
                type="date"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="input input-bordered w-full rounded-xl"
              />
            </div>
          </div>

          <div>
            <label className="flex items-center gap-2 text-sm font-semibold text-[#301934] mb-2">
              <Sparkles className="w-4 h-4 text-[#78436B]" />
              {t('reqSkillsLabel')} ({requiredSkills.length} {t('selectedCount')})
            </label>
            <div className="bg-[#FFF5FA] p-4 rounded-2xl border border-[#D9A6C3]/40 space-y-3">
              {Object.entries(SKILL_CATEGORIES).map(([group, list]) => (
                <div key={group}>
                  <p className="text-xs font-bold uppercase text-[#78436B] mb-1.5">{group}</p>
                  <div className="flex flex-wrap gap-1.5">
                    {list.map((skill) => (
                      <SkillTag
                        key={skill}
                        skill={skill}
                        active={requiredSkills.includes(skill)}
                        onClick={() => toggleSkill(skill)}
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="btn btn-lg w-full bg-[#78436B] hover:bg-[#5E3354] text-white border-none rounded-2xl"
          >
            {isLoading ? (
              <span className="loading loading-spinner loading-sm" />
            ) : (
              <PlusCircle className="w-5 h-5" />
            )}
            {t('publishProjBtn')}
          </button>
        </form>
      </div>
    </div>
  );
}
