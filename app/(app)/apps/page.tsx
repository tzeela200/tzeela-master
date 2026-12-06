import { ExternalLink } from "lucide-react";

type App = { name: string; url: string };
// Edit this list to add or move apps.
const GROUPS: { title: string; apps: App[] }[] = [
  {
    title: "פיתוח",
    apps: [
      { name: "Vercel", url: "https://vercel.com/tzeela200-6146s-projects" },
      { name: "Supabase", url: "https://supabase.com/dashboard/projects" },
      { name: "GitHub", url: "https://github.com/tzeela200" },
      { name: "Claude", url: "https://claude.ai" },
    ],
  },
  {
    title: "המערכות שלי",
    apps: [
      { name: "CRM אולדנט", url: "https://vercel.com/tzeela200-6146s-projects/alldent-crm" },
      { name: "אפליקציית אולדנט", url: "https://vercel.com/tzeela200-6146s-projects/alldent-app" },
      { name: "מערכת פיננסית", url: "https://financial-os-lyart.vercel.app" },
    ],
  },
  {
    title: "גוגל",
    apps: [
      { name: "Gmail", url: "https://mail.google.com/mail/u/0/" },
      { name: "Drive", url: "https://drive.google.com" },
      { name: "Docs", url: "https://docs.google.com/document" },
      { name: "Sheets", url: "https://docs.google.com/spreadsheets" },
    ],
  },
  {
    title: "מדיה ורשתות",
    apps: [
      { name: "Facebook", url: "https://www.facebook.com" },
      { name: "LinkedIn", url: "https://www.linkedin.com" },
      { name: "Instagram", url: "https://www.instagram.com" },
      { name: "YouTube", url: "https://www.youtube.com" },
    ],
  },
  {
    title: "עסק",
    apps: [
      { name: "Morning", url: "https://www.greeninvoice.co.il" },
      { name: "WhatsApp", url: "https://web.whatsapp.com" },
    ],
  },
];

// The site's own icon, served by Google's favicon service.
const icon = (url: string) => `https://www.google.com/s2/favicons?sz=64&domain=${new URL(url).hostname}`;

export default function AppsPage() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-6 md:px-8 md:py-10">
      <h1 className="mb-6 text-[24px] md:text-[28px]">אפליקציות</h1>
      {GROUPS.map((g) => (
        <section key={g.title} aria-labelledby={`g-${g.title}`} className="mb-8">
          <h2 id={`g-${g.title}`} className="mb-3 text-[18px]">
            {g.title}
          </h2>
          <ul className="grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-6">
            {g.apps.map((a) => (
              <li key={a.url}>
                <a
                  href={a.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-28 flex-col items-center justify-center gap-2 rounded-card bg-surface p-3 text-center shadow-soft hover:bg-primary-hover"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={icon(a.url)} alt="" width={40} height={40} className="size-10 rounded-lg" loading="lazy" />
                  <span className="text-[14px] font-medium">{a.name}</span>
                  <ExternalLink className="sr-only" aria-label="נפתח בלשונית חדשה" />
                </a>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </main>
  );
}
