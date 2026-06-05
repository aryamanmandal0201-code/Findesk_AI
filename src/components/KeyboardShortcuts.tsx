"use client";

import { useEffect, useState, useCallback } from "react";
import { Keyboard, X } from "lucide-react";

interface Shortcut {
  key: string;
  label: string;
  description: string;
}

const SHORTCUTS: Shortcut[] = [
  { key: "1–9", label: "Navigate Tabs", description: "Jump to tab by number (1=Overview, 2=Analysis, etc.)" },
  { key: "R", label: "Research", description: "Go to Research Agent tab" },
  { key: "A", label: "Analysis", description: "Go to Five C Analysis tab" },
  { key: "C", label: "Committee", description: "Go to Credit Committee tab" },
  { key: "M", label: "CAM", description: "Go to CAM Output tab" },
  { key: "S", label: "Stress Test", description: "Go to What-If Simulator tab" },
  { key: "H", label: "Health Score", description: "Go to Financial Health Score tab" },
  { key: "E", label: "ESG", description: "Go to ESG Intelligence tab" },
  { key: "?", label: "Show Shortcuts", description: "Toggle this shortcuts panel" },
  { key: "Esc", label: "Close", description: "Close any open modal or panel" },
];

interface KeyboardShortcutsProps {
  onNavigate?: (tabIndex: number) => void;
  tabLabels?: string[];
}

export default function KeyboardShortcuts({ onNavigate, tabLabels = [] }: KeyboardShortcutsProps) {
  const [showModal, setShowModal] = useState(false);
  const [lastKey, setLastKey] = useState<string | null>(null);

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    // Don't capture shortcuts when typing in inputs
    const target = e.target as HTMLElement;
    if (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable) return;

    const key = e.key.toLowerCase();

    if (key === "?") {
      e.preventDefault();
      setShowModal(prev => !prev);
      return;
    }

    if (key === "escape") {
      setShowModal(false);
      return;
    }

    if (!showModal) {
      const tabShortcuts: Record<string, number> = {
        a: 1, // Analysis (Five C)
        r: 2, // Research
        c: 3, // Committee
        m: 8, // CAM
        s: 4, // Stress / What-If
        h: 11, // Health Score
        e: 13, // ESG
      };

      if (tabShortcuts[key] !== undefined && onNavigate) {
        e.preventDefault();
        setLastKey(key.toUpperCase());
        onNavigate(tabShortcuts[key]);
        setTimeout(() => setLastKey(null), 1000);
      }

      // Number keys 1–9
      if (/^[1-9]$/.test(key) && onNavigate) {
        e.preventDefault();
        onNavigate(parseInt(key) - 1);
        setLastKey(key);
        setTimeout(() => setLastKey(null), 1000);
      }
    }
  }, [showModal, onNavigate]);

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);

  return (
    <>
      {/* Floating keyboard indicator */}
      {lastKey && (
        <div
          className="fixed bottom-6 left-1/2 z-50 px-4 py-2 text-sm font-bold font-mono animate-fadeInUp"
          style={{
            transform: "translateX(-50%)",
            background: "#0033FF",
            color: "white",
            border: "2px solid #111",
            boxShadow: "4px 4px 0px #111",
          }}
        >
          ⌨ {lastKey}
        </div>
      )}

      {/* Shortcut hint in corner */}
      <button
        onClick={() => setShowModal(true)}
        className="fixed bottom-6 right-6 z-40 flex items-center gap-2 px-3 py-2 text-xs font-mono font-bold cursor-pointer transition-all"
        style={{
          background: "white",
          color: "#888",
          border: "2px solid #ddd",
          boxShadow: "2px 2px 0px #111",
        }}
        onMouseEnter={e => {
          e.currentTarget.style.borderColor = "#0033FF";
          e.currentTarget.style.color = "#0033FF";
          e.currentTarget.style.transform = "translate(-1px, -1px)";
          e.currentTarget.style.boxShadow = "3px 3px 0px #111";
        }}
        onMouseLeave={e => {
          e.currentTarget.style.borderColor = "#ddd";
          e.currentTarget.style.color = "#888";
          e.currentTarget.style.transform = "translate(0, 0)";
          e.currentTarget.style.boxShadow = "2px 2px 0px #111";
        }}
        title="Keyboard shortcuts (?)"
      >
        <Keyboard size={14} />
        <span className="hidden sm:inline">Shortcuts</span>
        <span className="opacity-50">?</span>
      </button>

      {/* Shortcuts Modal */}
      {showModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: "rgba(0,0,0,0.6)" }}
          onClick={(e) => { if (e.target === e.currentTarget) setShowModal(false); }}
        >
          <div
            className="w-full max-w-md animate-fadeInUp"
            style={{ background: "white", border: "2px solid #111", boxShadow: "8px 8px 0px #111" }}
          >
            <div className="flex items-center justify-between p-4" style={{ borderBottom: "2px solid #111" }}>
              <div className="flex items-center gap-2">
                <Keyboard size={18} color="#0033FF" />
                <span className="text-base font-bold text-[#111]">Keyboard Shortcuts</span>
              </div>
              <button
                onClick={() => setShowModal(false)}
                className="p-1 cursor-pointer bg-transparent border-none hover:opacity-60 transition-opacity"
              >
                <X size={18} color="#888" />
              </button>
            </div>
            <div className="p-4 space-y-2 max-h-96 overflow-y-auto">
              {SHORTCUTS.map(shortcut => (
                <div key={shortcut.key} className="flex items-center gap-3 p-2.5" style={{ background: "#F4F4F0" }}>
                  <kbd
                    className="px-2 py-1 text-[11px] font-bold font-mono min-w-[36px] text-center flex-shrink-0"
                    style={{
                      background: "white",
                      border: "2px solid #0033FF",
                      color: "#0033FF",
                      boxShadow: "2px 2px 0px #111",
                    }}
                  >
                    {shortcut.key}
                  </kbd>
                  <div className="flex-1 min-w-0">
                    <div className="text-[12px] font-bold text-[#111]">{shortcut.label}</div>
                    <div className="text-[10px] text-[#888]">{shortcut.description}</div>
                  </div>
                </div>
              ))}
            </div>
            <div className="p-3 text-center text-[10px] text-[#888] font-mono" style={{ borderTop: "1px solid #eee" }}>
              Press <kbd className="px-1.5 py-0.5 border border-[#ddd] text-[10px] font-mono">Esc</kbd> to close
            </div>
          </div>
        </div>
      )}
    </>
  );
}
