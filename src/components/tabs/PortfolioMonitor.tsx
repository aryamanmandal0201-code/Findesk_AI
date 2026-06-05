"use client";

import { useState } from "react";
import {
  LayoutGrid, TrendingUp, TrendingDown, AlertTriangle, CheckCircle,
  Clock, Plus, Eye, Filter, ArrowUpRight, BarChart3,
} from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  RadarChart, PolarGrid, PolarAngleAxis, Radar, ScatterChart, Scatter,
  ZAxis, ReferenceLine,
} from "recharts";

interface Borrower {
  id: string;
  name: string;
  sector: string;
  score: number;
  decision: "APPROVE" | "CONDITIONAL" | "REJECT" | "PENDING";
  requestedCr: number;
  recommendedCr: number;
  stage: "Research" | "Analysis" | "Committee" | "Approved" | "Disbursed" | "Monitoring";
  flagCount: number;
  dscr: number;
  gstMatch: number;
  lastUpdated: string;
  city: string;
  exposure: number; // % of portfolio
}

const PORTFOLIO: Borrower[] = [
  {
    id: "1", name: "Rathi Steels Pvt. Ltd.", sector: "Steel Mfg.", score: 68.2,
    decision: "CONDITIONAL", requestedCr: 15, recommendedCr: 12,
    stage: "Committee", flagCount: 4, dscr: 1.28, gstMatch: 80.3,
    lastUpdated: "Today", city: "Bhiwandi", exposure: 18.2,
  },
  {
    id: "2", name: "Moneyboxx Finance Ltd.", sector: "NBFC", score: 74.1,
    decision: "APPROVE", requestedCr: 25, recommendedCr: 25,
    stage: "Approved", flagCount: 1, dscr: 1.61, gstMatch: 95.2,
    lastUpdated: "Yesterday", city: "Delhi", exposure: 37.9,
  },
  {
    id: "3", name: "Shree Packaging Co.", sector: "Packaging", score: 54.3,
    decision: "REJECT", requestedCr: 8, recommendedCr: 0,
    stage: "Analysis", flagCount: 7, dscr: 0.91, gstMatch: 67.4,
    lastUpdated: "2 days ago", city: "Pune", exposure: 0,
  },
  {
    id: "4", name: "GreenTech Solar Pvt. Ltd.", sector: "Renewable Energy", score: 81.7,
    decision: "APPROVE", requestedCr: 40, recommendedCr: 40,
    stage: "Disbursed", flagCount: 0, dscr: 2.14, gstMatch: 98.1,
    lastUpdated: "1 week ago", city: "Surat", exposure: 60.7,
  },
  {
    id: "5", name: "Apex Textiles Ltd.", sector: "Textiles", score: 61.8,
    decision: "CONDITIONAL", requestedCr: 18, recommendedCr: 14,
    stage: "Monitoring", flagCount: 3, dscr: 1.34, gstMatch: 85.7,
    lastUpdated: "3 days ago", city: "Surat", exposure: 21.2,
  },
  {
    id: "6", name: "CityMart Retail Chain", sector: "Retail", score: 48.2,
    decision: "PENDING", requestedCr: 10, recommendedCr: 0,
    stage: "Research", flagCount: 2, dscr: 0, gstMatch: 0,
    lastUpdated: "Today", city: "Mumbai", exposure: 0,
  },
];

const SECTOR_RISK = [
  { sector: "Steel", risk: 72, exposure: 18 },
  { sector: "NBFC", risk: 45, exposure: 38 },
  { sector: "Packaging", risk: 81, exposure: 0 },
  { sector: "Renewable", risk: 28, exposure: 61 },
  { sector: "Textiles", risk: 65, exposure: 21 },
  { sector: "Retail", risk: 78, exposure: 0 },
];

const SCORE_DIST = [
  { range: "40–50", count: 1 }, { range: "50–60", count: 1 },
  { range: "60–70", count: 2 }, { range: "70–80", count: 1 },
  { range: "80–90", count: 1 },
];

const PORTFOLIO_RADAR = [
  { metric: "Avg Score", value: 64.7 },
  { metric: "DSCR Avg", value: 73 },
  { metric: "GST Match", value: 85 },
  { metric: "Collateral", value: 68 },
  { metric: "Governance", value: 55 },
];

const DECISION_COLOR: Record<string, string> = {
  APPROVE: "#00CC66",
  CONDITIONAL: "#FF9900",
  REJECT: "#FF3366",
  PENDING: "#888",
};

const STAGE_COLOR: Record<string, string> = {
  Research: "#888",
  Analysis: "#0033FF",
  Committee: "#FF9900",
  Approved: "#00CC66",
  Disbursed: "#6633FF",
  Monitoring: "#FF9900",
};

export default function PortfolioMonitor() {
  const [filterDecision, setFilterDecision] = useState<string>("ALL");
  const [sortBy, setSortBy] = useState<"score" | "exposure" | "flagCount">("score");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const totalSanctioned = PORTFOLIO.filter(b => ["Approved", "Disbursed", "Monitoring"].includes(b.stage)).reduce((s, b) => s + b.recommendedCr, 0);
  const totalPipeline = PORTFOLIO.filter(b => ["Research", "Analysis", "Committee"].includes(b.stage)).reduce((s, b) => s + b.requestedCr, 0);
  const avgScore = (PORTFOLIO.reduce((s, b) => s + b.score, 0) / PORTFOLIO.length).toFixed(1);
  const atRisk = PORTFOLIO.filter(b => b.score < 60 || b.flagCount >= 5).length;

  const filtered = PORTFOLIO
    .filter(b => filterDecision === "ALL" || b.decision === filterDecision)
    .sort((a, b) => sortBy === "score" ? b.score - a.score : sortBy === "exposure" ? b.exposure - a.exposure : b.flagCount - a.flagCount);

  const selected = PORTFOLIO.find(b => b.id === selectedId);

  return (
    <div className="animate-fadeInUp space-y-5">
      {/* Header */}
      <div className="p-4 flex items-center gap-3 flex-wrap" style={{ background: "white", border: "2px solid #111", boxShadow: "4px 4px 0px #111" }}>
        <div className="w-10 h-10 flex items-center justify-center flex-shrink-0" style={{ border: "2px solid #0033FF", background: "#E6F0FF" }}>
          <LayoutGrid size={20} color="#0033FF" />
        </div>
        <div className="flex-1 min-w-0">
          <h2 className="text-base font-bold text-[#111]">Portfolio Monitor</h2>
          <p className="text-[11px] text-[#888]">Multi-borrower pipeline · risk concentration · portfolio analytics</p>
        </div>
        <button
          className="flex items-center gap-2 px-3 py-2 text-[11px] font-bold cursor-pointer transition-all"
          style={{ background: "#0033FF", color: "white", border: "2px solid #0033FF", boxShadow: "3px 3px 0px #111" }}
          onMouseEnter={e => { e.currentTarget.style.transform = "translate(-1px,-1px)"; e.currentTarget.style.boxShadow = "4px 4px 0px #111"; }}
          onMouseLeave={e => { e.currentTarget.style.transform = ""; e.currentTarget.style.boxShadow = "3px 3px 0px #111"; }}
        >
          <Plus size={14} /> Add Borrower
        </button>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: "Total Sanctioned", value: `₹${totalSanctioned}Cr`, icon: CheckCircle, color: "#00CC66" },
          { label: "In Pipeline", value: `₹${totalPipeline}Cr`, icon: Clock, color: "#0033FF" },
          { label: "Avg Credit Score", value: avgScore, icon: BarChart3, color: "#6633FF" },
          { label: "At-Risk Cases", value: String(atRisk), icon: AlertTriangle, color: "#FF3366" },
        ].map(item => {
          const Icon = item.icon;
          return (
            <div key={item.label} className="p-4" style={{ background: "white", border: "2px solid #111", boxShadow: "2px 2px 0px #111" }}>
              <Icon size={14} color={item.color} className="mb-2" />
              <div className="text-[9px] text-[#888] font-mono uppercase">{item.label}</div>
              <div className="text-xl font-extrabold" style={{ color: item.color, fontFamily: "'JetBrains Mono', monospace" }}>{item.value}</div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Portfolio Table */}
        <div className="lg:col-span-2 space-y-3">
          {/* Filters */}
          <div className="flex items-center gap-2 flex-wrap">
            <Filter size={12} color="#888" />
            {["ALL", "APPROVE", "CONDITIONAL", "REJECT", "PENDING"].map(f => (
              <button
                key={f}
                onClick={() => setFilterDecision(f)}
                className="text-[9px] font-mono font-bold px-2.5 py-1 cursor-pointer transition-all uppercase"
                style={{
                  background: filterDecision === f ? (DECISION_COLOR[f] || "#111") : "white",
                  color: filterDecision === f ? "white" : "#888",
                  border: `2px solid ${DECISION_COLOR[f] || "#111"}`,
                }}
              >
                {f}
              </button>
            ))}
            <div className="ml-auto flex items-center gap-1">
              <span className="text-[9px] text-[#888] font-mono">Sort:</span>
              {(["score", "exposure", "flagCount"] as const).map(s => (
                <button
                  key={s}
                  onClick={() => setSortBy(s)}
                  className="text-[9px] font-mono px-2 py-1 cursor-pointer"
                  style={{ background: sortBy === s ? "#111" : "white", color: sortBy === s ? "white" : "#888", border: "1.5px solid #ddd" }}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Borrower Cards */}
          <div className="space-y-2">
            {filtered.map(b => (
              <div
                key={b.id}
                onClick={() => setSelectedId(selectedId === b.id ? null : b.id)}
                className="p-4 cursor-pointer transition-all"
                style={{
                  background: selectedId === b.id ? "#F0EEFF" : "white",
                  border: `2px solid ${selectedId === b.id ? "#6633FF" : "#111"}`,
                  boxShadow: selectedId === b.id ? "4px 4px 0px #6633FF" : "2px 2px 0px #111",
                }}
                onMouseEnter={e => { if (selectedId !== b.id) { (e.currentTarget as HTMLElement).style.transform = "translate(-1px,-1px)"; (e.currentTarget as HTMLElement).style.boxShadow = "3px 3px 0px #111"; } }}
                onMouseLeave={e => { if (selectedId !== b.id) { (e.currentTarget as HTMLElement).style.transform = ""; (e.currentTarget as HTMLElement).style.boxShadow = "2px 2px 0px #111"; } }}
              >
                <div className="flex items-start gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <span className="text-[12px] font-bold text-[#111]">{b.name}</span>
                      <span className="text-[8px] px-1.5 py-0.5 font-mono uppercase" style={{ background: STAGE_COLOR[b.stage] + "20", color: STAGE_COLOR[b.stage], border: `1px solid ${STAGE_COLOR[b.stage]}` }}>{b.stage}</span>
                      {b.flagCount >= 3 && <AlertTriangle size={11} color="#FF3366" />}
                    </div>
                    <div className="text-[10px] text-[#888]">{b.sector} · {b.city} · Updated {b.lastUpdated}</div>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <div className="text-xl font-extrabold font-mono" style={{ color: b.score >= 70 ? "#00CC66" : b.score >= 60 ? "#FF9900" : "#FF3366", fontFamily: "'JetBrains Mono', monospace" }}>{b.score}</div>
                    <div className="text-[8px] text-[#888] font-mono">/100</div>
                  </div>
                </div>
                <div className="flex items-center gap-3 mt-2 flex-wrap">
                  <div className="flex-1">
                    <div className="h-1.5 bg-[#F4F4F0] border border-[#ddd]">
                      <div className="h-full transition-all" style={{ width: `${b.score}%`, background: b.score >= 70 ? "#00CC66" : b.score >= 60 ? "#FF9900" : "#FF3366" }} />
                    </div>
                  </div>
                  <span className="text-[9px] font-mono font-bold" style={{ color: DECISION_COLOR[b.decision] }}>{b.decision}</span>
                  <span className="text-[9px] font-mono text-[#888]">₹{b.recommendedCr || b.requestedCr}Cr</span>
                  <span className="text-[9px] font-mono" style={{ color: b.flagCount >= 5 ? "#FF3366" : b.flagCount >= 3 ? "#FF9900" : "#888" }}>{b.flagCount} flags</span>
                </div>

                {/* Expanded detail */}
                {selectedId === b.id && (
                  <div className="mt-3 pt-3 border-t border-[#ddd] grid grid-cols-3 gap-2 animate-fadeInUp">
                    {[
                      { label: "DSCR", value: b.dscr > 0 ? `${b.dscr}x` : "N/A", good: b.dscr >= 1.25 },
                      { label: "GST Match", value: b.gstMatch > 0 ? `${b.gstMatch}%` : "N/A", good: b.gstMatch >= 90 },
                      { label: "Requested", value: `₹${b.requestedCr}Cr`, good: true },
                      { label: "Recommended", value: `₹${b.recommendedCr}Cr`, good: b.recommendedCr >= b.requestedCr },
                      { label: "Exposure", value: `${b.exposure}%`, good: b.exposure <= 30 },
                      { label: "Flags", value: String(b.flagCount), good: b.flagCount <= 2 },
                    ].map(item => (
                      <div key={item.label} className="p-2" style={{ background: "white", border: "1px solid #eee" }}>
                        <div className="text-[9px] text-[#888] font-mono uppercase">{item.label}</div>
                        <div className="text-[11px] font-bold" style={{ color: item.good ? "#00CC66" : "#FF3366" }}>{item.value}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Right Charts */}
        <div className="space-y-4">
          {/* Score distribution */}
          <div className="p-4" style={{ background: "white", border: "2px solid #0033FF", boxShadow: "4px 4px 0px #111" }}>
            <div className="text-[11px] font-bold text-[#111] mb-3 font-mono uppercase">Score Distribution</div>
            <ResponsiveContainer width="100%" height={120}>
              <BarChart data={SCORE_DIST} margin={{ top: 0, right: 0, left: -25, bottom: 0 }}>
                <XAxis dataKey="range" tick={{ fontSize: 9, fontFamily: "'JetBrains Mono', monospace", fill: "#888" }} />
                <YAxis tick={{ fontSize: 9, fontFamily: "'JetBrains Mono', monospace", fill: "#888" }} />
                <Tooltip contentStyle={{ border: "2px solid #111", background: "white", fontSize: 10, boxShadow: "2px 2px 0px #111" }} />
                <Bar dataKey="count" fill="#0033FF" fillOpacity={0.8} />
                <ReferenceLine x="60–70" stroke="#FF9900" strokeDasharray="3 3" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Sector Risk Exposure */}
          <div className="p-4" style={{ background: "white", border: "2px solid #111", boxShadow: "4px 4px 0px #111" }}>
            <div className="text-[11px] font-bold text-[#111] mb-3 font-mono uppercase">Sector Risk vs Exposure</div>
            <div className="space-y-2">
              {SECTOR_RISK.map(s => (
                <div key={s.sector} className="space-y-0.5">
                  <div className="flex justify-between text-[9px] text-[#555]">
                    <span>{s.sector}</span>
                    <span className="font-mono">{s.exposure}% exp · risk {s.risk}</span>
                  </div>
                  <div className="flex gap-1 h-2">
                    <div className="flex-1 bg-[#F4F4F0] border border-[#ddd]">
                      <div className="h-full" style={{ width: `${s.exposure}%`, background: "#0033FF", opacity: 0.7 }} />
                    </div>
                    <div className="flex-1 bg-[#F4F4F0] border border-[#ddd]">
                      <div className="h-full" style={{ width: `${s.risk}%`, background: s.risk > 70 ? "#FF3366" : s.risk > 50 ? "#FF9900" : "#00CC66", opacity: 0.7 }} />
                    </div>
                  </div>
                </div>
              ))}
              <div className="flex gap-3 mt-2">
                <div className="flex items-center gap-1"><div className="w-2.5 h-2 bg-[#0033FF] opacity-70" /><span className="text-[9px] text-[#888]">Exposure</span></div>
                <div className="flex items-center gap-1"><div className="w-2.5 h-2 bg-[#FF9900] opacity-70" /><span className="text-[9px] text-[#888]">Risk</span></div>
              </div>
            </div>
          </div>

          {/* Portfolio Radar */}
          <div className="p-4" style={{ background: "white", border: "2px solid #111", boxShadow: "2px 2px 0px #111" }}>
            <div className="text-[11px] font-bold text-[#111] mb-2 font-mono uppercase">Portfolio Health Radar</div>
            <ResponsiveContainer width="100%" height={160}>
              <RadarChart data={PORTFOLIO_RADAR}>
                <PolarGrid stroke="#eee" />
                <PolarAngleAxis dataKey="metric" tick={{ fontSize: 8, fontFamily: "'JetBrains Mono', monospace", fill: "#888" }} />
                <Radar name="Portfolio" dataKey="value" stroke="#0033FF" fill="#0033FF" fillOpacity={0.12} strokeWidth={2} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
