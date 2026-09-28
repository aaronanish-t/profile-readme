import { describe, expect, it } from "vitest";
import { langsCard, languageShare, repoCard, statsCard, themeOf, wrap } from "./cards";
import type { Profile, Repo } from "./types";

function repo(over: Partial<Repo>): Repo {
  return {
    name: "r",
    description: null,
    url: "https://github.com/octo/r",
    homepage: null,
    language: null,
    topics: [],
    stars: 0,
    forks: 0,
    size: 100,
    fork: false,
    archived: false,
    pushedAt: "",
    ...over,
  };
}

const profile: Profile = {
  login: "octo",
  name: "Octo <Cat>",
  bio: null,
  avatarUrl: "",
  company: null,
  location: null,
  blog: null,
  email: null,
  twitter: null,
  followers: 1500,
  publicRepos: 3,
  repos: [
    repo({ name: "a", language: "TypeScript", size: 300, stars: 5, forks: 1 }),
    repo({ name: "b", language: "Python", size: 100, stars: 2 }),
    repo({ name: "c", language: "Rust", size: 10_000, stars: 900, fork: true }),
  ],
};

describe("languageShare", () => {
  it("weights by repo size and skips forks", () => {
    expect(languageShare(profile.repos)).toEqual([
      { name: "TypeScript", share: 0.75 },
      { name: "Python", share: 0.25 },
    ]);
  });
});

describe("cards", () => {
  it("totals only your own repos and escapes the name", () => {
    const svg = statsCard(profile, "default");
    expect(svg).toContain("Octo &lt;Cat&gt;&apos;s GitHub");
    expect(svg).toMatch(/Total stars:<\/text><text[^>]*>7</);
    expect(svg).toContain(">1.5k<");
    expect(svg).toContain(">TypeScript<");
  });

  it("lists language percentages", () => {
    expect(langsCard(profile, "dark")).toContain("TypeScript 75.0%");
  });

  it("draws a repo card", () => {
    const svg = repoCard(repo({ name: "site", description: "A & B", language: "Go", stars: 3 }), "dracula");
    expect(svg).toContain(">site<");
    expect(svg).toContain("A &amp; B");
    expect(svg).toContain("★ 3");
  });

  it("falls back to the default theme for unknown names", () => {
    expect(themeOf("nope")).toBe("default");
    expect(themeOf("dracula")).toBe("dracula");
  });
});

describe("wrap", () => {
  it("wraps on words", () => {
    expect(wrap("one two three four", 9, 3)).toEqual(["one two", "three", "four"]);
  });

  it("cuts with an ellipsis past the line limit", () => {
    expect(wrap("one two three four five", 9, 2)).toEqual(["one two", "three…"]);
  });
});
