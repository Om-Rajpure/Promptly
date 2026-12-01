"use client";

import { useState } from "react";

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
    <form onSubmit={handleSubmit} className="archival-card space-y-4 p-5 sm:p-6">
      <div>
        <label htmlFor="contact-name" className="mb-1.5 block text-xs text-[#A5A5A5]">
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
          className="min-h-[44px] w-full rounded-[2px] border border-[#414141] bg-[#202020] px-3 text-sm text-[#F4F4F4] placeholder-[#A5A5A5]/60 outline-none focus:border-[#C65D25]"
        />
      </div>

      <div>
        <label htmlFor="contact-email" className="mb-1.5 block text-xs text-[#A5A5A5]">
          Email
        </label>
        <input
          id="contact-email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          className="min-h-[44px] w-full rounded-[2px] border border-[#414141] bg-[#202020] px-3 text-sm text-[#F4F4F4] placeholder-[#A5A5A5]/60 outline-none focus:border-[#C65D25]"
        />
      </div>

      <div>
        <label htmlFor="contact-msg" className="mb-1.5 block text-xs text-[#A5A5A5]">
          Message or Prompt Request
        </label>
        <textarea
          id="contact-msg"
          required
          minLength={10}
          rows={4}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Share feedback, collaboration ideas, or a photography aesthetic you'd like explored..."
          className="w-full rounded-[2px] border border-[#414141] bg-[#202020] p-3 text-sm text-[#F4F4F4] placeholder-[#A5A5A5]/60 outline-none focus:border-[#C65D25]"
        />
      </div>

      {status === "error" && (
        <p className="text-xs text-[#E07A68]" role="alert">
          {errorMsg}
        </p>
      )}
      {status === "sent" && (
        <p className="text-xs text-[#66C792]" role="status">
          Thank you—your message has been recorded.
        </p>
      )}

      <button
        type="submit"
        disabled={status === "sending"}
        className="min-h-[44px] w-full rounded-[2px] bg-[#C65D25] px-5 text-sm font-semibold text-[#F4F4F4] transition-colors hover:bg-[#D86E34] disabled:opacity-60"
      >
        {status === "sending" ? "Sending..." : "Send Message"}
      </button>
    </form>
  );
}
