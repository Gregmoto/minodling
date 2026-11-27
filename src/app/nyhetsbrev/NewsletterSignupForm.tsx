"use client";

import { useState } from "react";
import { subscribeNewsletter } from "@/app/butik/actions";
import { Mail, Check, Loader2 } from "lucide-react";

interface Props {
  source?: string;
  /**
   * "default": fält och knapp bredvid varandra (nyhetsbrevssidan).
   * "pill": Bento-formen från startsidan – vit pill med fältet och en
   * mörk knapp i, avsedd att ligga på en färgad yta.
   */
  variant?: "default" | "pill";
}

export function NewsletterSignupForm({ source = "nyhetsbrev", variant = "default" }: Props) {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("loading");
    try {
      const result = await subscribeNewsletter(email, source);
      if (result.success) {
        setStatus("success");
        setEmail("");
      } else {
        setStatus("error");
        setMessage(result.error ?? "Något gick fel, försök igen.");
      }
    } catch {
      setStatus("error");
      setMessage("Något gick fel, försök igen.");
    }
  }

  if (status === "success") {
    return (
      <div
        className={
          variant === "pill"
            ? "flex items-center gap-3 rounded-3xl bg-white px-5 py-4"
            : "flex flex-col items-center gap-4 py-8"
        }
      >
        <div
          className={
            variant === "pill"
              ? "h-10 w-10 shrink-0 rounded-full bg-green-700 flex items-center justify-center"
              : "h-16 w-16 rounded-full bg-green-100 flex items-center justify-center"
          }
        >
          <Check className={variant === "pill" ? "h-5 w-5 text-white" : "h-8 w-8 text-green-700"} />
        </div>
        <div className={variant === "pill" ? "" : "text-center"}>
          <p className={variant === "pill" ? "font-semibold text-gray-900" : "text-xl font-bold text-gray-900"}>
            Du är nu prenumerant!
          </p>
          <p className={variant === "pill" ? "text-sm text-gray-600" : "text-gray-600 mt-1"}>
            Välkommen till Minodlings nyhetsbrev 🌱
          </p>
        </div>
      </div>
    );
  }

  const submitLabel =
    status === "loading" ? (
      <>
        <Loader2 className="h-4 w-4 animate-spin" /> Registrerar…
      </>
    ) : (
      "Prenumerera gratis"
    );

  if (variant === "pill") {
    return (
      <form onSubmit={handleSubmit}>
        <div className="flex flex-col gap-2 rounded-3xl bg-white p-1.5 sm:flex-row sm:rounded-full">
          <label htmlFor={`nl-${source}`} className="sr-only">
            Din e-postadress
          </label>
          <input
            id={`nl-${source}`}
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Din e-postadress"
            required
            className="min-w-0 flex-1 rounded-full border-0 bg-transparent px-4 py-2.5 text-[15px] text-gray-900 placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-gray-900/20"
          />
          <button
            type="submit"
            disabled={status === "loading"}
            className="flex items-center justify-center gap-2 whitespace-nowrap rounded-full bg-gray-900 px-5 py-[11px] text-[15px] font-semibold text-white transition-colors hover:bg-gray-800 disabled:opacity-60"
          >
            {submitLabel}
          </button>
        </div>
        {status === "error" && (
          <p className="mt-2 rounded-full bg-white/80 px-4 py-1.5 text-sm font-medium text-harvest-800">{message}</p>
        )}
      </form>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-md mx-auto">
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="din@epost.se"
            required
            className="w-full pl-10 pr-4 py-3 rounded-full border border-gray-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500"
          />
        </div>
        <button
          type="submit"
          disabled={status === "loading"}
          className="px-6 py-3 bg-gray-900 hover:bg-gray-800 text-white text-sm font-semibold rounded-full transition-colors disabled:opacity-60 flex items-center justify-center gap-2 whitespace-nowrap"
        >
          {submitLabel}
        </button>
      </div>
      {status === "error" && (
        <p className="text-sm text-red-600 mt-2 text-center">{message}</p>
      )}
    </form>
  );
}
