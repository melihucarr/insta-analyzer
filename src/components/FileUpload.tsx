"use client";

import { useCallback, useState } from "react";

interface FileUploadProps {
  onFileSelected: (file: File) => void;
  isLoading: boolean;
}

export default function FileUpload({
  onFileSelected,
  isLoading,
}: FileUploadProps) {
  const [isDragging, setIsDragging] = useState(false);

  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files[0];
      if (file && file.name.endsWith(".zip")) {
        onFileSelected(file);
      }
    },
    [onFileSelected]
  );

  const handleFileInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
        onFileSelected(file);
      }
    },
    [onFileSelected]
  );

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] px-4">
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold mb-2">
          <span className="text-accent">Insta</span> Analyzer
        </h1>
        <p className="text-muted text-sm">
          Instagram verilerini analiz et &middot; Tüm işlemler tarayıcında
        </p>
      </div>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={`
          w-full max-w-lg border-2 border-dashed rounded-2xl p-12
          flex flex-col items-center justify-center gap-4
          transition-all duration-200 cursor-pointer
          ${
            isDragging
              ? "border-accent bg-accent/10 scale-[1.02]"
              : "border-card-border hover:border-muted bg-card"
          }
          ${isLoading ? "opacity-50 pointer-events-none" : ""}
        `}
        onClick={() => document.getElementById("file-input")?.click()}
      >
        <div className="text-5xl mb-2">📁</div>

        {isLoading ? (
          <div className="flex flex-col items-center gap-2">
            <div className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin" />
            <p className="text-muted text-sm">Dosya analiz ediliyor...</p>
          </div>
        ) : (
          <>
            <p className="text-lg font-medium">
              ZIP dosyanı sürükle & bırak
            </p>
            <p className="text-muted text-sm">
              veya dosya seçmek için tıkla
            </p>
            <p className="text-muted text-xs mt-2">
              Instagram &rarr; Ayarlar &rarr; Hesap &rarr; Bilgilerini indir
            </p>
            <p className="text-amber-400 text-xs mt-3 px-3 py-2 bg-amber-400/10 rounded-lg">
              Instagram&apos;dan veri indirirken &quot;Tüm Zamanlar&quot; seçmeyi
              unutmayın. Belirli bir tarih aralığı seçerseniz veriler eksik
              gelebilir.
            </p>
          </>
        )}

        <input
          id="file-input"
          type="file"
          accept=".zip"
          onChange={handleFileInput}
          className="hidden"
        />
      </div>

      <div className="mt-8 flex items-center gap-2 text-muted text-xs">
        <svg
          className="w-4 h-4"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
          />
        </svg>
        <span>
          Verileriniz hiçbir sunucuya gönderilmez. Tüm işlemler tarayıcınızda
          gerçekleşir.
        </span>
      </div>
    </div>
  );
}
