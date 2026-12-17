import { ChevronRight } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

interface SectionProps {
  title: string;
  id?: string;
  href?: string;
  linkLabel?: string;
  children: ReactNode;
  tinted?: boolean;
}

export function Section({ title, id, href, linkLabel, children, tinted }: SectionProps) {
  return (
    <section id={id} className={tinted ? "bg-surface py-10" : "py-10"}>
      <div className="mx-auto max-w-7xl px-4">
        <div className="mb-5 flex items-center justify-between gap-4">
          <h2 className="border-s-4 border-accent ps-3 text-xl font-bold text-secondary sm:text-2xl">{title}</h2>
          {href && (
            <Link href={href} className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline">
              {linkLabel}
              <ChevronRight className="size-4 rtl:rotate-180" />
            </Link>
          )}
        </div>
        {children}
      </div>
    </section>
  );
}
