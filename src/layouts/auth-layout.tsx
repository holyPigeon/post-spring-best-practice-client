import { FileText } from "lucide-react";
import { Link, Outlet } from "react-router";

import { Toaster } from "@/components/ui/toaster";

export function AuthLayout() {
  return (
    <div className="bg-surface-page flex min-h-dvh flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-[400px]">
        {/* Logo */}
        <Link
          to="/"
          className="text-content-primary mb-10 flex items-center justify-center gap-2 font-bold tracking-tight"
        >
          <span className="bg-brand-500 flex size-10 items-center justify-center rounded-xl text-white">
            <FileText aria-hidden className="size-5" />
          </span>
          <span className="text-lg">PostBoard</span>
        </Link>

        {/* Card */}
        <div className="bg-surface rounded-2xl p-10 shadow-[0_2px_12px_rgba(0,0,0,0.04)]">
          <Outlet />
        </div>
      </div>

      <Toaster />
    </div>
  );
}
