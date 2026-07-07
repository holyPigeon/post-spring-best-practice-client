import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { authKeys } from "@/api/auth";
import { request } from "@/lib/http";

export interface User {
  id: number;
  email: string;
  nickname: string;
  createdAt: string;
  updatedAt: string;
}

export interface AdminUser extends User {
  role: "USER" | "ADMIN";
}

export interface CreateUserRequest {
  email: string;
  nickname: string;
  password: string;
}

export interface UpdateProfileRequest {
  nickname: string;
}

export interface UpdatePasswordRequest {
  password: string;
}

export const userKeys = {
  me: ["users", "me"] as const,
  admin: {
    all: ["admin", "users"] as const,
    detail: (id: number) => ["admin", "users", id] as const,
  },
};

// ── 회원가입 (공개) ─────────────────────────────────────────
async function createUser(data: CreateUserRequest): Promise<User> {
  return request<User>("/api/users", {
    method: "POST",
    body: data,
    auth: false,
  });
}

export function useCreateUserMutation() {
  return useMutation({ mutationFn: createUser });
}

// ── 내 계정 (/api/users/me) ─────────────────────────────────
async function getMyProfile(): Promise<User> {
  return request<User>("/api/users/me");
}

async function updateMyProfile(data: UpdateProfileRequest): Promise<User> {
  return request<User>("/api/users/me", { method: "PUT", body: data });
}

async function updateMyPassword(
  data: UpdatePasswordRequest,
): Promise<undefined> {
  return request<undefined>("/api/users/me/password", {
    method: "PATCH",
    body: data,
  });
}

async function deleteMyAccount(): Promise<undefined> {
  return request<undefined>("/api/users/me", { method: "DELETE" });
}

export function useMyProfileQuery() {
  return useQuery({ queryKey: userKeys.me, queryFn: getMyProfile });
}

export function useUpdateProfileMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateMyProfile,
    onSuccess: (updated) => {
      queryClient.setQueryData(userKeys.me, updated);
      // 헤더 등에서 쓰는 /api/auth/me 캐시도 갱신
      queryClient.invalidateQueries({ queryKey: authKeys.me });
    },
  });
}

export function useUpdatePasswordMutation() {
  return useMutation({ mutationFn: updateMyPassword });
}

export function useDeleteMyAccountMutation() {
  return useMutation({ mutationFn: deleteMyAccount });
}

// ── 관리자 (/api/admin/users, ADMIN 전용) ───────────────────
async function getAdminUsers(): Promise<AdminUser[]> {
  return request<AdminUser[]>("/api/admin/users");
}

async function getAdminUser(id: number): Promise<AdminUser> {
  return request<AdminUser>(`/api/admin/users/${id}`);
}

async function deleteAdminUser(id: number): Promise<undefined> {
  return request<undefined>(`/api/admin/users/${id}`, { method: "DELETE" });
}

export function useAdminUsersQuery() {
  return useQuery({ queryKey: userKeys.admin.all, queryFn: getAdminUsers });
}

export function useAdminUserQuery(id: number) {
  return useQuery({
    queryKey: userKeys.admin.detail(id),
    queryFn: () => getAdminUser(id),
  });
}

export function useDeleteAdminUserMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteAdminUser,
    onSuccess: (_void, id) => {
      queryClient.removeQueries({ queryKey: userKeys.admin.detail(id) });
      queryClient.invalidateQueries({ queryKey: userKeys.admin.all });
    },
  });
}
