import { detectTech } from "./tech";
import { SECTION_IDS, type Profile, type ReadmeOptions, type Repo } from "./types";

/** Repos worth featuring: your own, not archived, not the profile README repo itself. */
export function featurableRepos(profile: Profile): Repo[] {
  return profile.repos.filter(
    (r) => !r.fork && !r.archived && r.name.toLowerCase() !== profile.login.toLowerCase(),
  );
}

/** Stars first, then most recently pushed, so a new account still gets its active work featured. */
export function rankRepos(repos: Repo[]): Repo[] {
  return [...repos].sort((a, b) => b.stars - a.stars || b.pushedAt.localeCompare(a.pushedAt));
}

export function defaultOptions(profile: Profile): ReadmeOptions {
  const name = (profile.name ?? profile.login).trim();
  const firstName = name.split(/\s+/)[0] ?? name;
  const blog = profile.blog?.trim() ?? "";
  // Plenty of people put their LinkedIn in GitHub's "website" field.
  const blogIsLinkedIn = /linkedin\.com/i.test(blog);
  const website = blogIsLinkedIn ? "" : blog;
  const linkedin = blogIsLinkedIn ? blog : "";

  return {
    login: profile.login,
    sections: SECTION_IDS.map((id) => ({ id, enabled: true })),
    header: {
      name: firstName,
      headline: profile.bio?.trim() ?? "",
      centered: true,
      typing: false,
      typingLines: ["Building things for the web", "Always learning something new"],
    },
    about: {
      intro: "",
      working: "",
      learning: "",
      collaborate: "",
      askMe: "",
      funFact: "",
    },
    socials: {
      linkedin,
      x: profile.twitter ?? "",
      website,
      email: profile.email ?? "",
      leetcode: "",
    },
    tech: { selected: detectTech(profile.repos).slice(0, 12), style: "badges" },
    projects: {
      selected: rankRepos(featurableRepos(profile)).slice(0, 4).map((r) => r.name),
      style: "list",
    },
    stats: { card: true, streak: true, topLangs: true, visitors: false, snake: false, snakeCount: true, theme: "default" },
  };
}
