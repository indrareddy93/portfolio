import { useState, type ChangeEvent, type FormEvent } from "react";
import emailjs from "@emailjs/browser";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, Check, Copy, Send } from "lucide-react";
import { profile } from "../data";
import { Reveal } from "./Motion";
import { Section } from "./Section";

// EmailJS public credentials – these are meant to live in client code.
const EMAILJS_SERVICE = "service_u9re0dr";
const EMAILJS_TEMPLATE = "template_6pso8ur";
const EMAILJS_KEY = "KjUJ3XFW5HpNGM1OA";

const topics = ["Full-time role", "Freelance project", "Something else"] as const;

type Status = "idle" | "sending" | "sent" | "error";

const field =
  "w-full rounded-lg border border-rule bg-paper-3 px-3.5 py-2.5 text-ink transition-colors placeholder:text-muted/70 focus:border-accent focus:outline-none";

const channels = [
  { label: "LinkedIn", value: "Indra Sena Reddy Balapanuru", href: profile.linkedin },
  { label: "GitHub", value: "indrareddy93", href: profile.github },
  { label: "Substack", value: "indrasenareddy1.substack.com", href: profile.substack },
  { label: "WhatsApp", value: profile.phone, href: profile.whatsapp },
];

export function Contact() {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [topic, setTopic] = useState<(typeof topics)[number]>(topics[0]);
  const [status, setStatus] = useState<Status>("idle");
  const [copied, setCopied] = useState(false);

  const onChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setStatus("sending");
    try {
      await emailjs.send(
        EMAILJS_SERVICE,
        EMAILJS_TEMPLATE,
        { from_name: form.name, from_email: form.email, message: `[${topic}]\n\n${form.message}` },
        EMAILJS_KEY,
      );
      setForm({ name: "", email: "", message: "" });
      setStatus("sent");
    } catch (err) {
      console.error(err);
      setStatus("error");
    }
  };

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // clipboard blocked; the mailto link still works
    }
  };

  return (
    <Section
      id="contact"
      eyebrow="Contact"
      title="Let's talk"
      intro="Whether you're hiring for a full-time role or have a freelance project that needs a backend that holds up, I'd like to hear about it."
    >
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-16">
        <Reveal>
          <p className="text-sm text-muted">Email is the quickest way to reach me.</p>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <a
              href={`mailto:${profile.email}`}
              className="break-all font-serif text-[clamp(1.4rem,3vw,2rem)] leading-tight underline decoration-accent decoration-1 underline-offset-[6px] transition-colors hover:text-accent"
            >
              {profile.email}
            </a>
            <button
              onClick={copyEmail}
              className="grid h-9 w-9 place-items-center rounded-full border border-rule text-ink-2 transition-colors hover:border-ink hover:text-ink"
              aria-label="Copy email address"
            >
              {copied ? <Check size={15} className="text-accent" /> : <Copy size={15} />}
            </button>
          </div>

          <ul className="mt-10 divide-y divide-rule border-y border-rule">
            {channels.map((c) => (
              <li key={c.label}>
                <a
                  href={c.href}
                  target="_blank"
                  rel="noreferrer"
                  className="group flex items-center gap-4 py-4 text-sm transition-colors hover:text-accent"
                >
                  <span className="w-20 shrink-0 text-muted">{c.label}</span>
                  <span className="min-w-0 flex-1 truncate">{c.value}</span>
                  <ArrowUpRight
                    size={15}
                    className="shrink-0 text-muted transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent"
                  />
                </a>
              </li>
            ))}
          </ul>
          <p className="mt-6 text-sm text-muted">Based in {profile.location}. Happy to work remotely.</p>
        </Reveal>

        <Reveal delay={0.1}>
          <form onSubmit={onSubmit} className="card space-y-5 p-6 sm:p-8">
            <fieldset>
              <legend className="mb-2 text-sm">What's it about?</legend>
              <div className="flex flex-wrap gap-2">
                {topics.map((t) => (
                  <button
                    type="button"
                    key={t}
                    onClick={() => setTopic(t)}
                    aria-pressed={topic === t}
                    className={`rounded-full border px-3.5 py-1.5 text-sm transition-colors ${
                      topic === t
                        ? "border-transparent text-white"
                        : "border-rule text-ink-2 hover:border-rule-strong"
                    }`}
                    style={topic === t ? { background: "var(--grad)" } : undefined}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </fieldset>

            <div className="grid gap-5 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1.5 block text-sm">Name</span>
                <input
                  name="name"
                  required
                  value={form.name}
                  onChange={onChange}
                  className={field}
                  autoComplete="name"
                />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-sm">Email</span>
                <input
                  name="email"
                  type="email"
                  required
                  value={form.email}
                  onChange={onChange}
                  className={field}
                  autoComplete="email"
                />
              </label>
            </div>
            <label className="block">
              <span className="mb-1.5 block text-sm">Message</span>
              <textarea
                name="message"
                required
                rows={5}
                value={form.message}
                onChange={onChange}
                placeholder={
                  topic === "Freelance project" ? "What are you building, and roughly when do you need it?" : ""
                }
                className={`${field} resize-y`}
              />
            </label>

            <div className="flex flex-wrap items-center gap-4">
              <button
                type="submit"
                disabled={status === "sending"}
                className="btn-primary disabled:opacity-50"
              >
                <Send size={15} />
                {status === "sending" ? "Sending…" : "Send message"}
              </button>
              <AnimatePresence mode="wait">
                {(status === "sent" || status === "error") && (
                  <motion.p
                    key={status}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    aria-live="polite"
                    className={`text-sm ${status === "sent" ? "text-accent" : "text-danger"}`}
                  >
                    {status === "sent"
                      ? "Thanks, I'll get back to you soon."
                      : "That didn't go through. Please email me directly."}
                  </motion.p>
                )}
              </AnimatePresence>
            </div>
          </form>
        </Reveal>
      </div>
    </Section>
  );
}
