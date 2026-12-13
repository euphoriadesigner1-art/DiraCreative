"use client";

import Logo from "@/components/Logo";
import { useState } from "react";

export default function AdminLogin({ configured }: { configured: boolean }) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const password = new FormData(e.currentTarget).get("password");
    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    if (res.ok) return window.location.reload();
    const body = await res.json().catch(() => ({}));
    setError(body.error || "Login failed");
    setBusy(false);
  }

  return (
    <div className="adm adm-center">
      <form className="adm-card" onSubmit={onSubmit}>
        <div className="adm-mark"><Logo size="30px" /></div>
        <h1>Studio</h1>
        {!configured ? (
          <p>
            Set an <code>ADMIN_PASSWORD</code> in your environment settings to enable the studio.
          </p>
        ) : (
          <>
            <label className="adm-label" htmlFor="pw">Password</label>
            <input id="pw" name="password" type="password" className="adm-input" autoFocus required autoComplete="current-password" />
            {error && <p className="adm-error">{error}</p>}
            <button className="adm-btn adm-btn--full" disabled={busy}>{busy ? "Checking…" : "Enter"}</button>
          </>
        )}
        <a href="/" className="adm-back">← Back to site</a>
      </form>
    </div>
  );
}
