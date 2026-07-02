"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { PageHeader } from "@/features/admin/components/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { entityPublicUrl } from "@/utils/string";
import type { SearchResultItem } from "@/types/content";

export function SearchConsole() {
  const searchParams = useSearchParams();
  const initialQ = searchParams.get("q") ?? "";
  const [query, setQuery] = useState(initialQ);
  const [results, setResults] = useState<SearchResultItem[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (initialQ.length >= 2) {
      void runSearch(initialQ);
    }
  }, [initialQ]);

  async function runSearch(q: string) {
    if (q.trim().length < 2) {
      setResults([]);
      return;
    }
    setLoading(true);
    try {
      const response = await fetch(
        `/api/search?q=${encodeURIComponent(q)}&limit=30`,
      );
      const data = (await response.json()) as { results: SearchResultItem[] };
      setResults(data.results ?? []);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Search"
        description="Test how content is discovered via Postgres FTS and aliases."
      />

      <div className="flex gap-2">
        <input
          className="flex h-9 w-full max-w-md rounded-md border border-input bg-transparent px-3 text-sm shadow-sm"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") void runSearch(query);
          }}
          placeholder="Search projects, skills, tags…"
        />
        <button
          type="button"
          className="rounded-md bg-primary px-4 text-sm text-primary-foreground"
          onClick={() => void runSearch(query)}
        >
          Search
        </button>
      </div>

      {loading ? (
        <p className="text-sm text-muted-foreground">Searching…</p>
      ) : null}

      <div className="space-y-2">
        {results.map((result) => (
          <Card key={result.id}>
            <CardContent className="flex items-start justify-between gap-4 p-4">
              <div className="min-w-0 space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-medium">{result.title}</span>
                  <Badge variant="secondary">{result.entityType}</Badge>
                  <span className="text-xs text-muted-foreground">
                    score {result.score.toFixed(1)}
                  </span>
                </div>
                {result.subtitle ? (
                  <p className="text-sm text-muted-foreground">
                    {result.subtitle}
                  </p>
                ) : null}
                <p className="line-clamp-2 text-sm">{result.description}</p>
              </div>
              {result.slug ? (
                <Link
                  href={entityPublicUrl(result.entityType, result.slug, result.url)}
                  className="shrink-0 text-sm underline-offset-4 hover:underline"
                  target="_blank"
                >
                  Preview
                </Link>
              ) : null}
            </CardContent>
          </Card>
        ))}
        {!loading && query.length >= 2 && results.length === 0 ? (
          <p className="text-sm text-muted-foreground">No results.</p>
        ) : null}
      </div>
    </div>
  );
}
