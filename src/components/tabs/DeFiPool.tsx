"use client";

import { useState, useMemo } from "react";
import {
  Coins, TrendingUp, TrendingDown, AlertTriangle, Zap, BarChart3,
  ArrowUpRight, ArrowDownRight, Droplets, Lock,
} from "lucide-react";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from "recharts";
import { useAnalysis } from "@/lib/AnalysisContext";

// ── DeFi term calculator from Five C score ───────────────────────────────────
function calcDeFiTerms(score: number) {
  // Score 0-100 → DeFi risk tier
  const tier = score >= 80 ? "A" : score >= 70 ? "B" : score >= 60 ? "C" : "D";
  const eligible = score >= 55;
  const apySpread = tier === "A" ? 4.5 : tier === "B" ? 6.2 : tier === "C" ? 8.8 : 12.5;
  const ltv = tier === "A" ? 75 : tier === "B" ? 65 : tier === "C" ? 55 : 40;
  const liquidationThreshold = ltv + 5;
  const minCollateral = tier === "A" ? 1.25 : tier === "B" ? 1.45 : tier === "C" ? 1.70 : 2.20;
  const juniorTranche = tier === "A" ? 15 : tier === "B" ? 20 : tier === "C" ? 28 : 35;
  const seniorAPY = tier === "A" ? 8.2 : tier === "B" ? 9.5 : tier === "C" ? 11.2 : 14.0;
  const juniorAPY = tier === "A" ? 14.5 : tier === "B" ? 18.2 : tier === "C" ? 24.0 : 32.0;
  const healthFactor = (ltv / (score > 0 ? score : 1) * 100 * 0.01).toFixed(2);
  const poolUtil = tier === "A" ? 82 : tier === "B" ? 71 : tier === "C" ? 58 : 34;
  return { tier, eligible, apySpread, ltv, liquidationThreshold, minCollateral, juniorTranche, seniorAPY, juniorAPY, healthFactor, poolUtil };
}

const POOL_HISTORY = [
  { month: "Oct", tvl: 48.2, util: 71 },
  { month: "Nov", tvl: 52.1, util: 74 },
  { month: "Dec", tvl: 55.8, util: 69 },
  { month: "Jan", tvl: 61.3, util: 78 },
  { month: "Feb", tvl: 58.9, util: 72 },
  { month: "Mar", tvl: 67.4, util: 81 },
];

const PROTOCOL_COMPS = [
  { name: "Goldfinch", chain: "Ethereum", focus: "Emerging Market SME", minScore: 60, apr: "10–18%" },
  { name: "Credix", chain: "Solana", focus: "LatAm Credit", minScore: 65, apr: "12–22%" },
  { name: "Maple Finance", chain: "Ethereum", focus: "Institutional", minScore: 75, apr: "8–14%" },
  { name: "TrueFi", chain: "Multi-chain", focus: "Uncollateralized Loans", minScore: 70, apr: "9–16%" },
  { name: "FindeskAI Pool", chain: "Polygon", focus: "Indian MSME/NBFC", minScore: 55, apr: "8–24%", highlight: true },
];

const TIER_COLORS: Record<string, string> = { A: "#00CC66", B: "#0033FF", C: "#FF9900", D: "#FF3366" };

export default function DeFiPool() {
  const { analysis, isUsingMockData } = useAnalysis();
  const [activeTab, setActiveTab] = useState<"overview" | "tranches" | "compare">("overview");
  const [simulating, setSimulating] = useState(false);
  const [collateralDrop, setCollateralDrop] = useState(0);

  const score = (!isUsingMockData && analysis?.compositeScore) ? analysis.compositeScore : 68.2;
  const companyName = (!isUsingMockData && analysis) ? analysis.company.name : "Rathi Steels Pvt. Ltd.";
  const loanAmtCr = 12; // ₹12 Cr

  const terms = useMemo(() => calcDeFiTerms(score), [score]);

  // Tokenized loan details
  const tokenSymbol = companyName.split(" ")[0].toUpperCase().slice(0, 4) + "-WC";
  const tokenSupply = loanAmtCr * 100; // 1 token = ₹1L
  const tokenPrice = 1.00; // $1 USDC pegged

  // Health factor simulation
  const effectiveLTV = terms.ltv + collateralDrop * 0.4;
  const healthFactor = Math.max(0, (terms.liquidationThreshold / Math.max(effectiveLTV, 1))).toFixed(2);
  const isLiquidating = parseFloat(healthFactor) < 1.0;

  const trancheData = [
    { name: `Senior (${100 - terms.juniorTranche}%)`, value: 100 - terms.juniorTranche, color: "#0033FF" },
    { name: `Junior (${terms.juniorTranche}%)`, value: terms.juniorTranche, color: "#FF9900" },
  ];

  return (
    <div className="animate-fadeInUp space-y-5">
      {/* Header */}
      <div className="p-4 flex items-center gap-3 flex-wrap" style={{ background: "white", border: "2px solid #111", boxShadow: "4px 4px 0px #111" }}>
        <div className="w-10 h-10 flex items-center justify-center flex-shrink-0" style={{ border: "2px solid #FF9900", background: "#FFF8E6" }}>
          <Coins size={20} color="#FF9900" />
        </div>
        <div className="flex-1 min-w-0">
          <h2 className="text-base font-bold text-[#111]">DeFi Credit Pool</h2>
          <p className="text-[11px] text-[#888]">Decentralized lending eligibility · Goldfinch / Credix model · Polygon network</p>
        </div>
        <div
          className="px-3 py-1.5 text-sm font-bold font-mono uppercase flex-shrink-0"
          style={{ color: terms.eligible ? "#00CC66" : "#FF3366", border: `2px solid ${terms.eligible ? "#00CC66" : "#FF3366"}` }}
        >
          {terms.eligible ? `TIER ${terms.tier} — ELIGIBLE` : "NOT ELIGIBLE"}
        </div>
      </div>

      {/* Sub-tabs */}
      <div className="flex gap-0" style={{ border: "2px solid #111", boxShadow: "2px 2px 0px #111" }}>
        {(["overview", "tranches", "compare"] as const).map(t => (
          <button
            key={t}
            onClick={() => setActiveTab(t)}
            className="flex-1 py-2.5 text-[11px] font-bold font-mono uppercase cursor-pointer transition-colors border-none"
            style={{
              background: activeTab === t ? "#0033FF" : "white",
              color: activeTab === t ? "white" : "#888",
              borderRight: t !== "compare" ? "2px solid #111" : "none",
            }}
          >
            {t}
          </button>
        ))}
      </div>

      {/* OVERVIEW */}
      {activeTab === "overview" && (
        <div className="space-y-4 animate-fadeInUp">
          {/* Key terms grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[
              { label: "Risk Tier", value: `Tier ${terms.tier}`, color: TIER_COLORS[terms.tier], icon: BarChart3 },
              { label: "APY Spread", value: `+${terms.apySpread}%`, color: "#FF9900", icon: TrendingUp },
              { label: "Max LTV", value: `${terms.ltv}%`, color: "#0033FF", icon: Lock },
              { label: "Min Collateral", value: `${terms.minCollateral}x`, color: "#6633FF", icon: Zap },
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

          {/* Pool TVL Chart */}
          <div className="p-4" style={{ background: "white", border: "2px solid #0033FF", boxShadow: "4px 4px 0px #111" }}>
            <div className="flex items-center gap-2 mb-3 flex-wrap">
              <Droplets size={14} color="#0033FF" />
              <span className="text-[12px] font-bold text-[#111]">Pool TVL & Utilization — Last 6 Months</span>
              <span className="ml-auto text-[10px] font-mono font-bold" style={{ color: "#0033FF" }}>₹{POOL_HISTORY[POOL_HISTORY.length - 1].tvl}Cr TVL</span>
            </div>
            <ResponsiveContainer width="100%" height={140}>
              <AreaChart data={POOL_HISTORY} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="2 2" stroke="#f0f0f0" />
                <XAxis dataKey="month" tick={{ fontSize: 9, fontFamily: "'JetBrains Mono', monospace", fill: "#888" }} />
                <YAxis tick={{ fontSize: 9, fontFamily: "'JetBrains Mono', monospace", fill: "#888" }} />
                <Tooltip contentStyle={{ border: "2px solid #111", background: "white", fontSize: 10, fontFamily: "'JetBrains Mono', monospace", boxShadow: "2px 2px 0px #111" }} formatter={(v: number, name: string) => [name === "tvl" ? `₹${v}Cr` : `${v}%`, name === "tvl" ? "TVL" : "Utilization"]} />
                <Area type="monotone" dataKey="tvl" stroke="#0033FF" fill="#0033FF" fillOpacity={0.1} strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Tokenized Debt Instrument */}
          <div className="p-4" style={{ background: "white", border: "2px solid #FF9900", boxShadow: "4px 4px 0px #111" }}>
            <div className="flex items-center gap-2 mb-4">
              <Coins size={14} color="#FF9900" />
              <span className="text-[13px] font-bold text-[#111]">Tokenized Debt Instrument</span>
              <span className="ml-auto text-[9px] font-mono px-2 py-0.5 uppercase" style={{ border: "1px solid #FF9900", color: "#FF9900" }}>ERC-20 · Polygon</span>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {[
                { label: "Token Symbol", value: tokenSymbol },
                { label: "Total Supply", value: `${tokenSupply.toLocaleString()} tokens` },
                { label: "Token Price", value: `$${tokenPrice.toFixed(2)} USDC` },
                { label: "Loan Value", value: `₹${loanAmtCr} Cr` },
                { label: "Maturity", value: "12 months" },
                { label: "Coupon", value: `MCLR + ${terms.apySpread}%` },
              ].map(item => (
                <div key={item.label} className="p-3" style={{ background: "#F4F4F0" }}>
                  <div className="text-[9px] text-[#888] font-mono uppercase">{item.label}</div>
                  <div className="text-[12px] font-bold text-[#111]">{item.value}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Health Factor Liquidation Simulator */}
          <div className="p-4" style={{ background: "white", border: `2px solid ${isLiquidating ? "#FF3366" : "#00CC66"}`, boxShadow: "4px 4px 0px #111" }}>
            <div className="flex items-center gap-2 mb-4">
              <AlertTriangle size={14} color={isLiquidating ? "#FF3366" : "#00CC66"} />
              <span className="text-[13px] font-bold text-[#111]">Liquidation Simulator</span>
              <span className="ml-auto font-mono text-[11px] font-bold" style={{ color: isLiquidating ? "#FF3366" : "#00CC66" }}>
                Health Factor: {healthFactor}
              </span>
            </div>
            <div className="mb-3">
              <div className="flex justify-between text-[11px] mb-1">
                <span className="text-[#555]">Collateral value drop</span>
                <span className="font-bold font-mono" style={{ color: isLiquidating ? "#FF3366" : "#0033FF" }}>−{collateralDrop}%</span>
              </div>
              <input type="range" min={0} max={60} step={1} value={collateralDrop} onChange={e => setCollateralDrop(Number(e.target.value))} className="w-full" />
            </div>
            <div className="grid grid-cols-3 gap-3">
              {[
                { label: "Effective LTV", value: `${effectiveLTV.toFixed(1)}%`, color: effectiveLTV > terms.liquidationThreshold ? "#FF3366" : "#0033FF" },
                { label: "Liquidation at", value: `${terms.liquidationThreshold}% LTV`, color: "#FF9900" },
                { label: "Status", value: isLiquidating ? "LIQUIDATING" : "SAFE", color: isLiquidating ? "#FF3366" : "#00CC66" },
              ].map(item => (
                <div key={item.label} className="text-center p-3" style={{ background: "#F4F4F0", border: `2px solid ${item.color}` }}>
                  <div className="text-[9px] text-[#888] font-mono uppercase">{item.label}</div>
                  <div className="text-[12px] font-extrabold font-mono" style={{ color: item.color }}>{item.value}</div>
                </div>
              ))}
            </div>
            {isLiquidating && (
              <div className="mt-3 p-2 animate-fadeInUp" style={{ background: "#FFE6EE", border: "2px solid #FF3366" }}>
                <p className="text-[10px] text-[#CC0044] font-bold">⚠ Collateral value has dropped below the liquidation threshold. Smart contract would auto-liquidate collateral to repay lenders.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TRANCHES */}
      {activeTab === "tranches" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 animate-fadeInUp">
          <div className="space-y-4">
            <div className="p-4" style={{ background: "white", border: "2px solid #0033FF", boxShadow: "4px 4px 0px #111" }}>
              <div className="text-[13px] font-bold text-[#111] mb-3">Tranche Structure</div>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie data={trancheData} cx="50%" cy="50%" outerRadius={80} dataKey="value" strokeWidth={2} stroke="#111">
                    {trancheData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                  </Pie>
                  <Legend formatter={(v) => <span style={{ fontSize: 11, fontFamily: "'JetBrains Mono', monospace" }}>{v}</span>} />
                  <Tooltip contentStyle={{ border: "2px solid #111", background: "white", fontSize: 10, fontFamily: "'JetBrains Mono', monospace" }} formatter={(v: number) => [`${v}%`, "Allocation"]} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="p-4" style={{ background: "#F4F4F0", border: "2px solid #111" }}>
              <div className="text-[10px] text-[#555] leading-relaxed">
                <strong className="text-[#111]">How it works:</strong> Liquidity providers choose their risk/return tranche. Senior tranche lenders get paid first and take lower yields. Junior tranche absorbs first-loss and earns higher APY. The Five C score determines tranche split — higher risk borrowers require more junior capital to protect senior lenders.
              </div>
            </div>
          </div>
          <div className="space-y-3">
            {[
              { name: "Senior Tranche", allocation: `${100 - terms.juniorTranche}%`, apy: `${terms.seniorAPY}%`, risk: "LOW", color: "#0033FF", desc: "Priority repayment. Protected by junior buffer. Ideal for yield-seeking institutions." },
              { name: "Junior Tranche", allocation: `${terms.juniorTranche}%`, apy: `${terms.juniorAPY}%`, risk: "HIGH", color: "#FF9900", desc: "First-loss position. Higher yield compensates for default risk. For risk-tolerant DeFi LPs." },
            ].map(t => (
              <div key={t.name} className="p-4" style={{ background: "white", border: `2px solid ${t.color}`, boxShadow: "4px 4px 0px #111" }}>
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-[13px] font-bold text-[#111]">{t.name}</span>
                  <span className="text-[9px] font-bold px-2 py-0.5 font-mono uppercase" style={{ border: `2px solid ${t.color}`, color: t.color }}>{t.risk} RISK</span>
                </div>
                <div className="grid grid-cols-2 gap-2 mb-3">
                  <div className="p-2" style={{ background: "#F4F4F0" }}>
                    <div className="text-[9px] text-[#888] font-mono uppercase">Allocation</div>
                    <div className="text-lg font-extrabold" style={{ color: t.color, fontFamily: "'JetBrains Mono', monospace" }}>{t.allocation}</div>
                  </div>
                  <div className="p-2" style={{ background: "#F4F4F0" }}>
                    <div className="text-[9px] text-[#888] font-mono uppercase">Target APY</div>
                    <div className="text-lg font-extrabold" style={{ color: t.color, fontFamily: "'JetBrains Mono', monospace" }}>{t.apy}</div>
                  </div>
                </div>
                <p className="text-[10px] text-[#555]">{t.desc}</p>
              </div>
            ))}
            <div className="p-3" style={{ background: "white", border: "2px solid #111" }}>
              <div className="text-[11px] font-bold text-[#111] mb-2">Pool Utilization: {terms.poolUtil}%</div>
              <div className="w-full h-3 bg-[#F4F4F0] border border-[#ddd]">
                <div className="h-full transition-all duration-700" style={{ width: `${terms.poolUtil}%`, background: terms.poolUtil > 85 ? "#FF3366" : "#0033FF" }} />
              </div>
              <div className="text-[9px] text-[#888] mt-1 font-mono">Capital available for new loans: {100 - terms.poolUtil}%</div>
            </div>
          </div>
        </div>
      )}

      {/* COMPARE */}
      {activeTab === "compare" && (
        <div className="space-y-4 animate-fadeInUp">
          <div className="p-4" style={{ background: "white", border: "2px solid #111", boxShadow: "4px 4px 0px #111" }}>
            <div className="text-[13px] font-bold text-[#111] mb-4">DeFi Lending Protocol Comparison</div>
            <div className="overflow-x-auto">
              <table className="w-full text-[11px]">
                <thead>
                  <tr style={{ borderBottom: "2px solid #111" }}>
                    {["Protocol", "Chain", "Focus", "Min Score", "APR Range"].map(h => (
                      <th key={h} className="px-3 py-2 text-left text-[9px] font-bold font-mono uppercase text-[#888]">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {PROTOCOL_COMPS.map(p => (
                    <tr
                      key={p.name}
                      style={{
                        borderBottom: "1px solid #eee",
                        background: p.highlight ? "#F0EEFF" : "white",
                      }}
                    >
                      <td className="px-3 py-2.5 font-bold" style={{ color: p.highlight ? "#6633FF" : "#111" }}>
                        {p.name} {p.highlight && <span className="text-[8px] font-mono px-1 py-0.5 ml-1" style={{ background: "#6633FF", color: "white" }}>YOU</span>}
                      </td>
                      <td className="px-3 py-2.5 text-[#555] font-mono text-[10px]">{p.chain}</td>
                      <td className="px-3 py-2.5 text-[#555]">{p.focus}</td>
                      <td className="px-3 py-2.5 font-bold font-mono" style={{ color: score >= p.minScore ? "#00CC66" : "#FF3366" }}>
                        {p.minScore} {score >= p.minScore ? "✓" : "✗"}
                      </td>
                      <td className="px-3 py-2.5 font-bold" style={{ color: "#FF9900" }}>{p.apr}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <div className="p-4 text-[10px] text-[#555] leading-relaxed" style={{ background: "#F4F4F0", border: "2px solid #111" }}>
            <strong className="text-[#111]">FindeskAI Pool advantage:</strong> By running credit analysis natively (Five C scoring, GST forensics, multi-agent debate) before on-chain deployment, the pool achieves lower default rates vs. competitors who rely purely on on-chain history. The Five C composite score acts as a real-world credit oracle for the smart contract.
          </div>
        </div>
      )}
    </div>
  );
}
