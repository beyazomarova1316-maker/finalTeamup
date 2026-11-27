import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useAppSelector } from '../store/store';
import { useGetMeQuery } from '../store/apiSlice';

function AuthLoadingScreen() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#FFF5FA]">
      <span className="loading loading-spinner loading-lg text-[#78436B]" />
    </div>
  );
}

export function RequireAuth({ children }: { children: ReactNode }) {
  const { token, user } = useAppSelector((state) => state.teamup);
  const { isLoading, isFetching } = useGetMeQuery(undefined, {
    skip: !token || Boolean(user),
  });

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (!user && (isLoading || isFetching)) {
    return <AuthLoadingScreen />;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}

export function RequireAdmin({ children }: { children: ReactNode }) {
  const { token, user } = useAppSelector((state) => state.teamup);
  const { isLoading, isFetching } = useGetMeQuery(undefined, {
    skip: !token || Boolean(user),
  });

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (!user && (isLoading || isFetching)) {
    return <AuthLoadingScreen />;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (user.role !== 'ADMIN') {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
}
