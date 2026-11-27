import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Filter, RotateCcw, PlusCircle, FolderOpen } from 'lucide-react';
import { useAppSelector } from '../store/store';
import { useGetProjectsQuery } from '../store/apiSlice';
import { PROJECT_CATEGORIES, SKILL_CATEGORIES } from '../constants/options';
import { useTranslation } from '../hooks/useTranslation';
import ProjectCard from '../components/ProjectCard';

export default function Projects() {
  const { t } = useTranslation();
  const currentUser = useAppSelector((state) => state.teamup.user);

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [selectedSkill, setSelectedSkill] = useState('All');
  const [experience, setExperience] = useState('All');
  const [sortBy, setSortBy] = useState<'newest' | 'match'>('newest');

  const allSkills = useMemo(() => Object.values(SKILL_CATEGORIES).flat(), []);

  const { data, isLoading, isFetching } = useGetProjectsQuery({
    search: search.trim() || undefined,
    category,
    skill: selectedSkill,
    experience,
    sort: sortBy,
  });

  const filteredProjects = data?.projects ?? [];

  const clearFilters = () => {
    setSearch('');
    setCategory('All');
    setSelectedSkill('All');
    setExperience('All');
    setSortBy('newest');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#301934]">
            {t('projectsTitle')}
          </h1>
          <p className="text-sm text-[#78436B] mt-1">{t('projectsSub')}</p>
        </div>

        {currentUser && (
          <Link
            to="/projects/create"
            className="btn bg-[#78436B] hover:bg-[#5E3354] text-white border-none rounded-xl"
          >
            <PlusCircle className="w-4 h-4" />
            {t('newProjBtn')}
          </Link>
        )}
      </div>

      <div className="bg-white rounded-2xl border border-[#D9A6C3]/40 p-5 shadow-xs space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="lg:col-span-2 relative">
            <Search className="w-4 h-4 text-[#78436B] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t('searchProjPh')}
              className="input input-bordered w-full pl-10 rounded-xl bg-[#FFF5FA] focus:bg-white"
            />
          </div>

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="select select-bordered w-full rounded-xl bg-[#FFF5FA]"
          >
            <option value="All">{t('allCategories')}</option>
            {PROJECT_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <select
            value={selectedSkill}
            onChange={(e) => setSelectedSkill(e.target.value)}
            className="select select-bordered w-full rounded-xl bg-[#FFF5FA]"
          >
            <option value="All">{t('allSkills')}</option>
            {allSkills.map((skill) => (
              <option key={skill} value={skill}>
                {skill}
              </option>
            ))}
          </select>

          <select
            value={experience}
            onChange={(e) => setExperience(e.target.value)}
            className="select select-bordered w-full rounded-xl bg-[#FFF5FA]"
          >
            <option value="All">{t('allLevels')}</option>
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Advanced">Advanced</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <Filter className="w-3.5 h-3.5 text-[#78436B]" />
            <span>
              <strong>{filteredProjects.length}</strong> {t('foundProjects')}
            </span>
            {isFetching && !isLoading && (
              <span className="loading loading-spinner loading-xs text-[#78436B]" />
            )}
          </div>

          <div className="flex items-center gap-3">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'newest' | 'match')}
              className="select select-bordered select-xs rounded-lg"
            >
              <option value="newest">{t('sortNewest')}</option>
              {currentUser && <option value="match">{t('sortMatch')}</option>}
            </select>

            <button
              type="button"
              onClick={clearFilters}
              className="btn btn-xs btn-ghost text-[#78436B] hover:text-[#301934] rounded-lg"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              {t('clearFilters')}
            </button>
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="bg-white rounded-2xl border border-[#D9A6C3]/40 p-12 flex justify-center">
          <span className="loading loading-spinner loading-lg text-[#78436B]" />
        </div>
      ) : filteredProjects.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#D9A6C3]/40 p-12 text-center space-y-3">
          <FolderOpen className="w-12 h-12 text-[#D9A6C3] mx-auto" />
          <h3 className="text-lg font-bold text-[#301934]">{t('noProjTitle')}</h3>
          <p className="text-sm text-slate-500">{t('noProjSub')}</p>
          <button
            type="button"
            onClick={clearFilters}
            className="btn btn-sm bg-[#78436B] hover:bg-[#5E3354] text-white border-none rounded-xl"
          >
            {t('showAllProj')}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProjects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              owner={project.owner}
              currentUser={currentUser}
            />
          ))}
        </div>
      )}
    </div>
  );
}
