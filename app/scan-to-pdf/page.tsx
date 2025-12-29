"use client";

import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { useState, useCallback, useEffect } from "react";
import { PDFDocument } from "pdf-lib";
import { saveAs } from "file-saver";
import { ResultCard } from "@/components/ResultCard";
import { useDropzone } from "react-dropzone";
import {
  ArrowUpTrayIcon,
  XMarkIcon,
  ArrowRightIcon,
} from "@heroicons/react/24/outline";
import { GoogleDrivePicker } from "@/components/GoogleDrivePicker";
import { uploadConvertedFile } from "@/lib/supabase";
import { cn } from "@/lib/utils";

interface ImageFile {
  id: string;
  file: File;
  preview: string;
}

export default function ScanToPDF() {
  const [files, setFiles] = useState<ImageFile[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [draggedItemIndex, setDraggedItemIndex] = useState<number | null>(null);
  const [result, setResult] = useState<{
    blob: Blob;
    fileName: string;
    downloadUrl: string;
  } | null>(null);

  useEffect(() => {
    return () => {
      files.forEach((file) => URL.revokeObjectURL(file.preview));
    };
  }, [files]);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const newFiles = acceptedFiles.map((file) => ({
      id: Math.random().toString(36).substring(7),
      file,
      preview: URL.createObjectURL(file),
    }));
    setFiles((prev) => [...prev, ...newFiles]);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "image/jpeg": [".jpg", ".jpeg"],
      "image/png": [".png"],
      "image/webp": [".webp"],
    },
  });

  const removeFile = (id: string) => {
    setFiles(files.filter((f) => f.id !== id));
  };

  const onDragStart = (index: number) => {
    setDraggedItemIndex(index);
  };

  const onDragEnter = (index: number) => {
    if (draggedItemIndex === null || draggedItemIndex === index) return;
    const newFiles = [...files];
    const draggedItem = newFiles[draggedItemIndex];
    newFiles.splice(draggedItemIndex, 1);
    newFiles.splice(index, 0, draggedItem);
    setDraggedItemIndex(index);
    setFiles(newFiles);
  };

  const onDragEnd = () => {
    setDraggedItemIndex(null);
  };

  const convertImageToBytes = async (
    file: File
  ): Promise<{ bytes: Uint8Array; type: "png" | "jpg" }> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement("canvas");
          canvas.width = img.width;
          canvas.height = img.height;
          const ctx = canvas.getContext("2d");
          if (!ctx) {
            reject(new Error("Could not get canvas context"));
            return;
          }
          ctx.drawImage(img, 0, 0);

          let mimeType = "image/jpeg";
          if (file.type === "image/png" || file.type === "image/webp") {
            mimeType = "image/png";
          }

          const dataUrl = canvas.toDataURL(mimeType, 0.9);
          const base64 = dataUrl.split(",")[1];
          const binaryString = window.atob(base64);
          const len = binaryString.length;
          const bytes = new Uint8Array(len);
          for (let i = 0; i < len; i++) {
            bytes[i] = binaryString.charCodeAt(i);
          }
          resolve({ bytes, type: mimeType === "image/png" ? "png" : "jpg" });
        };
        img.onerror = reject;
        img.src = reader.result as string;
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  const handleConvert = async () => {
    if (files.length === 0) {
      alert("Please select at least 1 image file.");
      return;
    }

    try {
      setIsProcessing(true);
      const pdfDoc = await PDFDocument.create();

      // A4 dimensions in points
      const A4_WIDTH = 595.28;
      const A4_HEIGHT = 841.89;

      for (const fileObj of files) {
        let image;
        try {
          let imageBytes: Uint8Array;
          let imageType: "png" | "jpg";

          if (fileObj.file.type === "image/jpeg") {
            imageBytes = new Uint8Array(await fileObj.file.arrayBuffer());
            imageType = "jpg";
          } else if (fileObj.file.type === "image/png") {
            imageBytes = new Uint8Array(await fileObj.file.arrayBuffer());
            imageType = "png";
          } else {
            const converted = await convertImageToBytes(fileObj.file);
            imageBytes = converted.bytes;
            imageType = converted.type;
          }

          if (imageType === "jpg") {
            image = await pdfDoc.embedJpg(imageBytes);
          } else {
            image = await pdfDoc.embedPng(imageBytes);
          }
        } catch (e) {
          console.error(
            "Failed to embed image, trying fallback conversion",
            fileObj.file.name,
            e
          );
          try {
            const converted = await convertImageToBytes(fileObj.file);
            if (converted.type === "jpg")
              image = await pdfDoc.embedJpg(converted.bytes);
            else image = await pdfDoc.embedPng(converted.bytes);
          } catch (e2) {
            console.error("Fallback failed", e2);
            continue;
          }
        }

        const page = pdfDoc.addPage([A4_WIDTH, A4_HEIGHT]);
        const { width, height } = image;

        const margin = 20;
        const availableWidth = A4_WIDTH - margin * 2;
        const availableHeight = A4_HEIGHT - margin * 2;

        const scaleX = availableWidth / width;
        const scaleY = availableHeight / height;
        const scale = Math.min(scaleX, scaleY);

        const scaledWidth = width * scale;
        const scaledHeight = height * scale;

        const x = (A4_WIDTH - scaledWidth) / 2;
        const y = (A4_HEIGHT - scaledHeight) / 2;

        page.drawImage(image, {
          x,
          y,
          width: scaledWidth,
          height: scaledHeight,
        });
      }

      if (pdfDoc.getPageCount() === 0) {
        throw new Error("No valid images were added.");
      }

      const pdfBytes = await pdfDoc.save();
      const blob = new Blob([pdfBytes as unknown as BlobPart], {
        type: "application/pdf",
      });

      // Upload to Supabase
      const downloadUrl = await uploadConvertedFile(
        blob,
        "converted_images.pdf"
      );

      if (!downloadUrl) throw new Error("Failed to upload file");

      setResult({ blob, fileName: "converted_images.pdf", downloadUrl });
    } catch (error) {
      console.error("Error creating PDF", error);
      alert("Failed to create PDF. Please try again.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDownload = () => {
    if (result) {
      saveAs(result.blob, result.fileName);
    }
  };

  const handleReset = () => {
    setFiles([]);
    setResult(null);
  };

  return (
    <main className="min-h-screen flex flex-col bg-zinc-50 dark:bg-black">
      <Navbar />

      {result ? (
        <div className="flex-grow pt-24 pb-12">
          <ResultCard
            fileName={result.fileName}
            fileSize={(result.blob.size / 1024 / 1024).toFixed(2) + " MB"}
            onDownload={handleDownload} // Fallback
            downloadUrl={result.downloadUrl}
            onReset={handleReset}
          />
        </div>
      ) : (
        <div className="flex-grow pt-24 pb-12 px-6">
          <div className="max-w-5xl mx-auto">
            <div className="text-center mb-10">
              <h1 className="text-4xl font-bold text-zinc-900 dark:text-zinc-100 mb-4">
                Scan / Images to PDF
              </h1>
              <p className="text-lg text-zinc-600 dark:text-zinc-400">
                Convert JPG, PNG, and WEBP images into a PDF document. Drag and
                drop to reorder.
              </p>
            </div>

            {files.length === 0 ? (
              <div className="space-y-4 max-w-2xl mx-auto">
                <div
                  {...getRootProps()}
                  className={cn(
                    "border-2 border-dashed rounded-3xl p-12 flex flex-col items-center justify-center cursor-pointer transition-colors h-80 bg-white dark:bg-zinc-900 w-full",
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
                    {isDragActive ? "Drop files here" : "Select Images"}
                  </p>
                  <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-2">
                    JPG, PNG, WEBP
                  </p>
                </div>

                <div className="flex items-center justify-center w-full">
                  <div className="w-full max-w-xs">
                    <GoogleDrivePicker
                      onSelectCallback={onDrop}
                      allowedMimeTypes={[
                        "image/jpeg",
                        "image/png",
                        "image/webp",
                      ]}
                    />
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-sm border border-zinc-200 dark:border-zinc-800 p-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4">
                  <div>
                    <h2 className="text-xl font-bold dark:text-zinc-100">
                      Selected Images ({files.length})
                    </h2>
                    <p className="text-sm text-zinc-500">
                      Drag images to reorder
                    </p>
                  </div>
                  <div className="flex gap-3 items-center">
                    <button
                      onClick={() => setFiles([])}
                      className="px-4 py-2 text-sm font-medium text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/20 rounded-lg transition-colors"
                    >
                      Clear All
                    </button>
                    <div className="w-48">
                      <GoogleDrivePicker
                        onSelectCallback={onDrop}
                        allowedMimeTypes={[
                          "image/jpeg",
                          "image/png",
                          "image/webp",
                        ]}
                      />
                    </div>
                    <div {...getRootProps()}>
                      <input {...getInputProps()} />
                      <button className="px-4 py-2 text-sm font-medium text-white bg-zinc-900 dark:bg-zinc-700 hover:bg-zinc-800 rounded-lg transition-colors whitespace-nowrap">
                        Add More
                      </button>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mb-8">
                  {files.map((fileObj, index) => (
                    <div
                      key={fileObj.id}
                      draggable
                      onDragStart={() => onDragStart(index)}
                      onDragEnter={() => onDragEnter(index)}
                      onDragEnd={onDragEnd}
                      onDragOver={(e) => e.preventDefault()}
                      className={cn(
                        "relative group aspect-[3/4] rounded-xl overflow-hidden border-2 bg-zinc-100 dark:bg-zinc-800 transition-all cursor-move",
                        draggedItemIndex === index
                          ? "opacity-50 border-rose-500"
                          : "border-transparent hover:border-zinc-300 dark:hover:border-zinc-600"
                      )}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={fileObj.preview}
                        alt={fileObj.file.name}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-between p-3">
                        <div className="self-end">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              removeFile(fileObj.id);
                            }}
                            className="p-1.5 bg-white/20 hover:bg-red-500 text-white rounded-full backdrop-blur-sm transition-colors"
                          >
                            <XMarkIcon className="h-4 w-4" />
                          </button>
                        </div>
                        <div className="bg-black/60 text-white text-xs p-1 rounded truncate backdrop-blur-sm">
                          {index + 1}. {fileObj.file.name}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex justify-end pt-4 border-t border-zinc-100 dark:border-zinc-800">
                  <button
                    onClick={handleConvert}
                    disabled={isProcessing}
                    className="bg-rose-600 hover:bg-rose-500 disabled:opacity-70 disabled:cursor-not-allowed text-white font-semibold py-3 px-8 rounded-xl shadow-lg shadow-rose-500/20 transition-all flex items-center gap-2 text-lg"
                  >
                    {isProcessing ? "Converting..." : "Convert to PDF"}
                    {!isProcessing && <ArrowRightIcon className="h-5 w-5" />}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
      <Footer />
    </main>
  );
}
