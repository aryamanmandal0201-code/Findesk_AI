"use client";

import { useState } from "react";
import { Leaf, Users, ShieldCheck, Award, ChevronDown, ChevronUp, AlertTriangle, CheckCircle } from "lucide-react";
import { RadarChart, PolarGrid, PolarAngleAxis, Radar, ResponsiveContainer } from "recharts";
import { useAnalysis } from "@/lib/AnalysisContext";

interface ESGFactor {
  name: string;
  value: string;
  status: "pass" | "flag" | "warn";
  detail: string;
}

interface ESGDimension {
  key: "environment" | "social" | "governance";
  label: string;
  icon: React.ComponentType<{ size?: number; color?: string }>;
  color: string;
  score: number;
  grade: string;
  factors: ESGFactor[];
}

const STEEL_DIMENSIONS: ESGDimension[] = [
  {
    key: "environment",
    label: "Environment",
    icon: Leaf,
    color: "#00CC66",
    score: 48,
    grade: "C+",
    factors: [
      { name: "Pollution Control Board", value: "Valid CTE/CTO", status: "pass", detail: "Maharashtra PCB consent to operate current and valid (exp. Mar-2026)" },
      { name: "Carbon Intensity", value: "2.1 tCO₂/t steel", status: "flag", detail: "Above global average of 1.85 tCO₂/t. No net-zero roadmap disclosed. Induction furnace is lower-emission than BF/BOF but EAF transition not planned." },
      { name: "Water Recycling", value: "62% recycled", status: "warn", detail: "Below MIDC norm of 70%. Water-intensive quench process. Improvement plan not submitted." },
      { name: "Environmental Violations", value: "None on record", status: "pass", detail: "No MoEF/SPCB violation notices in last 5 years per public disclosure search." },
      { name: "Green Financing Eligibility", value: "Not eligible", status: "flag", detail: "Scope 1 emissions above SEBI BRSR 'green' threshold. Not eligible for green bond financing at current emission levels." },
    ],
  },
  {
    key: "social",
    label: "Social",
    icon: Users,
    color: "#0033FF",
    score: 65,
    grade: "B-",
    factors: [
      { name: "Workforce Headcount", value: "247 employees", status: "pass", detail: "Full-time employees with EPF/ESIC compliance per FY24 annual filing." },
      { name: "Labour Compliance", value: "Compliant", status: "pass", detail: "No pending labour court cases. PF deposited within due dates for last 12 months." },
      { name: "Safety Record", value: "2 LTIs (FY24)", status: "warn", detail: "Two Lost Time Injuries at Bhiwandi facility. LTIFR of 0.81 (industry median: 0.65). Minor incidents." },
      { name: "Gender Diversity", value: "8% women", status: "flag", detail: "Well below manufacturing sector average of 22%. No D&I policy disclosed." },
      { name: "Community Impact", value: "MIDC zone", status: "pass", detail: "Operations within industrial zone — no direct community displacement. CSR spend: ₹2.1L (FY24), minimal but compliant for SME." },
    ],
  },
  {
    key: "governance",
    label: "Governance",
    icon: ShieldCheck,
    color: "#6633FF",
    score: 72,
    grade: "B",
    factors: [
      { name: "MCA Compliance", value: "Timely — 5 years", status: "pass", detail: "All annual returns (AOC-4, MGT-7) filed within due dates. No penalties or director disqualifications." },
      { name: "Audit Quality", value: "B.R. Agarwal & Co.", status: "warn", detail: "Tier-3 CA firm for a ₹72Cr revenue company. Recommend upgrading to Tier-1 for facilities >₹10Cr." },
      { name: "Board Composition", value: "3 directors (2 promoter)", status: "flag", detail: "No independent director. 67% promoter-controlled board. No audit or risk committee." },
      { name: "Related Party Transactions", value: "₹4.2Cr (FY24)", status: "warn", detail: "₹4.2Cr RPT with Rathi Trading Co. (promoter family entity). Disclosed but not arm's length tested." },
      { name: "Succession Planning", value: "None disclosed", status: "flag", detail: "Key-man risk: Rajesh Rathi controls 90% of critical relationships. No succession plan designated." },
    ],
  },
];

const RADAR_DATA = [
  { dimension: "Environment", score: 48 },
  { dimension: "Social", score: 65 },
  { dimension: "Governance", score: 72 },
];

const BRSR_PRINCIPLES = [
  { label: "P1: Ethics & Transparency", status: "pass", detail: "No corruption cases. MCA clean." },
  { label: "P2: Product Sustainability", status: "warn", detail: "No product sustainability report filed." },
  { label: "P3: Employee Wellbeing", status: "warn", detail: "Safety incidents above median. Diversity gap." },
  { label: "P4: Stakeholder Engagement", status: "pass", detail: "Regular supplier payments. No disputes." },
  { label: "P5: Human Rights", status: "pass", detail: "No child/forced labour complaints on record." },
  { label: "P6: Environment", status: "flag", detail: "Emissions reporting incomplete. CTE valid." },
  { label: "P7: Policy Advocacy", status: "pass", detail: "No anti-competitive conduct." },
  { label: "P8: Inclusive Growth", status: "warn", detail: "CSR spend below 2% recommendation for size." },
  { label: "P9: Consumer Value", status: "pass", detail: "No product recall or consumer complaints." },
];

function StatusIcon({ status, size = 14 }: { status: string; size?: number }) {
  if (status === "pass") return <CheckCircle size={size} color="#00CC66" className="mt-0.5 flex-shrink-0" />;
  if (status === "flag") return <AlertTriangle size={size} color="#FF3366" className="mt-0.5 flex-shrink-0" />;
  return <AlertTriangle size={size} color="#FF9900" className="mt-0.5 flex-shrink-0" />;
}

function DimensionCard({ dim, expanded, onToggle }: { dim: ESGDimension; expanded: boolean; onToggle: () => void }) {
  const Icon = dim.icon;
  return (
    <div style={{ background: "white", border: `2px solid ${expanded ? dim.color : "#111"}`, boxShadow: expanded ? `4px 4px 0px ${dim.color}` : "2px 2px 0px #111" }}>
      <button
        onClick={onToggle}
        className="w-full text-left p-4 cursor-pointer bg-transparent border-none flex items-center gap-3"
      >
        <div
          className="w-10 h-10 flex items-center justify-center flex-shrink-0"
          style={{ background: `${dim.color}15`, border: `2px solid ${dim.color}` }}
        >
          <Icon size={20} color={dim.color} />
        </div>
        <div className="flex-1">
          <div className="text-sm font-bold text-[#111]">{dim.label}</div>
          <div className="text-[10px] text-[#888]">{dim.factors.length} factors assessed</div>
        </div>
        <div className="text-right mr-2">
          <div className="text-2xl font-extrabold metric-value" style={{ color: dim.color, fontFamily: "'JetBrains Mono', monospace" }}>{dim.score}</div>
          <div className="text-[10px] text-[#888] font-mono">/100 · {dim.grade}</div>
        </div>
        {expanded ? <ChevronUp size={16} color="#888" /> : <ChevronDown size={16} color="#888" />}
      </button>

      {expanded && (
        <div className="px-4 pb-4 space-y-2 animate-fadeInUp">
          {dim.factors.map((f, i) => (
            <div
              key={i}
              className="flex items-start gap-3 p-3"
              style={{
                background: "#F4F4F0",
                borderLeft: `3px solid ${f.status === "pass" ? "#00CC66" : f.status === "flag" ? "#FF3366" : "#FF9900"}`,
              }}
            >
              <StatusIcon status={f.status} />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap mb-0.5">
                  <span className="text-[12px] font-semibold text-[#111]">{f.name}</span>
                  <span
                    className="text-[9px] font-bold px-1.5 py-0.5 font-mono uppercase"
                    style={{
                      border: `1px solid ${f.status === "pass" ? "#00CC66" : f.status === "flag" ? "#FF3366" : "#FF9900"}`,
                      color: f.status === "pass" ? "#00CC66" : f.status === "flag" ? "#FF3366" : "#FF9900",
                    }}
                  >
                    {f.value}
                  </span>
                </div>
                <p className="text-[10px] text-[#555] leading-relaxed">{f.detail}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function ESGAnalysis() {
  const [expanded, setExpanded] = useState<string | null>("governance");
  const { analysis } = useAnalysis();

  const companyName = analysis?.company?.name || "Rathi Steels Pvt. Ltd.";
  const sector = analysis?.company?.sector || "Steel Manufacturing";

  const totalESG = Math.round(
    STEEL_DIMENSIONS[0].score * 0.35 +
    STEEL_DIMENSIONS[1].score * 0.30 +
    STEEL_DIMENSIONS[2].score * 0.35
  );

  const getBadge = (score: number) => {
    if (score >= 75) return { label: "ESG Leader", color: "#00CC66" };
    if (score >= 60) return { label: "ESG Aware", color: "#0033FF" };
    if (score >= 45) return { label: "ESG Developing", color: "#FF9900" };
    return { label: "ESG Laggard", color: "#FF3366" };
  };
  const badge = getBadge(totalESG);

  const eligibilityChecks = [
    { label: "Green Bond", eligible: STEEL_DIMENSIONS[0].score >= 65, note: "Requires E-score ≥ 65" },
    { label: "Social Bond", eligible: STEEL_DIMENSIONS[1].score >= 65, note: "Requires S-score ≥ 65" },
    { label: "ESG Loan Pricing", eligible: totalESG >= 60, note: "≥ 60 composite qualifies" },
    { label: "ADB Green Criteria", eligible: STEEL_DIMENSIONS[0].score >= 70, note: "Stringent — E-score ≥ 70" },
  ];

  return (
    <div className="animate-fadeInUp space-y-5">
      {/* Header */}
      <div className="p-4 flex items-center gap-3 flex-wrap" style={{ background: "white", border: "2px solid #111", boxShadow: "4px 4px 0px #111" }}>
        <div className="w-10 h-10 flex items-center justify-center" style={{ border: "2px solid #00CC66", background: "#E6FFF0" }}>
          <Leaf size={20} color="#00CC66" />
        </div>
        <div className="flex-1 min-w-0">
          <h2 className="text-base font-bold text-[#111]">ESG Intelligence</h2>
          <p className="text-[11px] text-[#888]">{companyName} · {sector} · SEBI BRSR framework</p>
        </div>
        <div
          className="px-3 py-1.5 text-sm font-bold font-mono uppercase"
          style={{ color: badge.color, border: `2px solid ${badge.color}` }}
        >
          {badge.label}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Left */}
        <div className="space-y-4">
          {/* Score */}
          <div className="p-5" style={{ background: "white", border: "2px solid #111", boxShadow: "4px 4px 0px #111" }}>
            <div className="text-[10px] text-[#888] font-mono uppercase tracking-widest mb-3 text-center">COMPOSITE ESG SCORE</div>
            <div className="text-6xl font-extrabold metric-value text-center mb-1" style={{ color: badge.color, fontFamily: "'JetBrains Mono', monospace" }}>{totalESG}</div>
            <div className="text-[11px] text-[#888] text-center mb-4">/100</div>
            <div className="space-y-2">
              {STEEL_DIMENSIONS.map(d => (
                <div key={d.key} className="flex items-center gap-2">
                  <span className="text-[10px] text-[#888] w-24 text-left">{d.label}</span>
                  <div className="flex-1 h-2 bg-[#F4F4F0] border border-[#ddd]">
                    <div className="h-full" style={{ width: `${d.score}%`, background: d.color, transition: "width 0.7s ease" }} />
                  </div>
                  <span className="text-[11px] font-bold w-8 text-right font-mono" style={{ color: d.color }}>{d.score}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Eligibility */}
          <div className="p-4" style={{ background: "white", border: "2px solid #111", boxShadow: "2px 2px 0px #111" }}>
            <div className="flex items-center gap-2 mb-3">
              <Award size={14} color="#0033FF" />
              <span className="text-[12px] font-bold text-[#111]">Green Finance Eligibility</span>
            </div>
            <div className="space-y-2">
              {eligibilityChecks.map(item => (
                <div key={item.label} className="flex items-center justify-between p-2" style={{ background: "#F4F4F0" }}>
                  <div>
                    <div className="text-[11px] font-semibold text-[#111]">{item.label}</div>
                    <div className="text-[9px] text-[#888]">{item.note}</div>
                  </div>
                  <span
                    className="text-[9px] font-bold px-2 py-1 font-mono uppercase flex-shrink-0"
                    style={{
                      border: `2px solid ${item.eligible ? "#00CC66" : "#FF3366"}`,
                      color: item.eligible ? "#00CC66" : "#FF3366",
                    }}
                  >
                    {item.eligible ? "ELIGIBLE" : "NOT YET"}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Radar */}
          <div className="p-4" style={{ background: "white", border: "2px solid #111", boxShadow: "2px 2px 0px #111" }}>
            <div className="text-[11px] font-bold text-[#111] font-mono uppercase mb-3">E · S · G RADAR</div>
            <ResponsiveContainer width="100%" height={180}>
              <RadarChart data={RADAR_DATA}>
                <PolarGrid stroke="#ddd" />
                <PolarAngleAxis dataKey="dimension" tick={{ fontSize: 10, fill: "#555", fontFamily: "'JetBrains Mono', monospace" }} />
                <Radar name="ESG" dataKey="score" stroke="#00CC66" fill="#00CC66" fillOpacity={0.15} strokeWidth={2} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right */}
        <div className="lg:col-span-2 space-y-3">
          <div className="text-[11px] font-bold text-[#111] font-mono uppercase px-1">DETAILED ASSESSMENT — Click to expand</div>
          {STEEL_DIMENSIONS.map(dim => (
            <DimensionCard
              key={dim.key}
              dim={dim}
              expanded={expanded === dim.key}
              onToggle={() => setExpanded(expanded === dim.key ? null : dim.key)}
            />
          ))}

          {/* SEBI BRSR */}
          <div className="p-4" style={{ background: "white", border: "2px solid #6633FF", boxShadow: "4px 4px 0px #111" }}>
            <div className="flex items-center gap-2 mb-3 flex-wrap">
              <ShieldCheck size={16} color="#6633FF" />
              <span className="text-[13px] font-bold text-[#111]">SEBI BRSR Compliance</span>
              <span className="ml-auto text-[9px] font-mono px-2 py-0.5 uppercase" style={{ border: "1px solid #6633FF", color: "#6633FF" }}>Business Responsibility Report</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {BRSR_PRINCIPLES.map((p, i) => (
                <div key={i} className="flex items-start gap-2 p-2" style={{ background: "#F4F4F0" }}>
                  <StatusIcon status={p.status} size={12} />
                  <div>
                    <div className="text-[10px] font-bold text-[#111]">{p.label}</div>
                    <div className="text-[9px] text-[#555]">{p.detail}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
