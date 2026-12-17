import { MessageCircle } from "lucide-react";
import { buttonClass } from "@/components/ui/button";
import { whatsappLink } from "@/lib/utils";

/** Standard wa.me link using the number saved in the store settings. */
export function WhatsAppButton({ number, label, message, className }: { number: string; label: string; message?: string; className?: string }) {
  if (!number) return null;
  return (
    <a href={whatsappLink(number, message)} target="_blank" rel="noopener noreferrer" className={buttonClass("primary", "md", className ?? "bg-[#25d366] hover:bg-[#1ebe5b]")}>
      <MessageCircle className="size-4" aria-hidden />
      {label}
    </a>
  );
}
