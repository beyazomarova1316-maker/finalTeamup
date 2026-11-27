import {
  ProjectStatus as PrismaProjectStatus,
  type ExperienceLevel,
  type Project,
  type RequestStatus,
  type Role,
  type TeamRequest,
  type User,
} from '@prisma/client';

export type ApiProjectStatus = 'Open' | 'In Progress' | 'Completed';

export interface SerializedUser {
  id: string;
  fullName: string;
  email?: string;
  role: Role;
  isActive: boolean;
  avatar?: string;
  phone?: string;
  githubUrl?: string;
  linkedinUrl?: string;
  university: string;
  major: string;
  about: string;
  skills: string[];
  interests: string[];
  experience: ExperienceLevel;
  profileCompleted: boolean;
  createdAt: string;
}

export interface SerializedOwnerSummary {
  id: string;
  fullName: string;
  university: string;
  githubUrl?: string;
}

export interface SerializedProject {
  id: string;
  title: string;
  description: string;
  goal: string;
  category: string;
  ownerId: string;
  requiredSkills: string[];
  teamSize: number;
  memberIds: string[];
  status: ApiProjectStatus;
  experienceLevel: ExperienceLevel;
  deadline: string | null;
  createdAt: string;
  owner?: SerializedOwnerSummary;
}

export interface SerializedTeamRequest {
  id: string;
  projectId: string;
  userId: string;
  whyJoin: string;
  contribution: string;
  status: RequestStatus;
  createdAt: string;
}

export function toApiProjectStatus(status: PrismaProjectStatus): ApiProjectStatus {
  if (status === PrismaProjectStatus.InProgress) {
    return 'In Progress';
  }
  return status;
}

export function toPrismaProjectStatus(status: ApiProjectStatus): PrismaProjectStatus {
  if (status === 'In Progress') {
    return PrismaProjectStatus.InProgress;
  }
  return status;
}

export function serializeUser(
  user: User,
  options: { includeContact: boolean }
): SerializedUser {
  const result: SerializedUser = {
    id: user.id,
    fullName: user.fullName,
    role: user.role,
    isActive: user.isActive,
    university: user.university,
    major: user.major,
    about: user.about,
    skills: user.skills,
    interests: user.interests,
    experience: user.experience,
    profileCompleted: user.profileCompleted,
    createdAt: user.createdAt.toISOString(),
  };

  if (options.includeContact) {
    result.email = user.email;
    if (user.phone) {
      result.phone = user.phone;
    }
  }

  if (user.avatar) result.avatar = user.avatar;
  if (user.githubUrl) result.githubUrl = user.githubUrl;
  if (user.linkedinUrl) result.linkedinUrl = user.linkedinUrl;

  return result;
}

export function serializeOwnerSummary(owner: {
  id: string;
  fullName: string;
  university: string;
  githubUrl: string | null;
}): SerializedOwnerSummary {
  const summary: SerializedOwnerSummary = {
    id: owner.id,
    fullName: owner.fullName,
    university: owner.university,
  };
  if (owner.githubUrl) {
    summary.githubUrl = owner.githubUrl;
  }
  return summary;
}

export function serializeProject(
  project: Project & {
    members: Array<{ userId: string }>;
    owner?: {
      id: string;
      fullName: string;
      university: string;
      githubUrl: string | null;
    };
  }
): SerializedProject {
  const serialized: SerializedProject = {
    id: project.id,
    title: project.title,
    description: project.description,
    goal: project.goal,
    category: project.category,
    ownerId: project.ownerId,
    requiredSkills: project.requiredSkills,
    teamSize: project.teamSize,
    memberIds: project.members.map((m) => m.userId),
    status: toApiProjectStatus(project.status),
    experienceLevel: project.experienceLevel,
    deadline: project.deadline ?? null,
    createdAt: project.createdAt.toISOString(),
  };

  if (project.owner) {
    serialized.owner = serializeOwnerSummary(project.owner);
  }

  return serialized;
}

export function serializeTeamRequest(request: TeamRequest): SerializedTeamRequest {
  return {
    id: request.id,
    projectId: request.projectId,
    userId: request.userId,
    whyJoin: request.whyJoin,
    contribution: request.contribution,
    status: request.status,
    createdAt: request.createdAt.toISOString(),
  };
}
