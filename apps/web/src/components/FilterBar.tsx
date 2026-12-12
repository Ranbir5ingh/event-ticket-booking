"use client";
import { SearchFilters } from "@/lib/api";

const CATEGORIES = ["concert", "conference", "sports", "theatre"];

type Props = {
  filters: SearchFilters;
  onChange: (next: SearchFilters) => void;
  onSearch: () => void;
  onClear: () => void;
  advancedOpen?: boolean;
  onToggleAdvanced?: () => void;
};

export default function FilterBar({ filters, onChange, onSearch, onClear, advancedOpen, onToggleAdvanced }: Props) {
  const open = advancedOpen ?? false;
  const set = (k: keyof SearchFilters) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    onChange({ ...filters, [k]: e.target.value });

  return (
    <form
      aria-label="Search and filter events"
      onSubmit={(e) => { e.preventDefault(); onSearch(); }}
      className="sticker relative z-10 p-3 sm:p-4"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
        <input aria-label="Event name" placeholder="Name" value={filters.name ?? ""} onChange={set("name")}
          className="field-pill min-w-0 flex-1 sm:min-w-[10rem]" />
        <input aria-label="Venue" placeholder="Venue" value={filters.venue ?? ""} onChange={set("venue")}
          className="field-pill min-w-0 flex-1 sm:min-w-[8rem]" />
        <select aria-label="Category" value={filters.category ?? ""} onChange={set("category")}
          className="field-pill sm:w-40">
          <option value="">Any category</option>
          {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <div className="flex flex-wrap gap-2">
          <button type="submit" className="btn-go !px-4 !py-2.5">Search</button>
          <button type="button" onClick={onClear} className="btn-ghost !px-4 !py-2.5">Clear</button>
          <button type="button" aria-expanded={open}
            onClick={onToggleAdvanced}
            className="btn-ghost !px-4 !py-2.5">
            {open ? "Fewer filters" : "More filters"}
          </button>
        </div>
      </div>
      {open && (
        <div className="mt-3 grid grid-cols-2 gap-2 border-t-2 border-dashed border-ink/15 pt-3 sm:grid-cols-4">
          <input aria-label="Minimum price" type="number" min={0} placeholder="Min ₹" value={filters.priceMin ?? ""} onChange={set("priceMin")} className="field-pill" />
          <input aria-label="Maximum price" type="number" min={0} placeholder="Max ₹" value={filters.priceMax ?? ""} onChange={set("priceMax")} className="field-pill" />
          <input aria-label="From date" type="date" value={filters.dateFrom ?? ""} onChange={set("dateFrom")} className="field-pill" />
          <input aria-label="To date" type="date" value={filters.dateTo ?? ""} onChange={set("dateTo")} className="field-pill" />
        </div>
      )}
    </form>
  );
}
