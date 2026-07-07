import { MessageCircle, Pencil, Trash2 } from "lucide-react";
import { type KeyboardEvent, useState } from "react";

import {
  useCommentsQuery,
  useCreateCommentMutation,
  useDeleteCommentMutation,
  useUpdateCommentMutation,
  type Comment,
} from "@/api/comments";
import { useAuth } from "@/auth/auth-context";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { isSubmitShortcut } from "@/lib/keyboard";
import { useToast } from "@/lib/toast";

function formatDate(iso: string) {
  return new Date(iso).toLocaleString("ko-KR", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function CommentSection({ postId }: { postId: number }) {
  const { toast } = useToast();

  const {
    data: comments,
    isPending,
    isError,
    error,
    refetch,
  } = useCommentsQuery(postId);
  const { user: me } = useAuth();
  const createComment = useCreateCommentMutation();
  const updateComment = useUpdateCommentMutation();
  const deleteComment = useDeleteCommentMutation();

  const [newContent, setNewContent] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editContent, setEditContent] = useState("");
  const [deletingId, setDeletingId] = useState<number | null>(null);

  function handleCreate() {
    if (!newContent.trim() || !me) return;
    createComment.mutate(
      { postId, data: { content: newContent.trim() } },
      {
        onSuccess: () => {
          toast("댓글을 등록했어요.", "success");
          setNewContent("");
        },
        onError: (err) => {
          toast(err.message ?? "댓글을 등록하지 못했어요.", "error");
        },
      },
    );
  }

  function handleCreateShortcut(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (!isSubmitShortcut(event)) return;
    event.preventDefault();
    handleCreate();
  }

  function handleEditStart(comment: Comment) {
    setEditingId(comment.id);
    setEditContent(comment.content);
  }

  function handleEditSave(comment: Comment) {
    if (!editContent.trim()) return;
    updateComment.mutate(
      { postId, id: comment.id, data: { content: editContent.trim() } },
      {
        onSuccess: () => {
          toast("댓글을 수정했어요.", "success");
          setEditingId(null);
        },
        onError: (err) => {
          toast(err.message ?? "댓글을 수정하지 못했어요.", "error");
        },
      },
    );
  }

  function handleEditShortcut(
    event: KeyboardEvent<HTMLTextAreaElement>,
    comment: Comment,
  ) {
    if (!isSubmitShortcut(event)) return;
    event.preventDefault();
    handleEditSave(comment);
  }

  function handleEditCancel() {
    setEditingId(null);
    setEditContent("");
  }

  function handleDeleteConfirm() {
    if (deletingId === null) return;
    deleteComment.mutate(
      { postId, id: deletingId },
      {
        onSuccess: () => {
          toast("댓글을 삭제했어요.", "success");
          setDeletingId(null);
        },
        onError: (err) => {
          toast(err.message ?? "댓글을 삭제하지 못했어요.", "error");
          setDeletingId(null);
        },
      },
    );
  }

  if (isPending) {
    return (
      <div className="flex h-40 items-center justify-center">
        <Spinner className="text-content-tertiary size-6" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="bg-danger-soft rounded-2xl border-0 p-6 text-center">
        <p className="text-danger text-[14px] font-semibold">
          {error?.message ?? "댓글을 불러올 수 없어요."}
        </p>
        <Button
          variant="secondary"
          size="md"
          className="mt-3"
          onClick={() => refetch()}
        >
          다시 시도
        </Button>
      </div>
    );
  }

  return (
    <>
      <div className="bg-surface overflow-hidden rounded-2xl">
        {/* Header */}
        <div className="px-6 pt-6 pb-2 sm:px-8">
          <h2 className="text-content-primary text-[19px] font-bold">
            댓글{" "}
            <span className="text-content-tertiary">
              {comments?.length ?? 0}
            </span>
          </h2>
        </div>

        {/* Comment list */}
        {!comments || comments.length === 0 ? (
          <div className="px-6 py-10 text-center sm:px-8">
            <span className="bg-surface-muted text-content-tertiary mx-auto flex size-11 items-center justify-center rounded-xl">
              <MessageCircle aria-hidden className="size-5" />
            </span>
            <p className="text-content-secondary mt-3 text-[14px] font-semibold">
              아직 댓글이 없어요
            </p>
            <p className="text-content-tertiary mt-1 text-[13px]">
              첫 댓글을 남겨 대화를 시작해 보세요.
            </p>
          </div>
        ) : (
          <ul className="divide-border-subtle divide-y">
            {comments.map((comment) => {
              const isAuthor = me?.nickname === comment.author;
              const isEditing = editingId === comment.id;

              return (
                <li key={comment.id} className="px-6 py-5 sm:px-8">
                  <div className="min-w-0">
                    <div className="flex items-start justify-between gap-4">
                      {/* Meta */}
                      <div className="text-content-tertiary flex flex-wrap items-center gap-2 text-[14px]">
                        <span className="text-content-secondary font-semibold">
                          {comment.author}
                        </span>
                        <span aria-hidden>·</span>
                        <span>{formatDate(comment.createdAt)}</span>
                        {comment.updatedAt !== comment.createdAt && (
                          <>
                            <span aria-hidden>·</span>
                            <span>수정 {formatDate(comment.updatedAt)}</span>
                          </>
                        )}
                      </div>

                      {/* Author actions */}
                      {isAuthor && !isEditing && (
                        <div className="flex shrink-0 gap-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            aria-label="댓글 수정"
                            onClick={() => handleEditStart(comment)}
                          >
                            <Pencil aria-hidden className="size-3.5" />
                          </Button>
                          <Button
                            variant="danger"
                            size="sm"
                            aria-label="댓글 삭제"
                            onClick={() => setDeletingId(comment.id)}
                          >
                            <Trash2 aria-hidden className="size-3.5" />
                          </Button>
                        </div>
                      )}
                    </div>

                    {/* Content / Edit mode */}
                    {isEditing ? (
                      <div className="mt-3 space-y-3">
                        <Label
                          htmlFor={`comment-${comment.id}-edit`}
                          className="sr-only"
                        >
                          댓글 수정
                        </Label>
                        <Textarea
                          id={`comment-${comment.id}-edit`}
                          value={editContent}
                          onChange={(e) => setEditContent(e.target.value)}
                          onKeyDown={(e) => handleEditShortcut(e, comment)}
                          className="min-h-[96px]"
                        />
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            onClick={() => handleEditSave(comment)}
                            disabled={
                              updateComment.isPending || !editContent.trim()
                            }
                          >
                            {updateComment.isPending && (
                              <Spinner className="size-3.5" />
                            )}
                            저장
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={handleEditCancel}
                          >
                            취소
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <p className="text-content-primary mt-2 max-w-prose text-[15px] leading-[1.7] whitespace-pre-wrap">
                        {comment.content}
                      </p>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}

        {/* New comment form */}
        {me && (
          <div className="border-border-subtle border-t px-6 py-5 sm:px-8">
            <div className="space-y-3">
              <Label htmlFor="new-comment-content">댓글 작성</Label>
              <Textarea
                id="new-comment-content"
                placeholder="댓글을 입력하세요"
                value={newContent}
                onChange={(e) => setNewContent(e.target.value)}
                onKeyDown={handleCreateShortcut}
                className="min-h-[120px]"
              />
              <div className="flex justify-end">
                <Button
                  size="md"
                  onClick={handleCreate}
                  disabled={createComment.isPending || !newContent.trim()}
                >
                  {createComment.isPending && <Spinner className="size-4" />}
                  댓글 등록
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Delete confirm dialog */}
      <ConfirmDialog
        open={deletingId !== null}
        title="댓글을 삭제할까요?"
        description="삭제된 댓글은 복구할 수 없어요."
        confirmLabel="삭제"
        dangerous
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeletingId(null)}
      />
    </>
  );
}
