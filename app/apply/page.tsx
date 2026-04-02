"use client";
import { useState, useRef } from "react";
import { Navbar } from "@/components/Navbar";
import { ScoreRing } from "@/components/ScoreRing";
import { DownloadPDF } from "@/components/DownloadPDF";

type Tab = "score" | "resume" | "cover" | "interview";
type QAType = "behavioral" | "technical" | "situational";
interface QA { type: QAType; q: string; a: string; }
interface ScoreData {
  score: number; verdict: string; summary: string;
  jobTitle: string; company: string | null;
  strengths: string[]; gaps: string[];
}
interface Results {
  score: ScoreData;
  resume: string;
  cover: string;
  interview: QA[];
}

export default function ApplyPage() {
  const [cvText, setCvText] = useState("");
  const [jdText, setJdText] = useState("");
  const [cvFile, setCvFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [results, setResults] = useState<Results | null>(null);
  const [tab, setTab] = useState<Tab>("score");
  const [qaFilter, setQaFilter] = useState<"all" | QAType>("all");
  const [openQA, setOpenQA] = useState<number | null>(null);
  const [copied, setCopied] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  async function handleSubmit() {
    if ((!cvText.trim() && !cvFile) || !jdText.trim()) {
      setError("Please provide your CV and the job description.");
      return;
    }
    setError("");
    setLoading(true);
    setResults(null);

    try {
      const form = new FormData();
      form.append("jd", jdText);
      if (cvFile) form.append("cvFile", cvFile);
      else form.append("cvText", cvText);

      const res = await fetch("/api/analyze", { method: "POST", body: form });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Analysis failed");
      setResults(data);
      setTab("score");
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  function copyText(text: string, key: string) {
    navigator.clipboard.writeText(text);
    setCopied(key);
    setTimeout(() => setCopied(""), 1800);
  }

  const tabs: { key: Tab; label: string }[] = [
    { key: "score", label: "Match score" },
    { key: "resume", label: "Tailored resume" },
    { key: "cover", label: "Cover letter" },
    { key: "interview", label: "Interview prep" },
  ];

  const filteredQAs = results?.interview
    ? qaFilter === "all" ? results.interview : results.interview.filter(q => q.type === qaFilter)
    : [];

  return (
    <div className="relative z-10 min-h-screen flex flex-col">
      <Navbar />

      <div className="flex-1 max-w-4xl mx-auto w-full px-4 py-10">
        {!results && (
          <div className="anim-1">
            <h1 className="text-3xl font-black mb-2" style={{ fontFamily: "Syne, sans-serif" }}>
              New application
            </h1>
            <p className="mb-8 text-sm" style={{ color: "var(--text-muted)" }}>
              Paste your CV or upload a PDF, then add the job description. Takes ~15 seconds.
            </p>

            <div className="grid sm:grid-cols-2 gap-5 mb-5">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-sm font-medium">Your CV</label>
                  <button
                    onClick={() => fileRef.current?.click()}
                    className="text-xs px-3 py-1 rounded-lg transition-colors"
                    style={{ background: "var(--surface)", color: "var(--text-muted)", border: "1px solid var(--border)" }}
                  >
                    {cvFile ? `✓ ${cvFile.name.slice(0, 20)}…` : "Upload PDF"}
                  </button>
                  <input
                    ref={fileRef}
                    type="file"
                    accept=".pdf"
                    className="hidden"
                    onChange={e => { setCvFile(e.target.files?.[0] || null); setCvText(""); }}
                  />
                </div>
                <textarea
                  rows={12}
                  placeholder={cvFile ? "PDF uploaded — text will be extracted automatically." : "Paste your CV text here…"}
                  value={cvText}
                  disabled={!!cvFile}
                  onChange={e => setCvText(e.target.value)}
                  style={{ opacity: cvFile ? 0.45 : 1 }}
                />
              </div>
              <div>
                <label className="text-sm font-medium block mb-2">Job description</label>
                <textarea
                  rows={12}
                  placeholder="Paste the full job posting here…"
                  value={jdText}
                  onChange={e => setJdText(e.target.value)}
                />
              </div>
            </div>

            {error && (
              <p className="text-sm mb-4" style={{ color: "#f87171" }}>{error}</p>
            )}

            <button
              onClick={handleSubmit}
              disabled={loading}
              className="px-8 py-3.5 rounded-xl font-semibold text-sm transition-all hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:scale-100 flex items-center gap-2"
              style={{ background: "var(--green)", color: "#0a0f0d", fontFamily: "Syne, sans-serif" }}
            >
              {loading ? (
                <>
                  <span className="inline-block w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                  Analyzing with Groq…
                </>
              ) : "Analyze my application →"}
            </button>
          </div>
        )}

        {results && (
          <div className="anim-1">
            <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
              <div>
                <h2 className="text-2xl font-black" style={{ fontFamily: "Syne, sans-serif" }}>
                  {results.score.jobTitle}
                  {results.score.company && (
                    <span className="font-normal text-lg" style={{ color: "var(--text-muted)" }}>
                      {" "}at {results.score.company}
                    </span>
                  )}
                </h2>
              </div>
              <button
                onClick={() => setResults(null)}
                className="text-sm px-4 py-2 rounded-lg transition-colors"
                style={{ background: "var(--surface)", color: "var(--text-muted)", border: "1px solid var(--border)" }}
              >
                ← New application
              </button>
            </div>

            {/* Tab bar */}
            <div
              className="flex gap-1 mb-6 p-1 rounded-xl overflow-x-auto"
              style={{ background: "var(--bg2)", border: "1px solid var(--border)" }}
            >
              {tabs.map(t => (
                <button
                  key={t.key}
                  onClick={() => setTab(t.key)}
                  className="flex-1 min-w-fit px-4 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap"
                  style={{
                    background: tab === t.key ? "var(--surface)" : "transparent",
                    color: tab === t.key ? "var(--text)" : "var(--text-muted)",
                    border: tab === t.key ? "1px solid var(--border)" : "1px solid transparent",
                    fontFamily: "Syne, sans-serif",
                  }}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {/* Score tab */}
            {tab === "score" && (
              <div className="anim-1">
                <div className="flex gap-6 items-center mb-6 flex-wrap">
                  <ScoreRing score={results.score.score} />
                  <div>
                    <p className="text-xl font-bold mb-1" style={{ fontFamily: "Syne, sans-serif" }}>
                      {results.score.verdict}
                    </p>
                    <p className="text-sm max-w-md" style={{ color: "var(--text-muted)" }}>
                      {results.score.summary}
                    </p>
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="rounded-xl p-4" style={{ background: "var(--surface)", border: "1px solid var(--border)" }}>
                    <p className="text-xs font-semibold uppercase tracking-widest mb-3" style={{ color: "#4ade80" }}>
                      Strengths
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {results.score.strengths.map(s => (
                        <span key={s} className="text-xs px-3 py-1 rounded-full"
                          style={{ background: "rgba(74,222,128,0.1)", color: "#4ade80", border: "1px solid rgba(74,222,128,0.2)" }}>
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="rounded-xl p-4" style={{ background: "var(--surface)", border: "1px solid var(--border)" }}>
                    <p className="text-xs font-semibold uppercase tracking-widest mb-3" style={{ color: "#f87171" }}>
                      Gaps to address
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {results.score.gaps.map(g => (
                        <span key={g} className="text-xs px-3 py-1 rounded-full"
                          style={{ background: "rgba(248,113,113,0.1)", color: "#f87171", border: "1px solid rgba(248,113,113,0.2)" }}>
                          {g}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => setTab("resume")}
                  className="mt-6 px-6 py-2.5 rounded-xl text-sm font-semibold"
                  style={{ background: "var(--green)", color: "#0a0f0d", fontFamily: "Syne, sans-serif" }}
                >
                  Next: view tailored resume →
                </button>
              </div>
            )}

            {/* Resume tab */}
            {tab === "resume" && (
              <div className="anim-1">
                <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
                  <p className="text-sm" style={{ color: "var(--text-muted)" }}>
                    Rewritten to match the job description and pass ATS filters.
                  </p>
                  <div className="flex gap-2">
                    <button
                      onClick={() => copyText(results.resume, "resume")}
                      className="text-xs px-3 py-1.5 rounded-lg transition-colors"
                      style={{ background: "var(--surface)", color: "var(--text-muted)", border: "1px solid var(--border)" }}
                    >
                      {copied === "resume" ? "Copied!" : "Copy"}
                    </button>
                    <DownloadPDF content={results.resume} filename="tailored-resume" label="Download PDF" />
                  </div>
                </div>
                <div
                  className="rounded-xl p-5 text-sm leading-relaxed whitespace-pre-wrap font-mono"
                  style={{ background: "var(--bg2)", border: "1px solid var(--border)", color: "var(--text)", maxHeight: "520px", overflowY: "auto" }}
                >
                  {results.resume}
                </div>
              </div>
            )}

            {/* Cover letter tab */}
            {tab === "cover" && (
              <div className="anim-1">
                <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
                  <p className="text-sm" style={{ color: "var(--text-muted)" }}>
                    Personalized cover letter — sounds human, not AI-generated.
                  </p>
                  <div className="flex gap-2">
                    <button
                      onClick={() => copyText(results.cover, "cover")}
                      className="text-xs px-3 py-1.5 rounded-lg transition-colors"
                      style={{ background: "var(--surface)", color: "var(--text-muted)", border: "1px solid var(--border)" }}
                    >
                      {copied === "cover" ? "Copied!" : "Copy"}
                    </button>
                    <DownloadPDF content={results.cover} filename="cover-letter" label="Download PDF" />
                  </div>
                </div>
                <div
                  className="rounded-xl p-5 text-sm leading-relaxed whitespace-pre-wrap"
                  style={{ background: "var(--bg2)", border: "1px solid var(--border)", color: "var(--text)", maxHeight: "520px", overflowY: "auto" }}
                >
                  {results.cover}
                </div>
              </div>
            )}

            {/* Interview tab */}
            {tab === "interview" && (
              <div className="anim-1">
                <div className="flex gap-2 mb-4 flex-wrap">
                  {(["all", "behavioral", "technical", "situational"] as const).map(f => (
                    <button
                      key={f}
                      onClick={() => setQaFilter(f)}
                      className="px-4 py-1.5 rounded-full text-xs font-medium transition-all"
                      style={{
                        background: qaFilter === f ? "var(--green)" : "var(--surface)",
                        color: qaFilter === f ? "#0a0f0d" : "var(--text-muted)",
                        border: qaFilter === f ? "none" : "1px solid var(--border)",
                        fontFamily: "Syne, sans-serif",
                      }}
                    >
                      {f.charAt(0).toUpperCase() + f.slice(1)}
                    </button>
                  ))}
                </div>

                <div className="flex flex-col gap-2">
                  {filteredQAs.map((item, i) => (
                    <div
                      key={i}
                      className="rounded-xl overflow-hidden"
                      style={{ border: "1px solid var(--border)" }}
                    >
                      <button
                        className="w-full text-left flex items-center justify-between px-4 py-3.5 text-sm font-medium transition-colors hover:bg-opacity-80"
                        style={{ background: "var(--surface)", color: "var(--text)" }}
                        onClick={() => setOpenQA(openQA === i ? null : i)}
                      >
                        <span>{item.q}</span>
                        <div className="flex items-center gap-3 ml-4 flex-shrink-0">
                          <span
                            className="text-xs px-2 py-0.5 rounded-full"
                            style={{
                              background:
                                item.type === "behavioral" ? "rgba(74,222,128,0.1)" :
                                item.type === "technical" ? "rgba(96,165,250,0.1)" : "rgba(251,191,36,0.1)",
                              color:
                                item.type === "behavioral" ? "#4ade80" :
                                item.type === "technical" ? "#60a5fa" : "#fbbf24",
                            }}
                          >
                            {item.type}
                          </span>
                          <svg
                            width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"
                            style={{ transform: openQA === i ? "rotate(180deg)" : "none", transition: "transform 0.2s", color: "var(--text-muted)" }}
                          >
                            <path d="M6 9l6 6 6-6" strokeLinecap="round" strokeLinejoin="round"/>
                          </svg>
                        </div>
                      </button>
                      {openQA === i && (
                        <div
                          className="px-4 py-4 text-sm leading-relaxed"
                          style={{ background: "var(--bg2)", color: "var(--text-muted)", borderTop: "1px solid var(--border)" }}
                        >
                          {item.a}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
