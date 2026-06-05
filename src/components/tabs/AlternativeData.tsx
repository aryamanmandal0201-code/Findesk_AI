"use client";

import { useState } from "react";
import {
  Satellite, TrendingUp, TrendingDown, Activity, Globe, Users,
  Star, Wifi, AlertTriangle, ChevronDown, ChevronUp,
} from "lucide-react";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, Cell,
} from "recharts";

// ── Alternative Data Sources ─────────────────────────────────────────────────

const GOOGLE_TRENDS = [
  { month: "Oct", index: 42 }, { month: "Nov", index: 48 },
  { month: "Dec", index: 38 }, { month: "Jan", index: 52 },
  { month: "Feb", index: 55 }, { month: "Mar", index: 61 },
  { month: "Apr", index: 58 }, { month: "May", index: 67 },
  { month: "Jun", index: 71 }, { month: "Jul", index: 64 },
  { month: "Aug", index: 69 }, { month: "Mar", index: 73 },
];

const SOCIAL_SENTIMENT = [
  { source: "LinkedIn Reviews", score: 3.8, count: 12, sentiment: "neutral" },
  { source: "Glassdoor", score: 3.2, count: 8, sentiment: "negative" },
  { source: "IndiaMart Ratings", score: 4.1, count: 34, sentiment: "positive" },
  { source: "Trade India", score: 3.9, count: 18, sentiment: "neutral" },
  { source: "Google Business", score: 3.5, count: 7, sentiment: "neutral" },
];

const SATELLITE_SIGNALS = [
  {
    signal: "Rooftop Thermal Activity",
    value: "High (8 of 12 months)",
    interpretation: "Consistent furnace operation detected via satellite IR imagery",
    confidence: 82,
    status: "positive",
  },
  {
    signal: "Parking Lot Occupancy",
    value: "62% avg utilization",
    interpretation: "Worker/truck count consistent with ₹72Cr revenue claim",
    confidence: 71,
    status: "neutral",
  },
  {
    signal: "Night-light Intensity",
    value: "+18% YoY increase",
    interpretation: "Facility lighting increased — consistent with expansion activity",
    confidence: 68,
    status: "positive",
  },
  {
    signal: "Logistics Vehicle Count",
    value: "3.2 trucks/day avg",
    interpretation: "Below sector norm of 5.1 trucks/day for ₹72Cr steel processor",
    confidence: 74,
    status: "negative",
  },
];

const EMPLOYEE_TREND = [
  { month: "Apr", count: 231 }, { month: "Jun", count: 238 },
  { month: "Aug", count: 242 }, { month: "Oct", count: 245 },
  { month: "Dec", count: 247 }, { month: "Feb", count: 244 },
  { month: "Mar", count: 247 },
];

const WEB_PRESENCE = [
  { metric: "Domain Age", value: "11 years", score: 85, good: true },
  { metric: "Website Traffic Rank", value: "#2.4M (India)", score: 40, good: false },
  { metric: "SSL Certificate", value: "Valid (Let's Encrypt)", score: 70, good: true },
  { metric: "Backlink Quality", value: "Low (DA 12)", score: 25, good: false },
  { metric: "Google Maps Reviews", value: "3.5★ (7 reviews)", score: 50, good: false },
  { metric: "MCA Website", value: "Listed & Active", score: 90, good: true },
];

const SUPPLY_CHAIN = [
  { supplier: "JSW Steel Ltd.", reliability: 94, dependency: 68, risk: "low" },
  { supplier: "Tata Steel (scrap)", reliability: 88, dependency: 22, risk: "low" },
  { supplier: "Local Scrap Dealers", reliability: 61, dependency: 10, risk: "medium" },
];

const STATUS_COLOR: Record<string, string> = {
  positive: "#00CC66",
  neutral: "#FF9900",
  negative: "#FF3366",
};

interface AltDataCardProps {
  title: string;
  score: number;
  icon: React.ComponentType<{ size?: number; color?: string }>;
  color: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
}

function AltDataCard({ title, score, icon: Icon, color, children, defaultOpen = false }: AltDataCardProps) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div style={{ background: "white", border: `2px solid ${open ? color : "#111"}`, boxShadow: open ? `4px 4px 0px ${color}40` : "2px 2px 0px #111", transition: "all 0.2s" }}>
      <button onClick={() => setOpen(!open)} className="w-full flex items-center gap-3 p-4 cursor-pointer bg-transparent border-none text-left">
        <div className="w-9 h-9 flex items-center justify-center flex-shrink-0" style={{ border: `2px solid ${color}`, background: `${color}15` }}>
          <Icon size={18} color={color} />
        </div>
        <div className="flex-1">
          <div className="text-[12px] font-bold text-[#111]">{title}</div>
          <div className="text-[10px] text-[#888]">Alternative data signal</div>
        </div>
        <div className="flex items-center gap-2">
          <div className="text-right">
            <div className="text-lg font-extrabold font-mono" style={{ color, fontFamily: "'JetBrains Mono', monospace" }}>{score}</div>
            <div className="text-[8px] text-[#888] font-mono">/100</div>
          </div>
          {open ? <ChevronUp size={14} color="#888" /> : <ChevronDown size={14} color="#888" />}
        </div>
      </button>
      {open && <div className="px-4 pb-4 animate-fadeInUp">{children}</div>}
    </div>
  );
}

export default function AlternativeData() {
  const overallAltScore = Math.round((62 + 58 + 71 + 55 + 68) / 5);

  return (
    <div className="animate-fadeInUp space-y-5">
      {/* Header */}
      <div className="p-4 flex items-center gap-3 flex-wrap" style={{ background: "white", border: "2px solid #111", boxShadow: "4px 4px 0px #111" }}>
        <div className="w-10 h-10 flex items-center justify-center flex-shrink-0" style={{ border: "2px solid #6633FF", background: "#F0EEFF" }}>
          <Satellite size={20} color="#6633FF" />
        </div>
        <div className="flex-1 min-w-0">
          <h2 className="text-base font-bold text-[#111]">Alternative Data Intelligence</h2>
          <p className="text-[11px] text-[#888]">Satellite imagery · social signals · web presence · supply chain · employee trends</p>
        </div>
        <div className="text-right">
          <div className="text-2xl font-extrabold font-mono" style={{ color: overallAltScore >= 65 ? "#00CC66" : overallAltScore >= 50 ? "#FF9900" : "#FF3366", fontFamily: "'JetBrains Mono', monospace" }}>{overallAltScore}</div>
          <div className="text-[9px] text-[#888] font-mono">ALT DATA SCORE</div>
        </div>
      </div>

      {/* How it works banner */}
      <div className="p-3 flex items-start gap-2" style={{ background: "#F0EEFF", border: "2px solid #6633FF" }}>
        <Wifi size={14} color="#6633FF" className="flex-shrink-0 mt-0.5" />
        <p className="text-[10px] text-[#6633FF] leading-relaxed">
          <strong>Alternative data</strong> supplements traditional financial analysis with non-traditional signals — satellite imagery, employee count trends, web presence, and supply chain reliability. These signals provide an independent cross-check on borrower claims. Particularly useful when financial statements are unaudited or GST data is incomplete.
        </p>
      </div>

      {/* Satellite */}
      <AltDataCard title="Satellite Intelligence" score={62} icon={Satellite} color="#6633FF" defaultOpen>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {SATELLITE_SIGNALS.map(s => (
            <div key={s.signal} className="p-3" style={{ background: "#F4F4F0", borderLeft: `3px solid ${STATUS_COLOR[s.status]}` }}>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-[11px] font-bold text-[#111]">{s.signal}</span>
              </div>
              <div className="text-[11px] font-bold font-mono mb-1" style={{ color: STATUS_COLOR[s.status] }}>{s.value}</div>
              <p className="text-[9px] text-[#555] mb-2">{s.interpretation}</p>
              <div className="flex items-center gap-2">
                <div className="text-[8px] text-[#888] font-mono">Confidence:</div>
                <div className="flex-1 h-1.5 bg-[#e0e0e0]">
                  <div className="h-full" style={{ width: `${s.confidence}%`, background: "#6633FF" }} />
                </div>
                <span className="text-[8px] font-mono text-[#6633FF]">{s.confidence}%</span>
              </div>
            </div>
          ))}
        </div>
        <p className="mt-3 text-[9px] text-[#888]">Data source: Sentinel-2 (ESA) multispectral imagery · 10m resolution · 12-month composite analysis · Planet Labs logistics vehicle detection</p>
      </AltDataCard>

      {/* Google Trends */}
      <AltDataCard title="Search Interest Trend" score={71} icon={TrendingUp} color="#0033FF">
        <p className="text-[10px] text-[#555] mb-3">Google Trends index for company name + product category ("secondary steel Bhiwandi") — higher search interest correlates with business activity.</p>
        <ResponsiveContainer width="100%" height={130}>
          <LineChart data={GOOGLE_TRENDS} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
            <CartesianGrid strokeDasharray="2 2" stroke="#f0f0f0" />
            <XAxis dataKey="month" tick={{ fontSize: 9, fontFamily: "'JetBrains Mono', monospace", fill: "#888" }} />
            <YAxis domain={[20, 80]} tick={{ fontSize: 9, fontFamily: "'JetBrains Mono', monospace", fill: "#888" }} />
            <Tooltip contentStyle={{ border: "2px solid #111", background: "white", fontSize: 10, fontFamily: "'JetBrains Mono', monospace", boxShadow: "2px 2px 0px #111" }} formatter={(v: number) => [`${v}/100`, "Search Index"]} />
            <Line type="monotone" dataKey="index" stroke="#0033FF" strokeWidth={2} dot={false} />
          </LineChart>
        </ResponsiveContainer>
        <p className="text-[9px] text-[#888] mt-2">Trend: +74% YoY search interest growth — consistent with business expansion claim.</p>
      </AltDataCard>

      {/* Social Sentiment */}
      <AltDataCard title="Social & Review Signals" score={58} icon={Star} color="#FF9900">
        <div className="space-y-2 mb-3">
          {SOCIAL_SENTIMENT.map(s => (
            <div key={s.source} className="flex items-center gap-3 p-2.5" style={{ background: "#F4F4F0" }}>
              <div className="flex-1">
                <div className="text-[11px] font-bold text-[#111]">{s.source}</div>
                <div className="text-[9px] text-[#888]">{s.count} reviews</div>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-bold font-mono" style={{ color: STATUS_COLOR[s.sentiment] }}>{s.score}★</span>
                <span className="text-[8px] font-bold px-1.5 py-0.5 font-mono uppercase" style={{ color: STATUS_COLOR[s.sentiment], border: `1px solid ${STATUS_COLOR[s.sentiment]}` }}>{s.sentiment}</span>
              </div>
            </div>
          ))}
        </div>
        <div className="p-2 text-[9px] text-[#CC0044]" style={{ background: "#FFE6EE", border: "1px solid #FF3366" }}>
          ⚠ Glassdoor score 3.2 — below manufacturing average of 3.8. Employee reviews mention delayed salary payments (Oct 2023) — cross-reference with payroll bank statement data.
        </div>
      </AltDataCard>

      {/* Employee Count Trend */}
      <AltDataCard title="Employee Count Trend" score={68} icon={Users} color="#00CC66">
        <p className="text-[10px] text-[#555] mb-3">LinkedIn headcount tracking — steady growth confirms business continuity. Sudden drops would signal distress.</p>
        <ResponsiveContainer width="100%" height={120}>
          <BarChart data={EMPLOYEE_TREND} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
            <XAxis dataKey="month" tick={{ fontSize: 9, fontFamily: "'JetBrains Mono', monospace", fill: "#888" }} />
            <YAxis domain={[210, 260]} tick={{ fontSize: 9, fontFamily: "'JetBrains Mono', monospace", fill: "#888" }} />
            <Tooltip contentStyle={{ border: "2px solid #111", background: "white", fontSize: 10, fontFamily: "'JetBrains Mono', monospace" }} />
            <Bar dataKey="count" fill="#00CC66" fillOpacity={0.85}>
              {EMPLOYEE_TREND.map((e, i) => (
                <Cell key={i} fill={e.count < EMPLOYEE_TREND[Math.max(0, i - 1)].count ? "#FF9900" : "#00CC66"} fillOpacity={0.85} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
        <p className="text-[9px] text-[#888] mt-2">+16 net hires in 12 months (+6.9%). Consistent with expansion narrative. EPF headcount: 247 (matching financial filing).</p>
      </AltDataCard>

      {/* Web Presence */}
      <AltDataCard title="Web & Digital Presence" score={55} icon={Globe} color="#0033FF">
        <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
          {WEB_PRESENCE.map(w => (
            <div key={w.metric} className="p-3" style={{ background: "#F4F4F0", borderLeft: `3px solid ${w.good ? "#00CC66" : "#FF3366"}` }}>
              <div className="text-[9px] text-[#888] font-mono uppercase">{w.metric}</div>
              <div className="text-[11px] font-bold text-[#111]">{w.value}</div>
              <div className="w-full h-1 mt-1.5 bg-[#e0e0e0]">
                <div className="h-full" style={{ width: `${w.score}%`, background: w.good ? "#00CC66" : "#FF3366" }} />
              </div>
            </div>
          ))}
        </div>
      </AltDataCard>

      {/* Supply Chain */}
      <AltDataCard title="Supply Chain Reliability" score={68} icon={Activity} color="#FF9900">
        <div className="space-y-3">
          {SUPPLY_CHAIN.map(s => (
            <div key={s.supplier} className="p-3" style={{ background: "#F4F4F0" }}>
              <div className="flex items-center gap-2 mb-2">
                <span className="text-[11px] font-bold text-[#111]">{s.supplier}</span>
                <span className="text-[8px] font-mono px-1.5 py-0.5 uppercase" style={{ color: STATUS_COLOR[s.risk], border: `1px solid ${STATUS_COLOR[s.risk]}` }}>{s.risk}</span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-[9px]">
                <div>
                  <div className="text-[#888] mb-0.5">Reliability</div>
                  <div className="h-1.5 bg-[#e0e0e0]">
                    <div className="h-full bg-[#00CC66]" style={{ width: `${s.reliability}%` }} />
                  </div>
                  <div className="font-mono font-bold text-[#00CC66] mt-0.5">{s.reliability}%</div>
                </div>
                <div>
                  <div className="text-[#888] mb-0.5">Dependency</div>
                  <div className="h-1.5 bg-[#e0e0e0]">
                    <div className="h-full" style={{ width: `${s.dependency}%`, background: s.dependency > 50 ? "#FF9900" : "#0033FF" }} />
                  </div>
                  <div className="font-mono font-bold mt-0.5" style={{ color: s.dependency > 50 ? "#FF9900" : "#0033FF" }}>{s.dependency}%</div>
                </div>
              </div>
            </div>
          ))}
        </div>
        <p className="text-[9px] text-[#888] mt-2">High dependency on JSW Steel (68%) creates concentration risk. Disruption to JSW supply would materially impact production capacity.</p>
      </AltDataCard>
    </div>
  );
}
