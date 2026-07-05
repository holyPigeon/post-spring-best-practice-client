import { createBrowserRouter, Navigate, type RouteObject } from "react-router";

import { RequireAuth } from "@/auth/require-auth";
import { AdminLayout } from "@/layouts/admin-layout";
import { AuthLayout } from "@/layouts/auth-layout";
import { RootLayout } from "@/layouts/root-layout";
import { AdminUserDetailPage } from "@/routes/admin/admin-user-detail-page";
import { AdminUsersPage } from "@/routes/admin/admin-users-page";
import { LoginPage } from "@/routes/login-page";
import { NotFoundPage } from "@/routes/not-found-page";
import { PostCreatePage } from "@/routes/posts/post-create-page";
import { PostDetailPage } from "@/routes/posts/post-detail-page";
import { PostEditPage } from "@/routes/posts/post-edit-page";
import { PostsPage } from "@/routes/posts/posts-page";
import { ProfilePage } from "@/routes/profile/profile-page";
import { RegisterPage } from "@/routes/register-page";
import { RouteError } from "@/routes/route-error";

export const routes = [
  // ── Auth routes (guest only) ──────────────────────────────
  {
    element: <AuthLayout />,
    errorElement: <RouteError />,
    children: [
      {
        path: "/login",
        element: <LoginPage />,
      },
      {
        path: "/register",
        element: <RegisterPage />,
      },
    ],
  },

  // ── Protected routes ──────────────────────────────────────
  // 로그인 필수 영역. RequireAuth가 인증 상태 확인(로딩 표시)과
  // 미인증 시 from을 기억한 리다이렉트를 담당한다.
  {
    path: "/",
    element: <RequireAuth />,
    errorElement: <RouteError />,
    children: [
      {
        element: <RootLayout />,
        children: [
          {
            index: true,
            element: <Navigate to="/posts" replace />,
          },
          {
            path: "posts",
            children: [
              { index: true, element: <PostsPage /> },
              { path: "new", element: <PostCreatePage /> },
              { path: ":id", element: <PostDetailPage /> },
              { path: ":id/edit", element: <PostEditPage /> },
            ],
          },
          {
            path: "profile",
            element: <ProfilePage />,
          },
          {
            path: "admin",
            element: <RequireAuth requireAdmin />,
            children: [
              {
                element: <AdminLayout />,
                children: [
                  {
                    index: true,
                    element: <AdminUsersPage />,
                  },
                  {
                    path: "users/:userId",
                    element: <AdminUserDetailPage />,
                  },
                ],
              },
            ],
          },
          {
            path: "*",
            element: <NotFoundPage />,
          },
        ],
      },
    ],
  },
] satisfies RouteObject[];

export const router = createBrowserRouter(routes);
