"use client";

import { useState, useEffect, useRef } from "react";
import { ChevronDown } from "lucide-react";

export interface DropdownOption {
  value: string;
  label: string;
  desc?: string;
}

export function Dropdown({
  value,
  options,
  onChange,
}: {
  value: string;
  options: DropdownOption[];
  onChange: (v: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const selected = options.find((o) => o.value === value);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(!open)}
        className={`w-full flex items-center justify-between bg-bg border rounded-lg px-3 py-2.5 text-left transition-all ${open ? "border-accent/40 ring-1 ring-accent/20" : "border-border hover:border-border-strong"}`}
      >
        <div className="min-w-0">
          <span className="text-xs font-medium text-text block truncate">{selected?.label ?? value}</span>
          {selected?.desc && <span className="text-[10px] text-text-muted block truncate">{selected.desc}</span>}
        </div>
        <ChevronDown size={12} strokeWidth={2.5} className={`shrink-0 ml-2 text-text-muted transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className="absolute z-50 mt-1 w-full bg-bg-dark border border-border rounded-xl shadow-xl shadow-black/40 py-1 max-h-64 overflow-y-auto animate-in">
          {options.map((opt) => (
            <button
              key={opt.value}
              onClick={() => { onChange(opt.value); setOpen(false); }}
              className={`w-full text-left px-3 py-2 transition-colors ${
                opt.value === value ? "bg-accent/10" : "hover:bg-bg-light"
              }`}
            >
              <span className={`text-xs font-medium block ${opt.value === value ? "text-accent" : "text-text"}`}>{opt.label}</span>
              {opt.desc && <span className="text-[10px] text-text-muted block">{opt.desc}</span>}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
