import { ui } from "../i18n/core";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Mail } from "lucide-react";
import { requestOtp, verifyOtp } from "../lib/goodPlansApi";
import { normalizeSignInCode, SIGN_IN_CODE_SECONDS, SIGN_IN_RESEND_SECONDS } from "../../shared/auth";
import BrandLogo from "./BrandLogo";

export default function LoginScreen({ onBack, onLoginSuccess }) {
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [step, setStep] = useState("email");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [devCode, setDevCode] = useState("");
  const [sentAt, setSentAt] = useState(0);
  const [clock, setClock] = useState(Date.now());
  const [notice, setNotice] = useState("");
  const codeField = useRef(null);
  const remaining = Math.max(0, SIGN_IN_CODE_SECONDS - Math.floor((clock - sentAt) / 1000));
  const resendWait = Math.max(0, SIGN_IN_RESEND_SECONDS - Math.floor((clock - sentAt) / 1000));

  useEffect(() => {
    if (step !== "code") return;
    codeField.current?.focus();
    const timer = setInterval(() => setClock(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [step]);

  async function sendCode(event) {
    event.preventDefault();
    if (loading) return;
    const address = email.trim().toLowerCase();
    setError("");
    setLoading(true);
    try {
      const result = await requestOtp(address);
      const timestamp = Date.now();
      setEmail(address);
      setDevCode(result.devCode || "");
      setCode("");
      setSentAt(timestamp);
      setClock(timestamp);
      setNotice(step === "code" ? "A new code has been requested. Use the newest email." : "Code requested. Check your inbox and spam folder.");
      setStep("code");
    } catch (err) {
      setError(err.message || "We couldn’t send your code. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function signIn(event) {
    event.preventDefault();
    if (loading) return;
    // Password managers can autofill without updating React state.
    // Read the field at submit time rather than silently disabling a filled form.
    const value = normalizeSignInCode(new FormData(event.currentTarget).get("code"));
    setCode(value);
    if (!/^\d{6}$/.test(value)) {
      setError("Enter all six digits from your email. You can paste the whole code.");
      codeField.current?.focus();
      return;
    }
    setError("");
    setLoading(true);
    try {
      const result = await verifyOtp(email, value);
      onLoginSuccess(result.user);
    } catch (err) {
      setError(err.message || "That code didn’t work. Use your newest code or send a new one.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="gp-app gp-auth">
      <button className="gp-text-button" onClick={onBack}><ArrowLeft />{ui("Back to planner")}</button>
      <section className="gp-auth-card" aria-labelledby="sign-in-title">
        <div className="brand gp-auth-brand"><BrandLogo /></div>
        <h1 id="sign-in-title">{ui(step === "email" ? "Make room for your people." : "Check your inbox.")}</h1>
        <p>{ui(step === "email" ? "Sign in with an email code to publish invitations and manage your plans. No password or separate signup needed." : "Enter the six-digit code for")} {step === "code" && <strong className="gp-auth-address">{email}</strong>}</p>
        <form className="gp-form" onSubmit={step === "email" ? sendCode : signIn} aria-busy={loading}>
          {step === "email" ? (
            <label key="email">{ui("Email address")}<input autoFocus name="email" type="email" required autoComplete="email" placeholder="you@example.com" value={email} onChange={e => { setEmail(e.target.value); setError(""); }} disabled={loading} /></label>
          ) : (
            <div key="code" className="gp-auth-code-field">
              <label htmlFor="sign-in-code">{ui("Six-digit code")}</label>
              <input ref={codeField} id="sign-in-code" name="code" className="gp-auth-code" type="text" inputMode="numeric" autoComplete="one-time-code" autoCapitalize="off" spellCheck={false} placeholder="6-digit code" value={code} onChange={e => { setCode(normalizeSignInCode(e.target.value)); setError(""); }} onPaste={e => { e.preventDefault(); setCode(normalizeSignInCode(e.clipboardData.getData("text"))); setError(""); }} disabled={loading} aria-invalid={Boolean(error)} aria-describedby={`code-help${error ? " sign-in-error" : ""}`} />
              <p id="code-help" className="gp-field-note">{ui(remaining > 0 ? "Use the newest email. Your code is valid for five minutes." : "Your code has expired. Send a new code below.")}</p>
            </div>
          )}
          {devCode && <p className="gp-feedback">{ui("Local development code: ")}<b>{devCode}</b></p>}
          {error && <p className="gp-error" id="sign-in-error" role="alert">{ui(error)}</p>}
          <button className="gp-button" type="submit" disabled={loading}>{ui(loading ? (step === "email" ? "Sending code…" : "Signing in…") : step === "email" ? "Email me a code" : "Sign in")}<ArrowRight /></button>
          {step === "code" && <>
            <p className="gp-auth-notice" role="status">{ui(notice)}</p>
            <div className="gp-auth-recovery">
              <button className="gp-text-button" type="button" disabled={loading || resendWait > 0} onClick={sendCode}>{ui(resendWait > 0 ? `Send a new code in ${resendWait}s` : "Send a new code")}</button>
              <button className="gp-text-button" type="button" disabled={loading} onClick={() => { setStep("email"); setCode(""); setDevCode(""); setError(""); setNotice(""); }}>{ui("Change email")}</button>
            </div>
            <p className="gp-field-note">{ui("No email? Check spam and confirm you’re using your invited host address. After three requests, wait 15 minutes before trying again.")}</p>
          </>}
        </form>
        <p className="gp-auth-beta-note"><Mail aria-hidden="true" />{ui("We’re in beta. Publishing is currently for invited hosts. Everyone can explore ideas and save plans on this device.")}</p>
        <a className="gp-text-button" href="/?page=support">{ui("Get sign-in help")}</a>
      </section>
    </main>
  );
}
