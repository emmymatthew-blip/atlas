"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  FolderTree,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type CategoryOption = {
  id: string;
  name: string;
  slug?: string;
  description?: string | null;
  icon?: string | null;
  color?: string | null;
  parentId?: string | null;
  isPopular?: boolean;
  path?: string[];
  children?: CategoryOption[];
};

type CategoryPickerProps = {
  /** Optional preloaded list (legacy). Prefer discoveryType self-fetch. */
  categories?: CategoryOption[];
  value: string;
  onChange: (categoryId: string, category?: CategoryOption) => void;
  optional?: boolean;
  discoveryType?: string;
  title?: string;
  description?: string;
  label?: string;
};

type SuggestItem = CategoryOption & {
  score?: number;
  reason?: string;
  pathLabels?: string[];
};

const RECENT_KEY = "atlas.category.recent";

function loadRecent(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(RECENT_KEY);
    const parsed = raw ? (JSON.parse(raw) as string[]) : [];
    return Array.isArray(parsed) ? parsed.slice(0, 8) : [];
  } catch {
    return [];
  }
}

function pushRecent(id: string) {
  if (typeof window === "undefined") return;
  const next = [id, ...loadRecent().filter((x) => x !== id)].slice(0, 8);
  localStorage.setItem(RECENT_KEY, JSON.stringify(next));
}

function flatten(nodes: CategoryOption[], path: string[] = []): CategoryOption[] {
  const out: CategoryOption[] = [];
  for (const node of nodes) {
    const nextPath = [...path, node.name];
    out.push({ ...node, path: nextPath });
    if (node.children?.length) {
      out.push(...flatten(node.children, nextPath));
    }
  }
  return out;
}

export function CategoryPicker({
  categories: categoriesProp,
  value,
  onChange,
  optional = false,
  discoveryType,
  title,
  description,
  label = "Category",
}: CategoryPickerProps) {
  const [query, setQuery] = useState("");
  const [tree, setTree] = useState<CategoryOption[]>([]);
  const [popular, setPopular] = useState<CategoryOption[]>([]);
  const [suggestions, setSuggestions] = useState<SuggestItem[]>([]);
  const [recentIds, setRecentIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [browseParentId, setBrowseParentId] = useState<string | null>(null);
  const [browseStack, setBrowseStack] = useState<CategoryOption[]>([]);

  const loadTree = useCallback(async () => {
    setLoading(true);
    try {
      if (categoriesProp?.length && !discoveryType) {
        setTree(categoriesProp);
        setPopular(categoriesProp.filter((c) => c.isPopular).slice(0, 8));
        return;
      }

      const params = new URLSearchParams({ tree: "1" });
      if (discoveryType) params.set("discoveryType", discoveryType);
      const response = await fetch(`/api/v1/categories?${params}`);
      const payload = await response.json();
      if (response.ok && payload.success) {
        setTree(payload.data.tree ?? []);
      }

      const popParams = new URLSearchParams({ popular: "1" });
      if (discoveryType) popParams.set("discoveryType", discoveryType);
      const popRes = await fetch(`/api/v1/categories?${popParams}`);
      const popPayload = await popRes.json();
      if (popRes.ok && popPayload.success) {
        setPopular(popPayload.data ?? []);
      }
    } finally {
      setLoading(false);
    }
  }, [categoriesProp, discoveryType]);

  useEffect(() => {
    void loadTree();
    setRecentIds(loadRecent());
  }, [loadTree]);

  useEffect(() => {
    const t = title?.trim() ?? "";
    if (t.length < 3) {
      setSuggestions([]);
      return;
    }
    const handle = window.setTimeout(() => {
      const params = new URLSearchParams({ title: t });
      if (description) params.set("description", description);
      if (discoveryType) params.set("discoveryType", discoveryType);
      void fetch(`/api/v1/categories/suggest?${params}`)
        .then((r) => r.json())
        .then((payload) => {
          if (payload.success) setSuggestions(payload.data ?? []);
        })
        .catch(() => undefined);
    }, 320);
    return () => window.clearTimeout(handle);
  }, [title, description, discoveryType]);

  const flat = useMemo(() => flatten(tree), [tree]);
  const byId = useMemo(() => {
    const map = new Map<string, CategoryOption>();
    for (const item of flat) map.set(item.id, item);
    return map;
  }, [flat]);

  const selected = value ? byId.get(value) : undefined;

  const recent = useMemo(
    () =>
      recentIds
        .map((id) => byId.get(id))
        .filter((item): item is CategoryOption => Boolean(item)),
    [recentIds, byId],
  );

  const browseChildren = useMemo(() => {
    if (browseParentId == null) return tree;
    const parent = byId.get(browseParentId);
    return parent?.children ?? [];
  }, [browseParentId, tree, byId]);

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return flat
      .filter(
        (item) =>
          item.name.toLowerCase().includes(q) ||
          item.slug?.toLowerCase().includes(q) ||
          item.description?.toLowerCase().includes(q) ||
          item.path?.some((p) => p.toLowerCase().includes(q)),
      )
      .slice(0, 20);
  }, [query, flat]);

  function select(id: string) {
    onChange(id, byId.get(id));
    pushRecent(id);
    setRecentIds(loadRecent());
    setQuery("");
  }

  function clear() {
    onChange("", undefined);
  }

  function enterFolder(node: CategoryOption) {
    if (!node.children?.length) {
      select(node.id);
      return;
    }
    setBrowseStack((stack) => [...stack, node]);
    setBrowseParentId(node.id);
  }

  function goBack() {
    setBrowseStack((stack) => {
      const next = stack.slice(0, -1);
      setBrowseParentId(next[next.length - 1]?.id ?? null);
      return next;
    });
  }

  if (loading) {
    return (
      <p className="text-sm text-muted-foreground">Loading categories…</p>
    );
  }

  if (flat.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        Categories will appear here once available.
      </p>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm font-medium">{label}</p>
        {optional || value ? (
          <button
            type="button"
            className="text-xs font-medium text-muted-foreground hover:text-foreground"
            onClick={clear}
          >
            {value ? "Clear" : optional ? "Any" : null}
          </button>
        ) : null}
      </div>

      {selected ? (
        <div className="flex items-start gap-2 rounded-2xl border border-primary/35 bg-primary/8 px-3.5 py-3">
          <FolderTree className="mt-0.5 size-4 shrink-0 text-primary" />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold">{selected.name}</p>
            {selected.path && selected.path.length > 1 ? (
              <p className="text-xs text-muted-foreground">
                {selected.path.join(" · ")}
              </p>
            ) : null}
          </div>
          <button
            type="button"
            aria-label="Clear category"
            className="rounded-full p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
            onClick={clear}
          >
            <X className="size-4" />
          </button>
        </div>
      ) : null}

      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search categories…"
          className="min-h-11 pl-9"
        />
      </div>

      {suggestions.length > 0 && !query ? (
        <section className="space-y-2">
          <p className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
            <Sparkles className="size-3.5 text-primary" />
            Suggested
          </p>
          <div className="flex flex-wrap gap-2">
            {suggestions.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => select(item.id)}
                className={cn(
                  "inline-flex min-h-10 max-w-full items-center rounded-full border px-3.5 text-left text-sm font-medium transition-colors",
                  value === item.id
                    ? "border-primary bg-primary/10"
                    : "border-border/80 hover:border-primary/40",
                )}
              >
                <span className="truncate">{item.name}</span>
              </button>
            ))}
          </div>
        </section>
      ) : null}

      {query ? (
        <ul className="max-h-64 space-y-1 overflow-y-auto rounded-2xl border border-border/50 bg-surface/80 p-1.5">
          {searchResults.length === 0 ? (
            <li className="px-3 py-4 text-sm text-muted-foreground">
              No categories match “{query}”.
            </li>
          ) : (
            searchResults.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => select(item.id)}
                  className={cn(
                    "flex w-full flex-col rounded-xl px-3 py-2.5 text-left transition-colors",
                    value === item.id
                      ? "bg-primary/10"
                      : "hover:bg-muted/60",
                  )}
                >
                  <span className="text-sm font-medium">{item.name}</span>
                  {item.path && item.path.length > 1 ? (
                    <span className="text-[11px] text-muted-foreground">
                      {item.path.join(" · ")}
                    </span>
                  ) : null}
                </button>
              </li>
            ))
          )}
        </ul>
      ) : (
        <>
          {recent.length > 0 ? (
            <section className="space-y-2">
              <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                Recent
              </p>
              <div className="flex flex-wrap gap-2">
                {recent.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => select(item.id)}
                    className="inline-flex min-h-10 items-center rounded-full border border-border/80 px-3.5 text-sm hover:border-primary/40"
                  >
                    {item.name}
                  </button>
                ))}
              </div>
            </section>
          ) : null}

          {popular.length > 0 ? (
            <section className="space-y-2">
              <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                Popular
              </p>
              <div className="flex flex-wrap gap-2">
                {popular.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => select(item.id)}
                    className={cn(
                      "inline-flex min-h-10 items-center rounded-full border px-3.5 text-sm font-medium",
                      value === item.id
                        ? "border-primary bg-primary/10"
                        : "border-border/80 hover:border-primary/40",
                    )}
                  >
                    {item.name}
                  </button>
                ))}
              </div>
            </section>
          ) : null}

          <section className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                Browse
              </p>
              {browseStack.length > 0 ? (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="h-8 gap-1 px-2"
                  onClick={goBack}
                >
                  <ChevronLeft className="size-3.5" />
                  Back
                </Button>
              ) : null}
            </div>
            {browseStack.length > 0 ? (
              <p className="text-xs text-muted-foreground">
                {browseStack.map((s) => s.name).join(" · ")}
              </p>
            ) : null}
            <ul className="max-h-72 space-y-1 overflow-y-auto rounded-2xl border border-border/50 bg-surface/80 p-1.5">
              {browseChildren.map((item) => {
                const hasKids = Boolean(item.children?.length);
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => enterFolder(item)}
                      className={cn(
                        "flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left transition-colors",
                        value === item.id
                          ? "bg-primary/10"
                          : "hover:bg-muted/60",
                      )}
                    >
                      <span
                        className="size-2.5 shrink-0 rounded-full"
                        style={{
                          backgroundColor: item.color || "var(--primary)",
                        }}
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-medium">
                          {item.name}
                        </span>
                        {item.description ? (
                          <span className="line-clamp-1 text-[11px] text-muted-foreground">
                            {item.description}
                          </span>
                        ) : null}
                      </span>
                      {hasKids ? (
                        <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
                      ) : null}
                    </button>
                    {hasKids ? (
                      <button
                        type="button"
                        className="mb-1 ml-7 text-[11px] font-medium text-primary hover:underline"
                        onClick={() => select(item.id)}
                      >
                        Use “{item.name}”
                      </button>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          </section>
        </>
      )}
    </div>
  );
}
