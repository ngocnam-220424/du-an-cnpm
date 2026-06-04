import { cn } from "@/lib/utils";

export function Input({ className, ...props }) {
  return (
    <input
      className={cn(
        "h-11 w-full rounded-2xl border border-coffee-200 bg-white/90 px-4 text-sm text-ink outline-none transition-all placeholder:text-coffee-400 focus:border-sage focus:ring-2 focus:ring-sage/20",
        className
      )}
      {...props}
    />
  );
}
