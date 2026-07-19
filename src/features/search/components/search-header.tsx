"use client";

import { Search as SearchIcon, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type SearchHeaderProps = {
  value: string;
  focused: boolean;
  onFocus: () => void;
  onBlur: () => void;
  onChange: (value: string) => void;
  onClear: () => void;
  onSubmit: () => void;
};

export function SearchHeader({
  value,
  focused,
  onFocus,
  onBlur,
  onChange,
  onClear,
  onSubmit,
}: SearchHeaderProps) {
  return (
    <form
      className="space-y-0"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
    >
      <div
        className={cn(
          "relative rounded-2xl border bg-surface/90 transition-[border-color,box-shadow] duration-[var(--motion-base)]",
          focused
            ? "border-primary/60 shadow-[0_0_0_3px_rgba(225,29,72,0.18)]"
            : "border-border/60",
        )}
      >
        <SearchIcon
          className={cn(
            "pointer-events-none absolute left-3.5 top-1/2 size-5 -translate-y-1/2 transition-colors",
            focused ? "text-primary" : "text-muted-foreground",
          )}
          aria-hidden
        />
        <Input
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onFocus={onFocus}
          onBlur={onBlur}
          placeholder="What are you looking for?"
          className="h-12 border-0 bg-transparent pl-12 pr-12 text-base shadow-none focus-visible:ring-0"
          aria-label="Search Atlas"
          autoComplete="off"
          enterKeyHint="search"
        />
        {value ? (
          <Button
            type="button"
            size="icon"
            variant="ghost"
            className="absolute right-1.5 top-1/2 size-11 min-h-11 min-w-11 -translate-y-1/2"
            onClick={onClear}
            aria-label="Clear search"
          >
            <X className="size-4" />
          </Button>
        ) : null}
      </div>
    </form>
  );
}
