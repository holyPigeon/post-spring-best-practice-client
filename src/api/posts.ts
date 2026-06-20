import {
  useMutation,
  useQuery,
  useQueryClient,
  keepPreviousData,
} from "@tanstack/react-query";

import { request } from "@/lib/http";

export interface Post {
  id: number;
  title: string;
  content: string;
  author: string;
  likeCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreatePostRequest {
  title: string;
  content: string;
}

export interface UpdatePostRequest {
  title: string;
  content: string;
}

export type PostSort = "LATEST" | "OLDEST";

export interface PostListParams {
  page?: number;
  size?: number;
  sort?: PostSort;
}

export interface PageResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  first: boolean;
  last: boolean;
}

export interface PostLikeResponse {
  postId: number;
  likeCount: number;
  liked: boolean;
}

export const postKeys = {
  all: ["posts"] as const,
  list: (params: PostListParams) => [...postKeys.all, "list", params] as const,
  detail: (id: number) => [...postKeys.all, id] as const,
};

async function getPosts(params: PostListParams): Promise<PageResponse<Post>> {
  const query = new URLSearchParams();
  if (params.page !== undefined) query.set("page", String(params.page));
  if (params.size !== undefined) query.set("size", String(params.size));
  if (params.sort !== undefined) query.set("sort", params.sort);
  const qs = query.toString();
  return request<PageResponse<Post>>(`/api/posts${qs ? `?${qs}` : ""}`);
}

async function getPost(id: number): Promise<Post> {
  return request<Post>(`/api/posts/${id}`);
}

async function createPost(data: CreatePostRequest): Promise<Post> {
  return request<Post>("/api/posts", { method: "POST", body: data });
}

async function updatePost(id: number, data: UpdatePostRequest): Promise<Post> {
  return request<Post>(`/api/posts/${id}`, { method: "PUT", body: data });
}

async function deletePost(id: number): Promise<undefined> {
  return request<undefined>(`/api/posts/${id}`, { method: "DELETE" });
}

async function likePost(postId: number): Promise<PostLikeResponse> {
  return request<PostLikeResponse>(`/api/posts/${postId}/likes`, {
    method: "POST",
  });
}

async function unlikePost(postId: number): Promise<PostLikeResponse> {
  return request<PostLikeResponse>(`/api/posts/${postId}/likes`, {
    method: "DELETE",
  });
}

export function usePostsQuery(params: PostListParams = {}) {
  return useQuery({
    queryKey: postKeys.list(params),
    queryFn: () => getPosts(params),
    placeholderData: keepPreviousData,
  });
}

export function usePostQuery(id: number) {
  return useQuery({
    queryKey: postKeys.detail(id),
    queryFn: () => getPost(id),
  });
}

export function useCreatePostMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createPost,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: postKeys.all }),
  });
}

export function useUpdatePostMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdatePostRequest }) =>
      updatePost(id, data),
    onSuccess: (updated) => {
      queryClient.setQueryData(postKeys.detail(updated.id), updated);
      queryClient.invalidateQueries({ queryKey: postKeys.all });
    },
  });
}

export function useDeletePostMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deletePost,
    onSuccess: (_void, id) => {
      queryClient.removeQueries({ queryKey: postKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: postKeys.all });
    },
  });
}

export function useLikePostMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ postId, liked }: { postId: number; liked: boolean }) =>
      liked ? unlikePost(postId) : likePost(postId),
    onSuccess: (result) => {
      queryClient.setQueryData<Post>(postKeys.detail(result.postId), (prev) =>
        prev ? { ...prev, likeCount: result.likeCount } : prev,
      );
      queryClient.invalidateQueries({ queryKey: postKeys.all });
    },
  });
}
