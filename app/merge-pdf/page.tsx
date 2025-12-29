"use client";

import { Navbar } from "@/components/Navbar";
import { ToolLayout } from "@/components/ToolLayout";
import { Footer } from "@/components/Footer";
import { useState } from "react";
import { PDFDocument } from "pdf-lib";
import { saveAs } from "file-saver";
import { ResultCard } from "@/components/ResultCard";

import { uploadConvertedFile } from "@/lib/supabase";

export default function MergePDF() {
  const [files, setFiles] = useState<File[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [result, setResult] = useState<{
    blob: Blob;
    fileName: string;
    downloadUrl: string;
  } | null>(null);

  const handleMerge = async () => {
    if (files.length < 2) {
      alert("Please select at least 2 PDF files to merge.");
      return;
    }

    try {
      setIsProcessing(true);
      const mergedPdf = await PDFDocument.create();

      for (const file of files) {
        const arrayBuffer = await file.arrayBuffer();
        const pdf = await PDFDocument.load(arrayBuffer);
        const copiedPages = await mergedPdf.copyPages(
          pdf,
          pdf.getPageIndices()
        );
        copiedPages.forEach((page) => mergedPdf.addPage(page));
      }

      const pdfBytes = await mergedPdf.save();
      const blob = new Blob([pdfBytes as unknown as BlobPart], {
        type: "application/pdf",
      });

      const downloadUrl = await uploadConvertedFile(
        blob,
        "merged_document.pdf"
      );
      if (!downloadUrl) throw new Error("Failed to upload file");

      setResult({ blob, fileName: "merged_document.pdf", downloadUrl });
    } catch (error) {
      console.error("Error merging PDFs", error);
      alert("Failed to merge PDFs. Please try again.");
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
          downloadUrl={result.downloadUrl}
          onReset={handleReset}
        />
      ) : (
        <ToolLayout
          title="Merge PDF"
          description="Combine PDFs in the order you want with the easiest PDF merger available."
          files={files}
          setFiles={setFiles}
          actionName="Merge PDF"
          onAction={handleMerge}
          isProcessing={isProcessing}
          accept={{ "application/pdf": [".pdf"] }}
        />
      )}
      <div className="flex-grow" />
      <Footer />
    </main>
  );
}
