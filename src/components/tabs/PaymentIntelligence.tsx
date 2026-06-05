"use client";

import { useState } from "react";
import {
  CreditCard, AlertTriangle, TrendingUp, TrendingDown, Clock, Zap,
  ArrowUpRight, ArrowDownRight, Activity, Network,
} from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, PieChart, Pie, Cell, Legend,
} from "recharts";

// ── Mock bank statement payment intelligence data ─────────────────────────────
const MONTHLY_FLOW = [
  { month: "Apr", inflow: 5.8, outflow: 5.2, net: 0.6 },
  { month: "May", inflow: 6.1, outflow: 5.8, net: 0.3 },
  { month: "Jun", inflow: 6.4, outflow: 7.1, net: -0.7 },
  { month: "Jul", inflow: 5.9, outflow: 5.4, net: 0.5 },
  { month: "Aug", inflow: 6.2, outflow: 5.9, net: 0.3 },
  { month: "Sep", inflow: 7.1, outflow: 8.2, net: -1.1 },
  { month: "Oct", inflow: 5.7, outflow: 5.3, net: 0.4 },
  { month: "Nov", inflow: 6.3, outflow: 5.7, net: 0.6 },
  { month: "Dec", inflow: 5.5, outflow: 5.2, net: 0.3 },
  { month: "Jan", inflow: 6.8, outflow: 7.9, net: -1.1 },
  { month: "Feb", inflow: 5.4, outflow: 5.1, net: 0.3 },
  { month: "Mar", inflow: 5.2, outflow: 4.8, net: 0.4 },
];

const COUNTERPARTIES = [
  { name: "Tata Projects Ltd", type: "customer", volume: 12.4, txnCount: 8, risk: "low", direction: "inflow" },
  { name: "JSW Steel Ltd", type: "supplier", volume: 9.8, txnCount: 14, risk: "low", direction: "outflow" },
  { name: "Bhiwandi Power Co.", type: "utility", volume: 3.2, txnCount: 24, risk: "low", direction: "outflow" },
  { name: "Rathi Trading Co.", type: "related_party", volume: 4.2, txnCount: 6, risk: "high", direction: "outflow" },
  { name: "HDFC Bank EMI", type: "debt_service", volume: 6.9, txnCount: 12, risk: "medium", direction: "outflow" },
  { name: "SBI CC Interest", type: "debt_service", volume: 0.8, txnCount: 12, risk: "low", direction: "outflow" },
  { name: "Shree Cement", type: "customer", volume: 5.1, txnCount: 4, risk: "low", direction: "inflow" },
  { name: "L&T Construction", type: "customer", volume: 4.7, txnCount: 3, risk: "low", direction: "inflow" },
  { name: "Unknown Entity A", type: "unknown", volume: 1.8, txnCount: 2, risk: "high", direction: "outflow" },
  { name: "Promoter Personal A/C", type: "related_party", volume: 2.1, txnCount: 4, risk: "high", direction: "outflow" },
];

const ANOMALIES = [
  { date: "Jun 29, 2023", type: "Quarter-End Spike", amount: "₹2.8Cr outflow", severity: "critical", detail: "Unusually large outflow 2 days before quarter close. Pattern repeated Sep 28, Jan 29. Consistent with accommodation entries." },
  { date: "Sep 28, 2023", type: "Quarter-End Spike", amount: "₹3.1Cr outflow", severity: "critical", detail: "₹3.1Cr transferred to Rathi Trading Co. — related party. 46.5% variance vs prior month GST." },
  { date: "Jan 29, 2024", type: "Quarter-End Spike", amount: "₹2.4Cr outflow", severity: "critical", detail: "Round-number transfers (3× ₹80L) at 11:47 PM. Late-night transfers flagged by ML anomaly detector." },
  { date: "Various", type: "Round Number Clustering", amount: "18 transactions", severity: "high", detail: "18 of 47 outflow transactions are exact round numbers (₹5L, ₹10L, ₹25L, ₹50L). Benford's Law violation consistent." },
  { date: "Mar 15, 2024", type: "New Counterparty", amount: "₹1.8Cr outflow", severity: "medium", detail: "First-time transfer to 'Unknown Entity A' — no prior relationship. Account opened 3 days before transfer." },
  { date: "Recurring", type: "Promoter Transfers", amount: "₹2.1Cr total", severity: "high", detail: "₹2.1Cr transferred to promoter personal account over 4 transactions. No business justification documented." },
];

const PAYMENT_RAILS = [
  { name: "RTGS (>₹2L)", value: 52, color: "#0033FF" },
  { name: "NEFT", value: 28, color: "#6633FF" },
  { name: "UPI / IMPS", value: 12, color: "#FF9900" },
  { name: "Cheque", value: 8, color: "#888" },
];

const RECURRING_OBLIGATIONS = [
  { name: "SBI CC Interest", amount: "₹6,800/mo", frequency: "Monthly", category: "Debt Service", status: "regular" },
  { name: "HDFC TL EMI", amount: "₹57,500/mo", frequency: "Monthly", category: "Debt Service", status: "regular" },
  { name: "MSEB Power", amount: "₹2.7L/mo", frequency: "Monthly", category: "Utility", status: "regular" },
  { name: "MIDC Water", amount: "₹18,000/mo", frequency: "Monthly", category: "Utility", status: "regular" },
  { name: "Wages/Salaries", amount: "₹38.2L/mo", frequency: "Monthly", category: "Payroll", status: "regular" },
  { name: "GST Liability", amount: "~₹55L/qtr", frequency: "Quarterly", category: "Tax", status: "irregular" },
];

const SEVERITY_COLOR: Record<string, string> = {
  critical: "#FF3366",
  high: "#FF9900",
  medium: "#F5B731",
  low: "#00CC66",
};

const COUNTERPARTY_TYPE_COLOR: Record<string, string> = {
  customer: "#00CC66",
  supplier: "#0033FF",
  utility: "#888",
  related_party: "#FF3366",
  debt_service: "#FF9900",
  unknown: "#FF3366",
};

// Compute fraud score
function computeFraudScore(): { score: number; label: string; color: string; factors: { name: string; weight: number; flag: boolean }[] } {
  const factors = [
    { name: "Quarter-end spike pattern", weight: 25, flag: true },
    { name: "Round-number clustering", weight: 20, flag: true },
    { name: "Related-party outflows >5%", weight: 20, flag: true },
    { name: "New unknown counterparty", weight: 15, flag: true },
    { name: "Late-night transfer pattern", weight: 10, flag: true },
    { name: "Revenue-bank statement alignment", weight: 10, flag: false },
  ];
  const flagged = factors.filter(f => f.flag).reduce((s, f) => s + f.weight, 0);
  const score = Math.min(100, flagged);
  const label = score >= 70 ? "HIGH RISK" : score >= 40 ? "MEDIUM RISK" : "LOW RISK";
  const color = score >= 70 ? "#FF3366" : score >= 40 ? "#FF9900" : "#00CC66";
  return { score, label, color, factors };
}

export default function PaymentIntelligence() {
  const [activeSection, setActiveSection] = useState<"flow" | "counterparty" | "anomaly" | "rails">("flow");
  const fraud = computeFraudScore();

  const totalInflow = MONTHLY_FLOW.reduce((s, m) => s + m.inflow, 0);
  const totalOutflow = MONTHLY_FLOW.reduce((s, m) => s + m.outflow, 0);
  const netCashFlow = totalInflow - totalOutflow;

  return (
    <div className="animate-fadeInUp space-y-5">
      {/* Header */}
      <div className="p-4 flex items-center gap-3 flex-wrap" style={{ background: "white", border: "2px solid #111", boxShadow: "4px 4px 0px #111" }}>
        <div className="w-10 h-10 flex items-center justify-center flex-shrink-0" style={{ border: "2px solid #0033FF", background: "#E6F0FF" }}>
          <CreditCard size={20} color="#0033FF" />
        </div>
        <div className="flex-1 min-w-0">
          <h2 className="text-base font-bold text-[#111]">Payment Intelligence</h2>
          <p className="text-[11px] text-[#888]">AI analysis of 12-month bank statement · velocity, anomalies, counterparty graph, fraud score</p>
        </div>
        <div className="flex items-center gap-2">
          <div
            className="px-3 py-1.5 text-sm font-bold font-mono uppercase"
            style={{ color: fraud.color, border: `2px solid ${fraud.color}` }}
          >
            {fraud.label}
          </div>
        </div>
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: "12M Inflow", value: `₹${totalInflow.toFixed(1)}Cr`, icon: TrendingUp, color: "#00CC66" },
          { label: "12M Outflow", value: `₹${totalOutflow.toFixed(1)}Cr`, icon: TrendingDown, color: "#FF3366" },
          { label: "Net Cash Flow", value: `${netCashFlow >= 0 ? "+" : ""}₹${netCashFlow.toFixed(1)}Cr`, icon: Activity, color: netCashFlow >= 0 ? "#00CC66" : "#FF3366" },
          { label: "Fraud Score", value: `${fraud.score}/100`, icon: Zap, color: fraud.color },
        ].map(item => {
          const Icon = item.icon;
          return (
            <div key={item.label} className="p-4" style={{ background: "white", border: "2px solid #111", boxShadow: "2px 2px 0px #111" }}>
              <Icon size={14} color={item.color} className="mb-2" />
              <div className="text-[9px] text-[#888] font-mono uppercase">{item.label}</div>
              <div className="text-xl font-extrabold metric-value" style={{ color: item.color, fontFamily: "'JetBrains Mono', monospace" }}>{item.value}</div>
            </div>
          );
        })}
      </div>

      {/* Section Nav */}
      <div className="flex gap-0 flex-wrap" style={{ border: "2px solid #111", boxShadow: "2px 2px 0px #111" }}>
        {([
          { key: "flow", label: "Cash Flow" },
          { key: "counterparty", label: "Counterparties" },
          { key: "anomaly", label: "Anomalies" },
          { key: "rails", label: "Payment Rails" },
        ] as const).map((s, i, arr) => (
          <button
            key={s.key}
            onClick={() => setActiveSection(s.key)}
            className="flex-1 py-2.5 text-[11px] font-bold font-mono uppercase cursor-pointer transition-colors border-none min-w-[80px]"
            style={{
              background: activeSection === s.key ? "#0033FF" : "white",
              color: activeSection === s.key ? "white" : "#888",
              borderRight: i < arr.length - 1 ? "2px solid #111" : "none",
            }}
          >
            {s.label}
          </button>
        ))}
      </div>

      {/* CASH FLOW */}
      {activeSection === "flow" && (
        <div className="space-y-4 animate-fadeInUp">
          <div className="p-4" style={{ background: "white", border: "2px solid #0033FF", boxShadow: "4px 4px 0px #111" }}>
            <div className="flex items-center gap-2 mb-3">
              <Activity size={14} color="#0033FF" />
              <span className="text-[12px] font-bold text-[#111]">Monthly Inflow vs Outflow (₹Cr)</span>
            </div>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={MONTHLY_FLOW} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="2 2" stroke="#f0f0f0" />
                <XAxis dataKey="month" tick={{ fontSize: 9, fontFamily: "'JetBrains Mono', monospace", fill: "#888" }} />
                <YAxis tick={{ fontSize: 9, fontFamily: "'JetBrains Mono', monospace", fill: "#888" }} />
                <Tooltip contentStyle={{ border: "2px solid #111", background: "white", fontSize: 10, fontFamily: "'JetBrains Mono', monospace", boxShadow: "2px 2px 0px #111" }} formatter={(v: number) => [`₹${v}Cr`]} />
                <Bar dataKey="inflow" fill="#00CC66" fillOpacity={0.85} name="Inflow" />
                <Bar dataKey="outflow" fill="#FF3366" fillOpacity={0.85} name="Outflow" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="p-4" style={{ background: "white", border: "2px solid #111", boxShadow: "2px 2px 0px #111" }}>
            <div className="flex items-center gap-2 mb-3">
              <TrendingUp size={14} color="#6633FF" />
              <span className="text-[12px] font-bold text-[#111]">Net Monthly Cash Flow</span>
              <span className="ml-auto text-[9px] font-mono text-[#FF3366] font-bold">3 negative months flagged</span>
            </div>
            <ResponsiveContainer width="100%" height={120}>
              <LineChart data={MONTHLY_FLOW} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="2 2" stroke="#f0f0f0" />
                <XAxis dataKey="month" tick={{ fontSize: 9, fontFamily: "'JetBrains Mono', monospace", fill: "#888" }} />
                <YAxis tick={{ fontSize: 9, fontFamily: "'JetBrains Mono', monospace", fill: "#888" }} />
                <Tooltip contentStyle={{ border: "2px solid #111", background: "white", fontSize: 10, fontFamily: "'JetBrains Mono', monospace" }} formatter={(v: number) => [`₹${v}Cr`, "Net"]} />
                <Line type="monotone" dataKey="net" stroke="#6633FF" strokeWidth={2} dot={(props) => {
                  const { cx, cy, payload } = props;
                  return <circle key={cx} cx={cx} cy={cy} r={4} fill={payload.net < 0 ? "#FF3366" : "#00CC66"} stroke="white" strokeWidth={1} />;
                }} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Recurring obligations */}
          <div className="p-4" style={{ background: "white", border: "2px solid #111", boxShadow: "4px 4px 0px #111" }}>
            <div className="flex items-center gap-2 mb-3">
              <Clock size={14} color="#FF9900" />
              <span className="text-[12px] font-bold text-[#111]">Identified Recurring Obligations</span>
            </div>
            <div className="space-y-2">
              {RECURRING_OBLIGATIONS.map(ob => (
                <div key={ob.name} className="flex items-center gap-3 p-2.5" style={{ background: "#F4F4F0" }}>
                  <div className="flex-1 min-w-0">
                    <div className="text-[11px] font-bold text-[#111]">{ob.name}</div>
                    <div className="text-[9px] text-[#888]">{ob.frequency} · {ob.category}</div>
                  </div>
                  <div className="text-[11px] font-bold font-mono text-[#0033FF]">{ob.amount}</div>
                  <span className="text-[8px] font-bold px-1.5 py-0.5 font-mono uppercase flex-shrink-0" style={{ background: ob.status === "regular" ? "#E6FFF0" : "#FFF8E6", color: ob.status === "regular" ? "#006633" : "#996600", border: `1px solid ${ob.status === "regular" ? "#00CC66" : "#FF9900"}` }}>
                    {ob.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* COUNTERPARTY */}
      {activeSection === "counterparty" && (
        <div className="space-y-4 animate-fadeInUp">
          <div className="p-4" style={{ background: "white", border: "2px solid #111", boxShadow: "4px 4px 0px #111" }}>
            <div className="flex items-center gap-2 mb-4">
              <Network size={14} color="#0033FF" />
              <span className="text-[13px] font-bold text-[#111]">Top 10 Counterparties by Volume</span>
              <div className="ml-auto flex items-center gap-3 flex-wrap">
                {[{ label: "Customer", color: "#00CC66" }, { label: "Supplier", color: "#0033FF" }, { label: "Related Party", color: "#FF3366" }, { label: "Unknown", color: "#888" }].map(l => (
                  <div key={l.label} className="flex items-center gap-1">
                    <div className="w-2 h-2" style={{ background: l.color }} />
                    <span className="text-[9px] text-[#555]">{l.label}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="space-y-2">
              {COUNTERPARTIES.map((cp, i) => (
                <div key={cp.name} className="flex items-center gap-3 p-2.5" style={{ background: "#F4F4F0", borderLeft: `3px solid ${cp.risk === "high" ? "#FF3366" : cp.risk === "medium" ? "#FF9900" : "#00CC66"}` }}>
                  <span className="text-[10px] font-mono text-[#888] w-4 flex-shrink-0">{i + 1}</span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[11px] font-bold text-[#111]">{cp.name}</span>
                      <span className="text-[8px] font-bold px-1.5 py-0.5 font-mono uppercase" style={{ background: `${COUNTERPARTY_TYPE_COLOR[cp.type]}20`, color: COUNTERPARTY_TYPE_COLOR[cp.type], border: `1px solid ${COUNTERPARTY_TYPE_COLOR[cp.type]}` }}>
                        {cp.type.replace("_", " ")}
                      </span>
                      {cp.risk === "high" && <AlertTriangle size={10} color="#FF3366" />}
                    </div>
                    <div className="text-[9px] text-[#888]">{cp.txnCount} transactions · {cp.direction}</div>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <div className="text-[12px] font-bold font-mono" style={{ color: cp.direction === "inflow" ? "#00CC66" : "#FF3366" }}>
                      {cp.direction === "inflow" ? "+" : "−"}₹{cp.volume}Cr
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="p-3 text-[10px] text-[#555] leading-relaxed" style={{ background: "#FFF0F0", border: "2px solid #FF3366" }}>
            <strong className="text-[#CC0044]">⚠ Related Party Risk:</strong> ₹6.3Cr (10.8% of total outflows) transferred to related parties — Rathi Trading Co. (₹4.2Cr) and Promoter Personal A/C (₹2.1Cr). These are not arm's length transactions and were not fully disclosed in the loan application. Recommend mandatory related-party disclosure covenant.
          </div>
        </div>
      )}

      {/* ANOMALIES */}
      {activeSection === "anomaly" && (
        <div className="space-y-4 animate-fadeInUp">
          {/* Fraud Score Breakdown */}
          <div className="p-4" style={{ background: "white", border: `2px solid ${fraud.color}`, boxShadow: "4px 4px 0px #111" }}>
            <div className="flex items-center gap-2 mb-4">
              <Zap size={16} color={fraud.color} />
              <span className="text-[13px] font-bold text-[#111]">Payment Fraud Score</span>
              <div className="ml-auto text-3xl font-extrabold font-mono" style={{ color: fraud.color, fontFamily: "'JetBrains Mono', monospace" }}>
                {fraud.score}<span className="text-base font-normal text-[#888]">/100</span>
              </div>
            </div>
            <div className="space-y-2">
              {fraud.factors.map(f => (
                <div key={f.name} className="flex items-center gap-3 p-2" style={{ background: "#F4F4F0" }}>
                  <div className={`w-3 h-3 flex-shrink-0 ${f.flag ? "bg-[#FF3366]" : "bg-[#00CC66]"}`} />
                  <span className="text-[11px] flex-1 text-[#333]">{f.name}</span>
                  <span className="text-[10px] font-bold font-mono" style={{ color: f.flag ? "#FF3366" : "#888" }}>
                    {f.flag ? `+${f.weight}pts` : "—"}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Anomaly Feed */}
          <div className="p-4" style={{ background: "white", border: "2px solid #111", boxShadow: "4px 4px 0px #111" }}>
            <div className="flex items-center gap-2 mb-4">
              <AlertTriangle size={14} color="#FF3366" />
              <span className="text-[13px] font-bold text-[#111]">AI-Flagged Payment Anomalies</span>
              <span className="ml-auto text-[9px] text-[#FF3366] font-mono font-bold">{ANOMALIES.filter(a => a.severity === "critical").length} CRITICAL</span>
            </div>
            <div className="space-y-3">
              {ANOMALIES.map((a, i) => (
                <div key={i} className="p-3" style={{ background: "#F4F4F0", borderLeft: `3px solid ${SEVERITY_COLOR[a.severity]}` }}>
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <span className="text-[11px] font-bold text-[#111]">{a.type}</span>
                    <span className="text-[8px] font-bold px-1.5 py-0.5 font-mono uppercase" style={{ background: `${SEVERITY_COLOR[a.severity]}20`, color: SEVERITY_COLOR[a.severity], border: `1px solid ${SEVERITY_COLOR[a.severity]}` }}>
                      {a.severity}
                    </span>
                    <span className="ml-auto text-[9px] font-mono text-[#888]">{a.date}</span>
                  </div>
                  <div className="text-[10px] font-bold text-[#0033FF] mb-0.5">{a.amount}</div>
                  <p className="text-[10px] text-[#555] leading-relaxed">{a.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* PAYMENT RAILS */}
      {activeSection === "rails" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 animate-fadeInUp">
          <div className="p-4" style={{ background: "white", border: "2px solid #0033FF", boxShadow: "4px 4px 0px #111" }}>
            <div className="text-[12px] font-bold text-[#111] mb-4">Payment Rail Distribution</div>
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={PAYMENT_RAILS} cx="50%" cy="50%" outerRadius={85} dataKey="value" strokeWidth={2} stroke="#111">
                  {PAYMENT_RAILS.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                </Pie>
                <Legend formatter={v => <span style={{ fontSize: 10, fontFamily: "'JetBrains Mono', monospace" }}>{v}</span>} />
                <Tooltip contentStyle={{ border: "2px solid #111", background: "white", fontSize: 10, fontFamily: "'JetBrains Mono', monospace" }} formatter={(v: number) => [`${v}%`, "Share"]} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="space-y-3">
            {PAYMENT_RAILS.map(rail => (
              <div key={rail.name} className="p-4" style={{ background: "white", border: `2px solid ${rail.color}`, boxShadow: "2px 2px 0px #111" }}>
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-[12px] font-bold text-[#111]">{rail.name}</span>
                  <span className="ml-auto text-lg font-extrabold font-mono" style={{ color: rail.color, fontFamily: "'JetBrains Mono', monospace" }}>{rail.value}%</span>
                </div>
                <div className="w-full h-2 bg-[#F4F4F0]">
                  <div className="h-full transition-all" style={{ width: `${rail.value}%`, background: rail.color }} />
                </div>
              </div>
            ))}
            <div className="p-3 text-[10px] text-[#555] leading-relaxed" style={{ background: "#F4F4F0", border: "2px solid #111" }}>
              <strong className="text-[#111]">FEMA Compliance:</strong> No cross-border SWIFT transfers detected in 12-month statement. All transactions are domestic INR. No FEMA/RBI reporting obligations triggered.
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
