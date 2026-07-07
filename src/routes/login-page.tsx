import { type FormEvent, useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router";

import { useLoginMutation } from "@/api/auth";
import { useAuth } from "@/auth/auth-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { useToast } from "@/lib/toast";

interface LoginLocationState {
  from?: { pathname?: string; search?: string; hash?: string };
}

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();
  const login = useLoginMutation();
  // 이미 인증된 경우 판단은 RequireAuth와 동일한 소스(status)를 사용해야
  // /login ↔ 보호 경로 무한 리다이렉트를 피할 수 있다.
  const { status } = useAuth();

  // RequireAuth가 넘겨준 원래 목적지. 로그인 후 그곳으로 되돌려 보낸다.
  const fromLocation = (location.state as LoginLocationState | null)?.from;
  const from = fromLocation?.pathname
    ? `${fromLocation.pathname}${fromLocation.search ?? ""}${fromLocation.hash ?? ""}`
    : "/posts";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{ email?: string; password?: string }>(
    {},
  );

  // /me 검증까지 통과한 경우에만 원래 목적지(없으면 게시판)로 보낸다.
  // 토큰이 남아있어도 세션이 무효면 로그인 폼을 보여준다.
  if (status === "authenticated") return <Navigate to={from} replace />;

  function validate() {
    const e: typeof errors = {};
    if (!email) e.email = "이메일을 입력해 주세요.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      e.email = "올바른 이메일 형식이 아니에요.";
    if (!password) e.password = "비밀번호를 입력해 주세요.";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!validate()) return;

    login.mutate(
      { email, password },
      {
        onSuccess: () => {
          toast("로그인했어요.", "success");
          void navigate(from, { replace: true });
        },
        onError: (err) => {
          toast(err.message ?? "로그인하지 못했어요.", "error");
        },
      },
    );
  }

  return (
    <>
      <h1 className="text-content-primary mb-2 text-[28px] font-bold tracking-tight">
        로그인
      </h1>
      <p className="text-content-secondary mb-8 text-[15px]">
        이메일로 간편하게 시작하세요.
      </p>

      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        {/* Email */}
        <div className="space-y-2">
          <Label htmlFor="email">이메일</Label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? "email-error" : undefined}
          />
          {errors.email && (
            <p
              id="email-error"
              role="alert"
              className="text-danger mt-1.5 text-[13px]"
            >
              {errors.email}
            </p>
          )}
        </div>

        {/* Password */}
        <div className="space-y-2">
          <Label htmlFor="password">비밀번호</Label>
          <Input
            id="password"
            type="password"
            autoComplete="current-password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            aria-invalid={!!errors.password}
            aria-describedby={errors.password ? "password-error" : undefined}
          />
          {errors.password && (
            <p
              id="password-error"
              role="alert"
              className="text-danger mt-1.5 text-[13px]"
            >
              {errors.password}
            </p>
          )}
        </div>

        <Button
          type="submit"
          className="mt-4 w-full"
          disabled={login.isPending}
          aria-busy={login.isPending}
        >
          {login.isPending && <Spinner />}
          로그인
        </Button>
      </form>

      <p className="text-content-secondary mt-6 text-center text-[14px]">
        계정이 없으신가요?{" "}
        <Link
          to="/register"
          className="text-brand-500 font-semibold hover:underline"
        >
          회원가입
        </Link>
      </p>
    </>
  );
}
