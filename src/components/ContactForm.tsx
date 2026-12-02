"use client";

import { useState } from "react";
import { CheckCircle2, Send } from "lucide-react";

export function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("sending");
    setErrorMsg("");

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, message })
      });
      const json = await res.json();
      if (!res.ok) {
        setStatus("error");
        setErrorMsg(json.error || "Unable to submit your message right now.");
        return;
      }
      setStatus("sent");
      setName("");
      setEmail("");
      setMessage("");
    } catch {
      setStatus("error");
      setErrorMsg("Network error while sending message.");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="editorial-card space-y-4 p-6 sm:p-8">
      <div>
        <label
          htmlFor="contact-name"
          className="mb-1.5 block font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-[#716A63]"
        >
          Name
        </label>
        <input
          id="contact-name"
          type="text"
          required
          minLength={2}
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Your name"
          className="min-h-[46px] w-full rounded-[10px] border border-[#E8E3DD] bg-[#FAF8F5] px-3.5 text-sm text-[#202020] placeholder-[#716A63]/70 outline-none transition focus:border-[#C65D25] focus:bg-white"
        />
      </div>

      <div>
        <label
          htmlFor="contact-email"
          className="mb-1.5 block font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-[#716A63]"
        >
          Email
        </label>
        <input
          id="contact-email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          className="min-h-[46px] w-full rounded-[10px] border border-[#E8E3DD] bg-[#FAF8F5] px-3.5 text-sm text-[#202020] placeholder-[#716A63]/70 outline-none transition focus:border-[#C65D25] focus:bg-white"
        />
      </div>

      <div>
        <label
          htmlFor="contact-msg"
          className="mb-1.5 block font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-[#716A63]"
        >
          Message or Prompt Request
        </label>
        <textarea
          id="contact-msg"
          required
          minLength={10}
          rows={5}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Share feedback, collaboration ideas, or a photography aesthetic you'd like explored..."
          className="w-full rounded-[10px] border border-[#E8E3DD] bg-[#FAF8F5] p-3.5 text-sm text-[#202020] placeholder-[#716A63]/70 outline-none transition focus:border-[#C65D25] focus:bg-white"
        />
      </div>

      {status === "error" && (
        <p
          className="rounded-[10px] border border-[#C65D25]/35 bg-[#C65D25]/10 px-3.5 py-2.5 text-xs font-medium text-[#A94B1C]"
          role="alert"
        >
          {errorMsg}
        </p>
      )}
      {status === "sent" && (
        <p
          className="flex items-center gap-2 rounded-[10px] border border-[#2E7D5B]/35 bg-[#2E7D5B]/10 px-3.5 py-2.5 text-xs font-semibold text-[#2E7D5B]"
          role="status"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Thank you—your message has been recorded.</span>
        </p>
      )}

      <button
        type="submit"
        disabled={status === "sending"}
        className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-[10px] bg-[#B24C18] px-6 text-sm font-semibold text-white shadow-[0_8px_20px_rgba(198,93,37,0.22)] transition hover:bg-[#A94B1C] active:scale-[0.98] disabled:opacity-60"
      >
        <Send className="h-4 w-4" aria-hidden="true" />
        <span>{status === "sending" ? "Sending..." : "Send Message"}</span>
      </button>
    </form>
  );
}
