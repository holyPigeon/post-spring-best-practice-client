import { ArrowLeft } from "lucide-react";
import { type FormEvent, type KeyboardEvent, useEffect, useState } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router";

import { usePostQuery, useUpdatePostMutation } from "@/api/posts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { isSubmitShortcut } from "@/lib/keyboard";
import { useToast } from "@/lib/toast";

const TITLE_MAX_LENGTH = 100;
const CONTENT_MAX_LENGTH = 5000;

export function PostEditPage() {
  const { id } = useParams<{ id: string }>();
  const postId = Number(id);
  const navigate = useNavigate();
  const { toast } = useToast();

  const { data: post, isPending, isError } = usePostQuery(postId);
  const updatePost = useUpdatePostMutation();

  const [form, setForm] = useState({ title: "", content: "" });
  const [errors, setErrors] = useState<Partial<typeof form>>({});
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    if (post && !initialized) {
      setForm({ title: post.title, content: post.content });
      setInitialized(true);
    }
  }, [post, initialized]);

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
      <div className="bg-danger-soft rounded-2xl border-0 p-6 text-center">
        <p className="text-danger text-[14px] font-semibold">
          게시글을 찾을 수 없어요.
        </p>
        <Button asChild variant="secondary" size="md" className="mt-3">
          <Link to="/posts">목록으로</Link>
        </Button>
      </div>
    );
  }

  function set(key: keyof typeof form) {
    return (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setForm((prev) => ({ ...prev, [key]: e.target.value }));
  }

  function validate() {
    const e: typeof errors = {};
    if (!form.title.trim()) e.title = "제목을 입력해 주세요.";
    else if (form.title.length > TITLE_MAX_LENGTH)
      e.title = `제목은 ${TITLE_MAX_LENGTH}자 이내로 입력해 주세요.`;
    if (!form.content.trim()) e.content = "내용을 입력해 주세요.";
    else if (form.content.length > CONTENT_MAX_LENGTH)
      e.content = `내용은 ${CONTENT_MAX_LENGTH}자 이내로 입력해 주세요.`;
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function handleSubmitShortcut(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (!isSubmitShortcut(event)) return;
    event.preventDefault();
    event.currentTarget.form?.requestSubmit();
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!validate()) return;

    updatePost.mutate(
      {
        id: postId,
        data: { title: form.title.trim(), content: form.content.trim() },
      },
      {
        onSuccess: () => {
          toast("게시글을 수정했어요.", "success");
          void navigate(`/posts/${postId}`);
        },
        onError: (err) => {
          toast(err.message ?? "수정하지 못했어요.", "error");
        },
      },
    );
  }

  return (
    <div className="space-y-6">
      {/* Back */}
      <Button asChild variant="ghost" size="md" className="-ml-3">
        <Link to={`/posts/${postId}`}>
          <ArrowLeft aria-hidden className="size-4" />
          게시글로
        </Link>
      </Button>

      <div className="bg-surface overflow-hidden rounded-2xl">
        <div className="border-border-subtle border-b px-6 py-5 sm:px-8">
          <h1 className="text-content-primary text-[22px] font-bold tracking-tight">
            게시글 수정
          </h1>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          {/* Title */}
          <div className="border-border-subtle space-y-2 border-b px-6 py-6 sm:px-8">
            <div className="flex items-center justify-between gap-3">
              <Label htmlFor="title">제목</Label>
              <span
                id="title-count"
                className="text-content-tertiary text-[12px] font-semibold"
              >
                {form.title.length} / {TITLE_MAX_LENGTH}
              </span>
            </div>
            <Input
              id="title"
              type="text"
              placeholder="게시글 제목을 입력하세요"
              maxLength={TITLE_MAX_LENGTH}
              value={form.title}
              onChange={set("title")}
              aria-invalid={!!errors.title}
              aria-describedby={
                errors.title ? "title-error title-count" : "title-count"
              }
            />
            {errors.title && (
              <p
                id="title-error"
                role="alert"
                className="text-danger mt-1.5 text-[13px]"
              >
                {errors.title}
              </p>
            )}
          </div>

          {/* Content */}
          <div className="space-y-2 px-6 py-6 sm:px-8">
            <div className="flex items-center justify-between gap-3">
              <Label htmlFor="content">내용</Label>
              <span
                id="content-count"
                className="text-content-tertiary text-[12px] font-semibold"
              >
                {form.content.length} / {CONTENT_MAX_LENGTH}
              </span>
            </div>
            <Textarea
              id="content"
              placeholder="게시글 내용을 입력하세요"
              className="min-h-[320px]"
              maxLength={CONTENT_MAX_LENGTH}
              value={form.content}
              onChange={set("content")}
              onKeyDown={handleSubmitShortcut}
              aria-invalid={!!errors.content}
              aria-describedby={
                errors.content ? "content-error content-count" : "content-count"
              }
            />
            {errors.content && (
              <p
                id="content-error"
                role="alert"
                className="text-danger mt-1.5 text-[13px]"
              >
                {errors.content}
              </p>
            )}
          </div>

          {/* Actions */}
          <div className="border-border-subtle bg-surface-muted/50 flex flex-col-reverse gap-2 border-t px-6 py-5 sm:flex-row sm:justify-end sm:px-8">
            <Button asChild variant="secondary" size="md">
              <Link to={`/posts/${postId}`}>취소</Link>
            </Button>
            <Button
              type="submit"
              size="md"
              className="w-full sm:w-auto"
              disabled={updatePost.isPending}
              aria-busy={updatePost.isPending}
            >
              {updatePost.isPending && <Spinner />}
              저장
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
