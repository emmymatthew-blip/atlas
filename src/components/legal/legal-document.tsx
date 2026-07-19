import type { ReactNode } from "react";
import { buildPageMetadata } from "@/lib/seo";

type LegalLayoutProps = {
  title: string;
  description: string;
  children: ReactNode;
};

export function LegalDocument({ title, description, children }: LegalLayoutProps) {
  return (
    <article className="mx-auto w-full max-w-2xl space-y-6 px-4 py-10 pb-24">
      <header className="space-y-2">
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          Atlas
        </p>
        <h1 className="font-display text-3xl font-semibold tracking-tight">
          {title}
        </h1>
        <p className="text-sm text-muted-foreground">{description}</p>
      </header>
      <div className="prose prose-neutral dark:prose-invert max-w-none space-y-4 text-sm leading-relaxed text-muted-foreground [&_h2]:font-display [&_h2]:text-lg [&_h2]:font-semibold [&_h2]:text-foreground [&_li]:ml-4 [&_li]:list-disc [&_ul]:space-y-1">
        {children}
      </div>
    </article>
  );
}

export { buildPageMetadata };
