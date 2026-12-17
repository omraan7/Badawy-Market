import Image from "next/image";
import { storeConfig } from "@/config/store.config";

interface ProductImageProps {
  src: string | null | undefined;
  alt: string;
  sizes?: string;
  priority?: boolean;
  className?: string;
}

/** Fills its parent (the parent must be `relative` with a size). Shows the default image when there is none. */
export function ProductImage({ src, alt, sizes = "(max-width: 768px) 50vw, 25vw", priority, className }: ProductImageProps) {
  return (
    <Image
      src={src || storeConfig.defaultProductImage}
      alt={alt}
      fill
      sizes={sizes}
      priority={priority}
      className={className ?? "object-contain"}
      unoptimized={!src}
    />
  );
}
