import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { request } from "@/lib/http";

export interface Comment {
  id: number;
  postId: number;
  content: string;
  author: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateCommentRequest {
  content: string;
}

export interface UpdateCommentRequest {
  content: string;
}

export const commentKeys = {
  all: (postId: number) => ["posts", postId, "comments"] as const,
};

async function getComments(postId: number): Promise<Comment[]> {
  return request<Comment[]>(`/api/posts/${postId}/comments`);
}

async function createComment(
  postId: number,
  data: CreateCommentRequest,
): Promise<Comment> {
  return request<Comment>(`/api/posts/${postId}/comments`, {
    method: "POST",
    body: data,
  });
}

async function updateComment(
  postId: number,
  id: number,
  data: UpdateCommentRequest,
): Promise<Comment> {
  return request<Comment>(`/api/posts/${postId}/comments/${id}`, {
    method: "PUT",
    body: data,
  });
}

async function deleteComment(postId: number, id: number): Promise<undefined> {
  return request<undefined>(`/api/posts/${postId}/comments/${id}`, {
    method: "DELETE",
  });
}

export function useCommentsQuery(postId: number) {
  return useQuery({
    queryKey: commentKeys.all(postId),
    queryFn: () => getComments(postId),
  });
}

export function useCreateCommentMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      postId,
      data,
    }: {
      postId: number;
      data: CreateCommentRequest;
    }) => createComment(postId, data),
    onSuccess: (_comment, { postId }) => {
      queryClient.invalidateQueries({ queryKey: commentKeys.all(postId) });
    },
  });
}

export function useUpdateCommentMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      postId,
      id,
      data,
    }: {
      postId: number;
      id: number;
      data: UpdateCommentRequest;
    }) => updateComment(postId, id, data),
    onSuccess: (updated, { postId }) => {
      queryClient.setQueryData(
        commentKeys.all(postId),
        (prev: Comment[] | undefined) =>
          prev?.map((c) => (c.id === updated.id ? updated : c)),
      );
    },
  });
}

export function useDeleteCommentMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ postId, id }: { postId: number; id: number }) =>
      deleteComment(postId, id),
    onSuccess: (_void, { postId, id }) => {
      queryClient.setQueryData(
        commentKeys.all(postId),
        (prev: Comment[] | undefined) => prev?.filter((c) => c.id !== id),
      );
    },
  });
}
