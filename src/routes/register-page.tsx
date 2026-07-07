import { type FormEvent, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router";

import { useCreateUserMutation } from "@/api/users";
import { useLoginMutation } from "@/api/auth";
import { useAuth } from "@/auth/auth-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { useToast } from "@/lib/toast";

export function RegisterPage() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const createUser = useCreateUserMutation();
  const login = useLoginMutation();
  // 로그인 가드와 동일하게 status로 판단한다(스테일 토큰으로 인한 오작동 방지).
  const { status } = useAuth();

  const [form, setForm] = useState({
    email: "",
    nickname: "",
    password: "",
    confirmPassword: "",
  });
  const [errors, setErrors] = useState<Partial<typeof form>>({});

  if (status === "authenticated") return <Navigate to="/posts" replace />;

  function set(key: keyof typeof form) {
    return (e: React.ChangeEvent<HTMLInputElement>) =>
      setForm((prev) => ({ ...prev, [key]: e.target.value }));
  }

  function validate() {
    const e: typeof errors = {};
    if (!form.email) e.email = "이메일을 입력해 주세요.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
      e.email = "올바른 이메일 형식이 아니에요.";
    else if (form.email.length > 100) e.email = "이메일은 100자 이하여야 해요.";
    if (!form.nickname) e.nickname = "닉네임을 입력해 주세요.";
    else if (form.nickname.length < 2)
      e.nickname = "닉네임은 2자 이상이어야 해요.";
    else if (form.nickname.length > 20)
      e.nickname = "닉네임은 20자 이하여야 해요.";
    if (!form.password) e.password = "비밀번호를 입력해 주세요.";
    else if (form.password.length < 8)
      e.password = "비밀번호는 8자 이상이어야 해요.";
    else if (form.password.length > 64)
      e.password = "비밀번호는 64자 이하여야 해요.";
    if (!form.confirmPassword)
      e.confirmPassword = "비밀번호를 다시 입력해 주세요.";
    else if (form.password !== form.confirmPassword)
      e.confirmPassword = "비밀번호가 일치하지 않아요.";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!validate()) return;

    createUser.mutate(
      { email: form.email, nickname: form.nickname, password: form.password },
      {
        onSuccess: () => {
          // 회원가입 성공 후 자동 로그인
          login.mutate(
            { email: form.email, password: form.password },
            {
              onSuccess: () => {
                toast("회원가입을 완료했어요.", "success");
                void navigate("/posts");
              },
              onError: () => {
                toast("회원가입 완료. 로그인해 주세요.", "info");
                void navigate("/login");
              },
            },
          );
        },
        onError: (err) => {
          toast(err.message ?? "회원가입하지 못했어요.", "error");
        },
      },
    );
  }

  const isPending = createUser.isPending || login.isPending;

  return (
    <>
      <h1 className="text-content-primary mb-2 text-[28px] font-bold tracking-tight">
        회원가입
      </h1>
      <p className="text-content-secondary mb-8 text-[15px]">
        몇 가지만 입력하면 끝나요.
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
            value={form.email}
            onChange={set("email")}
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

        {/* Nickname */}
        <div className="space-y-2">
          <Label htmlFor="nickname">닉네임</Label>
          <Input
            id="nickname"
            type="text"
            autoComplete="username"
            placeholder="홍길동"
            value={form.nickname}
            onChange={set("nickname")}
            aria-invalid={!!errors.nickname}
            aria-describedby={errors.nickname ? "nickname-error" : undefined}
          />
          {errors.nickname && (
            <p
              id="nickname-error"
              role="alert"
              className="text-danger mt-1.5 text-[13px]"
            >
              {errors.nickname}
            </p>
          )}
        </div>

        {/* Password */}
        <div className="space-y-2">
          <Label htmlFor="password">비밀번호</Label>
          <Input
            id="password"
            type="password"
            autoComplete="new-password"
            placeholder="8자 이상 입력"
            value={form.password}
            onChange={set("password")}
            aria-invalid={!!errors.password}
            aria-describedby={errors.password ? "pw-error" : undefined}
          />
          {errors.password && (
            <p
              id="pw-error"
              role="alert"
              className="text-danger mt-1.5 text-[13px]"
            >
              {errors.password}
            </p>
          )}
        </div>

        {/* Confirm Password */}
        <div className="space-y-2">
          <Label htmlFor="confirmPassword">비밀번호 확인</Label>
          <Input
            id="confirmPassword"
            type="password"
            autoComplete="new-password"
            placeholder="••••••••"
            value={form.confirmPassword}
            onChange={set("confirmPassword")}
            aria-invalid={!!errors.confirmPassword}
            aria-describedby={
              errors.confirmPassword ? "confirm-pw-error" : undefined
            }
          />
          {errors.confirmPassword && (
            <p
              id="confirm-pw-error"
              role="alert"
              className="text-danger mt-1.5 text-[13px]"
            >
              {errors.confirmPassword}
            </p>
          )}
        </div>

        <Button
          type="submit"
          className="mt-4 w-full"
          disabled={isPending}
          aria-busy={isPending}
        >
          {isPending && <Spinner />}
          회원가입
        </Button>
      </form>

      <p className="text-content-secondary mt-6 text-center text-[14px]">
        이미 계정이 있으신가요?{" "}
        <Link
          to="/login"
          className="text-brand-500 font-semibold hover:underline"
        >
          로그인
        </Link>
      </p>
    </>
  );
}
