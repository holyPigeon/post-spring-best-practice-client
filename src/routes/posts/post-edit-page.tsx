import { ArrowLeft } from "lucide-react";
import { type FormEvent, useEffect, useState } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router";

import { usePostQuery, useUpdatePostMutation } from "@/api/posts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/lib/toast";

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
      <div className="rounded-2xl border-0 bg-[#FEEBEC] p-6 text-center">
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
    else if (form.title.length > 100)
      e.title = "제목은 100자 이내로 입력해 주세요.";
    if (!form.content.trim()) e.content = "내용을 입력해 주세요.";
    else if (form.content.length > 5000)
      e.content = "내용은 5000자 이내로 입력해 주세요.";
    setErrors(e);
    return Object.keys(e).length === 0;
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
      <Button asChild variant="ghost" size="sm" className="-ml-2">
        <Link to={`/posts/${postId}`}>
          <ArrowLeft aria-hidden className="size-4" />
          게시글로
        </Link>
      </Button>

      <div className="bg-surface rounded-2xl">
        <div className="border-border-subtle border-b px-8 py-5">
          <h1 className="text-content-primary text-[20px] font-bold tracking-tight">
            게시글 수정
          </h1>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-6 p-8">
          {/* Title */}
          <div className="space-y-2">
            <Label htmlFor="title">제목</Label>
            <Input
              id="title"
              type="text"
              placeholder="게시글 제목을 입력하세요"
              value={form.title}
              onChange={set("title")}
              aria-invalid={!!errors.title}
              aria-describedby={errors.title ? "title-error" : undefined}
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
          <div className="space-y-2">
            <Label htmlFor="content">내용</Label>
            <Textarea
              id="content"
              placeholder="게시글 내용을 입력하세요"
              className="min-h-[240px]"
              value={form.content}
              onChange={set("content")}
              aria-invalid={!!errors.content}
              aria-describedby={errors.content ? "content-error" : undefined}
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
          <div className="border-border-subtle flex flex-col-reverse gap-2 border-t pt-5 sm:flex-row sm:justify-end">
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
              수정 완료
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
