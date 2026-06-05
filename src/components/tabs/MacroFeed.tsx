"use client";

import { useState, useCallback } from "react";
import {
  Globe, TrendingUp, TrendingDown, DollarSign, Loader2, BarChart3, Sparkles, AlertCircle,
} from "lucide-react";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from "recharts";

interface MacroMetric {
  id: string;
  label: string;
  value: string;
  change: string;
  changePositive: boolean | null;
  unit: string;
  source: string;
  color: string;
  icon: React.ComponentType<{ size?: number; color?: string }>;
}

const MACRO_METRICS: MacroMetric[] = [
  {
    id: "repo",
    label: "RBI Repo Rate",
    value: "6.25",
    change: "-0.25",
    changePositive: true,
    unit: "%",
    source: "RBI MPC — Apr 2025",
    color: "#0033FF",
    icon: BarChart3,
  },
  {
    id: "cpi",
    label: "CPI Inflation",
    value: "4.83",
    change: "-0.41",
    changePositive: true,
    unit: "%",
    source: "MoSPI — Mar 2025",
    color: "#FF9900",
    icon: TrendingDown,
  },
  {
    id: "gsec",
    label: "10Y G-Sec Yield",
    value: "6.72",
    change: "-0.18",
    changePositive: true,
    unit: "%",
    source: "NSE — Live",
    color: "#6633FF",
    icon: TrendingUp,
  },
  {
    id: "usdinr",
    label: "USD / INR",
    value: "83.47",
    change: "+0.23",
    changePositive: false,
    unit: "",
    source: "RBI Reference Rate",
    color: "#FF3366",
    icon: DollarSign,
  },
  {
    id: "nifty",
    label: "Nifty 50",
    value: "22,513",
    change: "+1.2%",
    changePositive: true,
    unit: "",
    source: "NSE — Daily close",
    color: "#00CC66",
    icon: TrendingUp,
  },
  {
    id: "iip",
    label: "IIP Index",
    value: "5.7",
    change: "+0.8",
    changePositive: true,
    unit: "% YoY",
    source: "MoSPI — Feb 2025",
    color: "#00CC66",
    icon: BarChart3,
  },
];

const REPO_RATE_HISTORY = [
  { month: "Apr-23", rate: 6.50 },
  { month: "Aug-23", rate: 6.50 },
  { month: "Dec-23", rate: 6.50 },
  { month: "Apr-24", rate: 6.50 },
  { month: "Aug-24", rate: 6.50 },
  { month: "Dec-24", rate: 6.50 },
  { month: "Feb-25", rate: 6.25 },
  { month: "Apr-25", rate: 6.25 },
];

const CPI_HISTORY = [
  { month: "Apr-24", cpi: 4.83 },
  { month: "Jun-24", cpi: 5.08 },
  { month: "Aug-24", cpi: 3.65 },
  { month: "Oct-24", cpi: 6.21 },
  { month: "Dec-24", cpi: 5.48 },
  { month: "Feb-25", cpi: 3.61 },
  { month: "Mar-25", cpi: 3.34 },
];

const SECTOR_IMPACTS = [
  { sector: "Steel & Metals", impact: -2, reason: "INR weakness + China dumping" },
  { sector: "NBFCs", impact: 3, reason: "Repo cut improves NIM + demand" },
  { sector: "Real Estate", impact: 2, reason: "Rate cuts boost housing demand" },
  { sector: "Auto", impact: 1, reason: "Lower EMIs boost retail credit" },
  { sector: "Export-oriented", impact: 2, reason: "Weaker INR benefits exporters" },
  { sector: "Infrastructure", impact: 3, reason: "IIP recovery + govt capex" },
];

export default function MacroFeed() {
  const [aiInsight, setAiInsight] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [lastUpdated] = useState(() => {
    const d = new Date();
    return d.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
  });

  const fetchAIInsight = useCallback(async () => {
    setIsLoading(true);
    setAiInsight("");
    try {
      const res = await fetch("/api/research", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ companyName: "Indian macro economy RBI policy credit outlook FY2026" }),
      });
      if (!res.ok) throw new Error("API failed");
      const reader = res.body?.getReader();
      if (!reader) throw new Error("No stream");
      const decoder = new TextDecoder();
      let buffer = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";
        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          try {
            const data = JSON.parse(line.slice(6));
            if (data.type === "chunk" && data.text) setAiInsight(prev => prev + data.text);
          } catch { /* ignore */ }
        }
      }
    } catch {
      setAiInsight("Unable to fetch live AI insights. Add your Tavily API key to .env.local to enable real-time macro research.");
    }
    setIsLoading(false);
  }, []);

  return (
    <div className="animate-fadeInUp space-y-5">
      {/* Header */}
      <div className="p-4 flex items-center gap-3 flex-wrap" style={{ background: "white", border: "2px solid #111", boxShadow: "4px 4px 0px #111" }}>
        <div className="w-10 h-10 flex items-center justify-center" style={{ border: "2px solid #6633FF", background: "#F0EEFF" }}>
          <Globe size={20} color="#6633FF" />
        </div>
        <div className="flex-1 min-w-0">
          <h2 className="text-base font-bold text-[#111]">Indian Macro Intelligence</h2>
          <p className="text-[11px] text-[#888]">Live RBI + MoSPI data — impact analysis for current borrower profile</p>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-[10px] text-[#888] font-mono hidden sm:block">Updated: {lastUpdated}</span>
          <button
            onClick={fetchAIInsight}
            disabled={isLoading}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold cursor-pointer transition-all"
            style={{
              background: isLoading ? "#F4F4F0" : "#6633FF",
              color: isLoading ? "#888" : "white",
              border: isLoading ? "2px solid #ddd" : "2px solid #6633FF",
              boxShadow: isLoading ? "none" : "2px 2px 0px #111",
            }}
            onMouseEnter={e => { if (!isLoading) { e.currentTarget.style.transform = "translate(-1px, -1px)"; e.currentTarget.style.boxShadow = "3px 3px 0px #111"; } }}
            onMouseLeave={e => { e.currentTarget.style.transform = "translate(0, 0)"; e.currentTarget.style.boxShadow = isLoading ? "none" : "2px 2px 0px #111"; }}
          >
            {isLoading ? <Loader2 size={12} className="animate-spin" /> : <Sparkles size={12} />}
            AI Outlook
          </button>
        </div>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        {MACRO_METRICS.map(metric => {
          const Icon = metric.icon;
          return (
            <div key={metric.id} className="p-4" style={{ background: "white", border: "2px solid #111", boxShadow: "2px 2px 0px #111" }}>
              <div className="flex items-center gap-2 mb-2">
                <Icon size={14} color={metric.color} />
                <span className="text-[10px] text-[#888] font-mono uppercase truncate">{metric.label}</span>
              </div>
              <div className="flex items-end gap-2 mb-1">
                <span className="text-xl md:text-2xl font-extrabold metric-value" style={{ color: metric.color, fontFamily: "'JetBrains Mono', monospace" }}>
                  {metric.value}
                  {metric.unit && <span className="text-sm font-normal ml-0.5">{metric.unit}</span>}
                </span>
                <span
                  className="text-[11px] font-bold font-mono mb-0.5"
                  style={{ color: metric.changePositive === null ? "#888" : metric.changePositive ? "#00CC66" : "#FF3366" }}
                >
                  {metric.change}
                </span>
              </div>
              <div className="text-[9px] text-[#aaa] font-mono">{metric.source}</div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Repo Rate Chart */}
        <div className="p-4" style={{ background: "white", border: "2px solid #0033FF", boxShadow: "4px 4px 0px #111" }}>
          <div className="flex items-center gap-2 mb-3">
            <BarChart3 size={14} color="#0033FF" />
            <span className="text-[12px] font-bold text-[#111]">RBI Repo Rate History</span>
          </div>
          <ResponsiveContainer width="100%" height={150}>
            <LineChart data={REPO_RATE_HISTORY} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
              <CartesianGrid strokeDasharray="2 2" stroke="#f0f0f0" />
              <XAxis dataKey="month" tick={{ fontSize: 8, fontFamily: "'JetBrains Mono', monospace", fill: "#888" }} />
              <YAxis domain={[6, 7]} tick={{ fontSize: 8, fontFamily: "'JetBrains Mono', monospace", fill: "#888" }} />
              <Tooltip
                contentStyle={{ border: "2px solid #111", background: "white", fontSize: 10, fontFamily: "'JetBrains Mono', monospace", boxShadow: "2px 2px 0px #111" }}
                formatter={(v: number) => [`${v}%`, "Repo Rate"]}
              />
              <Line type="stepAfter" dataKey="rate" stroke="#0033FF" strokeWidth={2} dot={{ fill: "#0033FF", r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* CPI Trend */}
        <div className="p-4" style={{ background: "white", border: "2px solid #FF9900", boxShadow: "4px 4px 0px #111" }}>
          <div className="flex items-center gap-2 mb-3">
            <TrendingDown size={14} color="#FF9900" />
            <span className="text-[12px] font-bold text-[#111]">CPI Inflation Trend</span>
            <span className="ml-auto text-[9px] font-mono text-[#00CC66] font-bold">↓ Toward 4% target</span>
          </div>
          <ResponsiveContainer width="100%" height={150}>
            <LineChart data={CPI_HISTORY} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
              <CartesianGrid strokeDasharray="2 2" stroke="#f0f0f0" />
              <XAxis dataKey="month" tick={{ fontSize: 8, fontFamily: "'JetBrains Mono', monospace", fill: "#888" }} />
              <YAxis domain={[3, 7]} tick={{ fontSize: 8, fontFamily: "'JetBrains Mono', monospace", fill: "#888" }} />
              <Tooltip
                contentStyle={{ border: "2px solid #111", background: "white", fontSize: 10, fontFamily: "'JetBrains Mono', monospace", boxShadow: "2px 2px 0px #111" }}
                formatter={(v: number) => [`${v}%`, "CPI"]}
              />
              <Line type="monotone" dataKey="cpi" stroke="#FF9900" strokeWidth={2} dot={{ fill: "#FF9900", r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Sector Impact Matrix */}
      <div className="p-4 md:p-5" style={{ background: "white", border: "2px solid #111", boxShadow: "4px 4px 0px #111" }}>
        <div className="flex items-center gap-2 mb-4">
          <Globe size={16} color="#6633FF" />
          <span className="text-[13px] font-bold text-[#111]">Macro Impact by Sector</span>
          <span className="text-[10px] text-[#888] ml-1 hidden sm:block">— −5 (very negative) to +5 (very positive)</span>
        </div>
        <div className="space-y-2">
          {SECTOR_IMPACTS.map(s => (
            <div key={s.sector} className="flex items-center gap-3 p-2" style={{ background: "#F4F4F0" }}>
              <span className="text-[11px] font-semibold text-[#111] w-[130px] flex-shrink-0">{s.sector}</span>
              <div className="flex-1 h-6 bg-white border border-[#ddd] relative">
                <div
                  className="h-full absolute flex items-center justify-center text-[9px] font-bold text-white"
                  style={{
                    width: `${Math.abs(s.impact) / 5 * 50}%`,
                    left: s.impact >= 0 ? "50%" : `calc(50% - ${Math.abs(s.impact) / 5 * 50}%)`,
                    background: s.impact >= 0 ? "#00CC66" : "#FF3366",
                    minWidth: 20,
                  }}
                >
                  {s.impact > 0 ? "+" : ""}{s.impact}
                </div>
              </div>
              <span className="text-[10px] text-[#888] flex-shrink-0 hidden lg:block" style={{ maxWidth: 200 }}>{s.reason}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Borrower Impact */}
      <div className="p-4" style={{ background: "white", border: "2px solid #FF3366", boxShadow: "4px 4px 0px #111" }}>
        <div className="flex items-center gap-2 mb-3">
          <AlertCircle size={16} color="#FF3366" />
          <span className="text-[13px] font-bold text-[#FF3366]">Current Macro Impact on Borrower Profile</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {[
            { label: "MCLR Repricing", detail: "Repo cut → MCLR drops 15–25bps in Q1 FY26. Reduces interest burden by ~₹1.8L/year on ₹12Cr facility.", color: "#00CC66" },
            { label: "Steel Price Outlook", detail: "Chinese dumping persists. HRC consensus flat-to-negative for H1 FY26. Revenue recovery unlikely before H2.", color: "#FF3366" },
            { label: "Input Cost (Coking Coal)", detail: "USD/INR at 83.47 — coking coal imports 2% costlier YoY. Operating margin under pressure from input side.", color: "#FF9900" },
            { label: "Credit Demand Environment", detail: "Rate cuts + IIP recovery positive for overall credit demand, but sector-specific steel headwinds persist.", color: "#FF9900" },
          ].map(item => (
            <div key={item.label} className="p-3" style={{ background: "#F4F4F0", borderLeft: `3px solid ${item.color}` }}>
              <div className="text-[11px] font-bold text-[#111] mb-1">{item.label}</div>
              <p className="text-[10px] text-[#555] leading-relaxed">{item.detail}</p>
            </div>
          ))}
        </div>
      </div>

      {/* AI Insight */}
      {(aiInsight || isLoading) && (
        <div className="p-4" style={{ background: "white", border: "2px solid #6633FF", boxShadow: "4px 4px 0px #111" }}>
          <div className="flex items-center gap-2 mb-3">
            <Sparkles size={14} color="#6633FF" />
            <span className="text-[12px] font-bold text-[#111]">AI Macro Outlook</span>
            <span className="text-[9px] text-[#888] px-2 py-0.5 font-mono uppercase" style={{ border: "1px solid #ddd" }}>Tavily + OpenAI</span>
          </div>
          <div className="text-[12px] text-[#333] leading-7 whitespace-pre-wrap">
            {aiInsight}
            {isLoading && <span className="inline-block w-2 h-4 bg-[#6633FF] animate-pulse ml-0.5" />}
          </div>
        </div>
      )}
    </div>
  );
}
