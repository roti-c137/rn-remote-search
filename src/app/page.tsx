"use client";

import { FormEvent, useMemo, useState } from "react";

type SearchResult = {
  title: string;
  link: string;
  source: string;
  snippet: string;
  matchedSignals: string[];
  excludedSignals: string[];
  eligibleForMalaysia: boolean;
};

type SearchResponse = {
  query: string;
  generatedAt: string;
  results: SearchResult[];
  provider: "serpapi" | "demo";
  warning?: string;
};

const defaultQuery = "React Native remote job";

export default function Home() {
  const [query, setQuery] = useState(defaultQuery);
  const [results, setResults] = useState<SearchResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const eligibleCount = useMemo(
    () => results?.results.filter((result) => result.eligibleForMalaysia).length ?? 0,
    [results],
  );

  async function runSearch() {
    setIsLoading(true);
    setError("");

    try {
      const response = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
      const payload = (await response.json()) as SearchResponse & { error?: string };

      if (!response.ok) {
        throw new Error(payload.error ?? "Search failed");
      }

      setResults(payload);
    } catch (searchError) {
      setError(searchError instanceof Error ? searchError.message : "Search failed");
    } finally {
      setIsLoading(false);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await runSearch();
  }

  async function handleSearchClick() {
    await runSearch();
  }

  return (
    <main className="min-h-screen bg-[#f8faf9] text-[#15201c]">
      <section className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-5 py-8 sm:px-8 lg:px-10">
        <header className="flex flex-col gap-5 border-b border-[#d9e2dd] pb-7 md:flex-row md:items-end md:justify-between">
          <div className="max-w-3xl">
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#32745a]">
              Last 24 hours
            </p>
            <h1 className="mt-3 text-4xl font-semibold tracking-normal text-[#10251d] sm:text-5xl">
              React Native remote roles you can apply to from Malaysia
            </h1>
          </div>
          <div className="grid grid-cols-2 gap-3 text-sm sm:min-w-72">
            <Metric label="Window" value="24h" />
            <Metric label="Location" value="Malaysia" />
          </div>
        </header>

        <form
          onSubmit={handleSubmit}
          className="grid gap-3 border-b border-[#d9e2dd] pb-7 md:grid-cols-[1fr_auto]"
        >
          <label className="flex flex-col gap-2">
            <span className="text-sm font-medium text-[#53655e]">Search query</span>
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className="h-12 border border-[#b8c8c0] bg-white px-4 text-base outline-none transition focus:border-[#32745a] focus:ring-4 focus:ring-[#32745a]/10"
              placeholder={defaultQuery}
            />
          </label>
          <button
            type="button"
            onClick={handleSearchClick}
            disabled={isLoading}
            className="h-12 self-end bg-[#183d31] px-6 text-sm font-semibold text-white transition hover:bg-[#245743] disabled:cursor-not-allowed disabled:bg-[#9aaba4]"
          >
            {isLoading ? "Searching..." : "Search"}
          </button>
        </form>

        {error ? (
          <div className="border border-[#e3b2a1] bg-[#fff7f3] px-4 py-3 text-sm text-[#87351c]">
            {error}
          </div>
        ) : null}

        {results ? (
          <section className="grid gap-5">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-xl font-semibold text-[#10251d]">
                  {eligibleCount} Malaysia-friendly results
                </h2>
                <p className="text-sm text-[#60736c]">
                  Provider: {results.provider}. Generated{" "}
                  {new Date(results.generatedAt).toLocaleString()}.
                </p>
              </div>
              {results.warning ? (
                <p className="max-w-xl text-sm text-[#805c1d]">{results.warning}</p>
              ) : null}
            </div>

            <div className="grid gap-4">
              {results.results.map((result) => (
                <article
                  key={result.link}
                  className="border border-[#d9e2dd] bg-white p-5 shadow-sm"
                >
                  <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                    <div className="min-w-0">
                      <a
                        href={result.link}
                        target="_blank"
                        rel="noreferrer"
                        className="text-lg font-semibold text-[#143b30] hover:underline"
                      >
                        {result.title}
                      </a>
                      <p className="mt-1 text-sm text-[#60736c]">{result.source}</p>
                    </div>
                    <span
                      className={`w-fit border px-3 py-1 text-xs font-semibold ${
                        result.eligibleForMalaysia
                          ? "border-[#87b89d] bg-[#edf8f1] text-[#225c3e]"
                          : "border-[#ddb8a9] bg-[#fff7f3] text-[#8b3e24]"
                      }`}
                    >
                      {result.eligibleForMalaysia ? "Malaysia signal" : "Needs review"}
                    </span>
                  </div>
                  <p className="mt-4 text-sm leading-6 text-[#33443e]">{result.snippet}</p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {result.matchedSignals.map((signal) => (
                      <Tag key={signal}>{signal}</Tag>
                    ))}
                    {result.excludedSignals.map((signal) => (
                      <Tag key={signal} tone="warning">
                        excludes {signal}
                      </Tag>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          </section>
        ) : (
          <section className="grid gap-4 md:grid-cols-3">
            <Info title="Searches Google">
              Uses a server-side API route, ready for SerpAPI. Direct Google scraping is avoided.
            </Info>
            <Info title="Filters by time">
              Requests results from the past day and adds date language to the query.
            </Info>
            <Info title="Checks eligibility">
              Looks for Malaysia, APAC, worldwide, timezone, and exclusion signals.
            </Info>
          </section>
        )}
      </section>
    </main>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="border border-[#d9e2dd] bg-white px-4 py-3">
      <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#60736c]">
        {label}
      </p>
      <p className="mt-1 text-lg font-semibold text-[#10251d]">{value}</p>
    </div>
  );
}

function Info({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="border border-[#d9e2dd] bg-white p-5">
      <h2 className="font-semibold text-[#10251d]">{title}</h2>
      <p className="mt-2 text-sm leading-6 text-[#53655e]">{children}</p>
    </div>
  );
}

function Tag({
  children,
  tone = "neutral",
}: {
  children: React.ReactNode;
  tone?: "neutral" | "warning";
}) {
  return (
    <span
      className={`border px-2.5 py-1 text-xs font-medium ${
        tone === "warning"
          ? "border-[#ddb8a9] bg-[#fff7f3] text-[#8b3e24]"
          : "border-[#c8d8d0] bg-[#f4faf6] text-[#2d624a]"
      }`}
    >
      {children}
    </span>
  );
}
