import { KeyRound, Pencil, User } from "lucide-react";
import { type FormEvent, useEffect, useRef, useState } from "react";

import { useAuth } from "@/auth/auth-context";
import {
  useUpdatePasswordMutation,
  useUpdateProfileMutation,
} from "@/api/users";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { useToast } from "@/lib/toast";

export function ProfilePage() {
  const { toast } = useToast();
  const { user: me, status } = useAuth();
  const isPending = status === "loading";

  const updateProfile = useUpdateProfileMutation();
  const updatePassword = useUpdatePasswordMutation();

  // Nickname form
  const [nickname, setNickname] = useState("");
  const [nicknameError, setNicknameError] = useState("");
  const [editingNickname, setEditingNickname] = useState(false);
  const nicknameInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editingNickname) nicknameInputRef.current?.focus();
  }, [editingNickname]);

  // Password form
  const [pw, setPw] = useState({ password: "", confirm: "" });
  const [pwErrors, setPwErrors] = useState<typeof pw>({
    password: "",
    confirm: "",
  });

  if (isPending) {
    return (
      <div className="flex h-40 items-center justify-center">
        <Spinner className="text-content-tertiary size-6" />
      </div>
    );
  }

  if (!me) return null;

  // ── Nickname ─────────────────────────────────────────────
  function startEditNickname() {
    setNickname(me?.nickname ?? "");
    setNicknameError("");
    setEditingNickname(true);
  }

  function handleNicknameSubmit(e: FormEvent) {
    e.preventDefault();
    if (!me) return;
    if (!nickname.trim()) {
      setNicknameError("닉네임을 입력해 주세요.");
      return;
    }
    if (nickname.trim().length < 2) {
      setNicknameError("닉네임은 2자 이상이어야 해요.");
      return;
    }
    if (nickname.trim().length > 20) {
      setNicknameError("닉네임은 20자 이하여야 해요.");
      return;
    }
    setNicknameError("");

    updateProfile.mutate(
      { nickname: nickname.trim() },
      {
        onSuccess: () => {
          toast("닉네임을 변경했어요.", "success");
          setEditingNickname(false);
        },
        onError: (err) => {
          toast(err.message ?? "닉네임을 변경하지 못했어요.", "error");
        },
      },
    );
  }

  // ── Password ─────────────────────────────────────────────
  function handlePasswordSubmit(e: FormEvent) {
    e.preventDefault();
    if (!me) return;
    const errs = { password: "", confirm: "" };
    if (!pw.password) errs.password = "새 비밀번호를 입력해 주세요.";
    else if (pw.password.length < 8)
      errs.password = "비밀번호는 8자 이상이어야 해요.";
    else if (pw.password.length > 64)
      errs.password = "비밀번호는 64자 이하여야 해요.";
    if (!pw.confirm) errs.confirm = "비밀번호를 다시 입력해 주세요.";
    else if (pw.password !== pw.confirm)
      errs.confirm = "비밀번호가 일치하지 않아요.";
    setPwErrors(errs);
    if (errs.password || errs.confirm) return;

    updatePassword.mutate(
      { password: pw.password },
      {
        onSuccess: () => {
          toast("비밀번호를 변경했어요.", "success");
          setPw({ password: "", confirm: "" });
        },
        onError: (err) => {
          toast(err.message ?? "비밀번호를 변경하지 못했어요.", "error");
        },
      },
    );
  }

  return (
    <div className="space-y-8">
      <h1 className="text-content-primary text-[28px] font-bold tracking-tight">
        프로필
      </h1>

      {/* ── 계정 정보 ── */}
      <section className="bg-surface rounded-2xl">
        <div className="border-border-subtle flex items-center gap-2 border-b px-8 py-5">
          <User aria-hidden className="text-content-tertiary size-4" />
          <h2 className="text-content-primary text-[20px] font-bold tracking-tight">
            계정 정보
          </h2>
        </div>

        <div className="space-y-5 p-8">
          {/* Email – read only */}
          <div className="space-y-2">
            <Label>이메일</Label>
            <p className="bg-surface-muted text-content-secondary flex h-14 items-center rounded-xl border-0 px-4 text-[15px]">
              {me.email}
            </p>
          </div>

          {/* Nickname */}
          <div className="space-y-2">
            <Label>닉네임</Label>
            {editingNickname ? (
              <form onSubmit={handleNicknameSubmit} className="space-y-3">
                <Input
                  type="text"
                  ref={nicknameInputRef}
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  aria-invalid={!!nicknameError}
                  aria-describedby={
                    nicknameError ? "nickname-error" : undefined
                  }
                />
                {nicknameError && (
                  <p
                    id="nickname-error"
                    role="alert"
                    className="text-danger text-[13px]"
                  >
                    {nicknameError}
                  </p>
                )}
                <div className="flex gap-2">
                  <Button
                    type="submit"
                    size="md"
                    disabled={updateProfile.isPending}
                    aria-busy={updateProfile.isPending}
                  >
                    {updateProfile.isPending && <Spinner />}
                    저장
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="md"
                    onClick={() => setEditingNickname(false)}
                  >
                    취소
                  </Button>
                </div>
              </form>
            ) : (
              <div className="flex items-center gap-2">
                <p className="bg-surface-muted text-content-primary flex h-14 flex-1 items-center rounded-xl border-0 px-4 text-[15px] font-medium">
                  {me.nickname}
                </p>
                <Button
                  variant="secondary"
                  size="md"
                  onClick={startEditNickname}
                >
                  <Pencil aria-hidden className="size-3.5" />
                  변경
                </Button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ── 비밀번호 변경 ── */}
      <section className="bg-surface rounded-2xl">
        <div className="border-border-subtle flex items-center gap-2 border-b px-8 py-5">
          <KeyRound aria-hidden className="text-content-tertiary size-4" />
          <h2 className="text-content-primary text-[20px] font-bold tracking-tight">
            비밀번호 변경
          </h2>
        </div>

        <form
          onSubmit={handlePasswordSubmit}
          noValidate
          className="space-y-5 p-8"
        >
          {/* New password */}
          <div className="space-y-2">
            <Label htmlFor="new-password">새 비밀번호</Label>
            <Input
              id="new-password"
              type="password"
              autoComplete="new-password"
              placeholder="8자 이상 입력"
              value={pw.password}
              onChange={(e) =>
                setPw((prev) => ({ ...prev, password: e.target.value }))
              }
              aria-invalid={!!pwErrors.password}
              aria-describedby={pwErrors.password ? "new-pw-error" : undefined}
            />
            {pwErrors.password && (
              <p
                id="new-pw-error"
                role="alert"
                className="text-danger text-[13px]"
              >
                {pwErrors.password}
              </p>
            )}
          </div>

          {/* Confirm password */}
          <div className="space-y-2">
            <Label htmlFor="confirm-password">비밀번호 확인</Label>
            <Input
              id="confirm-password"
              type="password"
              autoComplete="new-password"
              placeholder="••••••••"
              value={pw.confirm}
              onChange={(e) =>
                setPw((prev) => ({ ...prev, confirm: e.target.value }))
              }
              aria-invalid={!!pwErrors.confirm}
              aria-describedby={
                pwErrors.confirm ? "confirm-pw-error" : undefined
              }
            />
            {pwErrors.confirm && (
              <p
                id="confirm-pw-error"
                role="alert"
                className="text-danger text-[13px]"
              >
                {pwErrors.confirm}
              </p>
            )}
          </div>

          <div className="border-border-subtle flex border-t pt-5">
            <Button
              type="submit"
              size="md"
              className="w-full sm:ml-auto sm:w-auto"
              disabled={updatePassword.isPending}
              aria-busy={updatePassword.isPending}
            >
              {updatePassword.isPending && <Spinner />}
              비밀번호 변경
            </Button>
          </div>
        </form>
      </section>
    </div>
  );
}
