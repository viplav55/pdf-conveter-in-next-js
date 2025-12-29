"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect } from "react";

const redirects: Record<string, string> = {
  "jpg-to-pdf": "/scan-to-pdf",
  "png-to-pdf": "/scan-to-pdf",
};

export default function ConvertPage() {
  const params = useParams();
  const router = useRouter();
  const slug = params?.slug as string;

  useEffect(() => {
    if (slug && redirects[slug]) {
      router.replace(redirects[slug]);
    }
  }, [slug, router]);

  if (redirects[slug]) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-50 dark:bg-black text-zinc-900 dark:text-zinc-100">
        Redirecting...
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center flex-col gap-4 bg-zinc-50 dark:bg-black text-zinc-900 dark:text-zinc-100">
      <h1 className="text-3xl font-bold capitalize">
        {slug?.replace(/-/g, " ")}
      </h1>
      <p className="text-zinc-500">This tool is currently under development.</p>
      <button
        onClick={() => router.push("/")}
        className="text-rose-600 hover:text-rose-500 font-semibold hover:underline"
      >
        Return Home
      </button>
    </div>
  );
}
