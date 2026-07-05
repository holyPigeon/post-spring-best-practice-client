import { useMutation, useQuery } from "@tanstack/react-query";

import { request, tokenStore } from "@/lib/http";

export type UserRole = "USER" | "ADMIN";

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LogoutRequest {
  refreshToken: string;
}

export interface MeResponse {
  id: number;
  email: string;
  nickname: string;
  role: UserRole;
}

export const authKeys = {
  me: ["auth", "me"] as const,
};

export async function login(data: LoginRequest): Promise<AuthTokens> {
  const tokens = await request<AuthTokens>("/api/auth/login", {
    method: "POST",
    body: data,
    auth: false,
  });
  tokenStore.set(tokens.accessToken, tokens.refreshToken);
  return tokens;
}

export async function logout(): Promise<void> {
  const refreshToken = tokenStore.getRefresh();
  try {
    if (refreshToken) {
      await request<undefined>("/api/auth/logout", {
        method: "POST",
        body: { refreshToken } satisfies LogoutRequest,
        auth: false,
      });
    }
  } finally {
    // 서버 로그아웃 실패와 무관하게 로컬 세션은 반드시 정리한다.
    tokenStore.clear();
  }
}

export async function getMe(): Promise<MeResponse> {
  return request<MeResponse>("/api/auth/me");
}

// ── React Query 훅 ────────────────────────────────────────────
// AuthProvider는 tokenStore를 구독하므로, 아래 훅이 login/logout으로
// 토큰을 갱신하면 인증 컨텍스트도 자동으로 동기화된다.

export function useMeQuery() {
  return useQuery({
    queryKey: authKeys.me,
    queryFn: getMe,
    enabled: !!tokenStore.getAccess(),
  });
}

export function useLoginMutation() {
  return useMutation({ mutationFn: login });
}

export function useLogoutMutation() {
  return useMutation({ mutationFn: logout });
}
