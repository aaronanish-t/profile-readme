"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { defaultOptions } from "@/lib/defaults";
import { generateReadme } from "@/lib/generate";
import { SECTION_IDS, type Profile, type ReadmeOptions } from "@/lib/types";
import { Editor } from "./Editor";
import { Preview } from "./Preview";

const draftKey = (login: string) => `profile-readme:${login.toLowerCase()}`;

/** A saved draft may predate newer options, so fill any gaps from fresh defaults. */
function restoreDraft(profile: Profile, fresh: ReadmeOptions): ReadmeOptions {
  try {
    const raw = localStorage.getItem(draftKey(profile.login));
    if (!raw) return fresh;
    const saved = JSON.parse(raw) as Partial<ReadmeOptions>;
    const sections = (saved.sections ?? []).filter((s) => SECTION_IDS.includes(s.id));
    for (const s of fresh.sections) if (!sections.some((x) => x.id === s.id)) sections.push(s);
    return {
      login: profile.login,
      sections,
      header: { ...fresh.header, ...saved.header },
      about: { ...fresh.about, ...saved.about },
      socials: { ...fresh.socials, ...saved.socials },
      tech: { ...fresh.tech, ...saved.tech },
      projects: { ...fresh.projects, ...saved.projects },
      stats: { ...fresh.stats, ...saved.stats },
    };
  } catch {
    return fresh;
  }
}

/** Accepts `octocat`, `@octocat` or a github.com URL. */
async function requestProfile(input: string): Promise<Profile> {
  const u = input.trim().replace(/^@/, "").replace(/^https?:\/\/(www\.)?github\.com\//i, "").split("/")[0];
  const res = await fetch(`/api/github/${encodeURIComponent(u)}`);
  const data = await res.json();
  if (!res.ok) throw new Error(data.error ?? "Something went wrong.");
  return data as Profile;
}

export function Generator({ initialUser }: { initialUser?: string }) {
  const [username, setUsername] = useState(initialUser ?? "");
  // A ?u= link starts in the loading state, so the effect below only sets state after the fetch.
  const [loading, setLoading] = useState(!!initialUser);
  const [error, setError] = useState<string | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [options, setOptions] = useState<ReadmeOptions | null>(null);
  const [tab, setTab] = useState<"preview" | "markdown">("preview");
  const [copied, setCopied] = useState(false);

  // Card images are served by this app, so the README has to point at wherever it's deployed.
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || (typeof window === "undefined" ? "" : location.origin);
  const siteIsLocal = /\/\/(localhost|127\.0\.0\.1|\[::1\])(:|\/|$)/.test(siteUrl);
  const usesCards =
    !!options &&
    options.sections.some(
      (s) =>
        s.enabled &&
        ((s.id === "stats" && (options.stats.card || options.stats.topLangs)) ||
          (s.id === "projects" && options.projects.style === "cards" && options.projects.selected.length > 0)),
    );

  const markdown = useMemo(
    () => (profile && options ? generateReadme(profile, options, siteUrl) : ""),
    [profile, options, siteUrl],
  );

  function applyProfile(p: Profile) {
    setProfile(p);
    setOptions(restoreDraft(p, defaultOptions(p)));
    setUsername(p.login);
    setLoading(false);
    history.replaceState(null, "", `?u=${encodeURIComponent(p.login)}`);
  }

  function fail(err: unknown) {
    setError(err instanceof Error ? err.message : "Something went wrong.");
    setLoading(false);
  }

  function load(name: string) {
    if (!name.trim()) return;
    setLoading(true);
    setError(null);
    requestProfile(name).then(applyProfile, fail);
  }

  // Opening a shared link like /?u=octocat loads that profile straight away.
  useEffect(() => {
    if (initialUser) requestProfile(initialUser).then(applyProfile, fail);
    // Only on first mount: later loads come from the form.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!options) return;
    try {
      localStorage.setItem(draftKey(options.login), JSON.stringify(options));
    } catch {
      // Private mode or storage full: the draft just won't survive a reload.
    }
  }, [options]);

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    load(username);
  }

  async function copy() {
    await navigator.clipboard.writeText(markdown);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  function download() {
    const url = URL.createObjectURL(new Blob([markdown], { type: "text/markdown" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: "README.md" });
    a.click();
    URL.revokeObjectURL(url);
  }

  function reset() {
    if (!profile || !confirm("Throw away your edits and start again from your GitHub profile?")) return;
    try {
      localStorage.removeItem(draftKey(profile.login));
    } catch {}
    setOptions(defaultOptions(profile));
  }

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col px-4 py-6 sm:px-6">
      <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Profile README</h1>
          <p className="text-sm text-muted">The README that shows on your GitHub profile, built from your actual repos.</p>
        </div>
        <form onSubmit={onSubmit} className="flex w-full gap-2 sm:w-auto">
          <div className="flex flex-1 items-center rounded-md border border-line bg-panel focus-within:border-accent sm:w-72">
            <span className="pl-3 text-sm text-muted">github.com/</span>
            <input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="username"
              aria-label="GitHub username"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              className="min-w-0 flex-1 bg-transparent py-2 pr-3 text-sm focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={loading || !username.trim()}
            className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
          >
            {loading ? "Loading…" : profile ? "Reload" : "Start"}
          </button>
        </form>
      </header>

      {error && (
        <p role="alert" className="mb-4 rounded-md border border-danger/40 px-3 py-2 text-sm text-danger">
          {error}
        </p>
      )}

      {!profile || !options ? (
        <EmptyState loading={loading} />
      ) : (
        <div className="grid flex-1 gap-6 lg:grid-cols-[minmax(0,420px)_minmax(0,1fr)]">
          <aside className="flex flex-col gap-3">
            <div className="flex items-center gap-3 rounded-lg border border-line bg-panel p-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={profile.avatarUrl} alt="" className="size-10 rounded-full" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{profile.name ?? profile.login}</p>
                <p className="text-xs text-muted">
                  {profile.publicRepos} public repos · {profile.followers} followers
                </p>
              </div>
              <button type="button" onClick={reset} className="text-xs text-muted hover:text-fg">
                Reset
              </button>
            </div>
            <Editor profile={profile} options={options} onChange={setOptions} />
            <Instructions login={profile.login} />
          </aside>

          <section className="flex min-w-0 flex-col rounded-lg border border-line bg-panel lg:sticky lg:top-6 lg:max-h-[calc(100vh-3rem)]">
            <div className="flex flex-wrap items-center gap-2 border-b border-line px-3 py-2">
              <div role="tablist" className="flex gap-1">
                {(["preview", "markdown"] as const).map((t) => (
                  <button
                    key={t}
                    role="tab"
                    aria-selected={tab === t}
                    onClick={() => setTab(t)}
                    className={`rounded-md px-3 py-1 text-sm capitalize ${tab === t ? "bg-accent-soft font-medium" : "text-muted hover:text-fg"}`}
                  >
                    {t}
                  </button>
                ))}
              </div>
              <span className="ml-auto flex gap-2">
                <button
                  type="button"
                  onClick={download}
                  className="rounded-md border border-line px-3 py-1 text-sm hover:bg-accent-soft"
                >
                  Download
                </button>
                <button
                  type="button"
                  onClick={copy}
                  className="rounded-md bg-accent px-3 py-1 text-sm font-medium text-white"
                >
                  {copied ? "Copied" : "Copy markdown"}
                </button>
              </span>
            </div>
            {siteIsLocal && usesCards && (
              <p className="border-b border-line bg-accent-soft px-4 py-2 text-xs text-muted">
                The stats and repo cards are served by this app, and it&apos;s running on {siteUrl}. They show here
                but won&apos;t load on GitHub until the app is deployed (or NEXT_PUBLIC_SITE_URL points at a deployment).
              </p>
            )}
            <div className="min-h-0 flex-1 overflow-auto">
              {tab === "preview" ? (
                <div className="p-6 sm:p-8">
                  <p className="mb-4 font-mono text-xs text-muted">
                    {profile.login} / README.md
                  </p>
                  <Preview markdown={markdown} />
                </div>
              ) : (
                <pre className="whitespace-pre-wrap break-words p-4 font-mono text-xs leading-relaxed">{markdown}</pre>
              )}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

function EmptyState({ loading }: { loading: boolean }) {
  return (
    <div className="grid flex-1 place-items-center rounded-lg border border-dashed border-line px-6 py-16 text-center">
      <div className="max-w-md">
        <p className="text-base font-medium">{loading ? "Reading your profile…" : "Enter your GitHub username to start"}</p>
        <p className="mt-2 text-sm text-muted">
          Your bio, socials, tech stack and best repos are filled in from GitHub. Then you edit anything, reorder the
          sections and copy the markdown.
        </p>
      </div>
    </div>
  );
}

function Instructions({ login }: { login: string }) {
  return (
    <details className="rounded-lg border border-line bg-panel px-3 py-2 text-sm">
      <summary className="cursor-pointer font-medium">How to put this on your profile</summary>
      <ol className="mt-2 list-decimal space-y-1 pl-5 text-muted">
        <li>
          Create a public repo named exactly <code className="rounded bg-code px-1 font-mono text-xs text-fg">{login}</code>.
        </li>
        <li>Copy the markdown (or download README.md) and commit it as that repo&apos;s README.md.</li>
        <li>
          It shows at the top of{" "}
          <a href={`https://github.com/${login}`} target="_blank" rel="noreferrer" className="text-accent">
            github.com/{login}
          </a>
          .
        </li>
      </ol>
    </details>
  );
}
