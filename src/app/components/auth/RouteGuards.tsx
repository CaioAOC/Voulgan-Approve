import { Navigate } from "react-router";
import type { ReactNode } from "react";
import { getSessionUser } from "@/app/lib/auth";

type Role = "admin" | "client";

interface RequireAuthProps {
  role?: Role;
  children: ReactNode;
}

export function RequireAuth({ role, children }: RequireAuthProps) {
  const user = getSessionUser();

  if (!user) {
    return <Navigate to="/" replace />;
  }

  if (role && user.role !== role) {
    return (
      <Navigate
        to={user.role === "admin" ? "/admin" : "/dashboard"}
        replace
      />
    );
  }

  return <>{children}</>;
}

export function RedirectIfAuthenticated({
  children,
}: {
  children: ReactNode;
}) {
  const user = getSessionUser();

  if (!user) {
    return <>{children}</>;
  }

  return (
    <Navigate
      to={user.role === "admin" ? "/admin" : "/dashboard"}
      replace
    />
  );
}
