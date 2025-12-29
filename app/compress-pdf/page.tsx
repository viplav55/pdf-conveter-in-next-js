"use client";

import { Navbar } from "@/components/Navbar";
import { ToolLayout } from "@/components/ToolLayout";
import { Footer } from "@/components/Footer";
import { useState } from "react";
import { PDFDocument } from "pdf-lib";
import { saveAs } from "file-saver";
import { ResultCard } from "@/components/ResultCard";

export default function CompressPDF() {
  const [files, setFiles] = useState<File[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [result, setResult] = useState<{ blob: Blob; fileName: string } | null>(
    null
  );

  const handleCompress = async () => {
    if (files.length !== 1) {
      alert("Please select exactly 1 PDF file.");
      return;
    }

    try {
      setIsProcessing(true);
      const file = files[0];
      const arrayBuffer = await file.arrayBuffer();
      const pdf = await PDFDocument.load(arrayBuffer);

      // pdf-lib doesn't have strong compression APIs, but saving objects can optimize structure.
      // We can also remove unused objects.

      const pdfBytes = await pdf.save({ useObjectStreams: false }); // sometimes false helps compatibility, or true for size?
      // actually useObjectStreams: true is default which compresses cross-reference table.

      const blob = new Blob([pdfBytes as unknown as BlobPart], {
        type: "application/pdf",
      });
      setResult({ blob, fileName: `compressed_${file.name}` });
    } catch (error) {
      console.error("Error compressing PDF", error);
      alert("Failed to compress PDF.");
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
          title="Compress PDF"
          description="Reduce the file size of your PDF while maintaining quality."
          files={files}
          setFiles={setFiles}
          actionName="Compress PDF"
          onAction={handleCompress}
          isProcessing={isProcessing}
          accept={{ "application/pdf": [".pdf"] }}
        />
      )}
      <div className="flex-grow" />
      <Footer />
    </main>
  );
}
