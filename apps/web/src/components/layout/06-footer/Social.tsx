import type { ReactNode } from "react";

const svg = (children: ReactNode) => (
  <svg
    width="19"
    height="19"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.7"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {children}
  </svg>
);
export const socials = [
  {
    name: "Facebook",
    href: "https://www.facebook.com/share/1Dyb4uSfuh/",
    icon: svg(<path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />),
  },
  {
    name: "Instagram",
    href: "https://www.instagram.com/zoserpharma?rpxt=ZnkyYmp4MGVxeDJj",
    icon: svg(
      <>
        <rect x="2" y="2" width="20" height="20" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <path d="M17.5 6.5h.01" />
      </>,
    ),
  },
  {
    name: "TikTok",
    href: "https://www.tiktok.com/@zoser.pharma?_r=1&_t=ZS-9BQN8ZncK6z",
    icon: svg(<path d="M9 12a4 4 0 1 0 4 4V3a5 5 0 0 0 5 5" />),
  },
  {
    name: "LinkedIn",
    href: "https://www.linkedin.com/company/zoser-pharma/",
    icon: svg(
      <>
        <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z" />
        <rect x="2" y="9" width="4" height="12" />
        <circle cx="4" cy="4" r="2" />
      </>,
    ),
  },
];
export function Social() {
  return (
    <div className="social">
      {socials.map((s) => (
        <a
          key={s.name}
          href={s.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={"ZOSER Pharma on " + s.name}
          title={s.name}
        >
          {s.icon}
        </a>
      ))}
    </div>
  );
}
