import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { defaultOptions } from "./defaults";
import { generateReadme } from "./generate";
import { snakeMarkdown, snakeWorkflow } from "./snake";
import type { Profile } from "./types";

describe("snakeWorkflow", () => {
  it("matches a workflow known to run, with the count step", () => {
    // Copied from a profile repo where this workflow publishes the snake and the count.
    const known = readFileSync(join(__dirname, "__fixtures__", "snake.yml"), "utf8");
    expect(snakeWorkflow(true).replace(/\r/g, "")).toBe(known.replace(/\r/g, ""));
  });

  it("leaves out the count step when the count is off", () => {
    const yml = snakeWorkflow(false);
    expect(yml).not.toContain("contributionsCollection");
    expect(yml).toContain("Platane/snk@v3");
    expect(yml).toContain("target_branch: output");
  });
});

describe("snakeMarkdown", () => {
  it("points at the profile repo's output branch, light and dark", () => {
    const md = snakeMarkdown("octo", false);
    expect(md).toContain('srcset="https://raw.githubusercontent.com/octo/octo/output/github-snake-dark.svg"');
    expect(md).toContain('src="https://raw.githubusercontent.com/octo/octo/output/github-snake.svg"');
    expect(md).not.toContain("contributions.svg");
  });

  it("puts the count above the snake", () => {
    const md = snakeMarkdown("octo", true);
    expect(md.indexOf("contributions.svg")).toBeLessThan(md.indexOf("github-snake.svg"));
  });
});

describe("generateReadme with the snake", () => {
  const profile: Profile = {
    login: "octo", name: null, bio: null, avatarUrl: "", company: null, location: null,
    blog: null, email: null, twitter: null, followers: 0, publicRepos: 0, repos: [],
  };

  it("is off by default and appears in the stats section when on", () => {
    const o = defaultOptions(profile);
    expect(generateReadme(profile, o, "https://x.test")).not.toContain("github-snake");
    o.stats = { ...o.stats, card: false, topLangs: false, streak: false, snake: true };
    const md = generateReadme(profile, o, "https://x.test");
    expect(md).toContain("## GitHub stats");
    expect(md).toContain("github-snake.svg");
  });
});
