"use client";

import Link from "next/link";
import {
  Square2StackIcon,
  ScissorsIcon,
  TrashIcon,
  ArrowRightOnRectangleIcon,
  ArrowsPointingInIcon,
  WrenchIcon,
  PhotoIcon,
  DocumentDuplicateIcon,
  EyeIcon,
  CpuChipIcon,
  DocumentTextIcon, // Added for new tools
  AdjustmentsHorizontalIcon, // Added for new tools
} from "@heroicons/react/24/outline";

const tools = [
  {
    name: "Merge PDF",
    description: "Combine multiple PDFs into one unified document.",
    href: "/merge-pdf",
    icon: Square2StackIcon,
    color: "text-rose-600",
  },
  {
    name: "Split PDF",
    description:
      "Separate one page or a whole set for easy conversion into independent PDF files.",
    href: "/split-pdf",
    icon: ScissorsIcon,
    color: "text-rose-600",
  },
  {
    name: "Compress PDF",
    description: "Reduce file size while optimizing for maximal PDF quality.",
    href: "/compress-pdf",
    icon: ArrowsPointingInIcon,
    color: "text-rose-600",
  },
  {
    name: "PDF to Word",
    description:
      "Easily convert your PDF files into easy to edit DOC and DOCX documents.",
    href: "/convert/pdf-to-word",
    icon: DocumentTextIcon,
    color: "text-rose-600",
  },
  {
    name: "PDF to Powerpoint",
    description:
      "Turn your PDF files into easy to edit PPT and PPTX slideshows.",
    href: "/convert/pdf-to-powerpoint",
    icon: DocumentDuplicateIcon,
    color: "text-rose-600",
  },
  {
    name: "PDF to Excel",
    description:
      "Pull data straight from PDFs into Excel spreadsheets in a few short seconds.",
    href: "/convert/pdf-to-excel",
    icon: AdjustmentsHorizontalIcon,
    color: "text-rose-600",
  },
  {
    name: "Word to PDF",
    description:
      "Make DOC and DOCX files easy to read by converting them to PDF.",
    href: "/convert/word-to-pdf",
    icon: DocumentTextIcon,
    color: "text-rose-600",
  },
  {
    name: "Remove Pages",
    description: "Delete specific pages from your PDF file.",
    href: "/remove-pages",
    icon: TrashIcon,
    color: "text-rose-600",
  },
  {
    name: "Extract Pages",
    description: "Get a new PDF document with only the desired pages.",
    href: "/extract-pages",
    icon: ArrowRightOnRectangleIcon,
    color: "text-rose-600",
  },
  {
    name: "Organize PDF",
    description: "Sort pages of your PDF file however you like.",
    href: "/organize-pdf",
    icon: DocumentDuplicateIcon,
    color: "text-rose-600",
  },
  {
    name: "Scan to PDF",
    description:
      "Capture document scans from your mobile device and send them to your browser.",
    href: "/scan-to-pdf",
    icon: PhotoIcon,
    color: "text-rose-600",
  },
  {
    name: "Repair PDF",
    description: "Recover data from a corrupted or damaged PDF document.",
    href: "/repair-pdf",
    icon: WrenchIcon,
    color: "text-rose-600",
  },
  {
    name: "OCR PDF",
    description: "Recognize text from scanned PDF files.",
    href: "/ocr-pdf",
    icon: EyeIcon,
    color: "text-rose-600",
  },
  {
    name: "Optimize PDF",
    description: "Optimize your PDF for web/print.",
    href: "/optimize-pdf",
    icon: CpuChipIcon,
    color: "text-rose-600",
  },
];

export function ToolsGrid() {
  return (
    <div className="bg-white dark:bg-black py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <div className="mx-auto max-w-2xl lg:max-w-none">
          <h2 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 sm:text-4xl">
            Most Popular PDF Tools
          </h2>
          <p className="mt-4 text-lg leading-8 text-zinc-600 dark:text-zinc-400">
            Use these tools to process your files efficiently.
          </p>
          <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {tools.map((tool) => (
              <Link
                key={tool.name}
                href={tool.href}
                className="group relative flex flex-col items-start p-6 bg-zinc-50 dark:bg-zinc-900 rounded-2xl hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-all border border-transparent hover:border-rose-200 dark:hover:border-rose-900 hover:shadow-lg"
              >
                <div
                  className={`mb-4 inline-flex items-center justify-center rounded-lg p-2 bg-rose-50 dark:bg-rose-900/20`}
                >
                  <tool.icon
                    className={`h-8 w-8 ${tool.color}`}
                    aria-hidden="true"
                  />
                </div>
                <h3 className="text-lg font-semibold leading-7 text-zinc-900 dark:text-zinc-100">
                  <span className="absolute inset-0" />
                  {tool.name}
                </h3>
                <p className="mt-2 text-base leading-7 text-zinc-600 dark:text-zinc-400">
                  {tool.description}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
