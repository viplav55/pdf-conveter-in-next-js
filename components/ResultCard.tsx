"use client";

import {
  CheckBadgeIcon,
  ArrowDownTrayIcon,
  ArrowPathIcon,
} from "@heroicons/react/24/solid";
import { DocumentIcon } from "@heroicons/react/24/outline";

interface ResultCardProps {
  fileName: string;
  fileSize: string;
  onDownload?: () => void;
  downloadUrl?: string;
  onReset: () => void;
}

export function ResultCard({
  fileName,
  fileSize,
  onDownload,
  downloadUrl,
  onReset,
}: ResultCardProps) {
  return (
    <div className="pt-24 pb-12 min-h-screen bg-zinc-50 dark:bg-black flex items-center justify-center">
      <div className="max-w-xl w-full mx-6">
        <div className="bg-white dark:bg-zinc-900 rounded-3xl shadow-xl border border-zinc-200 dark:border-zinc-800 p-8 text-center">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/30 mb-6">
            <CheckBadgeIcon className="h-10 w-10 text-green-600 dark:text-green-500" />
          </div>
          <h2 className="text-3xl font-bold text-zinc-900 dark:text-zinc-100 mb-2">
            Success!
          </h2>
          <p className="text-zinc-600 dark:text-zinc-400 mb-8">
            Your file has been processed successfully.
          </p>

          <div className="bg-zinc-50 dark:bg-zinc-800 rounded-xl p-4 mb-8 flex items-center gap-4 border border-zinc-100 dark:border-zinc-700 text-left">
            <div className="h-12 w-12 rounded-lg bg-rose-100 dark:bg-rose-900/20 flex items-center justify-center flex-shrink-0">
              <DocumentIcon className="h-6 w-6 text-rose-600" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-base font-medium text-zinc-900 dark:text-zinc-100 truncate">
                {fileName}
              </p>
              <p className="text-sm text-zinc-500">{fileSize}</p>
            </div>
          </div>

          <div className="space-y-3">
            {downloadUrl ? (
              <a
                href={downloadUrl}
                download={fileName} // 'download' attribute works for same-origin or blob, signed URL might be cross specific but usually works or opens in new tab.
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center justify-center gap-2 rounded-xl bg-rose-600 px-8 py-4 text-base font-bold text-white shadow-lg shadow-rose-500/30 hover:bg-rose-500 transition-all hover:-translate-y-1"
              >
                <ArrowDownTrayIcon className="h-6 w-6" /> Download File
              </a>
            ) : (
              <button
                onClick={onDownload}
                className="w-full flex items-center justify-center gap-2 rounded-xl bg-rose-600 px-8 py-4 text-base font-bold text-white shadow-lg shadow-rose-500/30 hover:bg-rose-500 transition-all hover:-translate-y-1"
              >
                <ArrowDownTrayIcon className="h-6 w-6" /> Download File
              </button>
            )}
            <button
              onClick={onReset}
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-transparent border border-zinc-200 dark:border-zinc-700 px-8 py-3 text-base font-semibold text-zinc-600 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors"
            >
              <ArrowPathIcon className="h-5 w-5" /> Convert Another
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
