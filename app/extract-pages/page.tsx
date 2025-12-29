"use client";

import { Navbar } from "@/components/Navbar";
import { ToolLayout } from "@/components/ToolLayout";
import { Footer } from "@/components/Footer";
import { useState } from "react";
import { PDFDocument } from "pdf-lib";
import { saveAs } from "file-saver";
import { ResultCard } from "@/components/ResultCard";

export default function ExtractPages() {
  const [files, setFiles] = useState<File[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [result, setResult] = useState<{ blob: Blob; fileName: string } | null>(
    null
  );
  const [pagesToExtract, setPagesToExtract] = useState("");

  const parsePageRanges = (rangeStr: string, maxPages: number): Set<number> => {
    const pages = new Set<number>();
    const parts = rangeStr.split(",");
    for (const part of parts) {
      const trimmed = part.trim();
      if (trimmed.includes("-")) {
        const [start, end] = trimmed.split("-").map((n) => parseInt(n));
        if (!isNaN(start) && !isNaN(end)) {
          for (let i = start; i <= end; i++) {
            if (i >= 1 && i <= maxPages) pages.add(i - 1);
          }
        }
      } else {
        const page = parseInt(trimmed);
        if (!isNaN(page) && page >= 1 && page <= maxPages) {
          pages.add(page - 1);
        }
      }
    }
    return pages;
  };

  const handleExtract = async () => {
    if (files.length !== 1) {
      alert("Please select exactly 1 PDF file.");
      return;
    }
    if (!pagesToExtract) {
      alert("Please enter page numbers to extract.");
      return;
    }

    try {
      setIsProcessing(true);
      const file = files[0];
      const arrayBuffer = await file.arrayBuffer();
      const pdf = await PDFDocument.load(arrayBuffer);
      const totalPages = pdf.getPageCount();

      const pagesToKeep = parsePageRanges(pagesToExtract, totalPages);

      const newPdf = await PDFDocument.create();
      const indicesToCopy = [];
      // Keep order of extraction? Or sorted? Usually sorted by appearance in original.
      // User might want "5, 1" to order 5 then 1?
      // Let's iterate user input? Complex.
      // Let's iterate original pages and check if in set.
      for (let i = 0; i < totalPages; i++) {
        if (pagesToKeep.has(i)) {
          indicesToCopy.push(i);
        }
      }

      if (indicesToCopy.length === 0) {
        throw new Error("No valid pages selected.");
      }

      const copiedPages = await newPdf.copyPages(pdf, indicesToCopy);
      copiedPages.forEach((page) => newPdf.addPage(page));

      const pdfBytes = await newPdf.save();
      const blob = new Blob([pdfBytes as unknown as BlobPart], {
        type: "application/pdf",
      });
      setResult({ blob, fileName: `extracted_${file.name}` });
    } catch (error) {
      console.error("Error extracting pages", error);
      const errorMessage =
        error instanceof Error ? error.message : "Failed to extract pages.";
      alert(errorMessage);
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
    setPagesToExtract("");
  };

  return (
    <main className="min-h-screen flex flex-col">
      <Navbar />
      {result ? (
        <ResultCard
          fileName={result.fileName}
          fileSize={(result.blob.size / 1024 / 1024).toFixed(2) + " MB"}
          onDownload={handleDownload}
          onReset={handleReset}
        />
      ) : (
        <ToolLayout
          title="Extract Pages"
          description="Extract specific pages from your PDF document."
          files={files}
          setFiles={setFiles}
          actionName="Extract Pages"
          onAction={handleExtract}
          isProcessing={isProcessing}
          accept={{ "application/pdf": [".pdf"] }}
        >
          <div className="bg-white dark:bg-zinc-900 rounded-xl shadow-sm border border-zinc-200 dark:border-zinc-800 p-4 mt-4">
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
              Pages to Extract (e.g. 1, 3-5, 10):
            </label>
            <input
              type="text"
              value={pagesToExtract}
              onChange={(e) => setPagesToExtract(e.target.value)}
              placeholder="1, 2-4"
              className="block w-full rounded-md border-0 py-2.5 px-3 text-zinc-900 dark:text-zinc-100 ring-1 ring-inset ring-zinc-300 dark:ring-zinc-600 focus:ring-2 focus:ring-rose-600 sm:text-sm sm:leading-6 bg-transparent"
            />
            <p className="text-xs text-zinc-500 mt-2">
              Only these pages will be included in the new PDF.
            </p>
          </div>
        </ToolLayout>
      )}
      <div className="flex-grow" />
      <Footer />
    </main>
  );
}
