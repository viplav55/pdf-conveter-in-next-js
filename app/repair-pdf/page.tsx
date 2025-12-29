"use client";

import { Navbar } from "@/components/Navbar";
import { ToolLayout } from "@/components/ToolLayout";
import { Footer } from "@/components/Footer";
import { useState } from "react";
import { PDFDocument } from "pdf-lib";
import { saveAs } from "file-saver";
import { ResultCard } from "@/components/ResultCard";

export default function RepairPDF() {
  const [files, setFiles] = useState<File[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [result, setResult] = useState<{ blob: Blob; fileName: string } | null>(
    null
  );

  const handleRepair = async () => {
    if (files.length !== 1) {
      alert("Please select exactly 1 PDF file.");
      return;
    }

    try {
      setIsProcessing(true);
      const file = files[0];
      const arrayBuffer = await file.arrayBuffer();
      // Try to load. If it loads, saving it might fix structural issues.
      const pdf = await PDFDocument.load(arrayBuffer, {
        ignoreEncryption: true,
      });

      const pdfBytes = await pdf.save();

      const blob = new Blob([pdfBytes as unknown as BlobPart], {
        type: "application/pdf",
      });
      setResult({ blob, fileName: `repaired_${file.name}` });
    } catch (error) {
      console.error("Error repairing PDF", error);
      alert("Failed to repair PDF. The file might be too damaged.");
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
          title="Repair PDF"
          description="Recover data from a corrupted or damaged PDF document."
          files={files}
          setFiles={setFiles}
          actionName="Repair PDF"
          onAction={handleRepair}
          isProcessing={isProcessing}
          accept={{ "application/pdf": [".pdf"] }}
        />
      )}
      <div className="flex-grow" />
      <Footer />
    </main>
  );
}
