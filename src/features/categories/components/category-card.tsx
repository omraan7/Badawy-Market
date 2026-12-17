import Image from "next/image";
import Link from "next/link";
import { Tag } from "lucide-react";
import type { Locale } from "@/config/store.config";
import { localePath } from "@/lib/utils";
import type { PublicCategory } from "../types";

export function CategoryCard({ category, locale }: { category: PublicCategory; locale: Locale }) {
  return (
    <Link
      href={localePath(locale, `/categories/${category.id}`)}
      className="group flex flex-col items-center gap-2 rounded-lg border border-border bg-background p-3 text-center transition-shadow hover:shadow-md"
    >
      <div className="relative flex size-20 items-center justify-center overflow-hidden rounded-full bg-surface sm:size-24">
        {category.imageUrl ? <Image src={category.imageUrl} alt="" fill sizes="96px" className="object-cover" /> : <Tag className="size-8 text-primary" aria-hidden />}
      </div>
      <span className="line-clamp-2 text-sm font-semibold group-hover:text-primary">{category.name}</span>
    </Link>
  );
}

export function CategoryGrid({ categories, locale }: { categories: PublicCategory[]; locale: Locale }) {
  return (
    <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6">
      {categories.map((category) => (
        <CategoryCard key={category.id} category={category} locale={locale} />
      ))}
    </div>
  );
}
