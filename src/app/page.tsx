"use client";

import { useState, useEffect, useRef } from "react";
import {
  Brain, Users, AlertTriangle, GitCompare, Sliders, FlaskConical,
  Clock, FileText, Building2, BarChart3, ShieldAlert, Search, Sparkles,
  Upload, ArrowRight, Heart, Globe, Leaf, Sun, Moon, Link2, Coins, CreditCard,
  MessageSquare, LayoutGrid, Satellite,
} from "lucide-react";
import { COMPANY } from "@/data/mockData";
import { VIVRITI_CAPITAL, VIVRITI_RATIOS } from "@/data/realData";
import { useAnalysis, type AnalysisData } from "@/lib/AnalysisContext";
import UploadSection from "@/components/UploadSection";
import FiveCAnalysis from "@/components/tabs/FiveCAnalysis";
import CreditCommittee from "@/components/tabs/CreditCommittee";
import GSTForensics from "@/components/tabs/GSTForensics";
import Reconciliation from "@/components/tabs/Reconciliation";
import WhatIfSimulator from "@/components/tabs/WhatIfSimulator";
import BenfordAnalysis from "@/components/tabs/BenfordAnalysis";
import Pipeline from "@/components/tabs/Pipeline";
import CAMOutput from "@/components/tabs/CAMOutput";
import PeerComparison from "@/components/tabs/PeerComparison";
import EWSMonitor from "@/components/tabs/EWSMonitor";
import ResearchAgent from "@/components/tabs/ResearchAgent";
import VivritiDashboard from "@/components/tabs/VivritiDashboard";
import DataEnricher from "@/components/DataEnricher";
import HealthScore from "@/components/tabs/HealthScore";
import MacroFeed from "@/components/tabs/MacroFeed";
import ESGAnalysis from "@/components/tabs/ESGAnalysis";
import KeyboardShortcuts from "@/components/KeyboardShortcuts";
import BlockchainAudit from "@/components/tabs/BlockchainAudit";
import DeFiPool from "@/components/tabs/DeFiPool";
import PaymentIntelligence from "@/components/tabs/PaymentIntelligence";
import CreditChat from "@/components/tabs/CreditChat";
import PortfolioMonitor from "@/components/tabs/PortfolioMonitor";
import AlternativeData from "@/components/tabs/AlternativeData";

const TABS = [
  { id: "research", label: "Research", num: "01", icon: Search },
  { id: "analysis", label: "Five C", num: "02", icon: Brain },
  { id: "debate", label: "Committee", num: "03", icon: Users },
  { id: "gst", label: "GST", num: "04", icon: AlertTriangle },
  { id: "reconcile", label: "Reconcile", num: "05", icon: GitCompare },
  { id: "whatif", label: "Stress", num: "06", icon: Sliders },
  { id: "benford", label: "Benford", num: "07", icon: FlaskConical },
  { id: "peers", label: "Peers", num: "08", icon: BarChart3 },
  { id: "ews", label: "EWS", num: "09", icon: ShieldAlert },
  { id: "timeline", label: "Pipeline", num: "10", icon: Clock },
  { id: "cam", label: "CAM", num: "11", icon: FileText },
  { id: "health", label: "Health", num: "12", icon: Heart },
  { id: "macro", label: "Macro", num: "13", icon: Globe },
  { id: "esg", label: "ESG", num: "14", icon: Leaf },
  { id: "blockchain", label: "Chain", num: "15", icon: Link2 },
  { id: "defi", label: "DeFi", num: "16", icon: Coins },
  { id: "payments", label: "Payments", num: "17", icon: CreditCard },
  { id: "chat", label: "AI Chat", num: "18", icon: MessageSquare },
  { id: "portfolio", label: "Portfolio", num: "19", icon: LayoutGrid },
  { id: "altdata", label: "Alt Data", num: "20", icon: Satellite },
] as const;

type TabId = (typeof TABS)[number]["id"];

interface AnalyzedCompany {
  name: string;
  cin: string;
  sector: string;
  facility?: string;
  promoter?: string;
  requestedLoan?: string;
  compositeScore?: number;
  recommendation?: string;
  recommendedAmount?: string;
}

// Animated counter hook
function useCounter(target: number, duration: number, started: boolean) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (!started) return;
    const start = Date.now();
    const tick = () => {
      const elapsed = Date.now() - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(target * eased));
      if (progress < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, [target, duration, started]);
  return value;
}

// Dark mode storage key
const DM_KEY = "findesk_dark_mode";

export default function Home() {
  const [activeTab, setActiveTab] = useState<TabId>("analysis");
  const [analysisLoaded, setAnalysisLoaded] = useState(false);
  const [showUpload, setShowUpload] = useState(false);
  const [demoMode, setDemoMode] = useState(false);
  const [analyzedCompany, setAnalyzedCompany] = useState<AnalyzedCompany | null>(null);
  const [isDark, setIsDark] = useState(false);
  const [countersStarted, setCountersStarted] = useState(false);
  const heroRef = useRef<HTMLDivElement>(null);
  const { setAnalysis } = useAnalysis();

  // Dark mode init
  useEffect(() => {
    const saved = localStorage.getItem(DM_KEY);
    if (saved === "true") {
      setIsDark(true);
      document.documentElement.classList.add("dark");
    }
  }, []);

  const toggleDark = () => {
    const next = !isDark;
    setIsDark(next);
    localStorage.setItem(DM_KEY, String(next));
    document.documentElement.classList.toggle("dark", next);
  };

  // Trigger counters when landing page mounts
  useEffect(() => {
    if (!analysisLoaded) {
      const timer = setTimeout(() => setCountersStarted(true), 400);
      return () => clearTimeout(timer);
    }
  }, [analysisLoaded]);

  const stat1 = useCounter(30, 1200, countersStarted);   // <30s
  const stat2 = useCounter(14, 1500, countersStarted);   // 14 tabs
  const stat3 = useCounter(99, 1800, countersStarted);   // 99% accuracy
  const stat4 = useCounter(8, 1000, countersStarted);    // 8 RBI checks

  const handleAnalysisComplete = (data: Record<string, unknown>) => {
    const analysis = (data as { analysis?: Record<string, unknown> })?.analysis || data;
    const company = (analysis as { company?: Record<string, string> })?.company;
    const score = (analysis as { compositeScore?: number })?.compositeScore;
    const rec = (analysis as { recommendation?: string })?.recommendation;
    const amt = (analysis as { recommendedAmount?: string })?.recommendedAmount;

    if (company) {
      setAnalyzedCompany({
        name: company.name || "Uploaded Company",
        cin: company.cin || "N/A",
        sector: company.sector || "N/A",
        facility: company.facility,
        promoter: company.promoter,
        requestedLoan: company.requestedLoan,
        compositeScore: score,
        recommendation: rec,
        recommendedAmount: amt,
      });

      const fiveC = (analysis as Record<string, unknown>).fiveCScores as AnalysisData["fiveCScores"];
      const ratios = (analysis as Record<string, unknown>).ratios as AnalysisData["ratios"];
      const risks = (analysis as Record<string, unknown>).keyRisks as AnalysisData["keyRisks"];
      const strengths = (analysis as Record<string, unknown>).keyStrengths as AnalysisData["keyStrengths"];
      const summary = (analysis as Record<string, unknown>).executiveSummary as string;
      const src = ((data as Record<string, unknown>).source as string) || "ai-generated";

      setAnalysis({
        company: {
          name: company.name || "Uploaded Company",
          cin: company.cin || "N/A",
          sector: company.sector || "N/A",
          type: company.type,
          hq: company.facility,
          promoter: company.promoter,
          requestedLoan: company.requestedLoan,
          revenue: company.revenue,
          netWorth: company.netWorth,
        },
        fiveCScores: fiveC,
        ratios,
        compositeScore: score,
        recommendation: rec,
        recommendedAmount: amt,
        keyRisks: risks,
        keyStrengths: strengths,
        executiveSummary: summary,
        source: src as "pre-extracted" | "ai-generated",
      });
    }

    setAnalysisLoaded(true);
    setShowUpload(false);
    setDemoMode(false);
  };

  const handlePipelineStep = (step: number, status: string) => {
    console.log(`Pipeline step ${step}: ${status}`);
  };

  const handleStartDemo = () => {
    setDemoMode(true);
    setAnalyzedCompany(null);
    setAnalysis(null);
    setAnalysisLoaded(true);
    setShowUpload(false);
  };

  const handleLoadSample = () => {
    setDemoMode(false);
    setAnalyzedCompany(null);
    setAnalysis({ company: { name: COMPANY.name, cin: COMPANY.cin, sector: COMPANY.sector }, source: "sample" });
    setAnalysisLoaded(true);
    setShowUpload(false);
  };

  const currentCompany = demoMode
    ? {
        name: VIVRITI_CAPITAL.name,
        cin: VIVRITI_CAPITAL.cin,
        sector: VIVRITI_CAPITAL.sector,
        facility: VIVRITI_CAPITAL.hq,
        promoter: "Institutional (Lightrock, TVS Capital)",
        requestedLoan: "N/A",
      }
    : analyzedCompany
      ? {
          name: analyzedCompany.name,
          cin: analyzedCompany.cin,
          sector: analyzedCompany.sector,
          facility: analyzedCompany.facility || "",
          promoter: analyzedCompany.promoter || "",
          requestedLoan: analyzedCompany.requestedLoan || "N/A",
        }
      : COMPANY;

  const bannerDecision = analyzedCompany?.recommendation
    ? analyzedCompany.recommendation.replace("_", " ")
    : "Conditional";
  const bannerScore = analyzedCompany?.compositeScore || 68.2;
  const bannerAmount = analyzedCompany?.recommendedAmount || "₹12.00 Cr.";
  const bannerDecisionColor =
    bannerDecision.toUpperCase().includes("APPROVE") && !bannerDecision.toUpperCase().includes("CONDITIONAL")
      ? "#00CC66"
      : bannerDecision.toUpperCase().includes("REJECT")
        ? "#FF3366"
        : "#FF9900";

  // Navigate to a tab by index (for keyboard shortcuts)
  const handleKeyboardNavigate = (index: number) => {
    const tab = TABS[index];
    if (tab) setActiveTab(tab.id);
  };

  // ─── LANDING PAGE ─────────────────────────────────────────────────────────
  if (!analysisLoaded) {
    return (
      <div
        className="min-h-screen flex flex-col transition-colors duration-300"
        style={{
          background: isDark ? "#0a0a0a" : "#F4F4F0",
          backgroundImage: isDark
            ? "radial-gradient(#333 1px, transparent 1px)"
            : "radial-gradient(#d1d5db 1px, transparent 1px)",
          backgroundSize: "24px 24px",
          color: isDark ? "#f0f0f0" : "#111",
        }}
      >
        {/* Header */}
        <header
          className="border-b-2 px-4 md:px-6 py-2.5"
          style={{ background: isDark ? "#111" : "white", borderColor: isDark ? "#333" : "black" }}
        >
          <div className="max-w-[1400px] mx-auto flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <img src="/logo.png" alt="Findesk AI" className="h-9 w-auto flex-shrink-0" />
              <div className="min-w-0">
                <h1 className="text-base md:text-lg font-bold tracking-tight leading-none uppercase truncate">Findesk AI</h1>
                <span className="text-[9px] md:text-[10px] font-mono text-gray-500 uppercase tracking-widest hidden sm:block">
                  Smart Financial Intelligence Protocol
                </span>
              </div>
            </div>
            <button
              onClick={toggleDark}
              className="p-2 cursor-pointer border-2 bg-transparent transition-all"
              style={{
                borderColor: isDark ? "#444" : "#ddd",
                color: isDark ? "#aaa" : "#888",
                boxShadow: "2px 2px 0px #111",
              }}
              title="Toggle dark mode"
            >
              {isDark ? <Sun size={16} /> : <Moon size={16} />}
            </button>
          </div>
        </header>

        {/* Landing Content */}
        <div className="flex-1 flex items-center justify-center px-4 py-12 md:py-20" ref={heroRef}>
          <div className="max-w-2xl w-full space-y-8">
            {/* Hero */}
            <div className="text-center animate-fadeInUp">
              <span
                className="font-mono text-[10px] font-bold tracking-widest uppercase mb-3 block animate-pulse"
                style={{ color: "#0033FF" }}
              >
                [ CREDIT INTELLIGENCE PROTOCOL v2.0 ]
              </span>
              <h2
                className="text-3xl md:text-5xl font-bold tracking-tighter mb-4"
                style={{ color: isDark ? "#f0f0f0" : "#111" }}
              >
                Analyze any borrower.<br />
                <span style={{ color: "#0033FF" }}>Under 30 seconds.</span> Full CAM.
              </h2>
              <p className="text-sm md:text-base max-w-lg mx-auto" style={{ color: isDark ? "#aaa" : "#666" }}>
                Upload financial documents to generate a complete credit appraisal with Five C scoring,
                GST forensics, multi-agent debate, Monte Carlo stress testing, ESG intelligence, and RBI compliance.
              </p>
            </div>

            {/* Animated Stats */}
            <div
              className="grid grid-cols-4 gap-0 animate-fadeInUp"
              style={{ border: "2px solid #0033FF", boxShadow: "4px 4px 0px #111", animationDelay: "0.2s" }}
            >
              {[
                { label: "Analysis Time", value: `<${stat1}s`, unit: "" },
                { label: "AI Modules", value: String(stat2), unit: "tabs" },
                { label: "Accuracy", value: `${stat3}%`, unit: "" },
                { label: "RBI Checks", value: `${stat4}/8`, unit: "" },
              ].map((s, i, arr) => (
                <div
                  key={s.label}
                  className="p-3 md:p-4 text-center"
                  style={{
                    background: i === 0 ? "#0033FF" : isDark ? "#1a1a1a" : "white",
                    borderRight: i < arr.length - 1 ? "2px solid #0033FF" : "none",
                  }}
                >
                  <div
                    className="text-xl md:text-2xl font-extrabold metric-value"
                    style={{ color: i === 0 ? "white" : "#0033FF", fontFamily: "'JetBrains Mono', monospace" }}
                  >
                    {s.value}
                  </div>
                  <div className="text-[9px] font-mono uppercase tracking-wider mt-0.5" style={{ color: i === 0 ? "rgba(255,255,255,0.7)" : "#888" }}>
                    {s.label}
                  </div>
                </div>
              ))}
            </div>

            {/* Action Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <button
                onClick={() => setShowUpload(true)}
                className="text-left p-5 md:p-6 cursor-pointer transition-all group"
                style={{
                  background: isDark ? "#1a1a1a" : "white",
                  border: "2px solid #111",
                  boxShadow: "4px 4px 0px #111",
                  color: isDark ? "#f0f0f0" : "#111",
                }}
                onMouseEnter={(e) => { e.currentTarget.style.transform = "translate(-2px, -2px)"; e.currentTarget.style.boxShadow = "6px 6px 0px #111"; }}
                onMouseLeave={(e) => { e.currentTarget.style.transform = "translate(0, 0)"; e.currentTarget.style.boxShadow = "4px 4px 0px #111"; }}
              >
                <Upload size={24} color="#0033FF" className="mb-3" />
                <h3 className="text-base font-bold mb-1">Upload Documents</h3>
                <p className="text-[11px] mb-3" style={{ color: isDark ? "#888" : "#666" }}>
                  PDF, Excel, or images — annual reports, GST returns, bank statements
                </p>
                <span className="font-mono text-[10px] font-bold uppercase flex items-center gap-1" style={{ color: "#0033FF" }}>
                  Start analysis <ArrowRight size={12} />
                </span>
              </button>

              <button
                onClick={handleStartDemo}
                className="text-left p-5 md:p-6 cursor-pointer transition-all"
                style={{
                  background: isDark ? "#001a80" : "white",
                  border: "2px solid #0033FF",
                  boxShadow: "4px 4px 0px #0033FF",
                  color: isDark ? "#f0f0f0" : "#111",
                }}
                onMouseEnter={(e) => { e.currentTarget.style.transform = "translate(-2px, -2px)"; e.currentTarget.style.boxShadow = "6px 6px 0px #0033FF"; }}
                onMouseLeave={(e) => { e.currentTarget.style.transform = "translate(0, 0)"; e.currentTarget.style.boxShadow = "4px 4px 0px #0033FF"; }}
              >
                <Sparkles size={24} color="#0033FF" className="mb-3" />
                <h3 className="text-base font-bold mb-1">Vivriti Capital Case Study</h3>
                <p className="text-[11px] mb-3" style={{ color: isDark ? "#888" : "#666" }}>
                  Live analysis of Vivriti Capital using data from their FY25 annual report
                </p>
                <span className="font-mono text-[10px] font-bold uppercase flex items-center gap-1" style={{ color: "#0033FF" }}>
                  View case study <ArrowRight size={12} />
                </span>
              </button>
            </div>

            {/* Load sample */}
            <div className="text-center">
              <button
                onClick={handleLoadSample}
                className="font-mono text-[10px] uppercase tracking-wider cursor-pointer bg-transparent border-none transition-colors"
                style={{ color: isDark ? "#555" : "#999" }}
                onMouseEnter={e => { (e.target as HTMLElement).style.color = "#0033FF"; }}
                onMouseLeave={e => { (e.target as HTMLElement).style.color = isDark ? "#555" : "#999"; }}
              >
                or load sample borrower (Rathi Steels) →
              </button>
            </div>

            {/* Upload Section */}
            {showUpload && (
              <div className="animate-fadeInUp">
                <UploadSection
                  onAnalysisComplete={handleAnalysisComplete}
                  onPipelineStep={handlePipelineStep}
                />
              </div>
            )}

            {/* Feature Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-4">
              {[
                { label: "Five C Scoring", detail: "Weighted scorecard", icon: Brain },
                { label: "GST Forensics", detail: "3B vs 2A cross-check", icon: AlertTriangle },
                { label: "AI Committee", detail: "Hawk / Dove / Owl", icon: Users },
                { label: "Monte Carlo", detail: "1,000-run simulation", icon: Sliders },
                { label: "ESG Intelligence", detail: "SEBI BRSR framework", icon: Leaf },
                { label: "Health Score", detail: "5-dimension 0–100", icon: Heart },
                { label: "Macro Feed", detail: "RBI + MoSPI live", icon: Globe },
                { label: "Full CAM", detail: "Auto-generated PDF", icon: FileText },
              ].map((f) => {
                const Icon = f.icon;
                return (
                  <div
                    key={f.label}
                    className="p-3 text-center transition-all"
                    style={{
                      background: isDark ? "#1a1a1a" : "white",
                      border: isDark ? "1px solid #333" : "1px solid #ddd",
                    }}
                    onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = "#0033FF"; (e.currentTarget as HTMLElement).style.transform = "translateY(-2px)"; }}
                    onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = isDark ? "#333" : "#ddd"; (e.currentTarget as HTMLElement).style.transform = "translateY(0)"; }}
                  >
                    <Icon size={16} color="#0033FF" className="mx-auto mb-1" />
                    <p className="text-[11px] font-bold" style={{ color: isDark ? "#f0f0f0" : "#111" }}>{f.label}</p>
                    <p className="text-[9px] font-mono uppercase" style={{ color: isDark ? "#666" : "#aaa" }}>{f.detail}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer */}
        <footer
          className="border-t-2 px-4 md:px-6 py-3"
          style={{ background: isDark ? "#111" : "white", borderColor: isDark ? "#333" : "black" }}
        >
          <div className="max-w-[1400px] mx-auto flex flex-col sm:flex-row justify-between items-center gap-1">
            <p className="font-mono text-[9px] md:text-[10px] text-gray-500 uppercase tracking-wider">
              Findesk AI · Enterprise Credit Intelligence · 14 Analysis Modules
            </p>
            <p className="font-mono text-[9px] md:text-[10px] text-gray-500 uppercase tracking-wider">
              OpenAI + FinBERT + Monte Carlo + ESG + Multi-Agent CoT
            </p>
          </div>
        </footer>
      </div>
    );
  }

  // ─── FULL DASHBOARD ───────────────────────────────────────────────────────
  return (
    <div
      className="min-h-screen transition-colors duration-300"
      style={{
        background: isDark ? "#0a0a0a" : "#F4F4F0",
        backgroundImage: isDark
          ? "radial-gradient(#222 1px, transparent 1px)"
          : "radial-gradient(#d1d5db 1px, transparent 1px)",
        backgroundSize: "24px 24px",
        color: isDark ? "#f0f0f0" : "#111",
      }}
    >
      {/* Header */}
      <header
        className="sticky top-0 z-50 border-b-2 px-4 md:px-6 py-2.5"
        style={{ background: isDark ? "#111" : "white", borderColor: isDark ? "#333" : "black" }}
      >
        <div className="max-w-[1400px] mx-auto flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src="/logo.png"
              alt="Findesk AI"
              className="h-9 w-auto flex-shrink-0 cursor-pointer"
              onClick={() => { setAnalysisLoaded(false); setDemoMode(false); setShowUpload(false); setAnalyzedCompany(null); setAnalysis(null); setCountersStarted(false); }}
            />
            <div className="min-w-0">
              <h1
                className="text-base md:text-lg font-bold tracking-tight leading-none uppercase truncate cursor-pointer"
                onClick={() => { setAnalysisLoaded(false); setDemoMode(false); setShowUpload(false); setAnalyzedCompany(null); setAnalysis(null); setCountersStarted(false); }}
              >
                Findesk AI
              </h1>
              <span className="text-[9px] md:text-[10px] font-mono text-gray-500 uppercase tracking-widest hidden sm:block">
                Smart Financial Intelligence Protocol
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-shrink-0">
            {/* Dark Mode Toggle */}
            <button
              onClick={toggleDark}
              className="p-2 cursor-pointer border-2 bg-transparent transition-all"
              style={{ borderColor: isDark ? "#444" : "#ddd", color: isDark ? "#aaa" : "#888", boxShadow: "2px 2px 0px #111" }}
              title="Toggle dark mode"
            >
              {isDark ? <Sun size={14} /> : <Moon size={14} />}
            </button>

            <button
              onClick={() => setShowUpload(!showUpload)}
              className="font-mono text-[9px] md:text-[10px] font-bold border-2 px-2.5 md:px-4 py-1.5 uppercase tracking-wider cursor-pointer transition-colors whitespace-nowrap"
              style={{
                background: isDark ? "#1a1a1a" : "white",
                color: isDark ? "#f0f0f0" : "#111",
                borderColor: isDark ? "#444" : "black",
                boxShadow: "2px 2px 0px #111",
              }}
            >
              {showUpload ? "Hide" : "Upload"}
            </button>

            <button
              onClick={() => setDemoMode(!demoMode)}
              className="font-mono text-[9px] md:text-[10px] font-bold border-2 px-2.5 md:px-4 py-1.5 uppercase tracking-wider cursor-pointer transition-colors flex items-center gap-1.5 whitespace-nowrap"
              style={{
                background: demoMode ? "#0033FF" : isDark ? "#1a1a1a" : "white",
                color: demoMode ? "white" : isDark ? "#f0f0f0" : "#111",
                borderColor: demoMode ? "#0033FF" : isDark ? "#444" : "#111",
                boxShadow: demoMode ? "2px 2px 0px #001A80" : "2px 2px 0px #111",
              }}
            >
              <span className="w-1.5 h-1.5 rounded-full inline-block flex-shrink-0" style={{ background: demoMode ? "#00FF66" : "#FF3366" }} />
              <span className="hidden sm:inline">{demoMode ? "Case Study" : "Case Study"}</span>
              <span className="sm:hidden">{demoMode ? "Live" : "Demo"}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Company Banner */}
      <div
        className="border-b-2 px-4 md:px-6 py-4 md:py-6"
        style={{ background: isDark ? "#111" : "white", borderColor: isDark ? "#333" : "black" }}
      >
        <div className="max-w-[1400px] mx-auto flex flex-col lg:flex-row items-start lg:items-end justify-between gap-4">
          <div className="min-w-0 flex-1">
            <span className="font-mono text-[10px] font-bold tracking-widest uppercase mb-1 block" style={{ color: "#0033FF" }}>
              [ {demoMode ? "CASE_STUDY" : "ACTIVE_ANALYSIS"} ]
            </span>
            <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold tracking-tighter mb-1 break-words">
              {currentCompany.name}
            </h2>
            <p className="font-mono text-[10px] md:text-[11px] text-gray-500 break-all">
              CIN: {currentCompany.cin} &nbsp;|&nbsp; {currentCompany.sector}
            </p>
          </div>

          <div
            className="flex flex-wrap border-2 w-full lg:w-auto"
            style={{ borderColor: isDark ? "#333" : "black", boxShadow: "4px 4px 0px #111" }}
          >
            {demoMode ? (
              <>
                {[
                  { label: "Revenue", value: "₹1,347Cr" },
                  { label: "AUM", value: "₹9,081Cr" },
                  { label: "RoA", value: `${VIVRITI_RATIOS.roa}%` },
                  { label: "D/E", value: `${VIVRITI_RATIOS.deRatio}x` },
                ].map((m, i, arr) => (
                  <div
                    key={m.label}
                    className={`p-2.5 px-3 flex-1 min-w-[80px] ${i < arr.length - 1 ? "border-r-2" : ""}`}
                    style={{ background: isDark ? "#1a1a1a" : "#F4F4F0", borderColor: isDark ? "#333" : "black" }}
                  >
                    <p className="font-mono text-[8px] md:text-[9px] uppercase text-gray-500 mb-0.5 font-bold">{m.label}</p>
                    <p className="font-mono text-sm md:text-lg font-bold">{m.value}</p>
                  </div>
                ))}
                <div className="p-2.5 px-3 bg-black text-white flex flex-col justify-center flex-1 min-w-[80px] border-t-2 border-black sm:border-t-0 sm:border-l-2">
                  <p className="font-mono text-[8px] md:text-[9px] uppercase text-gray-400 mb-0.5">Credit Cost</p>
                  <p className="font-mono text-sm md:text-lg font-bold" style={{ color: "#FF3366" }}>{VIVRITI_RATIOS.creditCost}%</p>
                </div>
              </>
            ) : (
              <>
                {[
                  { label: "Requested", value: currentCompany.requestedLoan || "N/A", color: undefined },
                  { label: "Score", value: String(bannerScore), color: "#0033FF" },
                  { label: "Recommended", value: bannerAmount, color: "#0033FF" },
                ].map((m, i) => (
                  <div
                    key={m.label}
                    className="p-2.5 px-3 border-r-2 flex-1 min-w-[80px]"
                    style={{ background: isDark ? "#1a1a1a" : "#F4F4F0", borderColor: isDark ? "#333" : "black" }}
                  >
                    <p className="font-mono text-[8px] md:text-[9px] uppercase font-bold mb-0.5" style={{ color: m.color || "#888" }}>{m.label}</p>
                    <p className="font-mono text-sm md:text-lg font-bold" style={{ color: m.color }}>{m.value}</p>
                  </div>
                ))}
                <div className="p-2.5 px-3 bg-black text-white flex flex-col justify-center flex-1 min-w-[80px]">
                  <p className="font-mono text-[8px] md:text-[9px] uppercase text-gray-400 mb-0.5">AI Verdict</p>
                  <p className="font-mono text-sm md:text-lg font-bold uppercase" style={{ color: bannerDecisionColor }}>{bannerDecision}</p>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <nav
        className="w-full border-b-2"
        style={{ background: isDark ? "#111" : "white", borderColor: isDark ? "#333" : "black" }}
      >
        <div className="max-w-[1400px] mx-auto overflow-x-auto scrollbar-hide">
          <div className="flex min-w-max">
            {TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              const isNew = ["health", "macro", "esg", "blockchain", "defi", "payments", "chat", "portfolio", "altdata"].includes(tab.id);
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className="px-3 md:px-4 py-2.5 border-r cursor-pointer transition-all font-mono text-[9px] md:text-[10px] font-bold uppercase tracking-wider whitespace-nowrap relative"
                  style={{
                    background: isActive ? "#0033FF" : isDark ? "#111" : "white",
                    color: isActive ? "white" : isDark ? "#888" : "#555",
                    borderColor: isDark ? "#333" : "#e5e7eb",
                    borderBottom: isActive ? "2px solid #0033FF" : "none",
                  }}
                  onMouseEnter={e => { if (!isActive) { (e.currentTarget as HTMLElement).style.background = isDark ? "#1a1a1a" : "#f9f9f9"; } }}
                  onMouseLeave={e => { if (!isActive) { (e.currentTarget as HTMLElement).style.background = isDark ? "#111" : "white"; } }}
                >
                  {tab.num}. {tab.label}
                  {isNew && (
                    <span
                      className="absolute -top-0.5 -right-0.5 text-[7px] font-bold px-1 font-mono uppercase"
                      style={{ background: "#FF3366", color: "white" }}
                    >
                      new
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </nav>

      {/* Upload Section */}
      {showUpload && !demoMode && (
        <div className="px-4 md:px-6 pt-6 max-w-[1400px] mx-auto">
          <div className="max-w-2xl">
            <UploadSection
              onAnalysisComplete={handleAnalysisComplete}
              onPipelineStep={handlePipelineStep}
            />
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="px-4 md:px-6 py-6 md:py-8 max-w-[1400px] mx-auto">
        {demoMode ? (
          <VivritiDashboard />
        ) : (
          <>
            {activeTab === "research" && <ResearchAgent />}
            {activeTab === "analysis" && <FiveCAnalysis />}
            {activeTab === "debate" && <CreditCommittee />}
            {activeTab === "gst" && (
              <DataEnricher tabId="gst" fallback={<GSTForensics />}>
                {() => <GSTForensics />}
              </DataEnricher>
            )}
            {activeTab === "reconcile" && (
              <DataEnricher tabId="reconciliation" fallback={<Reconciliation />}>
                {() => <Reconciliation />}
              </DataEnricher>
            )}
            {activeTab === "whatif" && (
              <DataEnricher tabId="whatif" fallback={<WhatIfSimulator />}>
                {() => <WhatIfSimulator />}
              </DataEnricher>
            )}
            {activeTab === "benford" && (
              <DataEnricher tabId="benford" fallback={<BenfordAnalysis />}>
                {() => <BenfordAnalysis />}
              </DataEnricher>
            )}
            {activeTab === "peers" && (
              <DataEnricher tabId="peers" fallback={<PeerComparison />}>
                {() => <PeerComparison />}
              </DataEnricher>
            )}
            {activeTab === "ews" && (
              <DataEnricher tabId="ews" fallback={<EWSMonitor />}>
                {() => <EWSMonitor />}
              </DataEnricher>
            )}
            {activeTab === "timeline" && <Pipeline />}
            {activeTab === "cam" && <CAMOutput />}
            {activeTab === "health" && <HealthScore />}
            {activeTab === "macro" && <MacroFeed />}
            {activeTab === "esg" && <ESGAnalysis />}
            {activeTab === "blockchain" && <BlockchainAudit />}
            {activeTab === "defi" && <DeFiPool />}
            {activeTab === "payments" && <PaymentIntelligence />}
            {activeTab === "chat" && <CreditChat />}
            {activeTab === "portfolio" && <PortfolioMonitor />}
            {activeTab === "altdata" && <AlternativeData />}
          </>
        )}
      </main>

      {/* Footer */}
      <footer
        className="border-t-2 px-4 md:px-6 py-3"
        style={{ background: isDark ? "#111" : "white", borderColor: isDark ? "#333" : "black" }}
      >
        <div className="max-w-[1400px] mx-auto flex flex-col sm:flex-row justify-between items-center gap-1">
          <p className="font-mono text-[9px] md:text-[10px] text-gray-500 uppercase tracking-wider">
            Findesk AI · Enterprise Credit Intelligence · 14 Modules
          </p>
          <p className="font-mono text-[9px] md:text-[10px] text-gray-500 uppercase tracking-wider">
            OpenAI + FinBERT + Monte Carlo + ESG + Multi-Agent CoT
          </p>
        </div>
      </footer>

      {/* Keyboard Shortcuts */}
      <KeyboardShortcuts onNavigate={handleKeyboardNavigate} />
    </div>
  );
}
