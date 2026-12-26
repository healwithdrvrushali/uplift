"use client";

import { useEffect, useState } from "react";
import {
  DEFAULT_PROGRAM_DATES,
  PROGRAM_KEYS,
  PROGRAM_NAMES,
  formatDayMonth,
  type ProgramDatesMap,
  type ProgramKey,
} from "@/lib/program-date-utils";

async function fetchAdminDates(): Promise<ProgramDatesMap | null> {
  try {
    const res = await fetch("/api/admin/dates", { cache: "no-store" });
    if (!res.ok) return null;
    return (await res.json()) as ProgramDatesMap;
  } catch {
    return null;
  }
}

export default function AdminPage() {
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);

  const [dates, setDates] = useState<ProgramDatesMap>(DEFAULT_PROGRAM_DATES);
  const [selectedProgram, setSelectedProgram] = useState<ProgramKey | null>(null);
  const [formDates, setFormDates] = useState({
    eventDate: "",
    registrationCloseDate: "",
    eventTiming: "",
    eventLocation: "",
  });
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [saveSuccess, setSaveSuccess] = useState("");

  useEffect(() => {
    let cancelled = false;

    const checkAuthAndLoadDates = async () => {
      try {
        const res = await fetch("/api/admin/auth", { cache: "no-store" });
        const data = res.ok ? ((await res.json()) as { authenticated?: boolean }) : null;
        if (cancelled) return;
        const isAuthenticated = Boolean(data?.authenticated);
        setAuthenticated(isAuthenticated);
        if (isAuthenticated) {
          const savedDates = await fetchAdminDates();
          if (!cancelled && savedDates) setDates(savedDates);
        }
      } catch {
        // stay signed out
      } finally {
        if (!cancelled) setCheckingAuth(false);
      }
    };

    void checkAuthAndLoadDates();

    return () => {
      cancelled = true;
    };
  }, []);

  const handleLogin = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoginError("");
    if (!password) {
      setLoginError("Please enter the admin password.");
      return;
    }
    setLoggingIn(true);
    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as { error?: string } | null;
        setLoginError(data?.error === "Incorrect password" ? "Incorrect password. Please try again." : "Could not sign in. Please try again.");
        return;
      }
      setPassword("");
      setAuthenticated(true);
      const savedDates = await fetchAdminDates();
      if (savedDates) setDates(savedDates);
    } catch {
      setLoginError("Could not reach the server. Please try again.");
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch("/api/admin/auth", { method: "DELETE" });
    } catch {
      // ignore
    }
    setAuthenticated(false);
    setSelectedProgram(null);
    setPassword("");
  };

  const handleSelectProgram = (program: ProgramKey) => {
    const source = dates[program] ?? DEFAULT_PROGRAM_DATES[program];
    setSelectedProgram(program);
    setFormDates({
      eventDate: source.eventDate,
      registrationCloseDate: source.registrationCloseDate,
      eventTiming: source.eventTiming ?? "",
      eventLocation: source.eventLocation ?? "",
    });
    setSaveError("");
    setSaveSuccess("");
  };

  const handleSave = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedProgram) return;
    setSaveError("");
    setSaveSuccess("");
    if (!formDates.eventDate || !formDates.registrationCloseDate) {
      setSaveError("Please choose both the event date and the registration close date.");
      return;
    }
    if (selectedProgram === "hbrLive" && (!formDates.eventTiming.trim() || !formDates.eventLocation.trim())) {
      setSaveError("Please enter both the event timing and the event location.");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/admin/dates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ program: selectedProgram, ...formDates }),
      });
      const data = (await res.json().catch(() => null)) as
        | (ProgramDatesMap & { error?: string })
        | null;
      if (!res.ok) {
        setSaveError(data?.error || "Could not save the dates. Please try again.");
        return;
      }
      if (data) setDates(data);
      setSaveSuccess("Dates saved. The website page now shows the new dates.");
    } catch {
      setSaveError("Could not reach the server. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const selectedDates = selectedProgram ? dates[selectedProgram] ?? DEFAULT_PROGRAM_DATES[selectedProgram] : null;

  return (
    <>
      <link
        href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&family=Playfair+Display:wght@400;500;600;700&display=swap"
        rel="stylesheet"
      />
      <style>{`
        .admin-root {
          min-height: 100vh;
          background: linear-gradient(160deg, #2a0c33 0%, #42143f 45%, #1b0921 100%);
          color: #f8f1e8;
          padding: 42px 18px 60px;
          font-family: 'Outfit', sans-serif;
        }
        .admin-wrap { max-width: 760px; margin: 0 auto; }
        .admin-brand { text-align: center; margin-bottom: 28px; }
        .admin-brand img { width: 92px; height: auto; margin: 0 auto 10px; display: block; }
        .admin-brand h1 { font-family: 'Playfair Display', serif; font-size: 2rem; color: #f2c85f; margin: 0; }
        .admin-brand p { margin: 6px 0 0; font-size: .82rem; letter-spacing: .16em; text-transform: uppercase; color: rgba(248,241,232,.65); }
        .admin-card {
          background: rgba(255,255,255,.97);
          color: #241b29;
          border: 1px solid rgba(201,154,69,.45);
          border-radius: 18px;
          padding: 30px 26px;
          box-shadow: 0 22px 60px rgba(0,0,0,.35);
        }
        .admin-card h2 { font-family: 'Playfair Display', serif; color: #351039; font-size: 1.5rem; margin: 0 0 6px; }
        .admin-card .sub { color: #766a75; font-size: .88rem; margin: 0 0 22px; }
        .admin-label { display: block; font-size: .78rem; font-weight: 700; letter-spacing: .04em; color: #351039; margin-bottom: 6px; }
        .admin-input {
          width: 100%;
          border: 1px solid #dfd4d9;
          border-radius: 10px;
          padding: 12px 13px;
          font: 500 .95rem 'Outfit', sans-serif;
          color: #241b29;
          background: #fff;
          outline: none;
        }
        .admin-input:focus { border-color: #c99a45; box-shadow: 0 0 0 3px rgba(201,154,69,.18); }
        .admin-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          border: 0;
          border-radius: 999px;
          padding: 13px 26px;
          background: linear-gradient(110deg, #8c254e, #c13b5c);
          color: #ffffff;
          font: 700 .92rem 'Outfit', sans-serif;
          letter-spacing: .03em;
          cursor: pointer;
          box-shadow: 0 10px 24px rgba(133,30,72,.25);
          transition: transform .2s, box-shadow .2s;
        }
        .admin-btn:hover { transform: translateY(-1px); box-shadow: 0 14px 28px rgba(133,30,72,.32); }
        .admin-btn:disabled { opacity: .65; cursor: not-allowed; transform: none; }
        .admin-btn-ghost { background: transparent; color: #702044; border: 1px solid rgba(112,32,68,.35); box-shadow: none; }
        .admin-btn-ghost:hover { background: rgba(112,32,68,.06); box-shadow: none; }
        .admin-error { color: #a11d3c; background: #fdecef; border: 1px solid #f3c1cb; border-radius: 10px; padding: 10px 13px; font-size: .86rem; margin-top: 14px; }
        .admin-success { color: #1d5c36; background: #e9f7ee; border: 1px solid #bfe2cb; border-radius: 10px; padding: 10px 13px; font-size: .86rem; margin-top: 14px; }
        .admin-programs { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
        .admin-program {
          text-align: left;
          border: 1px solid rgba(201,154,69,.4);
          background: #fbf6ef;
          border-radius: 14px;
          padding: 20px 18px;
          cursor: pointer;
          transition: all .2s;
          color: #351039;
          font-family: inherit;
        }
        .admin-program:hover { border-color: #c99a45; transform: translateY(-2px); box-shadow: 0 12px 26px rgba(53,16,57,.12); }
        .admin-program.active { border-color: #702044; background: #f6e9f1; box-shadow: 0 12px 26px rgba(53,16,57,.15); }
        .admin-program .num { display: block; font-family: 'Playfair Display', serif; font-size: 1.25rem; color: #c99a45; margin-bottom: 4px; }
        .admin-program strong { display: block; font-family: 'Playfair Display', serif; font-size: 1.18rem; }
        .admin-program small { display: block; color: #766a75; font-size: .8rem; margin-top: 6px; }
        .admin-form { margin-top: 22px; padding-top: 22px; border-top: 1px solid rgba(201,154,69,.3); }
        .admin-form h3 { font-family: 'Playfair Display', serif; color: #351039; font-size: 1.25rem; margin: 0 0 16px; }
        .admin-dates-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
        .admin-current { color: #766a75; font-size: .82rem; margin: 12px 0 0; }
        .admin-current strong { color: #702044; }
        .admin-topline { display: flex; justify-content: space-between; align-items: center; gap: 12px; margin-bottom: 18px; }
        .admin-topline h2 { margin: 0; }
        .admin-topline .admin-btn { padding: 9px 18px; font-size: .8rem; }
        .admin-loader { text-align: center; color: rgba(248,241,232,.8); padding: 40px 0; }
        @media (max-width: 600px) {
          .admin-programs, .admin-dates-grid { grid-template-columns: 1fr; }
          .admin-card { padding: 24px 18px; }
        }
      `}</style>

      <div className="admin-root">
        <div className="admin-wrap">
          <div className="admin-brand">
            <img src="/logo_lm.png" alt="Admin" />
            <h1>Admin</h1>
            <p>Program dates</p>
          </div>

          {checkingAuth ? (
            <div className="admin-loader">Checking access…</div>
          ) : !authenticated ? (
            <form className="admin-card" onSubmit={handleLogin}>
              <h2>Enter password</h2>
              <p className="sub">This page is password protected. Enter the admin password to continue.</p>
              <label className="admin-label" htmlFor="admin-password">
                Password
              </label>
              <input
                id="admin-password"
                className="admin-input"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                placeholder="Enter admin password"
              />
              {loginError ? <div className="admin-error">{loginError}</div> : null}
              <div style={{ marginTop: "20px" }}>
                <button className="admin-btn" type="submit" disabled={loggingIn}>
                  {loggingIn ? "Checking…" : "Open admin"}
                </button>
              </div>
            </form>
          ) : (
            <div className="admin-card">
              <div className="admin-topline">
                <h2>Programs</h2>
                <button className="admin-btn admin-btn-ghost" type="button" onClick={handleLogout}>
                  Log out
                </button>
              </div>

              <div className="admin-programs">
                {PROGRAM_KEYS.map((key, index) => (
                  <button
                    key={key}
                    type="button"
                    className={`admin-program${selectedProgram === key ? " active" : ""}`}
                    onClick={() => handleSelectProgram(key)}
                  >
                    <span className="num">{index + 1}.</span>
                    <strong>{PROGRAM_NAMES[key]}</strong>
                    <small>Click to edit the event date and registration close date</small>
                  </button>
                ))}
              </div>

              {selectedProgram ? (
                <form className="admin-form" onSubmit={handleSave}>
                  <h3>{PROGRAM_NAMES[selectedProgram]} — dates</h3>
                  <div className="admin-dates-grid">
                    <div>
                      <label className="admin-label" htmlFor="event-date">
                        Event date (batch start)
                      </label>
                      <input
                        id="event-date"
                        className="admin-input"
                        type="date"
                        value={formDates.eventDate}
                        onChange={(e) =>
                          setFormDates((current) => ({ ...current, eventDate: e.target.value }))
                        }
                      />
                    </div>
                    <div>
                      <label className="admin-label" htmlFor="registration-close-date">
                        Registration close date
                      </label>
                      <input
                        id="registration-close-date"
                        className="admin-input"
                        type="date"
                        value={formDates.registrationCloseDate}
                        onChange={(e) =>
                          setFormDates((current) => ({
                            ...current,
                            registrationCloseDate: e.target.value,
                          }))
                        }
                      />
                    </div>
                  </div>

                  {selectedProgram === "hbrLive" ? (
                    <div className="admin-dates-grid" style={{ marginTop: "16px" }}>
                      <div>
                        <label className="admin-label" htmlFor="event-timing">
                          Event timing
                        </label>
                        <input
                          id="event-timing"
                          className="admin-input"
                          type="text"
                          value={formDates.eventTiming}
                          onChange={(e) =>
                            setFormDates((current) => ({ ...current, eventTiming: e.target.value }))
                          }
                          placeholder="e.g. 9:30 AM – 5:00 PM"
                        />
                      </div>
                      <div>
                        <label className="admin-label" htmlFor="event-location">
                          Event location
                        </label>
                        <input
                          id="event-location"
                          className="admin-input"
                          type="text"
                          value={formDates.eventLocation}
                          onChange={(e) =>
                            setFormDates((current) => ({ ...current, eventLocation: e.target.value }))
                          }
                          placeholder="e.g. The Surya Hotel, New Delhi"
                        />
                      </div>
                    </div>
                  ) : null}

                  {selectedDates ? (
                    <p className="admin-current">
                      Currently shown on the page:{" "}
                      <strong>
                        {selectedDates.eventDate
                          ? formatDayMonth(selectedDates.eventDate)
                          : "Not set"}
                      </strong>{" "}
                      · Registration closes{" "}
                      <strong>
                        {selectedDates.registrationCloseDate
                          ? formatDayMonth(selectedDates.registrationCloseDate)
                          : "Not set"}
                      </strong>
                    </p>
                  ) : null}

                  {saveError ? <div className="admin-error">{saveError}</div> : null}
                  {saveSuccess ? <div className="admin-success">{saveSuccess}</div> : null}

                  <div style={{ marginTop: "20px" }}>
                    <button className="admin-btn" type="submit" disabled={saving}>
                      {saving ? "Saving…" : "Save dates"}
                    </button>
                  </div>
                </form>
              ) : null}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
