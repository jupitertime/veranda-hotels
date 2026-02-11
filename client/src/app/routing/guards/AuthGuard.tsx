import React from 'react';
import { Navigate, Outlet } from 'react-router';
import { useAppSelector } from '@/shared/hooks/hooksRedux';
import { CLIENT_ROUTES } from '@/shared/enums/clientRouter';

type AuthGuardProps = {
  allowedRoles?: string[];
};

export default function AuthGuard({ allowedRoles }: AuthGuardProps) {
  const user = useAppSelector((state) => state.user.user);

  if (!user) {
    return <Navigate to={CLIENT_ROUTES.AUTH} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to={CLIENT_ROUTES.MAIN} replace />;
  }

  return <Outlet />;
}
