import { FileText, LogOut, Shield, User } from "lucide-react";
import { Link, Navigate, Outlet, useNavigate } from "react-router";

import { useMeQuery, useLogoutMutation } from "@/api/auth";
import { Button } from "@/components/ui/button";
import { Toaster } from "@/components/ui/toaster";
import { useToast } from "@/lib/toast";
import { tokenStore } from "@/lib/http";

/** 비로그인 상태면 /login으로 리다이렉트 */
function useRequireAuth() {
  return !tokenStore.getAccess();
}

export function RootLayout() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const logout = useLogoutMutation();
  const { data: me } = useMeQuery();

  const shouldRedirect = useRequireAuth();
  if (shouldRedirect) return <Navigate to="/login" replace />;

  const isAdmin = me?.role === "ADMIN";

  function handleLogout() {
    logout.mutate(undefined, {
      onSuccess: () => {
        toast("로그아웃했어요.", "info");
        void navigate("/login");
      },
      onError: () => {
        // 실패해도 토큰은 이미 지워짐
        void navigate("/login");
      },
    });
  }

  return (
    <div className="bg-surface-page text-content-primary min-h-dvh">
      {/* Header */}
      <header className="border-border-subtle bg-surface/80 sticky top-0 z-40 border-b backdrop-blur">
        <div className="mx-auto flex h-16 w-full max-w-3xl items-center justify-between px-5">
          {/* Logo */}
          <Link
            to="/posts"
            className="text-content-primary flex items-center gap-2 font-bold tracking-tight transition-opacity hover:opacity-80"
          >
            <span className="bg-brand-500 flex size-8 items-center justify-center rounded-lg text-white">
              <FileText aria-hidden className="size-4" />
            </span>
            <span className="hidden sm:inline">PostBoard</span>
          </Link>

          {/* Nav */}
          <nav aria-label="주요 메뉴" className="flex items-center gap-1">
            <Button asChild variant="ghost" size="sm">
              <Link to="/posts">게시판</Link>
            </Button>
            {isAdmin && (
              <Button asChild variant="ghost" size="sm">
                <Link to="/admin" aria-label="관리자">
                  <Shield aria-hidden className="size-4" />
                  <span className="hidden sm:inline">관리자</span>
                </Link>
              </Button>
            )}
          </nav>

          {/* Right actions */}
          <div className="flex items-center gap-1">
            {me && (
              <Button asChild variant="ghost" size="sm">
                <Link to="/profile" aria-label="프로필">
                  <User aria-hidden className="size-4" />
                  <span className="hidden sm:inline">{me.nickname}</span>
                </Link>
              </Button>
            )}
            <Button
              variant="ghost"
              size="sm"
              onClick={handleLogout}
              disabled={logout.isPending}
              aria-label="로그아웃"
            >
              <LogOut aria-hidden className="size-4" />
              <span className="hidden sm:inline">로그아웃</span>
            </Button>
          </div>
        </div>
      </header>

      {/* Main */}
      <main id="main-content" className="mx-auto w-full max-w-3xl px-5 py-12">
        <Outlet />
      </main>

      <Toaster />
    </div>
  );
}
