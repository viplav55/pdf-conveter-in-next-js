"use client";

import { useState } from "react";
import { ArrowRightIcon } from "@heroicons/react/24/solid";
import Link from "next/link";

const formats = [
  { id: "pdf", name: "PDF" },
  { id: "jpg", name: "JPG" },
  { id: "png", name: "PNG" },
  { id: "word", name: "Word" },
  { id: "powerpoint", name: "PowerPoint" },
  { id: "excel", name: "Excel" },
  { id: "html", name: "HTML" },
  { id: "txt", name: "Text" },
];

export function Hero() {
  const [fromFormat, setFromFormat] = useState("pdf");
  const [toFormat, setToFormat] = useState("jpg");

  return (
    <div className="relative isolate pt-14 dark:bg-zinc-900 overflow-hidden">
      <div
        className="absolute inset-x-0 -top-40 -z-10 transform-gpu overflow-hidden blur-3xl sm:-top-80"
        aria-hidden="true"
      >
        <div
          className="relative left-[calc(50%-11rem)] aspect-[1155/678] w-[36.125rem] -translate-x-1/2 rotate-[30deg] bg-gradient-to-tr from-[#ff80b5] to-[#9089fc] opacity-30 sm:left-[calc(50%-30rem)] sm:w-[72.1875rem]"
          style={{
            clipPath:
              "polygon(74.1% 44.1%, 100% 61.6%, 97.5% 26.9%, 85.5% 0.1%, 80.7% 2%, 72.5% 32.5%, 60.2% 62.4%, 52.4% 68.1%, 47.5% 58.3%, 45.2% 34.5%, 27.5% 76.7%, 0.1% 64.9%, 17.9% 100%, 27.6% 76.8%, 76.1% 97.7%, 74.1% 44.1%)",
          }}
        />
      </div>

      <div className="py-24 sm:py-32 lg:pb-40">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <h1 className="text-4xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 sm:text-6xl">
              Every tool you need to work with files in one place
            </h1>
            <p className="mt-6 text-lg leading-8 text-zinc-600 dark:text-zinc-300">
              Every tool you need to use PDFs, at your fingertips. All are 100%
              FREE and easy to use! Merge, split, compress, convert, rotate,
              unlock and watermark PDFs with just a few clicks.
            </p>

            <div className="mt-10 flex flex-col items-center justify-center gap-y-6">
              <div className="flex flex-col sm:flex-row items-center gap-4 bg-white dark:bg-zinc-800 p-4 rounded-2xl shadow-xl border border-zinc-200 dark:border-zinc-700 w-full max-w-2xl">
                <div className="flex-1 w-full sm:w-auto">
                  <label className="block text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-1">
                    Convert From
                  </label>
                  <select
                    value={fromFormat}
                    onChange={(e) => setFromFormat(e.target.value)}
                    className="block w-full rounded-md border-0 py-2.5 pl-3 pr-10 text-zinc-900 dark:text-zinc-100 ring-1 ring-inset ring-zinc-300 dark:ring-zinc-600 focus:ring-2 focus:ring-rose-600 sm:text-sm sm:leading-6 bg-white dark:bg-zinc-800"
                  >
                    {formats.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center justify-center">
                  <ArrowRightIcon className="h-6 w-6 text-zinc-400" />
                </div>

                <div className="flex-1 w-full sm:w-auto">
                  <label className="block text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-1">
                    Convert To
                  </label>
                  <select
                    value={toFormat}
                    onChange={(e) => setToFormat(e.target.value)}
                    className="block w-full rounded-md border-0 py-2.5 pl-3 pr-10 text-zinc-900 dark:text-zinc-100 ring-1 ring-inset ring-zinc-300 dark:ring-zinc-600 focus:ring-2 focus:ring-rose-600 sm:text-sm sm:leading-6 bg-white dark:bg-zinc-800"
                  >
                    {formats
                      .filter((f) => f.id !== fromFormat)
                      .map((f) => (
                        <option key={f.id} value={f.id}>
                          {f.name}
                        </option>
                      ))}
                  </select>
                </div>

                <Link
                  href={`/convert/${fromFormat}-to-${toFormat}`}
                  className="w-full sm:w-auto rounded-xl bg-rose-600 px-8 py-3.5 text-sm font-semibold text-white shadow-sm hover:bg-rose-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600 flex items-center justify-center gap-2 transition-all"
                >
                  Start <span aria-hidden="true">→</span>
                </Link>
              </div>
              {/* Visual indicator of dynamic action */}
              <div className="text-sm text-zinc-500 dark:text-zinc-400">
                Converting{" "}
                <strong>
                  {formats.find((f) => f.id === fromFormat)?.name}
                </strong>{" "}
                to{" "}
                <strong>{formats.find((f) => f.id === toFormat)?.name}</strong>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
