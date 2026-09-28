import { errorCard, langsCard, repoCard, statsCard, themeOf } from "@/lib/cards";
import { fetchProfile, GitHubError } from "@/lib/github";

const svg = (body: string, cache: string) =>
  new Response(body, { headers: { "Content-Type": "image/svg+xml; charset=utf-8", "Cache-Control": cache } });

// GitHub proxies README images through camo, which respects these headers.
const CACHE = "public, max-age=1800, s-maxage=3600, stale-while-revalidate=86400";
const NO_CACHE = "no-store";

export async function GET(req: Request, ctx: RouteContext<"/api/card/[kind]">) {
  const { kind } = await ctx.params;
  const q = new URL(req.url).searchParams;
  const theme = themeOf(q.get("theme"));
  const user = q.get("user") ?? "";

  try {
    const profile = await fetchProfile(user);
    if (kind === "stats") return svg(statsCard(profile, theme), CACHE);
    if (kind === "langs") return svg(langsCard(profile, theme), CACHE);
    if (kind === "repo") {
      const name = q.get("repo") ?? "";
      const repo = profile.repos.find((r) => r.name.toLowerCase() === name.toLowerCase());
      if (!repo) return svg(errorCard(`No public repo "${name}" for ${profile.login}.`, theme), NO_CACHE);
      return svg(repoCard(repo, theme), CACHE);
    }
    return svg(errorCard(`Unknown card "${kind}".`, theme), NO_CACHE);
  } catch (err) {
    const message = err instanceof GitHubError ? err.message : "Couldn't read that profile from GitHub.";
    if (!(err instanceof GitHubError)) console.error(err);
    return svg(errorCard(message, theme), NO_CACHE);
  }
}
