import { ArrowLeft, Heart, Pencil, Trash2 } from "lucide-react";
import { useState } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router";

import {
  useDeletePostMutation,
  useLikePostMutation,
  usePostQuery,
} from "@/api/posts";
import { useMeQuery } from "@/api/auth";
import { CommentSection } from "@/routes/posts/comment-section";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";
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

export function PostDetailPage() {
  const { id } = useParams<{ id: string }>();
  const postId = Number(id);
  const navigate = useNavigate();
  const { toast } = useToast();

  const { data: post, isPending, isError, error } = usePostQuery(postId);
  const { data: me } = useMeQuery();
  const deletePost = useDeletePostMutation();
  const likePost = useLikePostMutation();

  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  // 서버 단건 조회 응답에는 좋아요 여부가 없어 클릭 시점부터 로컬로 추적합니다.
  const [liked, setLiked] = useState(false);

  if (!id || isNaN(postId)) return <Navigate to="/posts" replace />;

  if (isPending) {
    return (
      <div className="flex h-40 items-center justify-center">
        <Spinner className="text-content-tertiary size-6" />
      </div>
    );
  }

  if (isError || !post) {
    return (
      <div className="rounded-2xl border-0 bg-[#FEEBEC] p-6 text-center">
        <p className="text-danger text-[14px] font-semibold">
          {error?.message ?? "게시글을 찾을 수 없어요."}
        </p>
        <Button asChild variant="secondary" size="md" className="mt-3">
          <Link to="/posts">목록으로</Link>
        </Button>
      </div>
    );
  }

  // 작성자와 현재 사용자가 동일한지 확인 (닉네임 기반 비교)
  const isAuthor = me?.nickname === post.author;

  function handleLike() {
    likePost.mutate(
      { postId, liked },
      {
        onSuccess: (result) => setLiked(result.liked),
        onError: (err) => {
          // 이미 좋아요한 상태(409 등)면 좋아요 상태로 맞춰 다시 시도할 수 있게 합니다.
          if (!liked) setLiked(true);
          toast(err.message ?? "좋아요 처리에 실패했어요.", "error");
        },
      },
    );
  }

  function handleDelete() {
    deletePost.mutate(postId, {
      onSuccess: () => {
        toast("게시글을 삭제했어요.", "success");
        void navigate("/posts");
      },
      onError: (err) => {
        toast(err.message ?? "삭제하지 못했어요.", "error");
        setShowDeleteDialog(false);
      },
    });
  }

  return (
    <>
      <article className="space-y-6">
        {/* Back */}
        <Button asChild variant="ghost" size="sm" className="-ml-2">
          <Link to="/posts">
            <ArrowLeft aria-hidden className="size-4" />
            게시판으로
          </Link>
        </Button>

        {/* Post */}
        <div className="bg-surface rounded-2xl">
          {/* Header */}
          <div className="border-border-subtle border-b p-8">
            <h1 className="text-content-primary text-[32px] leading-[1.3] font-bold tracking-tight">
              {post.title}
            </h1>

            {/* Meta */}
            <div className="text-content-tertiary mt-4 flex flex-wrap items-center gap-2 text-[14px]">
              <span className="text-content-secondary font-semibold">
                {post.author}
              </span>
              <span aria-hidden>·</span>
              <span>{formatDate(post.createdAt)}</span>
              {post.updatedAt !== post.createdAt && (
                <>
                  <span aria-hidden>·</span>
                  <span>수정 {formatDate(post.updatedAt)}</span>
                </>
              )}
            </div>

            {/* Actions */}
            {isAuthor && (
              <div className="mt-5 flex gap-2">
                <Button asChild variant="secondary" size="sm">
                  <Link to={`/posts/${post.id}/edit`}>
                    <Pencil aria-hidden className="size-3.5" />
                    수정
                  </Link>
                </Button>
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => setShowDeleteDialog(true)}
                  disabled={deletePost.isPending}
                >
                  {deletePost.isPending ? (
                    <Spinner className="size-3.5" />
                  ) : (
                    <Trash2 aria-hidden className="size-3.5" />
                  )}
                  삭제
                </Button>
              </div>
            )}
          </div>

          {/* Content */}
          <div className="p-8">
            <p className="text-content-primary text-[16px] leading-[1.8] whitespace-pre-wrap">
              {post.content}
            </p>
          </div>

          {/* Like */}
          <div className="border-border-subtle flex justify-center border-t p-8">
            <button
              type="button"
              onClick={handleLike}
              disabled={likePost.isPending}
              aria-pressed={liked}
              aria-label={liked ? "좋아요 취소" : "좋아요"}
              className={cn(
                "focus-visible:ring-brand-500/20 flex items-center gap-2 rounded-full px-6 py-2.5 text-[15px] font-semibold transition-colors focus-visible:ring-4 focus-visible:outline-none disabled:opacity-60",
                liked
                  ? "text-danger bg-[#FEEBEC]"
                  : "bg-surface-muted text-content-secondary hover:bg-surface-muted/70",
              )}
            >
              <Heart
                aria-hidden
                className={cn("size-5", liked && "fill-current")}
              />
              {post.likeCount}
            </button>
          </div>
        </div>
      </article>

      <CommentSection postId={postId} />

      {/* Delete confirm dialog */}
      <ConfirmDialog
        open={showDeleteDialog}
        title="게시글을 삭제할까요?"
        description="삭제된 게시글은 복구할 수 없어요."
        confirmLabel="삭제"
        dangerous
        onConfirm={handleDelete}
        onCancel={() => setShowDeleteDialog(false)}
      />
    </>
  );
}
