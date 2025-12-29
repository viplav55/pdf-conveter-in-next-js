"use client";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import Link from "next/link";

export default function Organize() {
  return (
    <main className="min-h-screen flex flex-col">
      <Navbar />
      <div className="flex-grow flex items-center justify-center flex-col gap-4 text-center px-4">
        <h1 className="text-4xl font-bold text-zinc-900 dark:text-zinc-100">
          Organize PDF
        </h1>
        <p className="text-zinc-600 dark:text-zinc-400">
          PDF Organization tools are coming soon.
        </p>
        <Link href="/" className="text-rose-600 hover:underline">
          Go Back
        </Link>
      </div>
      <Footer />
    </main>
  );
}
