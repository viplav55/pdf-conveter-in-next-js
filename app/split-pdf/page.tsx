"use client";

import { Navbar } from "@/components/Navbar";
import { ToolLayout } from "@/components/ToolLayout";
import { Footer } from "@/components/Footer";
import { useState } from "react";
import { PDFDocument } from "pdf-lib";
import { saveAs } from "file-saver";
import { ResultCard } from "@/components/ResultCard";
import JSZip from "jszip";

export default function SplitPDF() {
  const [files, setFiles] = useState<File[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [result, setResult] = useState<{ blob: Blob; fileName: string } | null>(
    null
  );

  const handleSplit = async () => {
    if (files.length !== 1) {
      alert("Please select exactly 1 PDF file to split.");
      return;
    }

    try {
      setIsProcessing(true);
      const file = files[0];
      const arrayBuffer = await file.arrayBuffer();
      const pdf = await PDFDocument.load(arrayBuffer);
      const zip = new JSZip();

      const pageCount = pdf.getPageCount();
      for (let i = 0; i < pageCount; i++) {
        const newPdf = await PDFDocument.create();
        const [page] = await newPdf.copyPages(pdf, [i]);
        newPdf.addPage(page);
        const pdfBytes = await newPdf.save();
        zip.file(
          `${file.name.replace(".pdf", "")}_page_${i + 1}.pdf`,
          pdfBytes
        );
      }

      const content = await zip.generateAsync({ type: "blob" });
      setResult({
        blob: content,
        fileName: `${file.name.replace(".pdf", "")}_split.zip`,
      });
    } catch (error) {
      console.error("Error splitting PDFs", error);
      alert("Failed to split PDF. Please try again.");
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
          title="Split PDF"
          description="Separate one page or a whole set for easy conversion into independent PDF files."
          files={files}
          setFiles={setFiles}
          actionName="Split PDF"
          onAction={handleSplit}
          isProcessing={isProcessing}
          accept={{ "application/pdf": [".pdf"] }}
        >
          <div className="bg-zinc-100 dark:bg-zinc-800 p-4 rounded-lg mt-4 border border-zinc-200 dark:border-zinc-700">
            <p className="text-sm font-semibold text-zinc-700 dark:text-zinc-200">
              Mode: Extract all pages
            </p>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
              Every page of this PDF will be converted into a separate PDF file
              and downloaded as a ZIP archive.
            </p>
          </div>
        </ToolLayout>
      )}
      <div className="flex-grow" />
      <Footer />
    </main>
  );
}
