import { cn } from "@/lib/utils";

const filters = [
  { key: "all", label: "Tất cả" },
  { key: "empty", label: "Trống" },
  { key: "ordering", label: "Đang phục vụ" },
  { key: "confirmed", label: "Đã xác nhận" },
  { key: "payment", label: "Thanh toán" },
];

export default function TableFilter({ value, onChange }) {
  return (
    <div className="flex flex-wrap gap-2">
      {filters.map((filter) => (
        <button
          key={filter.key}
          type="button"
          onClick={() => onChange(filter.key)}
          className={cn(
            "rounded-full px-4 py-2 text-sm font-semibold transition-all",
            value === filter.key
              ? "bg-ink text-white"
              : "bg-white/70 text-coffee-700 hover:bg-coffee-100"
          )}
        >
          {filter.label}
        </button>
      ))}
    </div>
  );
}
