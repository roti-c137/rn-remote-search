import { NextRequest, NextResponse } from "next/server";

type RawResult = {
  title?: string;
  link?: string;
  snippet?: string;
  source?: string;
  displayed_link?: string;
};

const includeSignals = [
  "malaysia",
  "apac",
  "asia",
  "gmt+8",
  "utc+8",
  "worldwide",
  "anywhere",
  "global",
  "remote globally",
  "work from anywhere",
];

const excludeSignals = [
  "us only",
  "u.s. only",
  "united states only",
  "canada only",
  "europe only",
  "uk only",
  "must be based in",
  "authorized to work in the us",
];

const demoResults: RawResult[] = [
  {
    title: "Senior React Native Engineer, Remote APAC",
    link: "https://example.com/jobs/react-native-apac",
    source: "Example Careers",
    snippet:
      "Remote React Native role open to APAC candidates. Malaysia, Singapore, and GMT+8 applicants encouraged.",
  },
  {
    title: "React Native Developer - Worldwide Remote",
    link: "https://example.com/jobs/rn-worldwide",
    source: "Remote Board",
    snippet:
      "Build mobile wallet experiences with a distributed team. Work from anywhere with overlap around UTC+8.",
  },
  {
    title: "Mobile Engineer, React Native",
    link: "https://example.com/jobs/mobile-us-only",
    source: "Startup Jobs",
    snippet:
      "Remote role for React Native engineers. Candidates must be based in the United States only.",
  },
];

export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams.get("q")?.trim() || "React Native remote job";
  const providerQuery = `${query} Malaysia OR APAC OR worldwide remote job`;
  const serpApiKey = process.env.SERPAPI_KEY;

  if (!serpApiKey) {
    return NextResponse.json({
      query: providerQuery,
      generatedAt: new Date().toISOString(),
      provider: "demo",
      warning:
        "Set SERPAPI_KEY in Vercel to enable live Google results. Demo data is shown for now.",
      results: demoResults.map(scoreResult),
    });
  }

  const url = new URL("https://serpapi.com/search.json");
  url.searchParams.set("engine", "google");
  url.searchParams.set("q", providerQuery);
  url.searchParams.set("api_key", serpApiKey);
  url.searchParams.set("hl", "en");
  url.searchParams.set("gl", "my");
  url.searchParams.set("tbs", "qdr:d");
  url.searchParams.set("num", "20");

  const response = await fetch(url, {
    next: { revalidate: 900 },
  });

  if (!response.ok) {
    return NextResponse.json(
      { error: "Search provider failed. Check SERPAPI_KEY and quota." },
      { status: 502 },
    );
  }

  const payload = (await response.json()) as { organic_results?: RawResult[] };
  const rawResults = payload.organic_results ?? [];

  return NextResponse.json({
    query: providerQuery,
    generatedAt: new Date().toISOString(),
    provider: "serpapi",
    results: rawResults.map(scoreResult).sort((a, b) => {
      const eligibilityScore = Number(b.eligibleForMalaysia) - Number(a.eligibleForMalaysia);
      return eligibilityScore || b.matchedSignals.length - a.matchedSignals.length;
    }),
  });
}

function scoreResult(result: RawResult) {
  const haystack = `${result.title ?? ""} ${result.snippet ?? ""}`.toLowerCase();
  const matchedSignals = includeSignals.filter((signal) => haystack.includes(signal));
  const excludedSignals = excludeSignals.filter((signal) => haystack.includes(signal));

  return {
    title: result.title ?? "Untitled result",
    link: result.link ?? "#",
    source: result.source ?? result.displayed_link ?? "Unknown source",
    snippet: result.snippet ?? "No snippet available.",
    matchedSignals,
    excludedSignals,
    eligibleForMalaysia: matchedSignals.length > 0 && excludedSignals.length === 0,
  };
}
