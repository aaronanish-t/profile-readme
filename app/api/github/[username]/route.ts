import { fetchProfile, GitHubError } from "@/lib/github";

export async function GET(_req: Request, ctx: RouteContext<"/api/github/[username]">) {
  const { username } = await ctx.params;
  try {
    return Response.json(await fetchProfile(username));
  } catch (err) {
    if (err instanceof GitHubError) return Response.json({ error: err.message }, { status: err.status });
    console.error(err);
    return Response.json({ error: "Couldn't read that profile from GitHub." }, { status: 502 });
  }
}
