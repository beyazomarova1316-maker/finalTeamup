export type Role = 'USER' | 'ADMIN';
export type ExperienceLevel = 'Beginner' | 'Intermediate' | 'Advanced';
export type ProjectStatus = 'Open' | 'In Progress' | 'Completed';
export type RequestStatus = 'Pending' | 'Accepted' | 'Rejected';

export interface User {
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

export interface ProjectOwnerSummary {
  id: string;
  fullName: string;
  university: string;
  githubUrl?: string;
}

export interface Project {
  id: string;
  title: string;
  description: string;
  goal: string;
  category: string;
  ownerId: string;
  requiredSkills: string[];
  teamSize: number;
  memberIds: string[];
  status: ProjectStatus;
  experienceLevel: ExperienceLevel;
  deadline?: string | null;
  createdAt: string;
  owner?: ProjectOwnerSummary;
}

export interface TeamRequest {
  id: string;
  projectId: string;
  userId: string;
  whyJoin: string;
  contribution: string;
  status: RequestStatus;
  createdAt: string;
}

export interface ReceivedRequest extends TeamRequest {
  applicant: User;
  project: Project;
}

export interface SentRequest extends TeamRequest {
  project: Project;
  owner: User;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface ProjectDetailsResponse {
  project: Project;
  owner: User;
  members: User[];
}

export interface AdminStatsResponse {
  totalUsers: number;
  activeUsers: number;
  totalProjects: number;
  pendingRequests: number;
}

export interface ApiErrorResponse {
  success: false;
  message: string;
  errors?: Array<{ field: string; message: string }>;
}
