"use client";

import { useState } from "react";
import { Heart, TrendingUp, ShieldCheck, PiggyBank, BarChart3, Target, Info } from "lucide-react";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  RadarChart, PolarGrid, PolarAngleAxis, Radar,
} from "recharts";
import { useAnalysis } from "@/lib/AnalysisContext";

const SCORE_HISTORY = [
  { month: "Oct", score: 61 },
  { month: "Nov", score: 58 },
  { month: "Dec", score: 63 },
  { month: "Jan", score: 65 },
  { month: "Feb", score: 67 },
  { month: "Mar", score: 68 },
];

const RADAR_DATA = [
  { dimension: "Emergency Fund", score: 55 },
  { dimension: "Debt-Income", score: 72 },
  { dimension: "Savings Rate", score: 80 },
  { dimension: "Diversification", score: 60 },
  { dimension: "Budget", score: 75 },
];

interface Dimension {
  label: string;
  score: number;
  weight: number;
  icon: React.ComponentType<{ size?: number; color?: string }>;
  color: string;
  description: string;
  detail: string;
  recommendation: string;
}

const BASE_DIMENSIONS: Dimension[] = [
  {
    label: "Emergency Fund",
    score: 55,
    weight: 20,
    icon: ShieldCheck,
    color: "#FF9900",
    description: "Months of expenses covered",
    detail: "2.8 months covered — target is 6 months",
    recommendation: "Build emergency fund to ₹3.6L (6× monthly expenses of ₹60K)",
  },
  {
    label: "Debt-to-Income",
    score: 72,
    weight: 20,
    icon: TrendingUp,
    color: "#00CC66",
    description: "Debt payments vs income",
    detail: "28% DTI — within acceptable range (<36%)",
    recommendation: "Maintain DTI below 30% by avoiding new debt obligations",
  },
  {
    label: "Savings Rate",
    score: 80,
    weight: 20,
    icon: PiggyBank,
    color: "#0033FF",
    description: "% of income being saved",
    detail: "24% savings rate — above industry benchmark of 20%",
    recommendation: "Excellent. Consider directing surplus to ELSS, NPS or liquid mutual funds",
  },
  {
    label: "Diversification",
    score: 60,
    weight: 20,
    icon: BarChart3,
    color: "#6633FF",
    description: "Portfolio spread across asset classes",
    detail: "78% equity concentration — under-diversified",
    recommendation: "Add ₹50K to debt mutual funds or FDs to reduce equity concentration to <65%",
  },
  {
    label: "Budget Adherence",
    score: 75,
    weight: 20,
    icon: Target,
    color: "#FF3366",
    description: "Categories within monthly budget",
    detail: "4 of 6 categories within budget this month",
    recommendation: "Review dining (134% of budget) and entertainment (118%) — set stricter sub-limits",
  },
];

function getScoreLabel(score: number): { label: string; color: string } {
  if (score >= 80) return { label: "Excellent", color: "#00CC66" };
  if (score >= 70) return { label: "Good", color: "#0033FF" };
  if (score >= 60) return { label: "Fair", color: "#FF9900" };
  return { label: "Needs Work", color: "#FF3366" };
}

function AnimatedGauge({ score }: { score: number }) {
  const { color } = getScoreLabel(score);
  const radius = 70;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  return (
    <div className="relative flex items-center justify-center" style={{ width: 180, height: 180 }}>
      <svg width="180" height="180" viewBox="0 0 180 180" style={{ transform: "rotate(-90deg)" }}>
        <circle cx="90" cy="90" r={radius} fill="none" stroke="#eee" strokeWidth="14" />
        <circle
          cx="90"
          cy="90"
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth="14"
          strokeLinecap="square"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          style={{ transition: "stroke-dashoffset 1s ease, stroke 0.5s ease" }}
        />
      </svg>
      <div className="absolute text-center">
        <div className="text-4xl font-extrabold metric-value" style={{ color, fontFamily: "'JetBrains Mono', monospace" }}>
          {score}
        </div>
        <div className="text-[10px] text-[#888] uppercase font-mono tracking-widest">/ 100</div>
      </div>
    </div>
  );
}

function DimensionBar({ dim, expanded, onClick }: { dim: Dimension; expanded: boolean; onClick: () => void }) {
  const Icon = dim.icon;
  return (
    <div
      onClick={onClick}
      className="cursor-pointer transition-all"
      style={{
        background: "white",
        border: `2px solid ${expanded ? dim.color : "#111"}`,
        boxShadow: expanded ? `4px 4px 0px ${dim.color}` : "2px 2px 0px #111",
      }}
    >
      <div className="p-4 flex items-center gap-3">
        <div
          className="w-9 h-9 flex items-center justify-center flex-shrink-0"
          style={{ background: `${dim.color}15`, border: `1px solid ${dim.color}` }}
        >
          <Icon size={18} color={dim.color} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex justify-between items-center mb-1.5">
            <span className="text-[13px] font-semibold text-[#111]">{dim.label}</span>
            <span className="text-[13px] font-bold metric-value" style={{ color: dim.color, fontFamily: "'JetBrains Mono', monospace" }}>
              {dim.score}/100
            </span>
          </div>
          <div className="w-full h-2 bg-[#F4F4F0] border border-[#ddd]">
            <div
              className="h-full transition-all duration-700"
              style={{ width: `${dim.score}%`, background: dim.color }}
            />
          </div>
          <div className="text-[10px] text-[#888] mt-1">{dim.description}</div>
        </div>
      </div>
      {expanded && (
        <div className="px-4 pb-4 animate-fadeInUp">
          <div className="p-3 mb-2" style={{ background: "#F4F4F0", borderLeft: `3px solid ${dim.color}` }}>
            <p className="text-[11px] text-[#555]">{dim.detail}</p>
          </div>
          <div className="flex items-start gap-2 p-3" style={{ background: "white", border: `1px solid ${dim.color}` }}>
            <Info size={12} color={dim.color} className="mt-0.5 flex-shrink-0" />
            <p className="text-[11px] text-[#333] font-medium">{dim.recommendation}</p>
          </div>
        </div>
      )}
    </div>
  );
}

export default function HealthScore() {
  const [expandedDim, setExpandedDim] = useState<string | null>(null);
  const { analysis } = useAnalysis();

  const adjustFactor = analysis?.compositeScore ? analysis.compositeScore / 68 : 1;

  const dimensions = BASE_DIMENSIONS.map(d => ({
    ...d,
    score: Math.min(100, Math.round(d.score * adjustFactor)),
  }));

  const totalScore = Math.round(
    dimensions.reduce((sum, d) => sum + (d.score * d.weight) / 100, 0)
  );
  const { label: scoreLabel, color: scoreColor } = getScoreLabel(totalScore);

  const topRecommendations = [...dimensions]
    .sort((a, b) => a.score - b.score)
    .slice(0, 3)
    .map(d => ({ label: d.label, rec: d.recommendation, color: d.color }));

  return (
    <div className="animate-fadeInUp space-y-5">
      {/* Header */}
      <div className="p-4 flex items-center gap-3 flex-wrap" style={{ background: "white", border: "2px solid #111", boxShadow: "4px 4px 0px #111" }}>
        <div className="w-10 h-10 flex items-center justify-center" style={{ border: "2px solid #00CC66", background: "#E6FFF0" }}>
          <Heart size={20} color="#00CC66" />
        </div>
        <div className="flex-1 min-w-0">
          <h2 className="text-base font-bold text-[#111]">Financial Health Score</h2>
          <p className="text-[11px] text-[#888]">Composite 0–100 score across 5 financial dimensions — updated monthly</p>
        </div>
        <div className="ml-auto text-right">
          <span className="text-[10px] font-mono text-[#888] uppercase">Last updated</span>
          <div className="text-[11px] font-bold text-[#111]">{new Date().toLocaleDateString("en-IN", { month: "short", day: "numeric", year: "numeric" })}</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Left: Score + Radar */}
        <div className="space-y-4">
          <div className="p-5 flex flex-col items-center" style={{ background: "white", border: "2px solid #111", boxShadow: "4px 4px 0px #111" }}>
            <div className="text-[10px] text-[#888] font-mono uppercase tracking-widest mb-3">COMPOSITE HEALTH SCORE</div>
            <AnimatedGauge score={totalScore} />
            <div
              className="mt-3 px-4 py-1.5 text-sm font-bold font-mono uppercase"
              style={{ color: scoreColor, border: `2px solid ${scoreColor}` }}
            >
              {scoreLabel}
            </div>
            <p className="text-[11px] text-[#888] text-center mt-3">
              Your financial health is <strong style={{ color: scoreColor }}>{scoreLabel.toLowerCase()}</strong>.
              {totalScore < 70 && " Focus on the recommendations below to improve."}
            </p>
          </div>

          {/* Radar */}
          <div className="p-4" style={{ background: "white", border: "2px solid #111", boxShadow: "4px 4px 0px #111" }}>
            <div className="text-[11px] font-bold text-[#111] mb-3 font-mono uppercase">DIMENSION RADAR</div>
            <ResponsiveContainer width="100%" height={200}>
              <RadarChart data={RADAR_DATA}>
                <PolarGrid stroke="#ddd" />
                <PolarAngleAxis dataKey="dimension" tick={{ fontSize: 9, fill: "#888", fontFamily: "'JetBrains Mono', monospace" }} />
                <Radar name="Score" dataKey="score" stroke="#0033FF" fill="#0033FF" fillOpacity={0.15} strokeWidth={2} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right: Trend + Dimensions */}
        <div className="lg:col-span-2 space-y-4">
          {/* Score Trend */}
          <div className="p-4" style={{ background: "white", border: "2px solid #0033FF", boxShadow: "4px 4px 0px #111" }}>
            <div className="flex items-center gap-2 mb-3">
              <TrendingUp size={16} color="#0033FF" />
              <span className="text-[13px] font-bold text-[#111]">Score Trend — Last 6 Months</span>
              <span className="ml-auto text-[10px] text-[#00CC66] font-mono font-bold">+7 pts ↑</span>
            </div>
            <ResponsiveContainer width="100%" height={120}>
              <AreaChart data={SCORE_HISTORY} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="2 2" stroke="#f0f0f0" />
                <XAxis dataKey="month" tick={{ fontSize: 9, fontFamily: "'JetBrains Mono', monospace", fill: "#888" }} />
                <YAxis domain={[50, 85]} tick={{ fontSize: 9, fontFamily: "'JetBrains Mono', monospace", fill: "#888" }} />
                <Tooltip
                  contentStyle={{ border: "2px solid #111", background: "white", fontSize: 11, fontFamily: "'JetBrains Mono', monospace", boxShadow: "2px 2px 0px #111" }}
                  formatter={(v: number) => [`${v}/100`, "Health Score"]}
                />
                <Area type="monotone" dataKey="score" stroke="#0033FF" fill="#0033FF" fillOpacity={0.1} strokeWidth={2} dot={{ fill: "#0033FF", r: 3 }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Dimension Bars */}
          <div className="space-y-2">
            <div className="text-[11px] font-bold text-[#111] font-mono uppercase px-1">DIMENSION BREAKDOWN — Click to expand</div>
            {dimensions.map(dim => (
              <DimensionBar
                key={dim.label}
                dim={dim}
                expanded={expandedDim === dim.label}
                onClick={() => setExpandedDim(expandedDim === dim.label ? null : dim.label)}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Top 3 Recommendations */}
      <div className="p-4 md:p-5" style={{ background: "white", border: "2px solid #6633FF", boxShadow: "4px 4px 0px #111" }}>
        <div className="flex items-center gap-2 mb-4">
          <Target size={16} color="#6633FF" />
          <span className="text-[13px] font-bold text-[#111]">Top 3 Actions to Improve Your Score</span>
          <span className="ml-auto text-[9px] font-mono px-2 py-1 uppercase" style={{ border: "1px solid #6633FF", color: "#6633FF" }}>AI-generated</span>
        </div>
        <div className="space-y-3">
          {topRecommendations.map((rec, i) => (
            <div key={rec.label} className="flex items-start gap-3 p-3" style={{ background: "#F4F4F0", borderLeft: `3px solid ${rec.color}` }}>
              <div
                className="w-6 h-6 flex items-center justify-center text-[11px] font-bold flex-shrink-0"
                style={{ background: rec.color, color: "white" }}
              >
                {i + 1}
              </div>
              <div>
                <div className="text-[12px] font-bold text-[#111] mb-0.5">{rec.label}</div>
                <p className="text-[11px] text-[#555] leading-relaxed">{rec.rec}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Methodology */}
      <div className="p-4 text-xs text-[#555] leading-relaxed" style={{ background: "#F4F4F0", border: "2px solid #111", boxShadow: "2px 2px 0px #111" }}>
        <strong className="text-[#111]">Scoring Methodology:</strong> Each of the 5 dimensions is scored 0–100 and weighted equally (20% each).
        Emergency Fund = liquid savings ÷ (6× monthly expenses). Debt-to-Income = 1 − (debt payments ÷ income).
        Savings Rate = savings ÷ income, capped at 30%. Diversification = Herfindahl index of asset allocation.
        Budget Adherence = categories within limit ÷ total categories. Scores update monthly from transaction data.
      </div>
    </div>
  );
}
