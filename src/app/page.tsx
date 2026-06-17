"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";

type SearchResult = {
  title: string;
  link: string;
  source: string;
  snippet: string;
  matchedSignals: string[];
};

type SearchResponse = {
  query: string;
  generatedAt: string;
  results: SearchResult[];
  provider: "serpapi" | "demo";
  removedCount: number;
  warning?: string;
};

const defaultQuery = "react native remote";

export default function Home() {
  const [query, setQuery] = useState(defaultQuery);
  const [results, setResults] = useState<SearchResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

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

  return (
    <main className="min-h-screen bg-white text-[#202124]">
      <header className="border-b border-[#dadce0] px-4 py-5 sm:px-6">
        <form
          onSubmit={handleSubmit}
          className="flex max-w-5xl flex-col gap-3 sm:flex-row sm:items-center"
        >
          <Link href="/" className="text-2xl font-medium text-[#4285f4]" aria-label="RN Search home">
            RNSearch
          </Link>
          <div className="flex min-h-12 flex-1 items-center rounded-full border border-[#dfe1e5] bg-white px-4 shadow-sm transition hover:shadow-md focus-within:shadow-md">
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className="h-10 min-w-0 flex-1 border-0 bg-transparent text-base outline-none"
              placeholder={defaultQuery}
            />
            <button
              type="submit"
              disabled={isLoading}
              className="ml-3 text-sm font-medium text-[#1a73e8] disabled:text-[#9aa0a6]"
            >
              {isLoading ? "Searching" : "Search"}
            </button>
          </div>
        </form>
        <nav className="mt-4 flex max-w-5xl gap-5 pl-0 text-sm text-[#5f6368] sm:pl-32">
          <span className="border-b-2 border-[#1a73e8] pb-2 text-[#1a73e8]">All</span>
          <span className="pb-2">Past 24 hours</span>
          <span className="pb-2">Malaysia eligible</span>
        </nav>
      </header>

      <section className="max-w-3xl px-4 py-4 sm:ml-32 sm:px-6">
        {error ? <p className="mb-5 text-sm text-[#b3261e]">{error}</p> : null}

        {results ? (
          <>
            <p className="mb-6 text-sm text-[#70757a]">
              About {results.results.length} results filtered from the last 24 hours
              {results.removedCount ? ` (${results.removedCount} irrelevant removed)` : ""}.
            </p>

            {results.warning ? (
              <p className="mb-6 rounded-md bg-[#fef7e0] px-4 py-3 text-sm text-[#5f4500]">
                {results.warning}
              </p>
            ) : null}

            <div className="space-y-7">
              {results.results.map((result) => (
                <article key={result.link} className="max-w-2xl">
                  <a
                    href={result.link}
                    target="_blank"
                    rel="noreferrer"
                    className="group block"
                  >
                    <div className="text-sm text-[#202124]">
                      <span>{result.source}</span>
                    </div>
                    <div className="truncate text-xs text-[#4d5156]">{result.link}</div>
                    <h2 className="mt-1 text-xl font-normal leading-6 text-[#1a0dab] group-hover:underline">
                      {result.title}
                    </h2>
                  </a>
                  <p className="mt-1 text-sm leading-6 text-[#4d5156]">{result.snippet}</p>
                  {result.matchedSignals.length ? (
                    <p className="mt-1 text-xs text-[#188038]">
                      Malaysia-friendly signals: {result.matchedSignals.join(", ")}
                    </p>
                  ) : null}
                </article>
              ))}
            </div>
          </>
        ) : (
          <div className="mt-10 max-w-2xl">
            <p className="text-sm text-[#70757a]">
              Search for React Native remote roles. Results are narrowed to the last 24
              hours and only links that look relevant for Malaysia-based applicants are
              shown.
            </p>
            <button
              type="button"
              onClick={runSearch}
              className="mt-5 rounded-md border border-[#dadce0] bg-[#f8fafd] px-4 py-2 text-sm text-[#3c4043] hover:border-[#c7cacf]"
            >
              Search now
            </button>
          </div>
        )}
      </section>
    </main>
  );
}
