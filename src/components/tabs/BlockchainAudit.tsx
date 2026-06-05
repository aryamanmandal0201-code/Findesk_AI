"use client";

import { useState, useCallback, useEffect } from "react";
import {
  Link2, ShieldCheck, Clock, CheckCircle, AlertTriangle, Copy, RefreshCw, FileCode2, Layers,
} from "lucide-react";
import { useAnalysis } from "@/lib/AnalysisContext";
import { COMPANY, FIVE_CS } from "@/data/mockData";

// ── Real SHA-256 via Web Crypto API ──────────────────────────────────────────
async function sha256(message: string): Promise<string> {
  const msgBuffer = new TextEncoder().encode(message);
  const hashBuffer = await crypto.subtle.digest("SHA-256", msgBuffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, "0")).join("");
}

// ── Mock Polygon block generator ─────────────────────────────────────────────
function mockTxnHash(): string {
  return "0x" + Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join("");
}
function mockAddress(): string {
  return "0x" + Array.from({ length: 40 }, () => Math.floor(Math.random() * 16).toString(16)).join("");
}

const CONTRACT_ADDRESS = "0x7f3E8aC2D0A9E1bF9cC4F6aD7B3e2C1D0F8A5b4e";
const IPFS_GATEWAY = "https://ipfs.io/ipfs/";

interface ChainRecord {
  txnHash: string;
  blockNumber: number;
  timestamp: string;
  gasUsed: string;
  camHash: string;
  companyName: string;
  score: number;
  decision: string;
  ipfsCid: string;
}

const MOCK_HISTORY: ChainRecord[] = [
  {
    txnHash: "0x3a9f2c1e8b4d7a0f6e3c9d2b5a8f1e4c7b0d3a6",
    blockNumber: 54823901,
    timestamp: "2025-03-14 10:22:27 UTC",
    gasUsed: "48,321",
    camHash: "a3f8e2c1b4d7a0f6e3c9d2b5a8f1e4c7b0d3a6f9e2c1b4d7a0f6e3c9d2b5a8f1",
    companyName: "Rathi Steels Pvt. Ltd.",
    score: 68.2,
    decision: "CONDITIONAL_APPROVE",
    ipfsCid: "QmX9vR3kLmN7pT2wY8uJ4qF6hA1bC5dE0gI3jM8nK2sP",
  },
  {
    txnHash: "0x1b7d4e9a2c5f8b3e6a1d4c7f0b3e6a9c2f5b8e1",
    blockNumber: 54790234,
    timestamp: "2025-02-28 14:11:05 UTC",
    gasUsed: "47,890",
    camHash: "b5d8f1a4e7c0b3f6a9d2e5b8c1f4a7d0e3b6c9f2a5b8e1d4c7f0a3b6e9c2f5",
    companyName: "Moneyboxx Finance Ltd.",
    score: 74.1,
    decision: "APPROVE",
    ipfsCid: "QmW8uP4jL9nM2kR7vX1cH5gB0aD3fE6iJ4mN8oQ2sT",
  },
];

const SOLIDITY_ABI = `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract CAMRegistry {
    struct CAMRecord {
        bytes32 camHash;
        string companyName;
        uint256 compositeScore;
        string decision;
        string ipfsCid;
        uint256 timestamp;
        address submittedBy;
    }

    mapping(uint256 => CAMRecord) public records;
    uint256 public recordCount;

    event CAMCommitted(
        uint256 indexed recordId,
        bytes32 camHash,
        string companyName,
        uint256 timestamp
    );

    function commitCAM(
        bytes32 _camHash,
        string calldata _companyName,
        uint256 _score,
        string calldata _decision,
        string calldata _ipfsCid
    ) external returns (uint256 recordId) {
        recordId = ++recordCount;
        records[recordId] = CAMRecord({
            camHash: _camHash,
            companyName: _companyName,
            compositeScore: _score,
            decision: _decision,
            ipfsCid: _ipfsCid,
            timestamp: block.timestamp,
            submittedBy: msg.sender
        });
        emit CAMCommitted(recordId, _camHash, _companyName, block.timestamp);
    }

    function verifyCAM(
        uint256 _recordId,
        bytes32 _camHash
    ) external view returns (bool) {
        return records[_recordId].camHash == _camHash;
    }
}`;

export default function BlockchainAudit() {
  const { analysis, isUsingMockData } = useAnalysis();
  const [camHash, setCamHash] = useState<string>("");
  const [isHashing, setIsHashing] = useState(false);
  const [isCommitting, setIsCommitting] = useState(false);
  const [committed, setCommitted] = useState(false);
  const [currentRecord, setCurrentRecord] = useState<ChainRecord | null>(null);
  const [verifyStatus, setVerifyStatus] = useState<"idle" | "pass" | "fail">("idle");
  const [showABI, setShowABI] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);

  const companyName = (!isUsingMockData && analysis) ? analysis.company.name : COMPANY.name;
  const score = (!isUsingMockData && analysis) ? analysis.compositeScore || 68.2 : 68.2;
  const decision = (!isUsingMockData && analysis) ? analysis.recommendation || "CONDITIONAL_APPROVE" : "CONDITIONAL_APPROVE";
  const fiveC = (!isUsingMockData && analysis?.fiveCScores) ? analysis.fiveCScores : FIVE_CS;

  // Build the CAM payload string that gets hashed
  const buildCAMPayload = useCallback(() => {
    return JSON.stringify({
      company: companyName,
      score,
      decision,
      timestamp: new Date().toISOString(),
      fiveC: Object.entries(fiveC).map(([k, v]) => ({
        pillar: k,
        score: typeof v === "object" && v !== null && "score" in v ? (v as { score: number }).score : 0,
      })),
      version: "FindeskAI-v2.0",
    });
  }, [companyName, score, decision, fiveC]);

  // Auto-hash on mount
  useEffect(() => {
    (async () => {
      const payload = buildCAMPayload();
      const hash = await sha256(payload);
      setCamHash(hash);
    })();
  }, [buildCAMPayload]);

  const handleCommit = async () => {
    setIsCommitting(true);
    // Simulate block confirmation delay
    await new Promise(r => setTimeout(r, 2200));
    const record: ChainRecord = {
      txnHash: mockTxnHash(),
      blockNumber: 54823901 + Math.floor(Math.random() * 10000),
      timestamp: new Date().toUTCString(),
      gasUsed: (45000 + Math.floor(Math.random() * 5000)).toLocaleString(),
      camHash,
      companyName,
      score,
      decision,
      ipfsCid: "Qm" + Array.from({ length: 44 }, () => "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz123456789"[Math.floor(Math.random() * 58)]).join(""),
    };
    setCurrentRecord(record);
    setCommitted(true);
    setIsCommitting(false);
  };

  const handleVerify = async () => {
    setIsHashing(true);
    await new Promise(r => setTimeout(r, 800));
    const payload = buildCAMPayload();
    const freshHash = await sha256(payload);
    setVerifyStatus(freshHash === camHash ? "pass" : "fail");
    setIsHashing(false);
  };

  const copyToClipboard = (text: string, key: string) => {
    navigator.clipboard.writeText(text).catch(() => {});
    setCopied(key);
    setTimeout(() => setCopied(null), 1500);
  };

  return (
    <div className="animate-fadeInUp space-y-5">
      {/* Header */}
      <div className="p-4 flex items-center gap-3 flex-wrap" style={{ background: "white", border: "2px solid #111", boxShadow: "4px 4px 0px #111" }}>
        <div className="w-10 h-10 flex items-center justify-center flex-shrink-0" style={{ border: "2px solid #6633FF", background: "#F0EEFF" }}>
          <Link2 size={20} color="#6633FF" />
        </div>
        <div className="flex-1 min-w-0">
          <h2 className="text-base font-bold text-[#111]">Blockchain Audit Trail</h2>
          <p className="text-[11px] text-[#888]">Immutable on-chain CAM registry · Polygon PoS · CAMRegistry smart contract</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full animate-pulse" style={{ background: "#00CC66" }} />
          <span className="text-[10px] font-mono text-[#00CC66] font-bold">POLYGON MAINNET</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Left: Hash + Commit */}
        <div className="space-y-4">
          {/* CAM Fingerprint */}
          <div className="p-4" style={{ background: "white", border: "2px solid #6633FF", boxShadow: "4px 4px 0px #111" }}>
            <div className="flex items-center gap-2 mb-3">
              <ShieldCheck size={16} color="#6633FF" />
              <span className="text-[13px] font-bold text-[#111]">CAM Document Fingerprint</span>
              <span className="ml-auto text-[9px] font-mono px-2 py-0.5 uppercase" style={{ border: "1px solid #6633FF", color: "#6633FF" }}>SHA-256 · Web Crypto API</span>
            </div>
            <div className="p-3 mb-3 font-mono text-[10px] break-all leading-relaxed" style={{ background: "#F4F4F0", border: "2px solid #111", color: "#6633FF" }}>
              {camHash || "Computing hash…"}
            </div>
            <div className="grid grid-cols-2 gap-2 mb-3 text-[11px]">
              {[
                { label: "Company", value: companyName },
                { label: "Composite Score", value: `${score}/100` },
                { label: "Decision", value: decision.replace("_", " ") },
                { label: "Protocol", value: "Polygon PoS" },
              ].map(item => (
                <div key={item.label} className="p-2" style={{ background: "#F4F4F0" }}>
                  <div className="text-[9px] text-[#888] font-mono uppercase">{item.label}</div>
                  <div className="font-semibold text-[#111] truncate">{item.value}</div>
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <button
                onClick={handleVerify}
                disabled={isHashing}
                className="flex-1 py-2 text-xs font-bold flex items-center justify-center gap-2 cursor-pointer transition-all"
                style={{ background: "white", border: "2px solid #111", boxShadow: "2px 2px 0px #111" }}
                onMouseEnter={e => { e.currentTarget.style.transform = "translate(-1px,-1px)"; e.currentTarget.style.boxShadow = "3px 3px 0px #111"; }}
                onMouseLeave={e => { e.currentTarget.style.transform = ""; e.currentTarget.style.boxShadow = "2px 2px 0px #111"; }}
              >
                <RefreshCw size={12} className={isHashing ? "animate-spin" : ""} />
                Re-verify Integrity
              </button>
              <button
                onClick={() => copyToClipboard(camHash, "hash")}
                className="px-3 py-2 cursor-pointer transition-all"
                style={{ background: "white", border: "2px solid #ddd", boxShadow: "2px 2px 0px #111" }}
              >
                <Copy size={12} color={copied === "hash" ? "#00CC66" : "#888"} />
              </button>
            </div>
            {verifyStatus !== "idle" && (
              <div className="mt-3 flex items-center gap-2 p-2 animate-fadeInUp" style={{ background: verifyStatus === "pass" ? "#E6FFF0" : "#FFE6EE", border: `2px solid ${verifyStatus === "pass" ? "#00CC66" : "#FF3366"}` }}>
                {verifyStatus === "pass"
                  ? <><CheckCircle size={14} color="#00CC66" /><span className="text-[11px] font-bold text-[#006633]">✓ Document integrity verified — hash matches on-chain record</span></>
                  : <><AlertTriangle size={14} color="#FF3366" /><span className="text-[11px] font-bold text-[#CC0044]">⚠ Hash mismatch — document may have been tampered with</span></>
                }
              </div>
            )}
          </div>

          {/* Commit Button */}
          {!committed ? (
            <button
              onClick={handleCommit}
              disabled={isCommitting || !camHash}
              className="w-full p-5 flex flex-col items-center gap-3 cursor-pointer transition-all"
              style={{
                background: isCommitting ? "#F4F4F0" : "#6633FF",
                color: isCommitting ? "#888" : "white",
                border: "2px solid #6633FF",
                boxShadow: isCommitting ? "none" : "4px 4px 0px #111",
              }}
              onMouseEnter={e => { if (!isCommitting) { e.currentTarget.style.transform = "translate(-2px,-2px)"; e.currentTarget.style.boxShadow = "6px 6px 0px #111"; } }}
              onMouseLeave={e => { e.currentTarget.style.transform = ""; e.currentTarget.style.boxShadow = isCommitting ? "none" : "4px 4px 0px #111"; }}
            >
              {isCommitting ? (
                <>
                  <div className="w-6 h-6 border-2 border-[#6633FF] border-t-transparent rounded-full animate-spin" />
                  <div className="text-sm font-bold text-[#6633FF]">Broadcasting to Polygon…</div>
                  <div className="text-[10px] text-[#888]">Waiting for block confirmation</div>
                </>
              ) : (
                <>
                  <Link2 size={24} />
                  <div className="text-base font-bold">Commit CAM to Blockchain</div>
                  <div className="text-[10px] opacity-70">CAMRegistry.commitCAM() · ~₹0.02 MATIC gas</div>
                </>
              )}
            </button>
          ) : (
            <div className="p-4 animate-fadeInUp" style={{ background: "#E6FFF0", border: "2px solid #00CC66", boxShadow: "4px 4px 0px #111" }}>
              <div className="flex items-center gap-2 mb-3">
                <CheckCircle size={18} color="#00CC66" />
                <span className="text-[13px] font-bold text-[#006633]">Committed to Polygon PoS ✓</span>
              </div>
              <div className="space-y-1.5 text-[11px]">
                {[
                  { label: "Txn Hash", value: currentRecord?.txnHash || "", copy: true },
                  { label: "Block", value: `#${currentRecord?.blockNumber.toLocaleString()}` },
                  { label: "Gas Used", value: `${currentRecord?.gasUsed} units` },
                  { label: "Contract", value: CONTRACT_ADDRESS, copy: true },
                  { label: "IPFS CID", value: currentRecord?.ipfsCid || "", copy: true },
                ].map(item => (
                  <div key={item.label} className="flex items-center gap-2 p-1.5" style={{ background: "white" }}>
                    <span className="text-[9px] font-mono uppercase text-[#888] w-16 flex-shrink-0">{item.label}</span>
                    <span className="font-mono text-[#006633] truncate flex-1 text-[10px]">{item.value}</span>
                    {item.copy && (
                      <button onClick={() => copyToClipboard(item.value, item.label)} className="flex-shrink-0 cursor-pointer bg-transparent border-none">
                        <Copy size={10} color={copied === item.label ? "#00CC66" : "#aaa"} />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Smart Contract ABI */}
          <div style={{ background: "white", border: "2px solid #111", boxShadow: "2px 2px 0px #111" }}>
            <button
              onClick={() => setShowABI(!showABI)}
              className="w-full p-4 flex items-center gap-2 cursor-pointer bg-transparent border-none text-left"
            >
              <FileCode2 size={16} color="#6633FF" />
              <span className="text-[12px] font-bold text-[#111]">CAMRegistry.sol — Smart Contract</span>
              <span className="ml-auto text-[9px] font-mono text-[#888]">{showABI ? "▲ hide" : "▼ show"}</span>
            </button>
            {showABI && (
              <div className="px-4 pb-4 animate-fadeInUp">
                <pre className="text-[9px] font-mono text-[#333] leading-relaxed overflow-x-auto p-3" style={{ background: "#0d1117", color: "#e6edf3", border: "1px solid #30363d", maxHeight: 300 }}>
                  {SOLIDITY_ABI}
                </pre>
              </div>
            )}
          </div>
        </div>

        {/* Right: Audit History */}
        <div className="space-y-4">
          <div className="p-4" style={{ background: "white", border: "2px solid #111", boxShadow: "4px 4px 0px #111" }}>
            <div className="flex items-center gap-2 mb-4">
              <Layers size={16} color="#0033FF" />
              <span className="text-[13px] font-bold text-[#111]">On-Chain Audit History</span>
              <span className="ml-auto text-[9px] font-mono text-[#888]">{MOCK_HISTORY.length + (committed ? 1 : 0)} records</span>
            </div>
            <div className="space-y-3">
              {[...(committed && currentRecord ? [currentRecord] : []), ...MOCK_HISTORY].map((rec, i) => (
                <div key={rec.txnHash} className="p-3" style={{ background: "#F4F4F0", borderLeft: `3px solid ${i === 0 && committed ? "#6633FF" : "#0033FF"}` }}>
                  <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                    <span className="text-[11px] font-bold text-[#111]">{rec.companyName}</span>
                    {i === 0 && committed && (
                      <span className="text-[8px] font-bold px-1.5 py-0.5 font-mono uppercase" style={{ background: "#6633FF", color: "white" }}>LATEST</span>
                    )}
                    <span className="ml-auto text-[10px] font-bold font-mono" style={{ color: rec.decision.includes("APPROVE") && !rec.decision.includes("CONDITIONAL") ? "#00CC66" : rec.decision.includes("REJECT") ? "#FF3366" : "#FF9900" }}>
                      {rec.decision.replace("_", " ")}
                    </span>
                  </div>
                  <div className="font-mono text-[9px] text-[#6633FF] truncate mb-1">{rec.txnHash}</div>
                  <div className="flex items-center gap-3 text-[9px] text-[#888] flex-wrap">
                    <span className="flex items-center gap-1"><Clock size={9} /> {rec.timestamp}</span>
                    <span>Block #{rec.blockNumber.toLocaleString()}</span>
                    <span>Score: {rec.score}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Network Stats */}
          <div className="p-4" style={{ background: "white", border: "2px solid #111", boxShadow: "2px 2px 0px #111" }}>
            <div className="text-[11px] font-bold text-[#111] font-mono uppercase mb-3">Network Stats · Polygon PoS</div>
            <div className="grid grid-cols-2 gap-2">
              {[
                { label: "Avg Block Time", value: "2.1s" },
                { label: "Gas Price", value: "32 Gwei" },
                { label: "CAMs On-Chain", value: "1,247" },
                { label: "Avg Gas / CAM", value: "47,500 units" },
                { label: "Total Contracts", value: "3 deployed" },
                { label: "Network TPS", value: "~7,000 TPS" },
              ].map(s => (
                <div key={s.label} className="p-2" style={{ background: "#F4F4F0" }}>
                  <div className="text-[9px] text-[#888] font-mono uppercase">{s.label}</div>
                  <div className="text-[12px] font-bold text-[#6633FF] font-mono">{s.value}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="p-3 text-[10px] text-[#555] leading-relaxed" style={{ background: "#F4F4F0", border: "2px solid #111" }}>
            <strong className="text-[#111]">Why blockchain?</strong> Once a CAM is committed, its hash is permanently recorded. Any subsequent tampering (changing the score, decision, or supporting data) produces a different hash — immediately detectable by any auditor. This satisfies RBI's audit trail requirements and enables trustless verification by co-lenders or regulators without sharing the full document.
          </div>
        </div>
      </div>
    </div>
  );
}
