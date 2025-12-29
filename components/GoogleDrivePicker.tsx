"use client";

import { useState } from "react";
import { useSession, signIn } from "next-auth/react";
import { ArrowPathIcon, CheckCircleIcon } from "@heroicons/react/24/outline";
import { cn } from "@/lib/utils";

// If shadcn components don't exist, I'll use a simple modal.
// I'll check for UI components first or just code a custom one to be safe and dependency-free (except for standard react/tailwind).

interface DriveFile {
  id: string;
  name: string;
  mimeType: string;
  thumbnailLink?: string;
  size?: string;
}

interface GoogleDrivePickerProps {
  onSelectCallback: (files: File[]) => void;
  allowedMimeTypes?: string[]; // e.g., ['image/jpeg', 'image/png']
}

export function GoogleDrivePicker({
  onSelectCallback,
  allowedMimeTypes,
}: GoogleDrivePickerProps) {
  const { data: session } = useSession();
  const [isOpen, setIsOpen] = useState(false);
  const [files, setFiles] = useState<DriveFile[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [downloading, setDownloading] = useState(false);

  const handleOpen = async () => {
    if (!session) {
      signIn("google");
      return;
    }
    setIsOpen(true);
    fetchDriveFiles();
  };

  const fetchDriveFiles = async () => {
    setLoading(true);
    try {
      // filtering
      let q = "trashed = false";
      if (allowedMimeTypes && allowedMimeTypes.length > 0) {
        // Simple mimeType check. For 'image/', we can use 'mimeType contains "image/"'
        // Constructing query for specific types
        // If it's general image, we can say mimeType contains 'image/'
        if (allowedMimeTypes.some((t) => t.startsWith("image/"))) {
          q += " and mimeType contains 'image/'";
        }
      }

      // Session type is extended in lib/next-auth.d.ts
      const accessToken = session?.accessToken;

      if (!accessToken) {
        console.error("No access token found in session");
        alert("Please sign in again to grant access.");
        signIn("google");
        return;
      }

      const params = new URLSearchParams({
        q,
        fields: "files(id, name, mimeType, thumbnailLink, size)",
        pageSize: "20",
      });

      const res = await fetch(
        `https://www.googleapis.com/drive/v3/files?${params.toString()}`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );

      if (!res.ok) {
        if (res.status === 401) {
          console.error("Access token expired or invalid");
          signIn("google");
          return;
        }
        if (res.status === 403) {
          console.error("Insufficient permissions");
          alert(
            "Insufficient permissions. Please sign in again and ensure you grant access to Google Drive files."
          );
          signIn("google");
          return;
        }
        const errorText = await res.text();
        console.error(
          "Drive API Error:",
          res.status,
          res.statusText,
          errorText
        );
        throw new Error(
          `Failed to fetch files: ${res.status} ${res.statusText}`
        );
      }

      const data = await res.json();
      setFiles(data.files || []);
    } catch (error) {
      console.error("Fetch error details:", error);
      alert("Failed to fetch Google Drive files. Check console for details.");
    } finally {
      setLoading(false);
    }
  };

  const toggleSelection = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const handleSelect = async () => {
    setDownloading(true);
    // Session type is extended in lib/next-auth.d.ts
    const accessToken = session?.accessToken;
    const selectedFiles: File[] = [];

    try {
      for (const id of selectedIds) {
        const fileMeta = files.find((f) => f.id === id);
        if (!fileMeta) continue;

        const res = await fetch(
          `https://www.googleapis.com/drive/v3/files/${id}?alt=media`,
          {
            headers: { Authorization: `Bearer ${accessToken}` },
          }
        );
        const blob = await res.blob();
        const file = new File([blob], fileMeta.name, {
          type: fileMeta.mimeType,
        });
        selectedFiles.push(file);
      }
      onSelectCallback(selectedFiles);
      setIsOpen(false);
      setSelectedIds([]);
    } catch (error) {
      console.error(error);
      alert("Failed to download selected files");
    } finally {
      setDownloading(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleOpen}
        className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-700 rounded-lg hover:bg-zinc-50 dark:hover:bg-zinc-700 transition w-full justify-center font-medium"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="https://upload.wikimedia.org/wikipedia/commons/1/12/Google_Drive_icon_%282020%29.svg"
          alt="Google Drive"
          className="w-5 h-5"
        />
        Select from Google Drive
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-xl w-full max-w-2xl max-h-[80vh] flex flex-col">
            <div className="p-4 border-b border-zinc-200 dark:border-zinc-800 flex justify-between items-center">
              <h3 className="text-lg font-semibold dark:text-white flex items-center gap-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="https://upload.wikimedia.org/wikipedia/commons/1/12/Google_Drive_icon_%282020%29.svg"
                  alt="Drive"
                  className="w-5 h-5"
                />
                Select Files
              </h3>
              <button
                onClick={() => setIsOpen(false)}
                className="text-zinc-500 hover:text-zinc-700"
              >
                Close
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4">
              {loading ? (
                <div className="flex items-center justify-center h-40">
                  <ArrowPathIcon className="w-8 h-8 animate-spin text-zinc-400" />
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  {files.map((file) => (
                    <div
                      key={file.id}
                      onClick={() => toggleSelection(file.id)}
                      className={cn(
                        "cursor-pointer border-2 rounded-xl p-3 flex flex-col items-center gap-2 transition-all relative overflow-hidden",
                        selectedIds.includes(file.id)
                          ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20"
                          : "border-zinc-100 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700 bg-zinc-50 dark:bg-zinc-800"
                      )}
                    >
                      {selectedIds.includes(file.id) && (
                        <div className="absolute top-2 right-2 text-blue-500">
                          <CheckCircleIcon className="w-5 h-5" />
                        </div>
                      )}
                      <div className="w-full aspect-square bg-white dark:bg-zinc-900 rounded-lg flex items-center justify-center overflow-hidden">
                        {file.thumbnailLink ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={file.thumbnailLink}
                            alt={file.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="text-xs text-zinc-400">
                            {file.mimeType}
                          </div>
                        )}
                      </div>
                      <p className="text-xs text-center truncate w-full font-medium dark:text-zinc-300">
                        {file.name}
                      </p>
                    </div>
                  ))}
                  {files.length === 0 && (
                    <p className="col-span-full text-center text-zinc-500">
                      No files found.
                    </p>
                  )}
                </div>
              )}
            </div>

            <div className="p-4 border-t border-zinc-200 dark:border-zinc-800 flex justify-end gap-3">
              <span className="text-sm text-zinc-500 self-center">
                {selectedIds.length} selected
              </span>
              <button
                onClick={handleSelect}
                disabled={selectedIds.length === 0 || downloading}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                {downloading ? "Downloading..." : "Select Files"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
