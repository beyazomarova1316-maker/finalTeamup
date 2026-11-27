import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type {
  AdminStatsResponse,
  AuthResponse,
  ExperienceLevel,
  Project,
  ProjectDetailsResponse,
  ProjectStatus,
  ReceivedRequest,
  SentRequest,
  TeamRequest,
  User,
} from '../types';
import {
  clearAuth,
  setCredentials,
  setCurrentUser,
  TOKEN_STORAGE_KEY,
} from './teamupSlice';

const BASE_URL = `${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api`;

export interface GetUsersParams {
  search?: string;
  skill?: string;
  university?: string;
  experience?: string;
}

export interface GetProjectsParams {
  search?: string;
  category?: string;
  skill?: string;
  experience?: string;
  sort?: 'newest' | 'match';
}

export interface UpdateProfileDto {
  fullName: string;
  university: string;
  major: string;
  about: string;
  avatar?: string;
  phone?: string;
  githubUrl?: string;
  linkedinUrl?: string;
  skills: string[];
  interests: string[];
  experience: ExperienceLevel;
}

export interface CreateProjectDto {
  title: string;
  description: string;
  goal: string;
  category: string;
  requiredSkills: string[];
  teamSize: number;
  experienceLevel: ExperienceLevel;
  deadline?: string;
}

export const apiSlice = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({
    baseUrl: BASE_URL,
    prepareHeaders: (headers, { getState }) => {
      const state = getState() as { teamup?: { token?: string | null } };
      let token = state.teamup?.token ?? null;
      if (!token) {
        try {
          token = localStorage.getItem(TOKEN_STORAGE_KEY);
        } catch {
          token = null;
        }
      }
      if (token) {
        headers.set('authorization', `Bearer ${token}`);
      }
      return headers;
    },
  }),
  tagTypes: ['Auth', 'User', 'Project', 'Request', 'Admin'],
  endpoints: (builder) => ({
    // AUTH
    register: builder.mutation<
      AuthResponse,
      { fullName: string; email: string; password: string }
    >({
      query: (body) => ({
        url: '/auth/register',
        method: 'POST',
        body,
      }),
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(setCredentials(data));
        } catch {
          // handled by caller
        }
      },
      invalidatesTags: ['Auth', 'User', 'Admin'],
    }),

    login: builder.mutation<AuthResponse, { email: string; password: string }>({
      query: (body) => ({
        url: '/auth/login',
        method: 'POST',
        body,
      }),
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(setCredentials(data));
        } catch {
          // handled by caller
        }
      },
      invalidatesTags: ['Auth', 'User', 'Project', 'Request', 'Admin'],
    }),

    getMe: builder.query<{ user: User }, void>({
      query: () => '/auth/me',
      providesTags: ['Auth'],
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(setCurrentUser(data.user));
        } catch (err) {
          const status = (err as { error?: { status?: number } })?.error?.status;
          if (status === 401 || status === 403) {
            dispatch(clearAuth());
          }
        }
      },
    }),

    forgotPassword: builder.mutation<
      { message: string; demoCode?: string },
      { email: string }
    >({
      query: (body) => ({
        url: '/auth/forgot-password',
        method: 'POST',
        body,
      }),
    }),

    resetPassword: builder.mutation<
      { message: string },
      { email: string; code: string; newPassword: string }
    >({
      query: (body) => ({
        url: '/auth/reset-password',
        method: 'POST',
        body,
      }),
    }),

    // USERS
    getUsers: builder.query<{ users: User[] }, GetUsersParams | void>({
      query: (params) => {
        const searchParams = new URLSearchParams();
        if (params?.search) searchParams.set('search', params.search);
        if (params?.skill && params.skill !== 'All')
          searchParams.set('skill', params.skill);
        if (params?.university)
          searchParams.set('university', params.university);
        if (params?.experience && params.experience !== 'All')
          searchParams.set('experience', params.experience);
        const qs = searchParams.toString();
        return qs ? `/users?${qs}` : '/users';
      },
      providesTags: ['User'],
    }),

    getUserById: builder.query<{ user: User }, string>({
      query: (id) => `/users/${id}`,
      providesTags: (_result, _error, id) => [{ type: 'User', id }],
    }),

    updateProfile: builder.mutation<{ user: User }, UpdateProfileDto>({
      query: (body) => ({
        url: '/users/profile',
        method: 'PUT',
        body,
      }),
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(setCurrentUser(data.user));
        } catch {
          // handled by caller
        }
      },
      invalidatesTags: ['Auth', 'User', 'Admin'],
    }),

    // PROJECTS
    getProjects: builder.query<{ projects: Project[] }, GetProjectsParams | void>({
      query: (params) => {
        const searchParams = new URLSearchParams();
        if (params?.search) searchParams.set('search', params.search);
        if (params?.category && params.category !== 'All')
          searchParams.set('category', params.category);
        if (params?.skill && params.skill !== 'All')
          searchParams.set('skill', params.skill);
        if (params?.experience && params.experience !== 'All')
          searchParams.set('experience', params.experience);
        if (params?.sort) searchParams.set('sort', params.sort);
        const qs = searchParams.toString();
        return qs ? `/projects?${qs}` : '/projects';
      },
      providesTags: (result) =>
        result
          ? [
              ...result.projects.map(({ id }) => ({
                type: 'Project' as const,
                id,
              })),
              { type: 'Project', id: 'LIST' },
            ]
          : [{ type: 'Project', id: 'LIST' }],
    }),

    getProjectById: builder.query<ProjectDetailsResponse, string>({
      query: (id) => `/projects/${id}`,
      providesTags: (_result, _error, id) => [{ type: 'Project', id }],
    }),

    createProject: builder.mutation<{ project: Project }, CreateProjectDto>({
      query: (body) => ({
        url: '/projects',
        method: 'POST',
        body,
      }),
      invalidatesTags: [{ type: 'Project', id: 'LIST' }, 'Admin'],
    }),

    updateProject: builder.mutation<
      { project: Project },
      { id: string; data: CreateProjectDto }
    >({
      query: ({ id, data }) => ({
        url: `/projects/${id}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'Project', id },
        { type: 'Project', id: 'LIST' },
        'Admin',
      ],
    }),

    updateProjectStatus: builder.mutation<
      { project: Project },
      { id: string; status: ProjectStatus }
    >({
      query: ({ id, status }) => ({
        url: `/projects/${id}/status`,
        method: 'PATCH',
        body: { status },
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'Project', id },
        { type: 'Project', id: 'LIST' },
        'Admin',
      ],
    }),

    deleteProject: builder.mutation<{ message: string; id: string }, string>({
      query: (id) => ({
        url: `/projects/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: (_result, _error, id) => [
        { type: 'Project', id },
        { type: 'Project', id: 'LIST' },
        'Request',
        'Admin',
      ],
    }),

    // TEAM REQUESTS
    sendRequest: builder.mutation<
      { request: TeamRequest },
      { projectId: string; whyJoin: string; contribution: string }
    >({
      query: ({ projectId, whyJoin, contribution }) => ({
        url: `/projects/${projectId}/requests`,
        method: 'POST',
        body: { whyJoin, contribution },
      }),
      invalidatesTags: (_result, _error, { projectId }) => [
        { type: 'Project', id: projectId },
        'Request',
        'Admin',
      ],
    }),

    getReceivedRequests: builder.query<{ requests: ReceivedRequest[] }, void>({
      query: () => '/requests/received',
      providesTags: ['Request'],
    }),

    getSentRequests: builder.query<{ requests: SentRequest[] }, void>({
      query: () => '/requests/sent',
      providesTags: ['Request'],
    }),

    respondToRequest: builder.mutation<
      { request: TeamRequest; project: Project },
      { id: string; status: 'Accepted' | 'Rejected' }
    >({
      query: ({ id, status }) => ({
        url: `/requests/${id}/status`,
        method: 'PATCH',
        body: { status },
      }),
      invalidatesTags: (result) => [
        'Request',
        'Admin',
        'User',
        { type: 'Project', id: 'LIST' },
        ...(result ? [{ type: 'Project' as const, id: result.project.id }] : []),
      ],
    }),

    cancelRequest: builder.mutation<{ message: string; id: string }, string>({
      query: (id) => ({
        url: `/requests/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Request', 'Admin'],
    }),

    // ADMIN
    getAdminStats: builder.query<AdminStatsResponse, void>({
      query: () => '/admin/stats',
      providesTags: ['Admin'],
    }),

    getAdminUsers: builder.query<{ users: User[] }, { search?: string } | void>({
      query: (params) => {
        const qs = params?.search
          ? `?search=${encodeURIComponent(params.search)}`
          : '';
        return `/admin/users${qs}`;
      },
      providesTags: ['Admin', 'User'],
    }),

    toggleUserStatus: builder.mutation<{ user: User }, string>({
      query: (id) => ({
        url: `/admin/users/${id}/toggle-status`,
        method: 'PATCH',
      }),
      invalidatesTags: ['Admin', 'User'],
    }),

    deleteUser: builder.mutation<{ message: string; id: string }, string>({
      query: (id) => ({
        url: `/admin/users/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: [
        'Admin',
        'User',
        { type: 'Project', id: 'LIST' },
        'Request',
      ],
    }),

    getAdminProjects: builder.query<
      { projects: Project[] },
      { search?: string } | void
    >({
      query: (params) => {
        const qs = params?.search
          ? `?search=${encodeURIComponent(params.search)}`
          : '';
        return `/admin/projects${qs}`;
      },
      providesTags: ['Admin', { type: 'Project', id: 'LIST' }],
    }),

    adminUpdateProjectStatus: builder.mutation<
      { project: Project },
      { id: string; status: ProjectStatus }
    >({
      query: ({ id, status }) => ({
        url: `/admin/projects/${id}/status`,
        method: 'PATCH',
        body: { status },
      }),
      invalidatesTags: (_result, _error, { id }) => [
        'Admin',
        { type: 'Project', id },
        { type: 'Project', id: 'LIST' },
      ],
    }),

    deleteAdminProject: builder.mutation<{ message: string; id: string }, string>(
      {
        query: (id) => ({
          url: `/admin/projects/${id}`,
          method: 'DELETE',
        }),
        invalidatesTags: (_result, _error, id) => [
          'Admin',
          { type: 'Project', id },
          { type: 'Project', id: 'LIST' },
          'Request',
        ],
      }
    ),
  }),
});

export const {
  useRegisterMutation,
  useLoginMutation,
  useGetMeQuery,
  useForgotPasswordMutation,
  useResetPasswordMutation,
  useGetUsersQuery,
  useGetUserByIdQuery,
  useUpdateProfileMutation,
  useGetProjectsQuery,
  useGetProjectByIdQuery,
  useCreateProjectMutation,
  useUpdateProjectMutation,
  useUpdateProjectStatusMutation,
  useDeleteProjectMutation,
  useSendRequestMutation,
  useGetReceivedRequestsQuery,
  useGetSentRequestsQuery,
  useRespondToRequestMutation,
  useCancelRequestMutation,
  useGetAdminStatsQuery,
  useGetAdminUsersQuery,
  useToggleUserStatusMutation,
  useDeleteUserMutation,
  useGetAdminProjectsQuery,
  useAdminUpdateProjectStatusMutation,
  useDeleteAdminProjectMutation,
} = apiSlice;
