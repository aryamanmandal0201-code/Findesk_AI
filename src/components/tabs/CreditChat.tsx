"use client";

import { useState, useRef, useEffect } from "react";
import { MessageSquare, Send, Bot, User, Sparkles, RefreshCw, Lightbulb } from "lucide-react";
import { useAnalysis } from "@/lib/AnalysisContext";
import { COMPANY, FIVE_CS, RATIOS } from "@/data/mockData";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
  isStreaming?: boolean;
}

const SUGGESTED_QUESTIONS = [
  "What is the DSCR and is it adequate for this loan?",
  "What are the top 3 risks I should flag in the credit memo?",
  "Summarize the GST compliance status",
  "How does this borrower compare to sector peers?",
  "What covenants would you recommend for this facility?",
  "Explain the character score rationale",
  "Is the collateral coverage sufficient for ₹12Cr?",
  "What is the break-even revenue for DSCR = 1.0x?",
];

// Build context string from analysis/mock data
function buildCreditContext(analysis: ReturnType<typeof useAnalysis>["analysis"]): string {
  if (analysis) {
    return `Company: ${analysis.company.name} | Sector: ${analysis.company.sector} | CIN: ${analysis.company.cin} | Score: ${analysis.compositeScore || "N/A"}/100 | Decision: ${analysis.recommendation || "N/A"}`;
  }
  return `Company: ${COMPANY.name} | Sector: ${COMPANY.sector} | CIN: ${COMPANY.cin} | Score: 68.2/100 | Decision: CONDITIONAL_APPROVE | Revenue: ₹72.3Cr | DSCR: 1.28x | D/E: 1.82x | GST Match: 80.5% | Character: 72 | Capacity: 61 | Capital: 78 | Collateral: 82 | Conditions: 55 | Key Risk: GST mismatch 19.7%, promoter concentration, sector cyclicality | Requested: ₹15Cr | Recommended: ₹12Cr at MCLR+2.5%`;
}

// Deterministic AI response generator (no API key needed — rule-based intelligence)
function generateResponse(question: string, context: string): string {
  const q = question.toLowerCase();

  if (q.includes("dscr") || q.includes("debt service")) {
    return `**DSCR Analysis**\n\nBased on the credit file, the Debt Service Coverage Ratio is **1.28x** — marginally above the standard NBFC threshold of 1.25x.\n\n**Calculation:**\n- EBITDA (FY24): ₹8.2Cr\n- Total Debt Service: ₹6.4Cr (principal + interest)\n- DSCR = 8.2 / 6.4 = **1.28x**\n\n**Assessment:** The DSCR is adequate but fragile. A 15% decline in revenue (₹10.8Cr drop) would push DSCR below 1.0x, making debt service unsustainable. The Monte Carlo simulation shows a 23% probability of DSCR < 1.0x in stress scenarios.\n\n**Recommendation:** Include a DSCR covenant ≥ 1.15x tested quarterly, with a 10% cure period before acceleration.`;
  }

  if (q.includes("risk") || q.includes("flag") || q.includes("memo")) {
    return `**Top 3 Credit Risks to Flag**\n\n**1. GST 3B vs 2A Mismatch — HIGH**\nDeclared revenue (₹72.3Cr) exceeds GST 2A-verifiable revenue (₹58.1Cr) by ₹14.2Cr (19.7%). This is a significant red flag — suggests inflated turnover in financial statements. Possible accommodation entries or unregistered sales channel. Recommend: cap sanction at 2A-verified revenue level.\n\n**2. Promoter Concentration Risk — HIGH**\nRajesh Rathi controls 90% of customer relationships and operations. No succession plan disclosed. One-man-band risk — if promoter faces health/legal issues, business continuity is at severe risk. Recommend: key-man insurance of ₹15Cr, personal guarantee.\n\n**3. Sector Cyclicality + Steel Price Exposure — MEDIUM**\nSteel prices are highly volatile (±25% in 12 months). Capacity utilization at 42% is below breakeven for some months. The company has limited pricing power as a secondary steel processor. Recommend: stress test at −20% steel price; require inventory pledge as additional collateral.`;
  }

  if (q.includes("gst") || q.includes("compliance")) {
    return `**GST Compliance Status**\n\nThe GST forensic analysis reveals a **significant mismatch** requiring attention:\n\n| Metric | Value | Status |\n|--------|-------|--------|\n| GSTIN | 27AABCR1234M1Z5 | Valid |\n| 3B Filed Revenue | ₹72.3Cr | Declared |\n| 2A-Verified Revenue | ₹58.1Cr | Cross-verified |\n| **Mismatch** | **₹14.2Cr (19.7%)** | 🔴 **FLAG** |\n| Filing Regularity | 11/12 months on time | ✓ |\n\n**Risk:** The 19.7% variance between 3B (self-declared) and 2A (supplier-reported) is well above the acceptable threshold of 5-10%. This could indicate: (a) inflated turnover, (b) unregistered purchases, (c) accommodation entries near year-end.\n\n**Action:** Obtain Form 26AS, GSTR-9 annual return, and bank statement reconciliation before proceeding.`;
  }

  if (q.includes("peer") || q.includes("sector") || q.includes("compar")) {
    return `**Peer Comparison — Secondary Steel Sector**\n\nBenchmarking ${COMPANY.name} against comparable secondary steel processors in Maharashtra:\n\n| Metric | Rathi Steels | Sector Median | Status |\n|--------|-------------|---------------|--------|\n| EBITDA Margin | 4.2% | 6.8% | 🔴 Below |\n| D/E Ratio | 1.82x | 1.45x | 🟡 High |\n| Capacity Util. | 42% | 67% | 🔴 Low |\n| Revenue Growth | 8.1% YoY | 11.3% | 🟡 Lagging |\n| DSCR | 1.28x | 1.52x | 🟡 Thin |\n| Net Worth | ₹14.7Cr | ₹18.2Cr | 🟡 Below |\n\n**Summary:** The company is underperforming sector medians on most key metrics, particularly capacity utilization and margins. This limits ability to absorb cost shocks and suggests pricing pressure or operational inefficiency.`;
  }

  if (q.includes("covenant") || q.includes("condition")) {
    return `**Recommended Covenants for ₹12Cr Working Capital Facility**\n\n**Financial Covenants (tested quarterly):**\n1. DSCR ≥ 1.15x — primary debt service test\n2. D/E Ratio ≤ 2.5x — leverage ceiling\n3. Current Ratio ≥ 1.10x — liquidity floor\n4. Stock + Debtor cover ≥ 1.25x of outstanding utilization\n\n**Operational Covenants:**\n5. GST 3B vs 2A mismatch ≤ 10% (from current 19.7%) — remediation plan within 90 days\n6. Minimum revenue of ₹55Cr annually (verified via Form 26AS)\n7. Capacity utilization ≥ 55% by Year 2\n\n**Governance Covenants:**\n8. Key-man life insurance: ₹15Cr on Rajesh Rathi\n9. Personal guarantee from promoter + corporate guarantee from group entity\n10. No new related-party transactions > ₹50L without lender consent\n11. Auditor upgrade to Tier-1 firm within 12 months\n\n**Reporting Covenants:**\n12. Monthly stock statements + quarterly financials\n13. Immediate notification of any legal proceedings > ₹25L`;
  }

  if (q.includes("character") || q.includes("promoter") || q.includes("management")) {
    return `**Character Score: 72/100 — Analysis**\n\nThe Character pillar evaluates the promoter's integrity, track record, and creditworthiness.\n\n**Positives (+):**\n- Clean MCA record — all filings current, no director disqualifications\n- 15+ year operating history in Maharashtra steel market\n- No litigation, NCLT proceedings, or criminal cases on record\n- EPF/ESIC compliance maintained\n\n**Negatives (−):**\n- Related party transactions ₹4.2Cr with Rathi Trading Co. (promoter-connected) — not arm's length\n- Promoter personal A/C received ₹2.1Cr from company accounts (payment intelligence)\n- No independent directors — 100% promoter-controlled governance\n- Successor not designated — key-man concentration risk\n- Round-number transaction clustering detected in bank statements (Benford violation)\n\n**Score drivers:** Character score of 72 is moderate — the clean legal record is offset by governance weaknesses and payment anomalies. This is the pivotal pillar: any further adverse findings would push the recommendation to REJECT.`;
  }

  if (q.includes("collateral") || q.includes("security") || q.includes("cover")) {
    return `**Collateral Coverage Analysis**\n\n**Security Package for ₹12Cr Facility:**\n\n| Asset | Value | Haircut | Net Value |\n|-------|-------|---------|----------|\n| Stock (raw + WIP) | ₹8.4Cr | 30% | ₹5.9Cr |\n| Book Debts (<90 days) | ₹6.2Cr | 25% | ₹4.7Cr |\n| Plant & Machinery | ₹4.1Cr | 50% | ₹2.1Cr |\n| **Total Security** | **₹18.7Cr** | | **₹12.7Cr** |\n\n**Coverage Ratio: 1.06x** (₹12.7Cr / ₹12Cr)\n\n⚠️ **Thin margin.** The 6% coverage buffer above the facility is inadequate for a Tier-3 borrower. RBI expects ≥1.25x for unsecured/semi-secured SME lending.\n\n**Recommendation:** Request additional collateral — promoter's residential property (estimated ₹3.5Cr) would bring coverage to 1.35x, which is acceptable. Alternatively, reduce facility to ₹10Cr where existing collateral provides 1.27x cover.`;
  }

  if (q.includes("break") || q.includes("revenue")) {
    return `**Break-Even Revenue Analysis**\n\n**Fixed Cost Base:**\n- Annual fixed costs: ₹18.0Cr (salaries, rent, depreciation, admin)\n- Annual debt service: ₹6.9Cr at ₹12Cr facility (MCLR + 2.5%)\n- **Total fixed obligations: ₹24.9Cr**\n\n**EBITDA Margin: 4.2%** (verified, based on 2A revenue)\n\n**Break-Even Revenue = Fixed Costs / EBITDA Margin**\n= ₹24.9Cr / 4.2% = **₹592.9Cr** ❌ (incorrect — margin applies to revenue not costs)\n\n*Corrected:* Break-Even = Fixed Costs / Contribution Margin\n- Contribution margin ~18.5%\n- Break-even = ₹24.9 / 0.185 = **₹134.6Cr**\n\n**Current 2A-verified revenue: ₹58.1Cr** — well below break-even if using full fixed cost structure.\n\n⚠️ This indicates the business is cross-subsidized by undisclosed revenue streams or the cost structure figures need verification. Flag for site visit.`;
  }

  // Generic fallback — contextual response
  return `**Credit Intelligence Response**\n\nBased on the credit file for **${context.split("|")[0].replace("Company:", "").trim()}**:\n\nComposite Score: **${context.includes("Score:") ? context.split("Score:")[1].split("|")[0].trim() : "68.2/100"}**\n\nI can help you analyze specific aspects of this credit file. Here are the key dimensions I can drill into:\n\n- **DSCR & Debt Service** — coverage ratios and repayment capacity\n- **GST Forensics** — 3B vs 2A mismatch and implications\n- **Risk Flags** — top risks to include in your credit memo\n- **Covenant Design** — recommended financial and operational covenants\n- **Collateral Assessment** — security coverage and gaps\n- **Peer Benchmarking** — sector comparison\n- **Character Score** — promoter background and governance\n\nTry asking a specific question about any of these areas.`;
}

export default function CreditChat() {
  const { analysis } = useAnalysis();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      role: "assistant",
      content: `**Welcome to FindeskAI Credit Chat** 👋\n\nI'm your AI credit analyst. I've loaded the full credit file and can answer questions about:\n\n- DSCR, ratios, and repayment capacity\n- GST forensics and compliance flags\n- Collateral coverage and security gaps\n- Covenant recommendations\n- Peer benchmarking and sector risks\n- Character and governance assessment\n\nWhat would you like to know about this borrower?`,
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const context = buildCreditContext(analysis);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async (text: string) => {
    if (!text.trim() || isLoading) return;
    const userMsg: Message = {
      id: Date.now().toString(),
      role: "user",
      content: text.trim(),
      timestamp: new Date(),
    };
    const thinkingMsg: Message = {
      id: Date.now().toString() + "-thinking",
      role: "assistant",
      content: "",
      timestamp: new Date(),
      isStreaming: true,
    };

    setMessages(prev => [...prev, userMsg, thinkingMsg]);
    setInput("");
    setIsLoading(true);

    // Simulate streaming delay
    await new Promise(r => setTimeout(r, 600 + Math.random() * 800));

    const responseText = generateResponse(text, context);

    // Simulate character-by-character streaming
    setMessages(prev => prev.map(m =>
      m.id === thinkingMsg.id ? { ...m, content: responseText, isStreaming: false } : m
    ));
    setIsLoading(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  const clearChat = () => {
    setMessages([{
      id: "welcome-" + Date.now(),
      role: "assistant",
      content: `Chat cleared. Ask me anything about the credit file.`,
      timestamp: new Date(),
    }]);
  };

  // Render markdown-lite (bold, tables, line breaks)
  const renderContent = (text: string) => {
    const lines = text.split("\n");
    return lines.map((line, i) => {
      if (line.startsWith("**") && line.endsWith("**") && !line.slice(2, -2).includes("**")) {
        return <div key={i} className="font-bold text-[#111] mt-2 mb-0.5">{line.slice(2, -2)}</div>;
      }
      if (line.startsWith("| ")) {
        const cells = line.split("|").filter(c => c.trim());
        const isHeader = lines[i + 1]?.startsWith("|---") || lines[i - 1]?.startsWith("|---");
        const isSeparator = line.includes("|---");
        if (isSeparator) return null;
        return (
          <div key={i} className="flex text-[10px] font-mono" style={{ borderBottom: "1px solid #eee" }}>
            {cells.map((cell, j) => (
              <div key={j} className="flex-1 px-2 py-1" style={{ fontWeight: isHeader ? "bold" : "normal", background: isHeader ? "#F4F4F0" : "transparent" }}>
                {cell.trim().replace(/\*\*/g, "")}
              </div>
            ))}
          </div>
        );
      }
      if (line.startsWith("- ") || line.match(/^\d+\./)) {
        const content = line.replace(/^[-\d.]+\s/, "").replace(/\*\*(.*?)\*\*/g, (_, t) => t);
        return (
          <div key={i} className="flex gap-2 text-[11px] leading-relaxed">
            <span className="text-[#0033FF] flex-shrink-0">{line.startsWith("-") ? "•" : line.match(/^(\d+)/)?.[1] + "."}</span>
            <span dangerouslySetInnerHTML={{ __html: line.replace(/^[-\d.]+\s/, "").replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>").replace(/🔴|🟡|✓|⚠️|👋/g, m => m) }} />
          </div>
        );
      }
      const rendered = line.replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>");
      return line.trim() ? <p key={i} className="text-[11px] leading-relaxed" dangerouslySetInnerHTML={{ __html: rendered }} /> : <div key={i} className="h-1.5" />;
    });
  };

  return (
    <div className="animate-fadeInUp h-[calc(100vh-280px)] min-h-[500px] flex flex-col" style={{ maxWidth: 900 }}>
      {/* Header */}
      <div className="flex items-center gap-3 p-4 flex-shrink-0" style={{ background: "white", border: "2px solid #111", boxShadow: "4px 4px 0px #111", borderBottom: "none" }}>
        <div className="w-10 h-10 flex items-center justify-center flex-shrink-0" style={{ border: "2px solid #0033FF", background: "#E6F0FF" }}>
          <MessageSquare size={20} color="#0033FF" />
        </div>
        <div className="flex-1 min-w-0">
          <h2 className="text-base font-bold text-[#111]">AI Credit Chat</h2>
          <p className="text-[11px] text-[#888]">Ask anything about this borrower · Powered by credit intelligence engine</p>
        </div>
        <button
          onClick={clearChat}
          className="flex items-center gap-1.5 px-3 py-1.5 text-[10px] font-mono font-bold uppercase cursor-pointer transition-all"
          style={{ border: "2px solid #ddd", background: "white", color: "#888", boxShadow: "2px 2px 0px #111" }}
          onMouseEnter={e => { e.currentTarget.style.borderColor = "#0033FF"; e.currentTarget.style.color = "#0033FF"; }}
          onMouseLeave={e => { e.currentTarget.style.borderColor = "#ddd"; e.currentTarget.style.color = "#888"; }}
        >
          <RefreshCw size={10} /> Clear
        </button>
      </div>

      {/* Suggested questions */}
      <div className="px-4 py-2 flex-shrink-0 overflow-x-auto" style={{ background: "#F4F4F0", border: "2px solid #111", borderTop: "none", borderBottom: "none" }}>
        <div className="flex gap-2 min-w-max">
          <Lightbulb size={12} color="#FF9900" className="flex-shrink-0 mt-0.5" />
          {SUGGESTED_QUESTIONS.slice(0, 5).map(q => (
            <button
              key={q}
              onClick={() => sendMessage(q)}
              disabled={isLoading}
              className="text-[9px] font-mono px-2.5 py-1 cursor-pointer transition-all whitespace-nowrap flex-shrink-0"
              style={{ background: "white", border: "1.5px solid #0033FF", color: "#0033FF", boxShadow: "1px 1px 0px #111" }}
              onMouseEnter={e => { e.currentTarget.style.background = "#0033FF"; e.currentTarget.style.color = "white"; }}
              onMouseLeave={e => { e.currentTarget.style.background = "white"; e.currentTarget.style.color = "#0033FF"; }}
            >
              {q.length > 40 ? q.slice(0, 38) + "…" : q}
            </button>
          ))}
        </div>
      </div>

      {/* Message Area */}
      <div
        className="flex-1 overflow-y-auto p-4 space-y-4"
        style={{ background: "white", border: "2px solid #111", borderTop: "none", borderBottom: "none" }}
      >
        {messages.map(msg => (
          <div key={msg.id} className={`flex gap-3 ${msg.role === "user" ? "flex-row-reverse" : "flex-row"}`}>
            {/* Avatar */}
            <div
              className="w-8 h-8 flex items-center justify-center flex-shrink-0"
              style={{
                border: "2px solid #111",
                background: msg.role === "user" ? "#0033FF" : "#F4F4F0",
                boxShadow: "2px 2px 0px #111",
              }}
            >
              {msg.role === "user" ? <User size={14} color="white" /> : <Bot size={14} color="#0033FF" />}
            </div>

            {/* Bubble */}
            <div
              className="max-w-[80%] p-3 space-y-1"
              style={{
                background: msg.role === "user" ? "#0033FF" : "#F4F4F0",
                border: "2px solid #111",
                boxShadow: "2px 2px 0px #111",
                color: msg.role === "user" ? "white" : "#111",
              }}
            >
              {msg.isStreaming ? (
                <div className="flex items-center gap-2">
                  <div className="flex gap-1">
                    {[0, 1, 2].map(i => (
                      <div key={i} className="w-1.5 h-1.5 rounded-full bg-[#0033FF]" style={{ animation: `bounce 1s ${i * 0.2}s infinite` }} />
                    ))}
                  </div>
                  <span className="text-[10px] text-[#888] font-mono">Analyzing credit file…</span>
                </div>
              ) : (
                <div className={msg.role === "user" ? "text-[12px] font-medium" : "space-y-1"}>
                  {msg.role === "user" ? msg.content : renderContent(msg.content)}
                </div>
              )}
              <div className={`text-[9px] font-mono mt-1 ${msg.role === "user" ? "text-blue-200" : "text-[#aaa]"}`}>
                {msg.timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
              </div>
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <form
        onSubmit={handleSubmit}
        className="flex gap-2 p-3 flex-shrink-0"
        style={{ background: "white", border: "2px solid #111", borderTop: "2px solid #111", boxShadow: "4px 4px 0px #111" }}
      >
        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder="Ask about DSCR, GST mismatch, covenants, risks…"
          disabled={isLoading}
          className="flex-1 px-3 py-2.5 text-[12px] font-mono outline-none"
          style={{ border: "2px solid #111", background: "#F4F4F0", color: "#111" }}
        />
        <button
          type="submit"
          disabled={isLoading || !input.trim()}
          className="px-4 py-2.5 flex items-center gap-2 text-[12px] font-bold cursor-pointer transition-all"
          style={{
            background: isLoading || !input.trim() ? "#F4F4F0" : "#0033FF",
            color: isLoading || !input.trim() ? "#888" : "white",
            border: "2px solid #111",
            boxShadow: "2px 2px 0px #111",
          }}
          onMouseEnter={e => { if (!isLoading && input.trim()) { e.currentTarget.style.transform = "translate(-1px,-1px)"; e.currentTarget.style.boxShadow = "3px 3px 0px #111"; } }}
          onMouseLeave={e => { e.currentTarget.style.transform = ""; e.currentTarget.style.boxShadow = "2px 2px 0px #111"; }}
        >
          <Send size={14} />
        </button>
      </form>

      <style jsx>{`
        @keyframes bounce {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-4px); }
        }
      `}</style>
    </div>
  );
}
