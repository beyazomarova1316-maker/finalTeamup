import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Sparkles,
  Users,
  FolderPlus,
  CheckCircle2,
  Layers,
  Rocket,
} from 'lucide-react';
import { useAppSelector } from '../store/store';
import { useGetProjectsQuery, useGetUsersQuery } from '../store/apiSlice';
import { useTranslation } from '../hooks/useTranslation';
import ProjectCard from '../components/ProjectCard';

export default function Home() {
  const { t } = useTranslation();
  const currentUser = useAppSelector((state) => state.teamup.user);
  const { data: usersData } = useGetUsersQuery();
  const { data: projectsData } = useGetProjectsQuery();

  const users = usersData?.users ?? [];
  const projects = projectsData?.projects ?? [];

  const latestProjects = projects.slice(0, 3);
  const totalTeams = projects.filter((p) => p.memberIds.length > 1).length;

  return (
    <div className="bg-[#FFF5FA]">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-[#301934] text-white py-20 sm:py-28">
        <div className="absolute inset-0 bg-linear-to-br from-[#78436B]/30 via-[#301934] to-[#D9A6C3]/10 pointer-events-none" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#78436B]/30 border border-[#D9A6C3]/40 text-[#D9A6C3] text-xs sm:text-sm font-medium mb-6">
            <Sparkles className="w-4 h-4 text-[#D9A6C3]" />
            {t('heroBadge')}
          </span>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight mb-6 leading-tight">
            {t('heroTitle1')}{' '}
            <span className="block sm:inline text-[#D9A6C3]">{t('heroTitle2')}</span>
          </h1>

          <p className="max-w-2xl mx-auto text-base sm:text-lg text-[#FFF5FA]/80 mb-10 leading-relaxed">
            {t('heroDesc')}
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to={currentUser ? '/dashboard' : '/register'}
              className="btn btn-lg bg-[#78436B] hover:bg-[#5E3354] text-white border-none rounded-2xl w-full sm:w-auto px-8 shadow-lg"
            >
              {currentUser ? t('heroGoPanel') : t('heroStart')}
              <ArrowRight className="w-5 h-5" />
            </Link>
            <Link
              to="/projects"
              className="btn btn-lg btn-outline border-[#D9A6C3]/50 text-[#FFF5FA] hover:bg-[#78436B]/30 rounded-2xl w-full sm:w-auto px-8"
            >
              {t('heroExplore')}
            </Link>
          </div>
        </div>
      </section>

      {/* Statistics */}
      <section className="bg-white border-b border-[#D9A6C3]/30 py-10">
        <div className="max-w-5xl mx-auto px-4 grid grid-cols-1 sm:grid-cols-3 gap-6 text-center">
          <div className="p-4">
            <p className="text-3xl font-extrabold text-[#301934]">{users.length}+</p>
            <p className="text-sm text-[#78436B] mt-1 font-medium">{t('statUsers')}</p>
          </div>
          <div className="p-4">
            <p className="text-3xl font-extrabold text-[#78436B]">{projects.length}+</p>
            <p className="text-sm text-[#78436B] mt-1 font-medium">{t('statProjects')}</p>
          </div>
          <div className="p-4">
            <p className="text-3xl font-extrabold text-[#301934]">{totalTeams}+</p>
            <p className="text-sm text-[#78436B] mt-1 font-medium">{t('statTeams')}</p>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-20 bg-[#FFF5FA]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <h2 className="text-3xl font-extrabold text-[#301934] mb-3">{t('howTitle')}</h2>
            <p className="text-[#78436B]">{t('howSubtitle')}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white p-8 rounded-2xl border border-[#D9A6C3]/40 shadow-xs">
              <div className="w-12 h-12 rounded-2xl bg-[#301934] text-[#D9A6C3] flex items-center justify-center font-bold text-lg mb-5">
                1
              </div>
              <h3 className="text-xl font-bold text-[#301934] mb-2">{t('step1Title')}</h3>
              <p className="text-slate-600 text-sm leading-relaxed">{t('step1Desc')}</p>
            </div>

            <div className="bg-white p-8 rounded-2xl border border-[#D9A6C3]/40 shadow-xs">
              <div className="w-12 h-12 rounded-2xl bg-[#78436B] text-white flex items-center justify-center font-bold text-lg mb-5">
                2
              </div>
              <h3 className="text-xl font-bold text-[#301934] mb-2">{t('step2Title')}</h3>
              <p className="text-slate-600 text-sm leading-relaxed">{t('step2Desc')}</p>
            </div>

            <div className="bg-white p-8 rounded-2xl border border-[#D9A6C3]/40 shadow-xs">
              <div className="w-12 h-12 rounded-2xl bg-[#D9A6C3]/40 text-[#301934] flex items-center justify-center font-bold text-lg mb-5">
                3
              </div>
              <h3 className="text-xl font-bold text-[#301934] mb-2">{t('step3Title')}</h3>
              <p className="text-slate-600 text-sm leading-relaxed">{t('step3Desc')}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="about" className="py-20 bg-white border-y border-[#D9A6C3]/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <h2 className="text-3xl font-extrabold text-[#301934] mb-3">{t('whyTitle')}</h2>
            <p className="text-[#78436B]">{t('whySubtitle')}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-6 rounded-2xl bg-[#FFF5FA] border border-[#D9A6C3]/40">
              <Layers className="w-10 h-10 text-[#78436B] mb-4" />
              <h3 className="text-lg font-bold text-[#301934] mb-2">{t('feat1Title')}</h3>
              <p className="text-sm text-slate-600">{t('feat1Desc')}</p>
            </div>

            <div className="p-6 rounded-2xl bg-[#FFF5FA] border border-[#D9A6C3]/40">
              <FolderPlus className="w-10 h-10 text-[#78436B] mb-4" />
              <h3 className="text-lg font-bold text-[#301934] mb-2">{t('feat2Title')}</h3>
              <p className="text-sm text-slate-600">{t('feat2Desc')}</p>
            </div>

            <div className="p-6 rounded-2xl bg-[#FFF5FA] border border-[#D9A6C3]/40">
              <Users className="w-10 h-10 text-[#78436B] mb-4" />
              <h3 className="text-lg font-bold text-[#301934] mb-2">{t('feat3Title')}</h3>
              <p className="text-sm text-slate-600">{t('feat3Desc')}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Latest Projects */}
      <section className="py-20 bg-[#FFF5FA]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-10">
            <div>
              <h2 className="text-3xl font-extrabold text-[#301934]">{t('latestTitle')}</h2>
              <p className="text-[#78436B] mt-1">{t('latestSubtitle')}</p>
            </div>
            <Link
              to="/projects"
              className="btn btn-outline border-[#78436B] text-[#78436B] hover:bg-[#78436B] hover:text-white rounded-xl"
            >
              {t('seeAll')}
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {latestProjects.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                owner={project.owner}
                currentUser={currentUser}
              />
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 bg-[#301934] text-white">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <Rocket className="w-12 h-12 mx-auto mb-4 text-[#D9A6C3]" />
          <h2 className="text-3xl font-extrabold mb-3">{t('ctaTitle')}</h2>
          <p className="text-[#FFF5FA]/80 mb-8 max-w-xl mx-auto">{t('ctaDesc')}</p>
          <div className="flex flex-wrap items-center justify-center gap-4 text-sm text-[#D9A6C3] mb-8">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" /> {t('ctaFree')}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" /> {t('ctaPortfolio')}
            </span>
          </div>
          <Link
            to="/register"
            className="btn btn-lg bg-[#78436B] hover:bg-[#5E3354] text-white border-none rounded-2xl px-8"
          >
            {t('ctaBtn')}
          </Link>
        </div>
      </section>
    </div>
  );
}
