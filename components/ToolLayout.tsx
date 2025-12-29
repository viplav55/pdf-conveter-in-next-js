"use client";

import { useDropzone, DropzoneOptions } from "react-dropzone";
import { useCallback } from "react";
import {
  ArrowUpTrayIcon,
  DocumentIcon,
  XMarkIcon,
  ArrowRightIcon,
} from "@heroicons/react/24/outline";
import { cn } from "@/lib/utils";
import { GoogleDrivePicker } from "./GoogleDrivePicker";

interface ToolLayoutProps {
  title: string;
  description: string;
  files: File[];
  setFiles: (files: File[]) => void;
  actionName: string;
  onAction: () => void;
  isProcessing?: boolean;
  accept?: DropzoneOptions["accept"];
  children?: React.ReactNode;
}

export function ToolLayout({
  title,
  description,
  files,
  setFiles,
  actionName,
  onAction,
  isProcessing,
  accept,
  children,
}: ToolLayoutProps) {
  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      setFiles([...files, ...acceptedFiles]);
    },
    [files, setFiles]
  );

  const removeFile = (index: number) => {
    setFiles(files.filter((_, i) => i !== index));
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept,
  });

  return (
    <div className="pt-24 pb-12 min-h-screen bg-zinc-50 dark:bg-black">
      <div className="max-w-5xl mx-auto px-6">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold text-zinc-900 dark:text-zinc-100 mb-4">
            {title}
          </h1>
          <p className="text-lg text-zinc-600 dark:text-zinc-400">
            {description}
          </p>
        </div>

        {files.length === 0 ? (
          <div className="max-w-xl mx-auto space-y-4">
            <div
              {...getRootProps()}
              className={cn(
                "border-2 border-dashed rounded-3xl p-12 flex flex-col items-center justify-center cursor-pointer transition-colors h-80 bg-white dark:bg-zinc-900",
                isDragActive
                  ? "border-rose-500 bg-rose-50 dark:bg-rose-900/10"
                  : "border-zinc-300 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-800"
              )}
            >
              <input {...getInputProps()} />
              <div className="bg-rose-600 rounded-full p-4 mb-4 shadow-lg shadow-rose-500/30">
                <ArrowUpTrayIcon className="h-8 w-8 text-white" />
              </div>
              <p className="text-xl font-semibold text-zinc-700 dark:text-zinc-200">
                {isDragActive ? "Drop files here" : "Select PDF files"}
              </p>
              <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-2">
                or drag and drop files here
              </p>
            </div>

            <div className="w-full flex justify-center">
              <div className="w-full max-w-xs">
                <GoogleDrivePicker
                  onSelectCallback={onDrop}
                  allowedMimeTypes={
                    accept ? Object.keys(accept) : ["application/pdf"]
                  }
                />
              </div>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-sm border border-zinc-200 dark:border-zinc-800 p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-semibold dark:text-zinc-100">
                    Files ({files.length})
                  </h2>
                  <button
                    onClick={() => setFiles([])}
                    className="text-sm text-rose-500 hover:text-rose-600 font-medium"
                  >
                    Clear All
                  </button>
                </div>
                <div className="space-y-3">
                  {files.map((file, i) => (
                    <div
                      key={i}
                      className="flex items-center gap-4 p-3 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-100 dark:border-zinc-700"
                    >
                      <div className="h-12 w-12 rounded-lg bg-rose-100 dark:bg-zinc-700 flex items-center justify-center flex-shrink-0">
                        <DocumentIcon className="h-6 w-6 text-rose-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100 truncate">
                          {file.name}
                        </p>
                        <p className="text-xs text-zinc-500">
                          {(file.size / 1024 / 1024).toFixed(2)} MB
                        </p>
                      </div>
                      <button
                        onClick={() => removeFile(i)}
                        className="p-1.5 text-zinc-400 hover:text-rose-500 transition-colors"
                      >
                        <XMarkIcon className="h-5 w-5" />
                      </button>
                    </div>
                  ))}
                  {/* Add more files button */}
                  <div
                    {...getRootProps()}
                    className="border-2 border-dashed border-zinc-200 dark:border-zinc-700 rounded-xl p-4 flex items-center justify-center cursor-pointer hover:border-rose-400 transition-colors"
                  >
                    <input {...getInputProps()} />
                    <span className="text-sm font-medium text-zinc-600 dark:text-zinc-400">
                      + Add more files
                    </span>
                  </div>

                  <div className="mt-2">
                    <GoogleDrivePicker
                      onSelectCallback={onDrop}
                      allowedMimeTypes={
                        accept ? Object.keys(accept) : ["application/pdf"]
                      }
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-1">
              <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-sm border border-zinc-200 dark:border-zinc-800 p-6 lg:sticky lg:top-24">
                <h2 className="text-lg font-semibold dark:text-zinc-100 mb-4">
                  {actionName}
                </h2>
                {children}
                <button
                  onClick={onAction}
                  disabled={isProcessing}
                  className="w-full mt-6 bg-rose-600 hover:bg-rose-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold py-3.5 px-6 rounded-xl shadow-lg shadow-rose-500/20 transition-all flex items-center justify-center gap-2"
                >
                  {isProcessing ? (
                    <>Processing...</>
                  ) : (
                    <>
                      {actionName} <ArrowRightIcon className="h-4 w-4" />
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
