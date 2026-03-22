"use client";

import { useState } from "react";
import FileUpload from "@/components/FileUpload";
import Dashboard from "@/components/Dashboard";
import { parseInstagramZip, type AnalysisResult } from "@/lib/instagram-parser";

export default function Home() {
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFile(file: File) {
    setIsLoading(true);
    setError(null);
    try {
      const analysis = await parseInstagramZip(file);
      setResult(analysis);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Dosya işlenirken bir hata oluştu."
      );
    } finally {
      setIsLoading(false);
    }
  }

  function handleReset() {
    setResult(null);
    setError(null);
  }

  if (result) {
    return <Dashboard result={result} onReset={handleReset} />;
  }

  return (
    <main className="flex-1 flex flex-col items-center justify-center">
      <FileUpload onFileSelected={handleFile} isLoading={isLoading} />
      {error && (
        <div className="mt-4 max-w-lg w-full mx-auto px-4">
          <div className="bg-red-500/10 border border-red-500/30 text-red-400 rounded-xl px-4 py-3 text-sm">
            {error}
          </div>
        </div>
      )}
    </main>
  );
}
