import { describe, expect, it } from "vitest";
import { defaultOptions } from "./defaults";
import { badge, escapeMd, generateReadme, profileUrl } from "./generate";
import { detectTech } from "./tech";
import type { Profile, Repo } from "./types";

function repo(over: Partial<Repo>): Repo {
  return {
    name: "r",
    description: null,
    url: `https://github.com/octo/${over.name ?? "r"}`,
    homepage: null,
    language: null,
    topics: [],
    stars: 0,
    forks: 0,
    size: 100,
    fork: false,
    archived: false,
    pushedAt: "2026-01-01T00:00:00Z",
    ...over,
  };
}

const SITE = "https://readme.example.com/";

const profile: Profile = {
  login: "octo",
  name: "Octo Cat",
  bio: "I build things.",
  avatarUrl: "",
  company: null,
  location: null,
  blog: "https://www.linkedin.com/in/octo",
  email: null,
  twitter: "octo",
  followers: 1,
  publicRepos: 5,
  repos: [
    repo({ name: "octo", language: "Markdown" }),
    repo({ name: "site", language: "TypeScript", topics: ["nextjs", "tailwindcss"], stars: 3 }),
    repo({ name: "api", language: "TypeScript", topics: ["prisma"], stars: 3, pushedAt: "2026-05-01T00:00:00Z" }),
    repo({ name: "ml", language: "Python", topics: ["pytorch"], description: "A <b>model</b> | _fast_" }),
    repo({ name: "forked", language: "Rust", fork: true, stars: 99 }),
  ],
};

describe("detectTech", () => {
  it("counts own repos by language and topic, most used first", () => {
    expect(detectTech(profile.repos)).toEqual(["typescript", "python", "nextjs", "tailwind", "pytorch", "prisma"]);
  });

  it("ignores forks", () => {
    expect(detectTech(profile.repos)).not.toContain("rust");
  });
});

describe("defaultOptions", () => {
  const o = defaultOptions(profile);

  it("features own repos by stars then recency, skipping forks and the profile repo", () => {
    expect(o.projects.selected).toEqual(["api", "site", "ml"]);
  });

  it("moves a LinkedIn URL out of the website field", () => {
    expect(o.socials.linkedin).toBe("https://www.linkedin.com/in/octo");
    expect(o.socials.website).toBe("");
  });

  it("uses the first name and bio for the header", () => {
    expect(o.header.name).toBe("Octo");
    expect(o.header.headline).toBe("I build things.");
  });
});

describe("generateReadme", () => {
  it("renders enabled sections in the chosen order", () => {
    const o = defaultOptions(profile);
    o.sections = [
      { id: "tech", enabled: true },
      { id: "header", enabled: true },
      { id: "stats", enabled: false },
    ];
    const md = generateReadme(profile, o, SITE);
    expect(md.indexOf("## Tech stack")).toBeLessThan(md.indexOf("Hi, I'm Octo"));
    expect(md).not.toContain("## GitHub stats");
  });

  it("leaves out sections with nothing in them", () => {
    const md = generateReadme(profile, defaultOptions(profile), SITE);
    expect(md).not.toContain("## About me");
  });

  it("escapes repo descriptions from GitHub", () => {
    const md = generateReadme(profile, defaultOptions(profile), SITE);
    expect(md).toContain("A &lt;b&gt;model&lt;/b&gt; \\| \\_fast\\_");
    expect(md).not.toContain("<b>");
  });

  it("only links homepages that are web URLs", () => {
    const p = { ...profile, repos: [repo({ name: "x", homepage: "javascript:alert(1)" })] };
    const o = { ...defaultOptions(p), projects: { selected: ["x"], style: "list" as const } };
    expect(generateReadme(p, o, SITE)).not.toContain("javascript:");
  });

  it("falls back to badges for tech skillicons doesn't have", () => {
    const o = defaultOptions(profile);
    o.tech = { selected: ["typescript", "numpy"], style: "icons" };
    const md = generateReadme(profile, o, SITE);
    expect(md).toContain("skillicons.dev/icons?i=ts&");
    expect(md).toContain("img.shields.io/badge/NumPy-");
  });

  it("builds a typing SVG line from the entered lines", () => {
    const o = defaultOptions(profile);
    o.header.typing = true;
    o.header.typingLines = ["Hello world", "", "Second; line"];
    const md = generateReadme(profile, o, SITE);
    expect(md).toContain("lines=Hello%20world;Second%3B%20line");
  });
});

describe("helpers", () => {
  it("escapes markdown and HTML", () => {
    expect(escapeMd("a*b <i>")).toBe("a\\*b &lt;i&gt;");
  });

  it("doubles dashes in shields labels", () => {
    expect(badge("scikit-learn", "F7931E", "scikitlearn")).toContain("/badge/scikit--learn-F7931E?");
  });

  it("accepts a handle or a full URL", () => {
    expect(profileUrl("@octo", "https://x.com/")).toBe("https://x.com/octo");
    expect(profileUrl("https://x.com/octo", "https://x.com/")).toBe("https://x.com/octo");
  });
});
