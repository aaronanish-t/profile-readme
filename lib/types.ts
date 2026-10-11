export type Repo = {
  name: string;
  description: string | null;
  url: string;
  homepage: string | null;
  language: string | null;
  topics: string[];
  stars: number;
  forks: number;
  /** Repo size in KB, used to weight languages. */
  size: number;
  fork: boolean;
  archived: boolean;
  pushedAt: string;
};

export type Profile = {
  login: string;
  name: string | null;
  bio: string | null;
  avatarUrl: string;
  company: string | null;
  location: string | null;
  blog: string | null;
  email: string | null;
  twitter: string | null;
  followers: number;
  publicRepos: number;
  repos: Repo[];
};

export const SECTION_IDS = [
  "header",
  "about",
  "socials",
  "tech",
  "projects",
  "stats",
] as const;
export type SectionId = (typeof SECTION_IDS)[number];

export const SECTION_LABELS: Record<SectionId, string> = {
  header: "Header",
  about: "About me",
  socials: "Connect",
  tech: "Tech stack",
  projects: "Featured projects",
  stats: "GitHub stats",
};

export const STATS_THEMES = [
  "default",
  "dark",
  "radical",
  "tokyonight",
  "gruvbox",
  "dracula",
  "onedark",
] as const;
export type StatsTheme = (typeof STATS_THEMES)[number];

export type ReadmeOptions = {
  login: string;
  sections: { id: SectionId; enabled: boolean }[];
  header: {
    name: string;
    headline: string;
    centered: boolean;
    typing: boolean;
    typingLines: string[];
  };
  about: {
    intro: string;
    working: string;
    learning: string;
    collaborate: string;
    askMe: string;
    funFact: string;
  };
  socials: {
    linkedin: string;
    x: string;
    website: string;
    email: string;
    leetcode: string;
  };
  tech: { selected: string[]; style: "badges" | "icons" };
  projects: { selected: string[]; style: "list" | "cards" };
  stats: {
    card: boolean;
    streak: boolean;
    topLangs: boolean;
    visitors: boolean;
    /** Platane/snk contribution snake; needs the workflow from lib/snake.ts in the profile repo. */
    snake: boolean;
    /** "N contributions in YEAR" line above the snake, written by the same workflow. */
    snakeCount: boolean;
    theme: StatsTheme;
  };
};
