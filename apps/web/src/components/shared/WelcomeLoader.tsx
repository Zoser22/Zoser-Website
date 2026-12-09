"use client";
import { useEffect, useState } from "react";

export function WelcomeLoader() {
  const [phase, setPhase] = useState<"loading" | "fading" | "done">("loading");

  useEffect(() => {
    const fadeTimer = window.setTimeout(() => setPhase("fading"), 700);
    const doneTimer = window.setTimeout(() => setPhase("done"), 1050);
    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(doneTimer);
    };
  }, []);

  if (phase === "done") return null;

  return (
    <div
      className={"welcome-loader" + (phase === "fading" ? " is-fading" : "")}
      role="status"
      aria-live="polite"
      aria-label="Welcome to ZOSER"
    >
      <div className="welcome-loader-inner">
        <p className="welcome-loader-title">Welcome to ZOSER</p>
        <div className="welcome-loader-track" aria-hidden="true">
          <span className="welcome-loader-bar" />
        </div>
      </div>
    </div>
  );
}
