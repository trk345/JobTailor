"use client";
import Link from "next/link";
import { useSession, signIn, signOut } from "next-auth/react";
import { usePathname } from "next/navigation";

export function Navbar() {
  const { data: session } = useSession();
  const path = usePathname();

  return (
    <nav
      className="relative z-20 flex items-center justify-between px-6 py-4 border-b"
      style={{ borderColor: "var(--border)", background: "rgba(10,15,13,0.8)", backdropFilter: "blur(12px)" }}
    >
      <Link
        href="/"
        className="text-lg font-black tracking-tight"
        style={{ fontFamily: "Syne, sans-serif", color: "var(--green)" }}
      >
        JobTailor
      </Link>

      <div className="flex items-center gap-2">
        <Link
          href="/apply"
          className="px-4 py-2 rounded-lg text-sm font-medium transition-colors"
          style={{
            background: path === "/apply" ? "var(--surface)" : "transparent",
            color: path === "/apply" ? "var(--text)" : "var(--text-muted)",
            border: path === "/apply" ? "1px solid var(--border)" : "1px solid transparent",
          }}
        >
          New application
        </Link>

        {session ? (
          <>
            <Link
              href="/dashboard"
              className="px-4 py-2 rounded-lg text-sm font-medium transition-colors"
              style={{
                background: path === "/dashboard" ? "var(--surface)" : "transparent",
                color: path === "/dashboard" ? "var(--text)" : "var(--text-muted)",
                border: path === "/dashboard" ? "1px solid var(--border)" : "1px solid transparent",
              }}
            >
              Dashboard
            </Link>
            <button
              onClick={() => signOut({ callbackUrl: "/" })}
              className="px-4 py-2 rounded-lg text-sm transition-colors"
              style={{ color: "var(--text-muted)" }}
            >
              Sign out
            </button>
            {session.user?.image && (
              <img
                src={session.user.image}
                alt="avatar"
                className="w-7 h-7 rounded-full"
                style={{ border: "1px solid var(--border)" }}
              />
            )}
          </>
        ) : (
          <Link href="/login">
            <button
              // onClick={() => signIn("github")}
              className="px-4 py-2 rounded-lg text-sm font-semibold transition-all hover:scale-105"
              style={{ background: "var(--green)", color: "#0a0f0d", fontFamily: "Syne, sans-serif" }}
            >
              Sign in
            </button>
          </Link>
        )}
      </div>
    </nav>
  );
}
