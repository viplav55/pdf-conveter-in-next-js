import { Navbar } from "@/components/Navbar";
import { Hero } from "@/components/Hero";
import { ToolsGrid } from "@/components/ToolsGrid";
import { Footer } from "@/components/Footer";

export default function Home() {
  return (
    <main className="min-h-screen flex flex-col">
      <Navbar />
      <Hero />
      <ToolsGrid />
      <div className="flex-grow" />
      <Footer />
    </main>
  );
}
