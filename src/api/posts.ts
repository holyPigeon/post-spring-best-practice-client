import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
  type QueryKey,
} from "@tanstack/react-query";

import { request } from "@/lib/http";

export interface Post {
  id: number;
  title: string;
  content: string;
  author: string;
  liked: boolean;
  likeCount: number;
  createdAt: string;
  updatedAt: string;
}

interface PostResponse {
  id: number;
  title: string;
  content: string;
  author: string;
  liked?: boolean;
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
  lists: () => [...postKeys.all, "list"] as const,
  list: (params: PostListParams) => [...postKeys.all, "list", params] as const,
  detail: (id: number) => [...postKeys.all, id] as const,
};

function normalizePost(post: PostResponse): Post {
  return {
    ...post,
    liked: post.liked ?? false,
  };
}

function normalizePage(page: PageResponse<PostResponse>): PageResponse<Post> {
  return {
    ...page,
    content: page.content.map(normalizePost),
  };
}

function getOptimisticLikeCount(post: Post, nextLiked: boolean) {
  return Math.max(0, post.likeCount + (nextLiked ? 1 : -1));
}

function updatePostLikeState(
  post: Post,
  liked: boolean,
  likeCount: number,
): Post {
  return {
    ...post,
    liked,
    likeCount,
  };
}

function updatePagePost(
  page: PageResponse<Post>,
  postId: number,
  update: (post: Post) => Post,
): PageResponse<Post> {
  return {
    ...page,
    content: page.content.map((post) =>
      post.id === postId ? update(post) : post,
    ),
  };
}

async function getPosts(params: PostListParams): Promise<PageResponse<Post>> {
  const query = new URLSearchParams();
  if (params.page !== undefined) query.set("page", String(params.page));
  if (params.size !== undefined) query.set("size", String(params.size));
  if (params.sort !== undefined) query.set("sort", params.sort);
  const qs = query.toString();
  const page = await request<PageResponse<PostResponse>>(
    `/api/posts${qs ? `?${qs}` : ""}`,
  );
  return normalizePage(page);
}

async function getPost(id: number): Promise<Post> {
  const post = await request<PostResponse>(`/api/posts/${id}`);
  return normalizePost(post);
}

async function createPost(data: CreatePostRequest): Promise<Post> {
  const post = await request<PostResponse>("/api/posts", {
    method: "POST",
    body: data,
  });
  return normalizePost(post);
}

async function updatePost(id: number, data: UpdatePostRequest): Promise<Post> {
  const post = await request<PostResponse>(`/api/posts/${id}`, {
    method: "PUT",
    body: data,
  });
  return normalizePost(post);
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
    onMutate: async ({ postId, liked }) => {
      const nextLiked = !liked;
      await queryClient.cancelQueries({ queryKey: postKeys.detail(postId) });
      await queryClient.cancelQueries({ queryKey: postKeys.lists() });

      const previousPost = queryClient.getQueryData<Post>(
        postKeys.detail(postId),
      );
      const previousLists = queryClient.getQueriesData<PageResponse<Post>>({
        queryKey: postKeys.lists(),
      });

      queryClient.setQueryData<Post>(postKeys.detail(postId), (prev) =>
        prev
          ? updatePostLikeState(
              prev,
              nextLiked,
              getOptimisticLikeCount(prev, nextLiked),
            )
          : prev,
      );

      queryClient.setQueriesData<PageResponse<Post>>(
        { queryKey: postKeys.lists() },
        (prev) =>
          prev
            ? updatePagePost(prev, postId, (post) =>
                updatePostLikeState(
                  post,
                  nextLiked,
                  getOptimisticLikeCount(post, nextLiked),
                ),
              )
            : prev,
      );

      return { previousPost, previousLists };
    },
    onError: (_error, variables, context) => {
      if (context?.previousPost) {
        queryClient.setQueryData(
          postKeys.detail(variables.postId),
          context.previousPost,
        );
      }

      context?.previousLists.forEach(([queryKey, data]) => {
        queryClient.setQueryData(queryKey as QueryKey, data);
      });
    },
    onSuccess: (result) => {
      queryClient.setQueryData<Post>(postKeys.detail(result.postId), (prev) =>
        prev ? updatePostLikeState(prev, result.liked, result.likeCount) : prev,
      );
      queryClient.setQueriesData<PageResponse<Post>>(
        { queryKey: postKeys.lists() },
        (prev) =>
          prev
            ? updatePagePost(prev, result.postId, (post) =>
                updatePostLikeState(post, result.liked, result.likeCount),
              )
            : prev,
      );
    },
    onSettled: (_data, _error, variables) => {
      queryClient.invalidateQueries({ queryKey: postKeys.lists() });
      queryClient.invalidateQueries({
        queryKey: postKeys.detail(variables.postId),
      });
    },
  });
}
