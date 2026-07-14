import { Search, X } from 'lucide-react';
import { Input } from './input';
import { Button } from './button';

export function SearchInput({ value, onChange, placeholder = 'Search…' }) {
  return <div className="relative min-w-0 flex-1 sm:max-w-xs"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"/><Input className="pl-9" value={value} onChange={(e)=>onChange(e.target.value)} placeholder={placeholder} aria-label={placeholder}/></div>;
}
export function FilterDropdown({ label, value, onChange, options }) {
  return <select aria-label={label} value={value} onChange={(e)=>onChange(e.target.value)} className="h-10 rounded-md border border-input bg-background px-3 text-sm"><option value="">All {label}</option>{options.map((o)=><option key={o.value} value={o.value}>{o.label}</option>)}</select>;
}
export function DataTableToolbar({ search, onSearchChange, searchPlaceholder, filters=[], onClear }) {
  const active=Boolean(search)||filters.some((f)=>Boolean(f.value));
  return <div className="flex flex-col gap-2 pb-4 sm:flex-row sm:flex-wrap">
    <SearchInput value={search} onChange={onSearchChange} placeholder={searchPlaceholder}/>
    {filters.map((filter)=><FilterDropdown key={filter.label} {...filter}/>)}
    {active&&<Button variant="ghost" onClick={onClear}><X className="mr-2 h-4 w-4"/>Clear filters</Button>}
  </div>;
}
