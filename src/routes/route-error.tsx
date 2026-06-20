import { AlertCircle } from "lucide-react";
import { isRouteErrorResponse, Link, useRouteError } from "react-router";

import { Button } from "@/components/ui/button";

export function RouteError() {
  const error = useRouteError();
  const is404 = isRouteErrorResponse(error) && error.status === 404;
  const message = isRouteErrorResponse(error)
    ? `${error.status} ${error.statusText}`
    : "요청한 화면을 불러오지 못했어요.";

  return (
    <div className="bg-surface-page flex min-h-dvh flex-col items-center justify-center px-4">
      <div className="bg-surface w-full max-w-md rounded-2xl p-10 text-center">
        <AlertCircle
          aria-hidden
          className="text-content-tertiary mx-auto size-10"
        />
        <h1 className="text-content-primary mt-4 text-[24px] font-bold tracking-tight">
          {is404 ? "페이지를 찾을 수 없어요" : "오류가 발생했어요"}
        </h1>
        <p className="text-content-secondary mt-2 text-[15px]">{message}</p>
        <Button asChild className="mt-6 w-full sm:w-auto">
          <Link to="/posts">게시판으로 돌아가기</Link>
        </Button>
      </div>
    </div>
  );
}
