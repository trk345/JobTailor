"use client";
import { useEffect, useState } from "react";
import { useSession, signIn } from "next-auth/react";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { ScoreRing } from "@/components/ScoreRing";
import { DownloadPDF } from "@/components/DownloadPDF";

interface Application {
  id: string;
  jobTitle: string;
  company: string | null;
  matchScore: number;
  createdAt: string;
  resumeOut: string;
  coverLetter: string;
  interviewQs: string;
}

export default function DashboardPage() {
  const { data: session, status } = useSession();
  const [apps, setApps] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Application | null>(null);
  const [activeTab, setActiveTab] = useState<"resume" | "cover" | "interview">("resume");
  const [deleting, setDeleting] = useState<string | null>(null);

  useEffect(() => {
    if (session) {
      fetch("/api/applications")
        .then(r => r.json())
        .then(data => { setApps(data); setLoading(false); });
    } else if (status !== "loading") {
      setLoading(false);
    }
  }, [session, status]);

  async function handleDelete(id: string) {
    setDeleting(id);
    await fetch("/api/applications", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id }) });
    setApps(prev => prev.filter(a => a.id !== id));
    if (selected?.id === id) setSelected(null);
    setDeleting(null);
  }

  if (status === "loading" || loading) {
    return (
      <div className="relative z-10 min-h-screen flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <span className="inline-block w-6 h-6 border-2 border-current border-t-transparent rounded-full animate-spin" style={{ color: "var(--green)" }} />
        </div>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="relative z-10 min-h-screen flex flex-col">
        <Navbar />
        <div className="flex-1 flex flex-col items-center justify-center gap-4 text-center px-6">
          <h2 className="text-2xl font-black" style={{ fontFamily: "Syne, sans-serif" }}>Sign in to see your applications</h2>
          <p style={{ color: "var(--text-muted)" }}>Your past analyses are saved when you&apos;re signed in.</p>
          <Link href="/login">
            <button
              // onClick={() => signIn("github")}
              className="px-6 py-3 rounded-xl text-sm font-semibold"
              style={{ background: "var(--green)", color: "#0a0f0d", fontFamily: "Syne, sans-serif" }}
            >
              Sign in with Google / Github
            </button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="relative z-10 min-h-screen flex flex-col">
      <Navbar />
      <div className="flex-1 max-w-5xl mx-auto w-full px-4 py-10">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-black" style={{ fontFamily: "Syne, sans-serif" }}>My applications</h1>
            <p className="text-sm mt-1" style={{ color: "var(--text-muted)" }}>
              {apps.length} saved {apps.length === 1 ? "application" : "applications"}
            </p>
          </div>
          <Link
            href="/apply"
            className="px-5 py-2.5 rounded-xl text-sm font-semibold"
            style={{ background: "var(--green)", color: "#0a0f0d", fontFamily: "Syne, sans-serif" }}
          >
            + New
          </Link>
        </div>

        {apps.length === 0 ? (
          <div className="text-center py-20" style={{ color: "var(--text-muted)" }}>
            <p className="text-lg mb-4">No applications yet.</p>
            <Link href="/apply" className="underline" style={{ color: "var(--green)" }}>Analyze your first one →</Link>
          </div>
        ) : (
          <div className="grid sm:grid-cols-3 gap-6">
            {/* Application list */}
            <div className="sm:col-span-1 flex flex-col gap-3">
              {apps.map(app => (
                <div
                  key={app.id}
                  onClick={() => { setSelected(app); setActiveTab("resume"); }}
                  className="rounded-xl p-4 cursor-pointer transition-all"
                  style={{
                    background: selected?.id === app.id ? "var(--surface)" : "var(--bg2)",
                    border: `1px solid ${selected?.id === app.id ? "var(--green-dim)" : "var(--border)"}`,
                  }}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-semibold text-sm truncate" style={{ fontFamily: "Syne, sans-serif" }}>
                        {app.jobTitle}
                      </p>
                      {app.company && (
                        <p className="text-xs truncate" style={{ color: "var(--text-muted)" }}>{app.company}</p>
                      )}
                      <p className="text-xs mt-1" style={{ color: "var(--text-dim)" }}>
                        {new Date(app.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <span
                      className="text-xs font-bold flex-shrink-0 px-2 py-1 rounded-lg"
                      style={{
                        background: app.matchScore >= 75 ? "rgba(74,222,128,0.1)" : app.matchScore >= 50 ? "rgba(251,191,36,0.1)" : "rgba(248,113,113,0.1)",
                        color: app.matchScore >= 75 ? "#4ade80" : app.matchScore >= 50 ? "#fbbf24" : "#f87171",
                        fontFamily: "Syne, sans-serif",
                      }}
                    >
                      {app.matchScore}%
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Detail panel */}
            <div className="sm:col-span-2">
              {selected ? (
                <div
                  className="rounded-xl overflow-hidden"
                  style={{ border: "1px solid var(--border)", background: "var(--bg2)" }}
                >
                  {/* Header */}
                  <div className="px-5 py-4 flex items-center justify-between flex-wrap gap-3" style={{ borderBottom: "1px solid var(--border)" }}>
                    <div className="flex items-center gap-4">
                      <ScoreRing score={selected.matchScore} />
                      <div>
                        <p className="font-bold" style={{ fontFamily: "Syne, sans-serif" }}>{selected.jobTitle}</p>
                        {selected.company && <p className="text-sm" style={{ color: "var(--text-muted)" }}>{selected.company}</p>}
                      </div>
                    </div>
                    <button
                      onClick={() => handleDelete(selected.id)}
                      disabled={deleting === selected.id}
                      className="text-xs px-3 py-1.5 rounded-lg transition-colors"
                      style={{ color: "#f87171", border: "1px solid rgba(248,113,113,0.2)", background: "rgba(248,113,113,0.05)" }}
                    >
                      {deleting === selected.id ? "Deleting…" : "Delete"}
                    </button>
                  </div>

                  {/* Tabs */}
                  <div className="flex border-b" style={{ borderColor: "var(--border)" }}>
                    {(["resume", "cover", "interview"] as const).map(t => (
                      <button
                        key={t}
                        onClick={() => setActiveTab(t)}
                        className="px-5 py-3 text-sm font-medium transition-colors"
                        style={{
                          color: activeTab === t ? "var(--green)" : "var(--text-muted)",
                          borderBottom: activeTab === t ? "2px solid var(--green)" : "2px solid transparent",
                          fontFamily: "Syne, sans-serif",
                          background: "transparent",
                        }}
                      >
                        {t.charAt(0).toUpperCase() + t.slice(1)}
                      </button>
                    ))}
                  </div>

                  {/* Content */}
                  <div className="p-5">
                    {activeTab !== "interview" && (
                      <div className="flex justify-end mb-3">
                        <DownloadPDF
                          content={activeTab === "resume" ? selected.resumeOut : selected.coverLetter}
                          filename={activeTab === "resume" ? "tailored-resume" : "cover-letter"}
                          label="Download PDF"
                        />
                      </div>
                    )}

                    {activeTab === "resume" && (
                      <pre className="text-sm leading-relaxed whitespace-pre-wrap" style={{ color: "var(--text)", fontFamily: "JetBrains Mono, monospace", maxHeight: "420px", overflowY: "auto" }}>
                        {selected.resumeOut}
                      </pre>
                    )}
                    {activeTab === "cover" && (
                      <div className="text-sm leading-relaxed whitespace-pre-wrap" style={{ color: "var(--text)", maxHeight: "420px", overflowY: "auto" }}>
                        {selected.coverLetter}
                      </div>
                    )}
                    {activeTab === "interview" && (
                      <div className="flex flex-col gap-2 max-h-96 overflow-y-auto">
                        {JSON.parse(selected.interviewQs).map((qa: any, i: number) => (
                          <div key={i} className="rounded-lg" style={{ border: "1px solid var(--border)" }}>
                            <div className="px-4 py-3 text-sm font-medium" style={{ background: "var(--surface)", color: "var(--text)" }}>
                              {qa.q}
                            </div>
                            <div className="px-4 py-3 text-sm" style={{ color: "var(--text-muted)" }}>{qa.a}</div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="h-full flex items-center justify-center rounded-xl" style={{ border: "1px dashed var(--border)", minHeight: "300px" }}>
                  <p className="text-sm" style={{ color: "var(--text-dim)" }}>Select an application to view details</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
