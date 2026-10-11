import { snakeMarkdown } from "./snake";
import { techById, type Tech } from "./tech";
import type { Profile, ReadmeOptions, Repo } from "./types";

const STREAK = "https://streak-stats.demolab.com";
const TYPING = "https://readme-typing-svg.demolab.com";

/** Escape text that came from GitHub (repo descriptions) so it can't break the markdown or inject HTML. */
export function escapeMd(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/([\\`*_[\]|#])/g, "\\$1")
    .replace(/\s+/g, " ")
    .trim();
}

function escapeAttr(text: string): string {
  return text.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

/** shields.io static badges use `-` as a separator, so literal dashes and underscores are doubled. */
function shieldsText(text: string): string {
  return encodeURIComponent(text.replace(/-/g, "--").replace(/_/g, "__"));
}

export function badge(label: string, color: string, logo: string, style = "for-the-badge"): string {
  const url = `https://img.shields.io/badge/${shieldsText(label)}-${color}?style=${style}&logo=${logo}&logoColor=white`;
  return `![${label}](${url})`;
}

/** Accept either a bare handle or a full URL for a profile link. */
export function profileUrl(value: string, base: string): string {
  const v = value.trim();
  if (/^https?:\/\//i.test(v)) return v;
  return base + v.replace(/^@/, "").replace(/^\/+/, "");
}

function header(o: ReadmeOptions): string {
  const { name, headline, centered, typing, typingLines } = o.header;
  const lines = typingLines.map((l) => l.trim()).filter(Boolean);
  const title = name.trim() ? `Hi, I'm ${name.trim()} 👋` : "Hi there 👋";
  const typingUrl =
    typing && lines.length
      ? `${TYPING}?font=Fira+Code&size=22&pause=1000&center=true&vCenter=true&width=600&lines=${lines
          .map((l) => encodeURIComponent(l))
          .join(";")}`
      : null;

  if (centered) {
    const out = [`<h1 align="center">${escapeAttr(title)}</h1>`];
    if (headline.trim()) out.push(`<p align="center">${escapeAttr(headline.trim())}</p>`);
    if (typingUrl) out.push(`<p align="center">\n  <img src="${escapeAttr(typingUrl)}" alt="Typing SVG" />\n</p>`);
    return out.join("\n\n");
  }
  const out = [`# ${title}`];
  if (headline.trim()) out.push(headline.trim());
  if (typingUrl) out.push(`![Typing SVG](${typingUrl})`);
  return out.join("\n\n");
}

function about(o: ReadmeOptions): string {
  const a = o.about;
  const bullets = [
    ["🔭", "I'm currently working on", a.working],
    ["🌱", "I'm currently learning", a.learning],
    ["👯", "I'm looking to collaborate on", a.collaborate],
    ["💬", "Ask me about", a.askMe],
    ["⚡", "Fun fact:", a.funFact],
  ]
    .filter(([, , v]) => v.trim())
    .map(([emoji, lead, v]) => `- ${emoji} ${lead} ${v.trim()}`);
  if (!a.intro.trim() && !bullets.length) return "";
  return ["## About me", a.intro.trim(), bullets.join("\n")].filter(Boolean).join("\n\n");
}

function socials(o: ReadmeOptions): string {
  const s = o.socials;
  const links: string[] = [];
  const add = (label: string, color: string, logo: string, href: string) =>
    links.push(`[${badge(label, color, logo)}](${href})`);

  if (s.linkedin.trim()) add("LinkedIn", "0A66C2", "linkedin", profileUrl(s.linkedin, "https://www.linkedin.com/in/"));
  if (s.x.trim()) add("X", "000000", "x", profileUrl(s.x, "https://x.com/"));
  if (s.leetcode.trim()) add("LeetCode", "FFA116", "leetcode", profileUrl(s.leetcode, "https://leetcode.com/u/"));
  if (s.website.trim()) add("Website", "4285F4", "googlechrome", profileUrl(s.website, "https://"));
  if (s.email.trim()) add("Email", "D14836", "gmail", `mailto:${s.email.trim()}`);
  if (!links.length) return "";
  return ["## Connect with me", links.join(" ")].join("\n\n");
}

function tech(o: ReadmeOptions): string {
  const picked = o.tech.selected.map(techById).filter((t): t is Tech => !!t);
  if (!picked.length) return "";
  const out = ["## Tech stack"];
  if (o.tech.style === "icons") {
    const withIcon = picked.filter((t) => t.skill);
    const rest = picked.filter((t) => !t.skill);
    if (withIcon.length) {
      const ids = withIcon.map((t) => t.skill).join(",");
      out.push(`<p>\n  <img src="https://skillicons.dev/icons?i=${ids}&perline=10" alt="${escapeAttr(withIcon.map((t) => t.label).join(", "))}" />\n</p>`);
    }
    // skillicons has no icon for these, so they fall back to badges rather than disappearing.
    if (rest.length) out.push(rest.map((t) => badge(t.label, t.color, t.logo)).join(" "));
  } else {
    out.push(picked.map((t) => badge(t.label, t.color, t.logo)).join(" "));
  }
  return out.join("\n\n");
}

function projectLine(repo: Repo): string {
  const meta = [repo.language, repo.stars ? `⭐ ${repo.stars}` : null].filter(Boolean).join(" · ");
  const desc = repo.description ? ` — ${escapeMd(repo.description)}` : "";
  // Homepage is free text on GitHub; only link it when it's really a web URL.
  const home = repo.homepage?.trim();
  const demo = home && /^https?:\/\/[^\s()]+$/i.test(home) ? ` ([live](${home}))` : "";
  return `- **[${escapeMd(repo.name)}](${repo.url})**${desc}${demo}${meta ? `  \n  <sub>${meta}</sub>` : ""}`;
}

function projects(o: ReadmeOptions, profile: Profile, cards: string): string {
  const byName = new Map(profile.repos.map((r) => [r.name, r]));
  const picked = o.projects.selected.map((n) => byName.get(n)).filter((r): r is Repo => !!r);
  if (!picked.length) return "";
  const out = ["## Featured projects"];
  if (o.projects.style === "cards") {
    const theme = o.stats.theme;
    out.push(
      picked
        .map(
          (r) =>
            `<a href="${escapeAttr(r.url)}"><img src="${cards}/repo?user=${encodeURIComponent(o.login)}&repo=${encodeURIComponent(r.name)}&theme=${theme}" alt="${escapeAttr(r.name)}" width="49%" /></a>`,
        )
        .join("\n"),
    );
  } else {
    out.push(picked.map(projectLine).join("\n"));
  }
  return out.join("\n\n");
}

function stats(o: ReadmeOptions, cards: string): string {
  const { card, streak, topLangs, visitors, snake, snakeCount, theme } = o.stats;
  const u = encodeURIComponent(o.login);
  const imgs: string[] = [];
  if (card) imgs.push(`<img src="${cards}/stats?user=${u}&theme=${theme}" alt="GitHub stats" height="170" />`);
  if (topLangs) imgs.push(`<img src="${cards}/langs?user=${u}&theme=${theme}" alt="Most used languages" height="170" />`);
  const out: string[] = [];
  if (imgs.length) out.push(`<p>\n  ${imgs.join("\n  ")}\n</p>`);
  if (streak) out.push(`<p>\n  <img src="${STREAK}?user=${u}&theme=${theme}&hide_border=true" alt="GitHub streak" />\n</p>`);
  if (snake) out.push(snakeMarkdown(o.login, snakeCount));
  if (visitors) out.push(`![Profile views](https://komarev.com/ghpvc/?username=${u}&label=Profile%20views&color=0e75b6&style=flat)`);
  if (!out.length) return "";
  return ["## GitHub stats", ...out].join("\n\n");
}

/**
 * `siteUrl` is where this app is deployed: the stats, language and repo cards are
 * served from its /api/card routes, so the README's images point back at it.
 */
export function generateReadme(profile: Profile, o: ReadmeOptions, siteUrl: string): string {
  const cards = `${siteUrl.replace(/\/+$/, "")}/api/card`;
  const render: Record<string, () => string> = {
    header: () => header(o),
    about: () => about(o),
    socials: () => socials(o),
    tech: () => tech(o),
    projects: () => projects(o, profile, cards),
    stats: () => stats(o, cards),
  };
  const parts = o.sections
    .filter((s) => s.enabled)
    .map((s) => render[s.id]())
    .filter(Boolean);
  return parts.join("\n\n") + "\n";
}
