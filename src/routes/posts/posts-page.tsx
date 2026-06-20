import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Heart,
  Pencil,
  Plus,
  User,
} from "lucide-react";
import { useState } from "react";
import { Link } from "react-router";

import { type PostSort, usePostsQuery } from "@/api/posts";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const PAGE_SIZE = 10;

const SORT_OPTIONS: { value: PostSort; label: string }[] = [
  { value: "LATEST", label: "최신순" },
  { value: "OLDEST", label: "오래된순" },
];

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("ko-KR", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function PostSkeleton() {
  return (
    <div className="bg-surface animate-pulse rounded-2xl border-0 p-6">
      <div className="bg-surface-muted h-5 w-3/4 rounded" />
      <div className="bg-surface-muted mt-3 h-3.5 w-full rounded" />
      <div className="bg-surface-muted mt-1.5 h-3.5 w-2/3 rounded" />
      <div className="mt-4 flex gap-4">
        <div className="bg-surface-muted h-3 w-20 rounded" />
        <div className="bg-surface-muted h-3 w-24 rounded" />
      </div>
    </div>
  );
}

export function PostsPage() {
  const [page, setPage] = useState(0);
  const [sort, setSort] = useState<PostSort>("LATEST");

  const { data, isPending, isError, error, refetch } = usePostsQuery({
    page,
    size: PAGE_SIZE,
    sort,
  });

  const posts = data?.content;

  function changeSort(next: PostSort) {
    setSort(next);
    setPage(0);
  }

  return (
    <section className="space-y-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-content-primary text-[28px] font-bold tracking-tight">
            게시판
          </h1>
          <p className="text-content-secondary mt-1 text-[15px]">
            {data
              ? `총 ${data.totalElements}개의 게시글이 있어요`
              : "게시글 목록"}
          </p>
        </div>
        <Button asChild className="w-full sm:w-auto">
          <Link to="/posts/new">
            <Plus aria-hidden className="size-4" />새 게시글
          </Link>
        </Button>
      </div>

      {/* Sort */}
      <div className="flex gap-1" role="tablist" aria-label="정렬 기준">
        {SORT_OPTIONS.map((option) => {
          const active = sort === option.value;
          return (
            <button
              key={option.value}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => changeSort(option.value)}
              className={cn(
                "focus-visible:ring-brand-500/20 rounded-full px-4 py-1.5 text-[13px] font-semibold transition-colors focus-visible:ring-4 focus-visible:outline-none",
                active
                  ? "bg-content-primary text-surface"
                  : "bg-surface text-content-secondary hover:bg-surface-muted",
              )}
            >
              {option.label}
            </button>
          );
        })}
      </div>

      {/* Loading */}
      {isPending && (
        <div className="space-y-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <PostSkeleton key={i} />
          ))}
        </div>
      )}

      {/* Error */}
      {isError && (
        <div className="rounded-2xl border-0 bg-[#FEEBEC] p-6 text-center">
          <p className="text-danger text-[14px] font-semibold">
            {error?.message ?? "게시글을 불러오지 못했어요."}
          </p>
          <Button
            variant="secondary"
            size="md"
            className="mt-3"
            onClick={() => void refetch()}
          >
            다시 시도
          </Button>
        </div>
      )}

      {/* Empty */}
      {!isPending && !isError && posts?.length === 0 && (
        <div className="bg-surface rounded-2xl border-0 p-12 text-center">
          <Pencil
            aria-hidden
            className="text-content-tertiary mx-auto size-8"
          />
          <h2 className="text-content-primary mt-3 text-[17px] font-bold">
            아직 게시글이 없어요
          </h2>
          <p className="text-content-secondary mt-1 text-[14px]">
            첫 번째 게시글을 작성해 보세요.
          </p>
          <Button asChild size="md" className="mt-5">
            <Link to="/posts/new">게시글 작성</Link>
          </Button>
        </div>
      )}

      {/* List */}
      {posts && posts.length > 0 && (
        <ul className="space-y-2">
          {posts.map((post) => (
            <li key={post.id}>
              <Link
                to={`/posts/${post.id}`}
                className="group bg-surface hover:bg-surface-muted/60 focus-visible:ring-brand-500/20 block rounded-2xl border-0 p-6 transition-colors focus-visible:ring-4 focus-visible:outline-none"
              >
                <div className="flex items-start justify-between gap-3">
                  <h2 className="text-content-primary line-clamp-1 text-[17px] font-bold tracking-tight">
                    {post.title}
                  </h2>
                  <Badge variant="default" className="shrink-0">
                    #{post.id}
                  </Badge>
                </div>

                <p className="text-content-secondary mt-2 line-clamp-2 text-[14px] leading-relaxed">
                  {post.content}
                </p>

                <div className="text-content-tertiary mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px]">
                  <span className="flex items-center gap-1">
                    <User aria-hidden className="size-3.5" />
                    {post.author}
                  </span>
                  <span className="flex items-center gap-1">
                    <Calendar aria-hidden className="size-3.5" />
                    {formatDate(post.createdAt)}
                  </span>
                  <span className="flex items-center gap-1">
                    <Heart aria-hidden className="size-3.5" />
                    {post.likeCount}
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}

      {/* Pagination */}
      {data && data.totalPages > 1 && (
        <nav
          className="flex items-center justify-center gap-4"
          aria-label="페이지 이동"
        >
          <Button
            variant="secondary"
            size="md"
            onClick={() => setPage((p) => Math.max(0, p - 1))}
            disabled={data.first}
          >
            <ChevronLeft aria-hidden className="size-4" />
            이전
          </Button>
          <span className="text-content-secondary text-[14px] font-semibold">
            {data.page + 1} / {data.totalPages}
          </span>
          <Button
            variant="secondary"
            size="md"
            onClick={() => setPage((p) => p + 1)}
            disabled={data.last}
          >
            다음
            <ChevronRight aria-hidden className="size-4" />
          </Button>
        </nav>
      )}
    </section>
  );
}
