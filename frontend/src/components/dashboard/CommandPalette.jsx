import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { Search, FileText, Users, Boxes, ClipboardCheck, Sprout, Recycle, BarChart3, Handshake, Settings, UserCog, Shield, LayoutDashboard, ArrowRight, Command } from 'lucide-react';
import { navigationForRole } from './dashboard-navigation';

const NAV_ICONS = {
  LayoutDashboard, FileText, UsersRound: Users, Boxes, ClipboardCheck, Sprout, Recycle, BarChart3, Handshake, UserCog, Settings, Shield,
};

const staticEntries = [
  { label: 'Profile', to: '/dashboard/profile', group: 'Account', keywords: ['account', 'profile', 'me'] },
  { label: 'Notifications', to: '/dashboard/notifications', group: 'Account', keywords: ['notifications', 'alerts'] },
  { label: 'Settings', to: '/dashboard/settings', group: 'Account', keywords: ['settings', 'system', 'config'] },
  { label: 'Roles', to: '/dashboard/roles', group: 'Account', keywords: ['roles', 'permissions', 'access'] },
];

export default function CommandPalette({ open, onClose, userRole }) {
  const [query, setQuery] = useState('');
  const [activeIdx, setActiveIdx] = useState(0);
  const navigate = useNavigate();
  const inputRef = useRef(null);
  const listRef = useRef(null);

  const navItems = useMemo(() => {
    if (!userRole) return [];
    const groups = navigationForRole(userRole);
    return groups.flatMap((g) => g.items.map((item) => ({
      label: item.label,
      to: item.to,
      group: g.label,
      icon: item.icon?.displayName || item.icon?.name || null,
      keywords: [item.label.toLowerCase()],
    })));
  }, [userRole]);

  const allEntries = useMemo(() => [...navItems, ...staticEntries], [navItems]);

  const results = useMemo(() => {
    if (!query.trim()) return allEntries.slice(0, 10);
    const q = query.toLowerCase();
    return allEntries.filter((entry) =>
      entry.label.toLowerCase().includes(q) ||
      entry.group.toLowerCase().includes(q) ||
      entry.keywords?.some((k) => k.includes(q))
    );
  }, [query, allEntries]);

  useEffect(() => { setActiveIdx(0); }, [query]);

  useEffect(() => {
    if (!open) { setQuery(''); setActiveIdx(0); }
  }, [open]);

  useEffect(() => {
    if (open) requestAnimationFrame(() => inputRef.current?.focus());
  }, [open]);

  const runEntry = useCallback((entry) => {
    if (!entry?.to) return;
    navigate(entry.to);
    onClose();
  }, [navigate, onClose]);

  function handleKeyDown(e) {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIdx((i) => Math.min(i + 1, results.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIdx((i) => Math.max(i - 1, 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      runEntry(results[activeIdx]);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    }
  }

  useEffect(() => {
    if (!open) return;
    function handler(e) {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') { e.preventDefault(); onClose(); }
      if (e.key === 'Escape') { e.preventDefault(); onClose(); }
    }
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [open, onClose]);

  if (!open) return null;

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-start justify-center pt-[12vh]">
      <div className="fixed inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} aria-hidden="true" />
      <div className="relative z-10 w-full max-w-lg overflow-hidden rounded-xl border bg-background shadow-2xl" role="dialog" aria-label="Search dashboard">
        <div className="flex items-center gap-3 border-b px-4">
          <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Search pages, settings, actions..."
            className="h-12 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
          />
          <kbd className="pointer-events-none hidden select-none rounded border bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground sm:inline-block">ESC</kbd>
        </div>
        <ul ref={listRef} className="max-h-72 overflow-y-auto p-2" role="listbox">
          {results.length === 0 && (
            <li className="px-4 py-8 text-center text-sm text-muted-foreground">No results found.</li>
          )}
          {results.map((entry, idx) => {
            const Icon = NAV_ICONS[entry.icon] || null;
            return (
              <li key={entry.to} role="option" aria-selected={idx === activeIdx}>
                <button
                  type="button"
                  className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition-colors ${idx === activeIdx ? 'bg-accent text-accent-foreground' : 'text-foreground hover:bg-accent/50'}`}
                  onMouseEnter={() => setActiveIdx(idx)}
                  onClick={() => runEntry(entry)}
                >
                  {Icon && <Icon className="h-4 w-4 shrink-0 text-muted-foreground" />}
                  <div className="flex-1 min-w-0">
                    <span className="block truncate font-medium">{entry.label}</span>
                    <span className="block truncate text-xs text-muted-foreground">{entry.group}</span>
                  </div>
                  {idx === activeIdx && <ArrowRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />}
                </button>
              </li>
            );
          })}
        </ul>
        <div className="flex items-center gap-4 border-t px-4 py-2 text-[11px] text-muted-foreground">
          <span><kbd className="rounded border bg-muted px-1 py-0.5 font-medium">↑↓</kbd> navigate</span>
          <span><kbd className="rounded border bg-muted px-1 py-0.5 font-medium">↵</kbd> select</span>
          <span><kbd className="rounded border bg-muted px-1 py-0.5 font-medium">esc</kbd> close</span>
        </div>
      </div>
    </div>,
    document.body,
  );
}
