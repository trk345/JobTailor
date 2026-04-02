import Link from "next/link";

export default function HomePage() {
  return (
    <main className="relative z-10 flex flex-col items-center justify-center min-h-screen px-6 text-center overflow-hidden">
      {/* Glow */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full pointer-events-none"
        style={{
          background: "radial-gradient(circle, rgba(74,222,128,0.07) 0%, transparent 70%)",
        }}
      />

      <div className="anim-1">
        <span
          className="inline-block text-xs font-mono tracking-widest uppercase px-3 py-1 rounded-full mb-8"
          style={{ background: "var(--surface)", color: "var(--green)", border: "1px solid var(--border)" }}
        >
          {/* Powered by Groq + Llama 3.3 */}
          Powered by Groq

        </span>
      </div>

      <h1
        className="anim-2 text-5xl sm:text-7xl font-black mb-6 leading-none tracking-tight"
        style={{ fontFamily: "Syne, sans-serif" }}
      >
        Land the job
        <br />
        <span style={{ color: "var(--green)" }}>you deserve.</span>
      </h1>

      <p className="anim-3 text-lg max-w-lg mb-10" style={{ color: "var(--text-muted)" }}>
        Paste your CV + any job description. Get a tailored resume, custom cover letter,
        interview prep, and match score — in seconds.
      </p>

      <div className="anim-4 flex gap-4 flex-wrap justify-center">
        <Link
          href="/apply"
          className="px-8 py-3.5 rounded-xl font-semibold text-sm transition-all hover:scale-105 active:scale-95"
          style={{
            background: "var(--green)",
            color: "#0a0f0d",
            fontFamily: "Syne, sans-serif",
          }}
        >
          Start for free
        </Link>
        <Link
          href="/dashboard"
          className="px-8 py-3.5 rounded-xl font-semibold text-sm transition-all hover:scale-105"
          style={{
            background: "var(--surface)",
            color: "var(--text)",
            border: "1px solid var(--border)",
            fontFamily: "Syne, sans-serif",
          }}
        >
          My applications
        </Link>
      </div>

      <div className="anim-5 mt-20 grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-2xl w-full">
        {[
          { label: "Match score", desc: "Know before you apply" },
          { label: "Tailored resume", desc: "ATS-optimized" },
          { label: "Cover letter", desc: "Sounds like you" },
          { label: "Interview prep", desc: "9 Q&As per role" },
        ].map((f) => (
          <div
            key={f.label}
            className="rounded-xl p-4 text-left"
            style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
          >
            <p className="text-sm font-semibold mb-1" style={{ fontFamily: "Syne, sans-serif" }}>
              {f.label}
            </p>
            <p className="text-xs" style={{ color: "var(--text-muted)" }}>
              {f.desc}
            </p>
          </div>
        ))}
      </div>
    </main>
  );
}
