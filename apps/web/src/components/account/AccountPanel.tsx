"use client";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { Icon } from "@/components/shared/Icons";
import { useAuth } from "@/lib/auth";
import { REGIONS } from "@/lib/store";

export function AccountPanel() {
  const { user, ready, signIn, signUp, signOut } = useAuth();
  const [mode, setMode] = useState<"in" | "up">("in");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  if (!ready) return null;
  if (user)
    return (
      <div className="prof">
        <p className="eyebrow">
          <span />
          My profile
        </p>
        <h1>My profile</h1>
        <div className="pcard">
          <div className="avatar" aria-hidden="true">
            <Icon name="user" size={46} />
          </div>
          <div className="pinfo">
            <h2>{user.name}</h2>
            <dl>
              <dt>Email</dt>
              <dd>{user.email}</dd>
              <dt>Phone</dt>
              <dd>{user.phone}</dd>
              <dt>Governorate</dt>
              <dd>{user.region}</dd>
              <dt>Member since</dt>
              <dd>
                {new Date(user.created).toLocaleDateString("en-GB", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </dd>
            </dl>
          </div>
        </div>
        <div className="pact">
          <Link className="button" href="/orders/">
            View my orders
          </Link>
          <button className="ghost" onClick={signOut}>
            Sign out
          </button>
        </div>
      </div>
    );
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.checkValidity()) {
      setError("Please complete the required fields.");
      form.reportValidity();
      return;
    }
    const f = new FormData(form);
    const get = (k: string) => String(f.get(k) ?? "");
    setBusy(true);
    setError("");
    const message =
      mode === "in"
        ? await signIn(get("email"), get("password"))
        : await signUp({
            name: get("name"),
            region: get("region"),
            phone: get("phone"),
            email: get("email"),
            password: get("password"),
          });
    setBusy(false);
    if (message) setError(message);
  };
  return (
    <div className="auth">
      <p className="eyebrow">
        <span />
        My account
      </p>
      <h1>{mode === "in" ? "Sign in" : "Create your account"}</h1>
      <div className="tabs" role="tablist">
        {(["in", "up"] as const).map((m) => (
          <button
            key={m}
            role="tab"
            aria-selected={mode === m}
            className={"tab" + (mode === m ? " on" : "")}
            onClick={() => {
              setMode(m);
              setError("");
            }}
          >
            {m === "in" ? "Sign in" : "Create account"}
          </button>
        ))}
      </div>
      <form key={mode} onSubmit={submit} noValidate>
        {mode === "up" && (
          <>
            <label>
              Full name <i>*</i>
              <input name="name" required minLength={2} autoComplete="name" />
            </label>
            <label>
              Governorate <i>*</i>
              <select name="region" required defaultValue="Cairo">
                {REGIONS.map((r) => (
                  <option key={r}>{r}</option>
                ))}
              </select>
            </label>
            <label>
              Phone <i>*</i>
              <input
                type="tel"
                name="phone"
                required
                pattern="[0-9+\s\-]{8,16}"
                placeholder="01X XXXX XXXX"
                autoComplete="tel"
              />
            </label>
          </>
        )}
        <label>
          Email <i>*</i>
          <input type="email" name="email" required autoComplete="email" />
        </label>
        <label>
          Password <i>*</i>
          <input
            type="password"
            name="password"
            required
            minLength={mode === "up" ? 8 : 1}
            autoComplete={mode === "up" ? "new-password" : "current-password"}
          />
          {mode === "up" && <small>At least 8 characters.</small>}
        </label>
        {error && <p className="pmsg err">{error}</p>}
        <button className="button big" type="submit" disabled={busy}>
          {busy ? "Please wait…" : mode === "in" ? "Sign in" : "Create account"}
        </button>
      </form>
    </div>
  );
}
