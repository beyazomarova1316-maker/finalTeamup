import 'dotenv/config';
import bcrypt from 'bcryptjs';
import {
  ExperienceLevel,
  PrismaClient,
  ProjectStatus,
  RequestStatus,
  Role,
} from '@prisma/client';

const prisma = new PrismaClient();

const IDS = {
  admin: '11111111-1111-4111-8111-111111111100',
  user1: '11111111-1111-4111-8111-111111111101',
  user2: '11111111-1111-4111-8111-111111111102',
  user3: '11111111-1111-4111-8111-111111111103',
  user4: '11111111-1111-4111-8111-111111111104',
  user5: '11111111-1111-4111-8111-111111111105',
  user6: '11111111-1111-4111-8111-111111111106',
  user7: '11111111-1111-4111-8111-111111111107',
  user8: '11111111-1111-4111-8111-111111111108',
  user9: '11111111-1111-4111-8111-111111111109',
  proj1: '22222222-2222-4222-8222-222222222201',
  proj2: '22222222-2222-4222-8222-222222222202',
  proj3: '22222222-2222-4222-8222-222222222203',
  proj4: '22222222-2222-4222-8222-222222222204',
  proj5: '22222222-2222-4222-8222-222222222205',
  proj6: '22222222-2222-4222-8222-222222222206',
  proj7: '22222222-2222-4222-8222-222222222207',
  proj8: '22222222-2222-4222-8222-222222222208',
  req1: '33333333-3333-4333-8333-333333333301',
  req2: '33333333-3333-4333-8333-333333333302',
  req3: '33333333-3333-4333-8333-333333333303',
  req4: '33333333-3333-4333-8333-333333333304',
};

async function main() {
  console.log('Seeding TeamUp database...');

  const adminPasswordHash = await bcrypt.hash('admin123', 10);
  const userPasswordHash = await bcrypt.hash('123456', 10);

  const users = [
    {
      id: IDS.admin,
      fullName: 'Admin İstifadəçi',
      email: 'admin@teamup.az',
      passwordHash: adminPasswordHash,
      role: Role.ADMIN,
      isActive: true,
      phone: '+994 50 500 00 00',
      githubUrl: 'https://github.com',
      linkedinUrl: null,
      university: 'TeamUp Platform',
      major: 'Sistem İdarəçisi',
      about: 'TeamUp platformasının baş administratoru.',
      skills: ['React', 'Node.js', 'PostgreSQL', 'TypeScript'],
      interests: ['Web Development', 'Cybersecurity'],
      experience: ExperienceLevel.Advanced,
      profileCompleted: true,
      createdAt: new Date('2026-11-01T10:00:00.000Z'),
    },
    {
      id: IDS.user1,
      fullName: 'Beyaz Omarova',
      email: 'beyaz@example.com',
      passwordHash: userPasswordHash,
      role: Role.USER,
      isActive: true,
      phone: '+994 50 555 01 01',
      githubUrl: 'https://github.com/beyaz-omarova',
      linkedinUrl: 'https://linkedin.com',
      university: 'ADNSU',
      major: 'Kompüter Mühəndisliyi',
      about:
        'Frontend development sahəsində özümü inkişaf etdirirəm. Real komanda layihələrində iştirak etmək istəyirəm.',
      skills: ['React', 'TypeScript', 'JavaScript', 'CSS', 'Tailwind CSS'],
      interests: ['Web Development', 'UI/UX Design'],
      experience: ExperienceLevel.Beginner,
      profileCompleted: true,
      createdAt: new Date('2026-11-05T12:00:00.000Z'),
    },
    {
      id: IDS.user2,
      fullName: 'Murad Əliyev',
      email: 'murad@example.com',
      passwordHash: userPasswordHash,
      role: Role.USER,
      isActive: true,
      phone: '+994 55 555 02 02',
      githubUrl: 'https://github.com/murad-aliyev',
      linkedinUrl: null,
      university: 'BANM',
      major: 'İnformasiya Təhlükəsizliyi',
      about: 'Backend və verilənlər bazası arxitekturası üzrə layihələr qururam.',
      skills: ['Node.js', 'Express', 'PostgreSQL', 'MongoDB', 'Docker'],
      interests: ['Web Development', 'Cybersecurity'],
      experience: ExperienceLevel.Intermediate,
      profileCompleted: true,
      createdAt: new Date('2026-11-07T09:30:00.000Z'),
    },
    {
      id: IDS.user3,
      fullName: 'Aysel Həsənova',
      email: 'aysel@example.com',
      passwordHash: userPasswordHash,
      role: Role.USER,
      isActive: true,
      phone: '+994 70 555 03 03',
      githubUrl: 'https://github.com/aysel-design',
      linkedinUrl: null,
      university: 'ADA Universiteti',
      major: 'Dizayn və Rəqəmsal Media',
      about: 'İstifadəçi dostu interfeyslər (UI/UX) və mobil tətbiq dizaynları hazırlayıram.',
      skills: ['Figma', 'UI Design', 'UX Design', 'HTML', 'CSS'],
      interests: ['UI/UX Design', 'Mobile Development'],
      experience: ExperienceLevel.Intermediate,
      profileCompleted: true,
      createdAt: new Date('2026-11-08T15:20:00.000Z'),
    },
    {
      id: IDS.user4,
      fullName: 'Rəşad Məmmədov',
      email: 'rashad@example.com',
      passwordHash: userPasswordHash,
      role: Role.USER,
      isActive: true,
      phone: '+994 51 555 04 04',
      githubUrl: 'https://github.com/rashad-ai',
      linkedinUrl: null,
      university: 'BDU',
      major: 'Tətbiqi Riyaziyyat',
      about: 'Python və süni intellekt modelləri ilə real problemləri həll edən sistemlər qururam.',
      skills: ['Python', 'Machine Learning', 'PostgreSQL', 'React'],
      interests: ['Artificial Intelligence', 'Web Development'],
      experience: ExperienceLevel.Advanced,
      profileCompleted: true,
      createdAt: new Date('2026-11-10T11:15:00.000Z'),
    },
    {
      id: IDS.user5,
      fullName: 'Nigar Quliyeva',
      email: 'nigar@example.com',
      passwordHash: userPasswordHash,
      role: Role.USER,
      isActive: true,
      phone: '+994 50 555 05 05',
      githubUrl: 'https://github.com/nigar-mobile',
      linkedinUrl: null,
      university: 'BMU',
      major: 'İnformasiya Texnologiyaları',
      about: 'Flutter və React Native ilə iOS/Android mobil tətbiqlər hazırlayıram.',
      skills: ['Flutter', 'React Native', 'JavaScript', 'Figma'],
      interests: ['Mobile Development', 'UI/UX Design'],
      experience: ExperienceLevel.Intermediate,
      profileCompleted: true,
      createdAt: new Date('2026-11-12T14:00:00.000Z'),
    },
    {
      id: IDS.user6,
      fullName: 'Tural Rəhimov',
      email: 'tural@example.com',
      passwordHash: userPasswordHash,
      role: Role.USER,
      isActive: true,
      phone: '+994 55 555 06 06',
      githubUrl: 'https://github.com/tural-sec',
      linkedinUrl: null,
      university: 'AzTU',
      major: 'Kibertəhlükəsizlik',
      about: 'Veb tətbiqlərin təhlükəsizlik testləri və təhlükəsiz backend sistemləri üzrə işləyirəm.',
      skills: ['Python', 'Node.js', 'Docker', 'PostgreSQL'],
      interests: ['Cybersecurity', 'Web Development'],
      experience: ExperienceLevel.Advanced,
      profileCompleted: true,
      createdAt: new Date('2026-11-14T16:40:00.000Z'),
    },
    {
      id: IDS.user7,
      fullName: 'Ləman Kərimova',
      email: 'leman@example.com',
      passwordHash: userPasswordHash,
      role: Role.USER,
      isActive: true,
      phone: '+994 77 555 07 07',
      githubUrl: 'https://github.com/leman-ui',
      linkedinUrl: null,
      university: 'UNEC',
      major: 'Rəqəmsal İqtisadiyyat',
      about: 'Frontend və UI dizayn arasında körpü qurmağı sevirəm. Tailwind CSS üzrə təcrübəm var.',
      skills: ['HTML', 'CSS', 'Tailwind CSS', 'React', 'Figma'],
      interests: ['UI/UX Design', 'Web Development'],
      experience: ExperienceLevel.Beginner,
      profileCompleted: true,
      createdAt: new Date('2026-11-16T09:10:00.000Z'),
    },
    {
      id: IDS.user8,
      fullName: 'Elvin Babayev',
      email: 'elvin@example.com',
      passwordHash: userPasswordHash,
      role: Role.USER,
      isActive: true,
      phone: '+994 50 555 08 08',
      githubUrl: 'https://github.com/elvin-gamedev',
      linkedinUrl: null,
      university: 'ADNSU',
      major: 'Proqram Təminatı Mühəndisliyi',
      about: 'C# ilə 2D və 3D oyun mexanikaları hazırlayıram, dizayner və səs mütəxəssisi axtarıram.',
      skills: ['C#', 'JavaScript', 'Photoshop', 'HTML'],
      interests: ['Game Development', 'UI/UX Design'],
      experience: ExperienceLevel.Intermediate,
      profileCompleted: true,
      createdAt: new Date('2026-11-18T13:25:00.000Z'),
    },
    {
      id: IDS.user9,
      fullName: 'Fidan Məhərrəmova',
      email: 'fidan@example.com',
      passwordHash: userPasswordHash,
      role: Role.USER,
      isActive: true,
      phone: '+994 70 555 09 09',
      githubUrl: 'https://github.com/fidan-backend',
      linkedinUrl: null,
      university: 'BDU',
      major: 'Kompüter Elmləri',
      about: 'Java, PHP və MySQL ilə yüksək yüklənməli backend servisləri qururam.',
      skills: ['Java', 'PHP', 'MySQL', 'PostgreSQL', 'Prisma'],
      interests: ['Web Development', 'Artificial Intelligence'],
      experience: ExperienceLevel.Intermediate,
      profileCompleted: true,
      createdAt: new Date('2026-11-19T17:50:00.000Z'),
    },
  ];

  for (const user of users) {
    await prisma.user.upsert({
      where: { email: user.email },
      update: {
        fullName: user.fullName,
        role: user.role,
        isActive: user.isActive,
        phone: user.phone,
        githubUrl: user.githubUrl,
        linkedinUrl: user.linkedinUrl,
        university: user.university,
        major: user.major,
        about: user.about,
        skills: user.skills,
        interests: user.interests,
        experience: user.experience,
        profileCompleted: user.profileCompleted,
      },
      create: user,
    });
  }

  const projects = [
    {
      id: IDS.proj1,
      title: 'Online Shopping Website',
      description:
        'Müasir elektron ticarət platforması. Səbət, ödəniş simulyasiyası, məhsul axtarışı və admin paneli olacaq.',
      goal: 'Tələbələr üçün real portfolio layihəsi hazırlamaq və e-ticarət təcrübəsi qazanmaq.',
      category: 'Web Development',
      ownerId: IDS.user2,
      requiredSkills: ['React', 'TypeScript', 'Node.js', 'Figma', 'Tailwind CSS'],
      teamSize: 4,
      memberIds: [IDS.user2, IDS.user3],
      status: ProjectStatus.Open,
      experienceLevel: ExperienceLevel.Intermediate,
      deadline: '2026-12-20',
      createdAt: new Date('2026-11-15T10:00:00.000Z'),
    },
    {
      id: IDS.proj2,
      title: 'AI Tələbə Köməkçisi (StudyMate)',
      description:
        'Dərs qeydlərini xülasə edən və imtahan sualları yaradan süni intellekt əsaslı veb tətbiq.',
      goal: 'Tələbələrin imtahan hazırlığını sürətləndirmək.',
      category: 'Artificial Intelligence',
      ownerId: IDS.user4,
      requiredSkills: ['Python', 'React', 'PostgreSQL', 'Machine Learning'],
      teamSize: 3,
      memberIds: [IDS.user4],
      status: ProjectStatus.Open,
      experienceLevel: ExperienceLevel.Advanced,
      deadline: '2027-01-10',
      createdAt: new Date('2026-11-18T14:30:00.000Z'),
    },
    {
      id: IDS.proj3,
      title: 'Tələbə Yataqxana və Ev Paylaşım Platforması',
      description:
        'Universitet tələbələrinin etibarlı otaq yoldaşı tapması üçün xəritə və filtrli veb-sayt.',
      goal: 'Azərbaycandakı tələbələrin mənzil tapmasını asanlaşdırmaq.',
      category: 'Web Development',
      ownerId: IDS.user1,
      requiredSkills: ['React', 'Node.js', 'MongoDB', 'UI Design'],
      teamSize: 4,
      memberIds: [IDS.user1],
      status: ProjectStatus.Open,
      experienceLevel: ExperienceLevel.Beginner,
      deadline: '2026-12-25',
      createdAt: new Date('2026-11-20T09:00:00.000Z'),
    },
    {
      id: IDS.proj4,
      title: 'Kampus Avtobus və Nəqliyyat İzləmə Tətbiqi',
      description:
        'Tələbələrin universitet marşrutlarını real vaxtda izləməsi üçün mobil tətbiq.',
      goal: 'Gündəlik universitet gediş-gəlişini daha planlı etmək.',
      category: 'Mobile App',
      ownerId: IDS.user5,
      requiredSkills: ['Flutter', 'React Native', 'Node.js', 'Figma'],
      teamSize: 4,
      memberIds: [IDS.user5, IDS.user3, IDS.user9],
      status: ProjectStatus.Open,
      experienceLevel: ExperienceLevel.Intermediate,
      deadline: '2027-01-15',
      createdAt: new Date('2026-11-21T11:00:00.000Z'),
    },
    {
      id: IDS.proj5,
      title: 'Phishing və Zərərli Link Yoxlama Aləti',
      description:
        'Şübhəli URL-ləri analiz edib istifadəçiyə təhlükəsizlik balı göstərən veb xidmət.',
      goal: 'İstifadəçiləri fişinq hücumlarından qorumaq üçün açıq mənbəli alət yaratmaq.',
      category: 'Cybersecurity',
      ownerId: IDS.user6,
      requiredSkills: ['Python', 'React', 'Docker', 'PostgreSQL'],
      teamSize: 3,
      memberIds: [IDS.user6, IDS.user2],
      status: ProjectStatus.Open,
      experienceLevel: ExperienceLevel.Advanced,
      deadline: '2027-01-05',
      createdAt: new Date('2026-11-22T15:20:00.000Z'),
    },
    {
      id: IDS.proj6,
      title: 'Bakı Tarixi 2D Macəra Oyunu',
      description:
        'İçərişəhərin tarixi abidələrini əks etdirən maarifləndirici 2D platformer oyunu.',
      goal: 'Gənclərə tarixi oyun formatında sevdirmək və oyun portfoliomuzu zənginləşdirmək.',
      category: 'Game Development',
      ownerId: IDS.user8,
      requiredSkills: ['C#', 'Photoshop', 'UI Design', 'JavaScript'],
      teamSize: 4,
      memberIds: [IDS.user8, IDS.user7],
      status: ProjectStatus.Open,
      experienceLevel: ExperienceLevel.Beginner,
      deadline: '2027-02-01',
      createdAt: new Date('2026-11-23T12:10:00.000Z'),
    },
    {
      id: IDS.proj7,
      title: 'Tələbə Təcrübə Proqramları Dizayn Sistemi',
      description:
        'Yerli şirkətlərin təcrübə elanları üçün vahid UI/UX komponent kitabxanası və prototipi.',
      goal: 'Müasir və əlçatan dizayn sistemi hazırlayıb Behance-də paylaşmaq.',
      category: 'UI/UX Design',
      ownerId: IDS.user7,
      requiredSkills: ['Figma', 'UI Design', 'UX Design', 'Tailwind CSS'],
      teamSize: 2,
      memberIds: [IDS.user7, IDS.user1],
      status: ProjectStatus.InProgress,
      experienceLevel: ExperienceLevel.Beginner,
      deadline: '2026-12-18',
      createdAt: new Date('2026-11-24T10:30:00.000Z'),
    },
    {
      id: IDS.proj8,
      title: 'Onlayn İmtahan və Test Platforması',
      description:
        'Müəllimlər və tələbələr üçün avtomatik qiymətləndirmə və statistikalı test sistemi.',
      goal: 'Universitetlər üçün sürətli sınaq imtahanı infrastrukturu qurmaq.',
      category: 'Web Development',
      ownerId: IDS.user9,
      requiredSkills: ['Java', 'React', 'TypeScript', 'MySQL', 'Tailwind CSS'],
      teamSize: 5,
      memberIds: [IDS.user9, IDS.user1, IDS.user2],
      status: ProjectStatus.Open,
      experienceLevel: ExperienceLevel.Intermediate,
      deadline: '2026-12-30',
      createdAt: new Date('2026-11-25T14:45:00.000Z'),
    },
  ];

  for (const proj of projects) {
    const { memberIds, ...projectData } = proj;
    await prisma.project.upsert({
      where: { id: proj.id },
      update: projectData,
      create: projectData,
    });

    for (const userId of memberIds) {
      await prisma.projectMember.upsert({
        where: {
          projectId_userId: { projectId: proj.id, userId },
        },
        update: {},
        create: {
          projectId: proj.id,
          userId,
        },
      });
    }
  }

  const requests = [
    {
      id: IDS.req1,
      projectId: IDS.proj3,
      userId: IDS.user2,
      whyJoin: 'İdeya çox xoşuma gəldi, real problem həll edir.',
      contribution: 'Node.js və MongoDB ilə bütün backend API-lərini yaza bilərəm.',
      status: RequestStatus.Pending,
      createdAt: new Date('2026-11-22T16:00:00.000Z'),
    },
    {
      id: IDS.req2,
      projectId: IDS.proj3,
      userId: IDS.user7,
      whyJoin:
        'Tələbələr üçün faydalı layihədə UI tərəfdə təcrübə qazanmaq istəyirəm.',
      contribution: 'Figma dizaynları və Tailwind CSS səhifələrini hazırlaya bilərəm.',
      status: RequestStatus.Pending,
      createdAt: new Date('2026-11-24T11:30:00.000Z'),
    },
    {
      id: IDS.req3,
      projectId: IDS.proj1,
      userId: IDS.user1,
      whyJoin:
        'E-ticarət layihəsində React və TypeScript biliklərimi tətbiq etmək istəyirəm.',
      contribution: 'Məhsul kataloqu, səbət və filtr səhifələrini yığa bilərəm.',
      status: RequestStatus.Pending,
      createdAt: new Date('2026-11-25T18:10:00.000Z'),
    },
    {
      id: IDS.req4,
      projectId: IDS.proj4,
      userId: IDS.user9,
      whyJoin: 'Mobil tətbiqin server hissəsində kömək etmək istəyirəm.',
      contribution:
        'Verilənlər bazası və API inteqrasiyasında dəstək ola bilərəm.',
      status: RequestStatus.Accepted,
      createdAt: new Date('2026-11-23T09:15:00.000Z'),
    },
  ];

  for (const req of requests) {
    await prisma.teamRequest.upsert({
      where: {
        projectId_userId: { projectId: req.projectId, userId: req.userId },
      },
      update: {
        whyJoin: req.whyJoin,
        contribution: req.contribution,
        status: req.status,
      },
      create: req,
    });
  }

  console.log('Seed completed successfully!');
  console.log('Admin account: admin@teamup.az / admin123');
  console.log('User account:  beyaz@example.com / 123456');
}

main()
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
