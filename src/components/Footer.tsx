import { ArrowUp } from "lucide-react";
import { profile } from "../data";

export function Footer() {
  return (
    <footer className="border-t border-rule">
      <div className="wrap flex flex-col gap-4 py-8 text-sm text-muted sm:flex-row sm:items-center sm:justify-between">
        <p>
          © {new Date().getFullYear()} {profile.fullName}
        </p>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <a href={profile.linkedin} target="_blank" rel="noreferrer" className="hover:text-ink">
            LinkedIn
          </a>
          <a href={profile.github} target="_blank" rel="noreferrer" className="hover:text-ink">
            GitHub
          </a>
          <a href={profile.substack} target="_blank" rel="noreferrer" className="hover:text-ink">
            Substack
          </a>
          <a href="#top" className="inline-flex items-center gap-1 hover:text-ink">
            Top <ArrowUp size={14} />
          </a>
        </div>
      </div>
    </footer>
  );
}
