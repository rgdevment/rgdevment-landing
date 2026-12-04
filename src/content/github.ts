import query from "./github.graphql?raw";
import snapshot from "./github-snapshot.json";

export type Day = { date: string; weekday: number; contributionCount: number };
export type Repo = {
  name: string;
  url: string;
  isFork: boolean;
  isArchived: boolean;
  stargazerCount: number;
  primaryLanguage: { name: string } | null;
};
type Shipped = { releases: { totalCount: number }; latestRelease: { tagName: string; publishedAt: string } | null };
export type Answer = {
  user: {
    createdAt: string;
    isHireable: boolean;
    repositories: { totalCount: number; nodes: Repo[] };
    contributionsCollection: {
      totalCommitContributions: number;
      totalPullRequestContributions: number;
      contributionCalendar: { totalContributions: number; weeks: { contributionDays: Day[] }[] };
    };
  };
  tisty: Shipped;
  tabear: Shipped;
  copanda: Shipped;
};

export const APPS = ["tisty", "tabear", "copanda"] as const;
export type App = (typeof APPS)[number];

export type GitHub = {
  source: "live" | "snapshot";
  hireable: boolean;
  joined: string;
  repos: Repo[];
  reposTotal: number;
  total: number;
  commits: number;
  pullRequests: number;
  weeks: Day[][];
  days: Day[];
  active: number;
  streak: number;
  years: number;
  busyDayQuartiles: [number, number, number];
  releases: Record<App, { count: number; tag: string | null; date: string | null }>;
};

const isNumber = (value: unknown) => typeof value === "number" && Number.isFinite(value);

// GraphQL answers 200 even when it fails, so the shape is checked before anything is believed.
function usable(data: unknown): data is Answer {
  const answer = data as Answer | null;
  const user = answer?.user;
  const calendar = user?.contributionsCollection?.contributionCalendar;
  return Boolean(
    user &&
      typeof user.createdAt === "string" &&
      Array.isArray(user.repositories?.nodes) &&
      user.repositories.nodes.length > 0 &&
      calendar &&
      isNumber(calendar.totalContributions) &&
      calendar.totalContributions > 0 &&
      Array.isArray(calendar.weeks) &&
      calendar.weeks.length > 0 &&
      APPS.every((app) => isNumber(answer?.[app]?.releases?.totalCount)),
  );
}

async function live(): Promise<Answer | null> {
  const token = process.env.GITHUB_TOKEN;
  if (!token) {
    console.warn("github: no GITHUB_TOKEN, the portfolio uses the snapshot");
    return null;
  }
  try {
    const response = await fetch("https://api.github.com/graphql", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json", "User-Agent": "rgment-landing-build" },
      body: JSON.stringify({ query }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const body = (await response.json()) as { data?: unknown; errors?: { message: string }[] };
    if (body.errors?.length) throw new Error(body.errors.map((one) => one.message).join("; "));
    if (!usable(body.data)) throw new Error("the answer is missing fields or has an empty calendar");
    return body.data;
  } catch (error) {
    console.warn(`github: live data failed (${error instanceof Error ? error.message : String(error)}), the portfolio uses the snapshot`);
    return null;
  }
}

function longestStreak(days: Day[]): number {
  let longest = 0;
  let run = 0;
  for (const day of days) {
    run = day.contributionCount > 0 ? run + 1 : 0;
    longest = Math.max(longest, run);
  }
  return longest;
}

function fullYearsBetween(from: Date, to: Date): number {
  const beforeAnniversary = to.getUTCMonth() * 100 + to.getUTCDate() < from.getUTCMonth() * 100 + from.getUTCDate();
  return to.getUTCFullYear() - from.getUTCFullYear() - (beforeAnniversary ? 1 : 0);
}

function summarise(answer: Answer, source: GitHub["source"]): GitHub {
  const { user } = answer;
  const collection = user.contributionsCollection;
  const weeks = collection.contributionCalendar.weeks.map((week) => week.contributionDays);
  const days = weeks.flat();
  const busy = days.map((day) => day.contributionCount).filter((count) => count > 0).sort((a, b) => a - b);
  const quantile = (share: number) => busy[Math.floor(busy.length * share)] ?? 0;
  const lastDay = new Date(`${days.at(-1)!.date}T00:00:00Z`);
  const releases = Object.fromEntries(
    APPS.map((app) => [
      app,
      { count: answer[app].releases.totalCount, tag: answer[app].latestRelease?.tagName ?? null, date: answer[app].latestRelease?.publishedAt ?? null },
    ]),
  ) as GitHub["releases"];

  return {
    source,
    hireable: user.isHireable,
    joined: user.createdAt,
    repos: user.repositories.nodes,
    reposTotal: user.repositories.totalCount,
    total: collection.contributionCalendar.totalContributions,
    commits: collection.totalCommitContributions,
    pullRequests: collection.totalPullRequestContributions,
    weeks,
    days,
    active: busy.length,
    streak: longestStreak(days),
    years: fullYearsBetween(new Date(user.createdAt), lastDay),
    busyDayQuartiles: [quantile(0.25), quantile(0.5), quantile(0.75)],
    releases,
  };
}

async function load(): Promise<GitHub> {
  const fresh = await live();
  const github = fresh ? summarise(fresh, "live") : summarise((snapshot as { data: Answer }).data, "snapshot");
  console.info(`github: ${github.source} data, ${github.total} contributions up to ${github.days.at(-1)?.date}`);
  return github;
}

let asked: Promise<GitHub> | undefined;

export function github(): Promise<GitHub> {
  asked ??= load();
  return asked;
}

export function level(github: GitHub, count: number): 0 | 1 | 2 | 3 | 4 {
  if (count === 0) return 0;
  const [low, mid, high] = github.busyDayQuartiles;
  if (count <= low) return 1;
  if (count <= mid) return 2;
  if (count <= high) return 3;
  return 4;
}

export function ownLanguages(github: GitHub, top = 8): [string, number][] {
  const counted = new Map<string, number>();
  for (const repo of github.repos) {
    if (repo.isFork || !repo.primaryLanguage) continue;
    counted.set(repo.primaryLanguage.name, (counted.get(repo.primaryLanguage.name) ?? 0) + 1);
  }
  return [...counted].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, top);
}
