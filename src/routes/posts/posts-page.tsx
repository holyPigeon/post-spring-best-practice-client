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
    <div className="bg-surface animate-pulse px-5 py-5 sm:px-6">
      <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_10rem] sm:items-center">
        <div>
          <div className="bg-surface-muted h-5 w-3/4 rounded" />
          <div className="bg-surface-muted mt-3 h-3.5 w-full rounded" />
          <div className="bg-surface-muted mt-1.5 h-3.5 w-2/3 rounded" />
        </div>
        <div className="space-y-2 sm:justify-self-end">
          <div className="bg-surface-muted h-3 w-24 rounded" />
          <div className="bg-surface-muted h-3 w-20 rounded" />
        </div>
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
    <section className="space-y-6">
      {/* Header */}
      <div className="bg-surface rounded-2xl p-6 sm:p-7">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
          <div className="space-y-2">
            <h1 className="text-content-primary text-[30px] leading-tight font-bold tracking-tight">
              게시판
            </h1>
            <p className="text-content-secondary text-[15px]">
              {data ? `총 ${data.totalElements}개` : "게시글 목록"}
            </p>
          </div>
          <Button asChild className="w-full sm:w-auto">
            <Link to="/posts/new">
              <Plus aria-hidden className="size-4" />새 게시글
            </Link>
          </Button>
        </div>

        {/* Sort */}
        <div className="border-border-subtle mt-6 flex justify-end border-t pt-5">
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
                    "focus-visible:ring-brand-500/20 rounded-full px-3 py-1.5 text-[13px] font-semibold transition-colors focus-visible:ring-4 focus-visible:outline-none",
                    active
                      ? "text-content-primary"
                      : "text-content-tertiary hover:text-content-secondary",
                  )}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Loading */}
      {isPending && (
        <div className="bg-surface divide-border-subtle divide-y overflow-hidden rounded-2xl">
          {Array.from({ length: 5 }).map((_, i) => (
            <PostSkeleton key={i} />
          ))}
        </div>
      )}

      {/* Error */}
      {isError && (
        <div className="bg-danger-soft rounded-2xl border-0 p-6 text-center">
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
        <div className="bg-surface rounded-2xl border-0 p-8 sm:p-10">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex gap-4">
              <span className="bg-surface-muted text-content-tertiary flex size-11 shrink-0 items-center justify-center rounded-xl">
                <Pencil aria-hidden className="size-5" />
              </span>
              <div>
                <h2 className="text-content-primary text-[18px] font-bold">
                  아직 게시글이 없어요
                </h2>
                <p className="text-content-secondary mt-1 text-[14px]">
                  첫 번째 글을 남기면 게시판의 흐름이 시작돼요.
                </p>
              </div>
            </div>
            <Button asChild size="md" className="w-full sm:w-auto">
              <Link to="/posts/new">게시글 작성</Link>
            </Button>
          </div>
        </div>
      )}

      {/* List */}
      {posts && posts.length > 0 && (
        <ul className="bg-surface divide-border-subtle divide-y overflow-hidden rounded-2xl">
          {posts.map((post) => (
            <li key={post.id}>
              <Link
                to={`/posts/${post.id}`}
                className="group hover:bg-surface-muted/50 focus-visible:ring-brand-500/20 block px-5 py-5 transition-colors focus-visible:ring-4 focus-visible:outline-none sm:px-6"
              >
                <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_10rem] sm:items-center">
                  <div className="min-w-0">
                    <h2 className="text-content-primary line-clamp-1 text-[17px] font-bold tracking-tight">
                      {post.title}
                    </h2>

                    <p className="text-content-secondary mt-2 line-clamp-2 max-w-prose text-[14px] leading-relaxed">
                      {post.content}
                    </p>
                  </div>

                  <div className="text-content-tertiary flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] sm:flex-col sm:items-end sm:gap-2">
                    <span className="text-content-secondary flex items-center gap-1 font-semibold">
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
