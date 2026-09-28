import type { Profile, Repo, StatsTheme } from "./types";

/**
 * SVG cards for the README, drawn by this app so a profile doesn't depend on a
 * third-party card service staying up. Palettes follow github-readme-stats' themes
 * of the same names, so the streak card (still served by demolab) matches.
 */
type Palette = { title: string; text: string; icon: string; bg: string; muted: string };

export const PALETTES: Record<StatsTheme, Palette> = {
  default: { title: "#2f80ed", text: "#434d58", icon: "#4c71f2", bg: "#fffefe", muted: "#e4e2e2" },
  dark: { title: "#ffffff", text: "#9f9f9f", icon: "#79ff97", bg: "#151515", muted: "#2a2a2a" },
  radical: { title: "#fe428e", text: "#a9fef7", icon: "#f8d847", bg: "#141321", muted: "#2a2640" },
  tokyonight: { title: "#70a5fd", text: "#38bdae", icon: "#bf91f3", bg: "#1a1b27", muted: "#2c2e44" },
  gruvbox: { title: "#fabd2f", text: "#8ec07c", icon: "#fe8019", bg: "#282828", muted: "#3c3836" },
  dracula: { title: "#ff6e96", text: "#f8f8f2", icon: "#79dafa", bg: "#282a36", muted: "#3b3e4f" },
  onedark: { title: "#e4bf7a", text: "#df6d74", icon: "#8eb573", bg: "#282c34", muted: "#3a3f4b" },
};

/** GitHub linguist colors for the languages people most often have. */
const LANG_COLORS: Record<string, string> = {
  TypeScript: "#3178c6",
  JavaScript: "#f1e05a",
  Python: "#3572A5",
  Java: "#b07219",
  C: "#555555",
  "C++": "#f34b7d",
  "C#": "#178600",
  Go: "#00ADD8",
  Rust: "#dea584",
  Kotlin: "#A97BFF",
  Swift: "#F05138",
  Dart: "#00B4AB",
  Ruby: "#701516",
  PHP: "#4F5D95",
  HTML: "#e34c26",
  CSS: "#663399",
  SCSS: "#c6538c",
  Shell: "#89e051",
  "Jupyter Notebook": "#DA5B0B",
  Vue: "#41b883",
  Svelte: "#ff3e00",
  Dockerfile: "#384d54",
  Lua: "#000080",
  R: "#198CE7",
};

export const langColor = (lang: string) => LANG_COLORS[lang] ?? "#8b949e";

const FONT = "'Segoe UI', Ubuntu, 'Helvetica Neue', Sans-Serif";

export function xml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export function themeOf(value: string | null): StatsTheme {
  return value && value in PALETTES ? (value as StatsTheme) : "default";
}

function frame(width: number, height: number, p: Palette, title: string, body: string): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${xml(title)}">
<title>${xml(title)}</title>
<style>
.t{font:600 18px ${FONT};fill:${p.title}}
.l{font:400 14px ${FONT};fill:${p.text}}
.v{font:700 14px ${FONT};fill:${p.text}}
.s{font:400 12px ${FONT};fill:${p.text}}
</style>
<rect x="0.5" y="0.5" rx="6" width="${width - 1}" height="${height - 1}" fill="${p.bg}"/>
${body}
</svg>`;
}

const fmt = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(n >= 10000 ? 0 : 1)}k` : String(n));

/** Share of code per language across your own repos, weighted by repo size. */
export function languageShare(repos: Repo[]): { name: string; share: number }[] {
  const bytes = new Map<string, number>();
  for (const r of repos) {
    if (r.fork || !r.language) continue;
    bytes.set(r.language, (bytes.get(r.language) ?? 0) + Math.max(r.size, 1));
  }
  const total = [...bytes.values()].reduce((a, b) => a + b, 0);
  return [...bytes.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([name, n]) => ({ name, share: total ? n / total : 0 }));
}

export function statsCard(profile: Profile, theme: StatsTheme): string {
  const p = PALETTES[theme];
  const own = profile.repos.filter((r) => !r.fork);
  const rows: [string, string][] = [
    ["Total stars", fmt(own.reduce((a, r) => a + r.stars, 0))],
    ["Total forks", fmt(own.reduce((a, r) => a + r.forks, 0))],
    ["Public repos", fmt(profile.publicRepos)],
    ["Followers", fmt(profile.followers)],
    ["Top language", languageShare(own)[0]?.name ?? "—"],
  ];
  const name = profile.name?.trim() || profile.login;
  const body = [
    `<text x="25" y="38" class="t">${xml(name)}'s GitHub</text>`,
    ...rows.map(
      ([label, value], i) =>
        `<g transform="translate(25, ${70 + i * 26})"><circle cx="5" cy="-5" r="4" fill="${p.icon}"/><text x="20" y="0" class="l">${label}:</text><text x="160" y="0" class="v">${xml(value)}</text></g>`,
    ),
  ].join("\n");
  return frame(420, 195, p, `${name}'s GitHub stats`, body);
}

export function langsCard(profile: Profile, theme: StatsTheme): string {
  const p = PALETTES[theme];
  const all = languageShare(profile.repos);
  const top = all.slice(0, 6);
  const width = 320;
  const barW = width - 50;
  let x = 25;
  const segments = top
    .map((l) => {
      const w = l.share * barW;
      const seg = `<rect x="${x.toFixed(2)}" y="52" width="${w.toFixed(2)}" height="8" fill="${langColor(l.name)}"/>`;
      x += w;
      return seg;
    })
    .join("");
  const legend = top
    .map((l, i) => {
      const cx = 25 + (i % 2) * 140;
      const cy = 90 + Math.floor(i / 2) * 24;
      return `<g transform="translate(${cx}, ${cy})"><circle cx="5" cy="-4" r="5" fill="${langColor(l.name)}"/><text x="16" y="0" class="s">${xml(l.name)} ${(l.share * 100).toFixed(1)}%</text></g>`;
    })
    .join("\n");
  const height = top.length ? 90 + Math.ceil(top.length / 2) * 24 : 110;
  const body = top.length
    ? `<text x="25" y="35" class="t">Most used languages</text>
<clipPath id="bar"><rect x="25" y="52" width="${barW}" height="8" rx="4"/></clipPath>
<rect x="25" y="52" width="${barW}" height="8" rx="4" fill="${p.muted}"/>
<g clip-path="url(#bar)">${segments}</g>
${legend}`
    : `<text x="25" y="35" class="t">Most used languages</text><text x="25" y="70" class="s">No languages detected yet.</text>`;
  return frame(width, height, p, "Most used languages", body);
}

/** Word-wrap to at most `lines` lines of `max` characters, ending in an ellipsis if cut. */
export function wrap(text: string, max: number, lines: number): string[] {
  const out: string[] = [];
  let line = "";
  const words = text.split(/\s+/).filter(Boolean);
  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    const next = line ? `${line} ${word}` : word;
    if (next.length <= max) {
      line = next;
      continue;
    }
    if (line) out.push(line);
    line = word.length > max ? word.slice(0, max - 1) + "…" : word;
    if (out.length === lines) return withEllipsis(out, max);
  }
  if (line) out.push(line);
  return out.length > lines ? withEllipsis(out.slice(0, lines), max) : out;
}

function withEllipsis(lines: string[], max: number): string[] {
  const last = lines[lines.length - 1];
  lines[lines.length - 1] = (last.length >= max ? last.slice(0, max - 1) : last) + "…";
  return lines;
}

export function repoCard(repo: Repo, theme: StatsTheme): string {
  const p = PALETTES[theme];
  const desc = wrap(repo.description ?? "No description.", 52, 2);
  const meta: string[] = [];
  let x = 25;
  if (repo.language) {
    meta.push(
      `<circle cx="${x + 6}" cy="-5" r="6" fill="${langColor(repo.language)}"/><text x="${x + 18}" y="0" class="s">${xml(repo.language)}</text>`,
    );
    x += 30 + repo.language.length * 7;
  }
  meta.push(`<text x="${x}" y="0" class="s">★ ${fmt(repo.stars)}</text>`);
  x += 50;
  meta.push(`<text x="${x}" y="0" class="s">⑂ ${fmt(repo.forks)}</text>`);
  const body = `<text x="25" y="35" class="t" style="font-size:16px">${xml(repo.name)}</text>
${desc.map((l, i) => `<text x="25" y="${62 + i * 18}" class="s">${xml(l)}</text>`).join("\n")}
<g transform="translate(0, 118)">${meta.join("")}</g>`;
  return frame(400, 140, p, repo.name, body);
}

export function errorCard(message: string, theme: StatsTheme): string {
  const p = PALETTES[theme];
  return frame(400, 80, p, "Card error", `<text x="25" y="35" class="t" style="font-size:15px">Couldn't draw this card</text><text x="25" y="58" class="s">${xml(message)}</text>`);
}
