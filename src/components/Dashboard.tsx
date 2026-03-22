"use client";

import { useState, useCallback } from "react";
import type { AnalysisResult, InstaUser } from "@/lib/instagram-parser";

interface DashboardProps {
  result: AnalysisResult;
  onReset: () => void;
}

type Tab = "notFollowingBack" | "fansOnly";

function Avatar({ username }: { username: string }) {
  const [failed, setFailed] = useState(false);
  const handleError = useCallback(() => setFailed(true), []);

  if (failed) {
    return (
      <div className="w-10 h-10 rounded-full bg-card-border flex items-center justify-center text-sm font-bold uppercase text-muted group-hover:text-accent transition-colors shrink-0">
        {username[0]}
      </div>
    );
  }

  return (
    <img
      src={`https://unavatar.io/instagram/${username}`}
      alt={username}
      onError={handleError}
      className="w-10 h-10 rounded-full bg-card-border object-cover shrink-0"
    />
  );
}

function UserCard({ user }: { user: InstaUser }) {
  return (
    <a
      href={`https://www.instagram.com/${user.username}/`}
      target="_blank"
      rel="noopener noreferrer"
      className="flex items-center gap-3 p-3 rounded-xl bg-background hover:bg-card-border/30 transition-colors group"
    >
      <Avatar username={user.username} />
      <div className="flex-1 min-w-0">
        <p className="font-medium truncate group-hover:text-accent transition-colors">
          @{user.username}
        </p>
        <p className="text-xs text-muted">
          {new Date(user.timestamp * 1000).toLocaleDateString("tr-TR")}
        </p>
      </div>
      <svg
        className="w-4 h-4 text-muted group-hover:text-accent transition-colors"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
        />
      </svg>
    </a>
  );
}

function UserList({ users, emptyMessage }: { users: InstaUser[]; emptyMessage: string }) {
  const [search, setSearch] = useState("");

  const filtered = users.filter((u) =>
    u.username?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <div className="mb-4">
        <input
          type="text"
          placeholder="Kullanıcı ara..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full px-4 py-2.5 rounded-xl bg-background border border-card-border text-foreground placeholder:text-muted focus:outline-none focus:border-accent text-sm"
        />
      </div>

      {filtered.length === 0 ? (
        <p className="text-center text-muted py-8 text-sm">{emptyMessage}</p>
      ) : (
        <div className="space-y-1 max-h-[60vh] overflow-y-auto pr-1">
          {filtered.map((user) => (
            <UserCard key={user.username} user={user} />
          ))}
        </div>
      )}
    </div>
  );
}

const tabs: { key: Tab; label: string; description: string }[] = [
  {
    key: "notFollowingBack",
    label: "Geri Takip Etmeyenler",
    description: "Takip ettiğin ama seni takip etmeyenler",
  },
  {
    key: "fansOnly",
    label: "Takip Etmediğin Kişiler",
    description: "Seni takip eden ama takip etmediğin kişiler",
  },
];

export default function Dashboard({ result, onReset }: DashboardProps) {
  const [activeTab, setActiveTab] = useState<Tab>("notFollowingBack");

  const tabData: Record<Tab, InstaUser[]> = {
    notFollowingBack: result.notFollowingBack,
    fansOnly: result.fansOnly,
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 w-full">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold">
            <span className="text-accent">Insta</span> Analyzer
          </h1>
          <p className="text-muted text-sm mt-1">Analiz tamamlandı</p>
        </div>
        <button
          onClick={onReset}
          className="px-4 py-2 text-sm rounded-xl border border-card-border hover:border-muted transition-colors"
        >
          Yeni Analiz
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-3 gap-3 mb-8">
        <StatCard label="Takipçi" value={result.followers.length} />
        <StatCard label="Takip" value={result.following.length} />
        <StatCard
          label="Geri Takip Etmeyen"
          value={result.notFollowingBack.length}
          highlight
        />
      </div>
      <p className="text-red-400 text-sm mb-4">⚠️ Instagram verisi silinmiş hesapları da eklemiş olabilir.</p>

      {/* Unfollowers Info */}
      <div className="mb-4 bg-card rounded-xl border border-card-border p-4 flex items-start gap-3">
        <span className="text-muted text-lg leading-none mt-0.5">i</span>
        <div>
          <p className="text-sm font-medium mb-1">Seni Takipten Çıkanlar</p>
          <p className="text-xs text-muted">
            Takipten çıkanları tespit etmek için önceki bir analizle karşılaştırma
            gerekir. Instagram veri dışa aktarımı yalnızca mevcut durumu içerir,
            geçmiş verileri içermez. Bu özellik için düzenli aralıklarla veri dışa
            aktarıp karşılaştırma yapmanız gerekir.
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-card rounded-2xl border border-card-border overflow-hidden">
        <div className="flex border-b border-card-border overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`flex-1 min-w-[140px] px-4 py-3.5 text-sm font-medium transition-colors relative whitespace-nowrap ${
                activeTab === tab.key
                  ? "text-accent"
                  : "text-muted hover:text-foreground"
              }`}
            >
              {tab.label}
              <span className="ml-1.5 text-xs opacity-60">
                ({tabData[tab.key].length})
              </span>
              {activeTab === tab.key && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-accent" />
              )}
            </button>
          ))}
        </div>

        <div className="p-4">
          <p className="text-muted text-xs mb-4">
            {tabs.find((t) => t.key === activeTab)?.description}
          </p>
          <UserList
            users={tabData[activeTab]}
            emptyMessage="Bu kategoride kullanıcı bulunamadı."
          />
        </div>
      </div>

      {/* Privacy Footer */}
      <div className="mt-6 text-center text-xs text-muted">
        Tüm veriler tarayıcınızda işlendi. Hiçbir veri sunucuya gönderilmedi.
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  highlight = false,
}: {
  label: string;
  value: number;
  highlight?: boolean;
}) {
  return (
    <div className="bg-card rounded-xl border border-card-border p-4">
      <p className="text-muted text-xs mb-1">{label}</p>
      <p
        className={`text-2xl font-bold ${highlight ? "text-accent" : "text-foreground"}`}
      >
        {value.toLocaleString("tr-TR")}
      </p>
    </div>
  );
}
