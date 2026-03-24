import { useState, useEffect, useRef } from "react";

// ════════════════════════════════════════════════════════════════
// MYCELIOS NETWORK — Mobile dApp + Algorithmic Trust Scores
// ════════════════════════════════════════════════════════════════

// ── TRUST ALGORITHM ──
// Composite score (0-100) derived from 5 weighted dimensions:
//   Network Integration (20%) — peer connections, DAO memberships, cross-DAO reach
//   Activity (20%) — transaction frequency, consistency, recency
//   Connection Trust (25%) — weighted average of direct connections' scores
//   Voucher Quality (15%) — trust scores of people who vouched for you
//   DAO Contribution (20%) — aid fulfilled, governance participation, resources shared

const computeTrustScore = (member) => {
  const w = { network: 0.20, activity: 0.20, connection: 0.25, voucher: 0.15, contribution: 0.20 };
  const n = member.trustData.network;
  const a = member.trustData.activity;
  const c = member.trustData.connection;
  const v = member.trustData.voucher;
  const d = member.trustData.contribution;
  return Math.round(n.score * w.network + a.score * w.activity + c.score * w.connection + v.score * w.voucher + d.score * w.contribution);
};

const TRUST_LEVELS = {
  founding: { label: "Founding", color: "#E8C547", icon: "◈", min: 90 },
  verified: { label: "Verified", color: "#4ECDC4", icon: "◆", min: 60 },
  vouched: { label: "Vouched", color: "#A78BFA", icon: "◇", min: 30 },
  pending: { label: "Pending", color: "#6B7280", icon: "○", min: 0 },
};

const AID_CAT = {
  groceries: { icon: "🌾", c: "#4ECDC4" }, medical: { icon: "✚", c: "#FF6B6B" },
  housing: { icon: "⌂", c: "#F7B733" }, transport: { icon: "→", c: "#A78BFA" },
  childcare: { icon: "◠", c: "#E8C547" }, utilities: { icon: "⚡", c: "#4ECDC4" },
};

// ── Member Data with Full Trust Algorithm Inputs ──
const MA_MEMBERS = [
  { id: "m1", name: "maria.myce", trust: "founding", tenure: "18mo", aided: 34, vouched: 8,
    roles: ["Coordinator", "Verifier"], online: true, vouchedBy: null,
    crossDao: [{ dao: "Food Bank Network", claim: "Certified Distributor", verified: true }],
    trustData: {
      network: { score: 97, peers: 42, daos: 4, crossDaoReach: 3, detail: "Connected to 42 peers across 4 DAOs. Cross-DAO credential reach spans 3 external networks." },
      activity: { score: 94, txLast30d: 127, consistency: 0.96, daysSinceLast: 0, detail: "127 transactions in last 30 days. 96% weekly consistency. Active today." },
      connection: { score: 95, avgConnScore: 82, directConns: 18, topConnScore: 96, detail: "18 direct connections with average trust score of 82. Strongest connection: 96." },
      voucher: { score: 100, voucherScores: [], voucherAvg: null, detail: "Founding member — no voucher required. Maximum voucher score granted." },
      contribution: { score: 96, aidFulfilled: 34, govVotes: 89, resourcesShared: 22, detail: "34 aid requests fulfilled. Participated in 89 governance votes. Shared 22 resources across DAOs." },
    }
  },
  { id: "m2", name: "james.myce", trust: "founding", tenure: "18mo", aided: 28, vouched: 6,
    roles: ["Coordinator"], online: true, vouchedBy: null, crossDao: [],
    trustData: {
      network: { score: 91, peers: 38, daos: 3, crossDaoReach: 1, detail: "38 peers across 3 DAOs. Limited cross-DAO credential reach." },
      activity: { score: 92, txLast30d: 104, consistency: 0.92, daysSinceLast: 0, detail: "104 transactions in last 30 days. 92% consistency. Active today." },
      connection: { score: 93, avgConnScore: 79, directConns: 15, topConnScore: 97, detail: "15 direct connections averaging 79 trust. Top connection: maria.myce at 97." },
      voucher: { score: 100, voucherScores: [], voucherAvg: null, detail: "Founding member — maximum voucher score." },
      contribution: { score: 90, aidFulfilled: 28, govVotes: 76, resourcesShared: 14, detail: "28 aid fulfilled. 76 governance votes. 14 resources shared." },
    }
  },
  { id: "m3", name: "priya.myce", trust: "verified", tenure: "11mo", aided: 19, vouched: 3,
    roles: ["Verifier"], online: false, vouchedBy: "maria.myce",
    crossDao: [{ dao: "Health Workers Collective", claim: "Licensed Practitioner", verified: true }],
    trustData: {
      network: { score: 78, peers: 24, daos: 3, crossDaoReach: 2, detail: "24 peers across 3 DAOs. Cross-DAO credentials from 2 external networks." },
      activity: { score: 74, txLast30d: 61, consistency: 0.78, daysSinceLast: 2, detail: "61 transactions in last 30 days. 78% consistency. Last active 2 days ago." },
      connection: { score: 82, avgConnScore: 76, directConns: 11, topConnScore: 97, detail: "11 connections averaging 76. Strongest: maria.myce (97)." },
      voucher: { score: 97, voucherScores: [97], voucherAvg: 97, detail: "Vouched by maria.myce (score: 97). Single high-quality voucher." },
      contribution: { score: 72, aidFulfilled: 19, govVotes: 42, resourcesShared: 8, detail: "19 aid fulfilled. 42 governance votes. 8 resources shared." },
    }
  },
  { id: "m4", name: "carlos.myce", trust: "verified", tenure: "9mo", aided: 14, vouched: 2,
    roles: [], online: true, vouchedBy: "james.myce", crossDao: [],
    trustData: {
      network: { score: 65, peers: 18, daos: 2, crossDaoReach: 0, detail: "18 peers in 2 DAOs. No cross-DAO credential reach." },
      activity: { score: 71, txLast30d: 48, consistency: 0.72, daysSinceLast: 0, detail: "48 transactions. 72% consistency. Active today." },
      connection: { score: 74, avgConnScore: 71, directConns: 9, topConnScore: 93, detail: "9 connections averaging 71. Top: james.myce (93)." },
      voucher: { score: 93, voucherScores: [93], voucherAvg: 93, detail: "Vouched by james.myce (93). Single strong voucher." },
      contribution: { score: 62, aidFulfilled: 14, govVotes: 31, resourcesShared: 5, detail: "14 aid fulfilled. 31 governance votes. 5 resources shared." },
    }
  },
  { id: "m5", name: "aisha.myce", trust: "vouched", tenure: "2mo", aided: 3, vouched: 0,
    roles: [], online: true, vouchedBy: "priya.myce", crossDao: [],
    trustData: {
      network: { score: 32, peers: 7, daos: 1, crossDaoReach: 0, detail: "7 peers in 1 DAO. No cross-DAO reach yet." },
      activity: { score: 41, txLast30d: 18, consistency: 0.55, daysSinceLast: 0, detail: "18 transactions. 55% consistency. Still establishing pattern." },
      connection: { score: 48, avgConnScore: 62, directConns: 4, topConnScore: 78, detail: "4 connections averaging 62. Top: priya.myce (78)." },
      voucher: { score: 78, voucherScores: [78], voucherAvg: 78, detail: "Vouched by priya.myce (78). Mid-tier voucher." },
      contribution: { score: 28, aidFulfilled: 3, govVotes: 4, resourcesShared: 1, detail: "3 aid fulfilled. 4 governance votes. 1 resource shared." },
    }
  },
  { id: "m6", name: "new_member.myce", trust: "pending", tenure: "8d", aided: 0, vouched: 0,
    roles: [], online: false, vouchedBy: "carlos.myce", crossDao: [],
    trustData: {
      network: { score: 8, peers: 2, daos: 1, crossDaoReach: 0, detail: "2 peers in 1 DAO. Minimal network presence." },
      activity: { score: 12, txLast30d: 3, consistency: 0.15, daysSinceLast: 3, detail: "3 transactions total. 15% consistency. Last active 3 days ago." },
      connection: { score: 15, avgConnScore: 48, directConns: 1, topConnScore: 72, detail: "1 connection: carlos.myce (72). Needs more connections." },
      voucher: { score: 72, voucherScores: [72], voucherAvg: 72, detail: "Vouched by carlos.myce (72). Lower-tier voucher chain." },
      contribution: { score: 0, aidFulfilled: 0, govVotes: 0, resourcesShared: 0, detail: "No contributions yet. Score will grow with participation." },
    }
  },
];

const AID_REQUESTS = [
  { id: "r1", requester: "aisha.myce", trust: "vouched", category: "groceries", title: "Groceries for family of 4", desc: "Lost job last week, need help covering groceries until first paycheck.", urgency: "high", amount: null, created: "2h ago", status: "open", verified: true },
  { id: "r2", requester: "carlos.myce", trust: "verified", category: "medical", title: "Prescription medication", desc: "Insurance gap — need blood pressure medication this month.", urgency: "high", amount: "$85", created: "6h ago", status: "matched", verified: true },
  { id: "r3", requester: "new_member.myce", trust: "pending", category: "housing", title: "Emergency rent assistance", desc: "Facing eviction. Need partial rent help.", urgency: "critical", amount: "$400", created: "1d ago", status: "pending-verification", verified: false },
];

const AID_OFFERS = [
  { id: "o1", offerer: "maria.myce", trust: "founding", category: "groceries", title: "Weekly grocery run", desc: "Regular Costco run Saturday. Happy to pick up essentials.", capacity: "3 families", created: "4h ago", crossDao: false },
  { id: "o2", offerer: "james.myce", trust: "founding", category: "transport", title: "Rides to medical appts", desc: "Free Tue/Thu afternoons. 15 mile radius.", capacity: "2/week", created: "1d ago", crossDao: false },
  { id: "o3", offerer: "priya.myce", trust: "verified", category: "medical", title: "Free health consultations", desc: "Licensed practitioner — basic screenings and resource connections.", capacity: "Ongoing", created: "3d ago", crossDao: true },
];

const DAOS = [
  { id: "dao-1", name: "Aurora Collective", icon: "◈", color: "#4ECDC4", members: 12, health: "synced", unread: 3, desc: "Creative studio", wallets: 8, height: 14892, lastBlock: "2m ago", module: null,
    channels: [{ id: "c1", name: "General", msgs: 24, last: "2m ago" }, { id: "c2", name: "Governance", msgs: 8, last: "1h ago" }],
    proposals: [{ id: "p1", title: "Merge with Helix DAO", status: "deliberation", type: "merge", vFor: 9, vAgainst: 2, vAbstain: 1, threshold: "75%", ends: "6d 14h", signers: [{ n: "alice.myce", s: true }, { n: "bob.myce", s: true }, { n: "carol.myce", s: false }, { n: "dave.myce", s: false }, { n: "eve.myce", s: false }] }],
    membersList: [
      { name: "alice.myce", role: "Admin", tenure: "14mo", weight: 0.92, on: true },
      { name: "bob.myce", role: "Admin", tenure: "14mo", weight: 0.88, on: true },
      { name: "carol.myce", role: "Member", tenure: "11mo", weight: 0.76, on: false },
      { name: "dave.myce", role: "Member", tenure: "8mo", weight: 0.65, on: true },
    ],
  },
  { id: "dao-rma", name: "Riverside Mutual Aid", icon: "⬡", color: "#A78BFA", members: 48, health: "synced", unread: 2, desc: "Mutual aid coordination", wallets: 31, height: 8741, lastBlock: "45s ago", module: "mutual-aid", channels: [], proposals: [], membersList: [] },
  { id: "dao-2", name: "Helix Protocol", icon: "⬡", color: "#FF6B6B", members: 34, health: "syncing", unread: 0, desc: "DeFi research", wallets: 22, height: 48210, lastBlock: "8s ago", module: null, channels: [{ id: "c3", name: "General", msgs: 102, last: "8s ago" }], proposals: [], membersList: [] },
  { id: "dao-3", name: "Vellum Archives", icon: "◇", color: "#C9B1FF", members: 5, health: "ble-only", unread: 1, desc: "Document collective", wallets: 5, height: 3201, lastBlock: "4h ago", module: null, channels: [], proposals: [], membersList: [] },
];

const RELAY = {
  peers: 47, segments: 3, transport: "HTTPS", padding: "14.2 MB/hr", anchor: "Verified · 12m ago",
  attestations: [
    { dao: "Aurora Collective", fresh: "2m", root: "0x8a3f…c9", h: 14892 },
    { dao: "Riverside Mutual Aid", fresh: "45s", root: "0x71be…a4", h: 8741 },
    { dao: "Helix Protocol", fresh: "8s", root: "0x2b7e…d4", h: 48210 },
    { dao: "Vellum Archives", fresh: "4h", root: "0xf1c9…0e", h: 3201 },
  ],
  rotation: { next: "68 days", shards: "3/5", status: "healthy" },
};

const MESSAGES = [
  { id: 1, from: "alice.myce", text: "Updated brand assets in the vault.", time: "10:24", mine: false },
  { id: 2, from: "dave.myce", text: "Should we push to the public site?", time: "10:31", mine: false },
  { id: 3, from: "You", text: "Let's vote in governance first.", time: "10:33", mine: true },
  { id: 4, from: "frank.myce", text: "Agreed. I'll draft the proposal.", time: "10:40", mine: false },
];

// ── Components ──

const Pill = ({ children, color, bg }) => (
  <span style={{ display: "inline-flex", alignItems: "center", gap: 4, padding: "2px 8px", borderRadius: 6, background: bg || `${color}12`, border: `1px solid ${color}20`, fontSize: 10, fontFamily: "var(--mono)", color, letterSpacing: "0.02em", whiteSpace: "nowrap" }}>{children}</span>
);

const TrustBadge = ({ level, score, onClick }) => {
  const t = TRUST_LEVELS[level] || TRUST_LEVELS.pending;
  return (
    <button onClick={onClick} style={{ display: "inline-flex", alignItems: "center", gap: 5, padding: "3px 9px", borderRadius: 8, background: `${t.color}12`, border: `1px solid ${t.color}22`, fontSize: 11, fontFamily: "var(--mono)", color: t.color, cursor: onClick ? "pointer" : "default", transition: "all 0.15s", WebkitTapHighlightColor: "transparent" }}>
      <span style={{ fontSize: 9 }}>{t.icon}</span>{score !== undefined ? score : t.label}
    </button>
  );
};

const ScoreRing = ({ score, size = 44, stroke = 3.5, color }) => {
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const off = circ - (score / 100) * circ;
  const c = color || (score >= 90 ? "#E8C547" : score >= 60 ? "#4ECDC4" : score >= 30 ? "#A78BFA" : "#6B7280");
  return (
    <div style={{ position: "relative", width: size, height: size, flexShrink: 0 }}>
      <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="#ffffff08" strokeWidth={stroke} />
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={c} strokeWidth={stroke} strokeDasharray={circ} strokeDashoffset={off} strokeLinecap="round" style={{ transition: "stroke-dashoffset 0.8s ease" }} />
      </svg>
      <span style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: size > 36 ? 14 : 11, fontWeight: 600, fontFamily: "var(--mono)", color: c }}>{score}</span>
    </div>
  );
};

const VouchChain = ({ member }) => {
  const chain = []; let cur = member;
  while (cur?.vouchedBy) { chain.unshift(cur.vouchedBy); cur = MA_MEMBERS.find(m => m.name === cur.vouchedBy); }
  if (!chain.length) return <span style={{ fontSize: 10, color: "#ffffff30", fontStyle: "italic" }}>Founding member</span>;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 3, flexWrap: "wrap" }}>
      {chain.map((n, i) => { const v = MA_MEMBERS.find(m => m.name === n); return (
        <span key={i} style={{ display: "inline-flex", alignItems: "center", gap: 3 }}>
          <span style={{ fontSize: 10, fontFamily: "var(--mono)", color: v ? TRUST_LEVELS[v.trust]?.color : "#6B7280" }}>{n.split(".")[0]}</span>
          <span style={{ color: "#ffffff12", fontSize: 9 }}>›</span>
        </span>);
      })}
      <span style={{ fontSize: 10, fontFamily: "var(--mono)", color: TRUST_LEVELS[member.trust]?.color }}>{member.name.split(".")[0]}</span>
    </div>
  );
};

// ── Trust Score Popup ──
const TrustScorePopup = ({ member, onClose }) => {
  if (!member) return null;
  const score = computeTrustScore(member);
  const dims = [
    { key: "network", label: "Network Integration", weight: "20%", icon: "⬡", color: "#4ECDC4", data: member.trustData.network },
    { key: "activity", label: "Activity", weight: "20%", icon: "◈", color: "#A78BFA", data: member.trustData.activity },
    { key: "connection", label: "Connection Trust", weight: "25%", icon: "◆", color: "#E8C547", data: member.trustData.connection },
    { key: "voucher", label: "Voucher Quality", weight: "15%", icon: "◇", color: "#FF6B6B", data: member.trustData.voucher },
    { key: "contribution", label: "DAO Contribution", weight: "20%", icon: "⬢", color: "#F7B733", data: member.trustData.contribution },
  ];
  return (
    <div onClick={onClose} style={{ position: "fixed", inset: 0, zIndex: 1000, background: "#000000CC", backdropFilter: "blur(12px)", display: "flex", alignItems: "flex-end", justifyContent: "center", animation: "popIn 0.25s ease" }}>
      <div onClick={e => e.stopPropagation()} style={{ width: "100%", maxWidth: 420, maxHeight: "88vh", overflowY: "auto", background: "#111118", borderRadius: "20px 20px 0 0", padding: "8px 0 32px", animation: "slideUp 0.3s ease" }}>
        {/* Handle */}
        <div style={{ display: "flex", justifyContent: "center", padding: "8px 0 16px" }}>
          <div style={{ width: 36, height: 4, borderRadius: 2, background: "#ffffff15" }} />
        </div>

        {/* Header */}
        <div style={{ padding: "0 20px 20px", display: "flex", alignItems: "center", gap: 14 }}>
          <ScoreRing score={score} size={56} stroke={4} />
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: "var(--mono)", fontSize: 15, fontWeight: 600 }}>{member.name}</div>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 4 }}>
              <Pill color={TRUST_LEVELS[member.trust].color}>{TRUST_LEVELS[member.trust].icon} {TRUST_LEVELS[member.trust].label}</Pill>
              <span style={{ fontSize: 10, color: "#ffffff30" }}>{member.tenure}</span>
            </div>
          </div>
          <button onClick={onClose} style={{ width: 32, height: 32, borderRadius: 10, background: "#ffffff08", border: "none", color: "#8B8FA3", fontSize: 16, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>×</button>
        </div>

        {/* Algorithm Formula */}
        <div style={{ margin: "0 20px 16px", padding: "12px 14px", borderRadius: 12, background: "#ffffff04", border: "1px solid #ffffff08" }}>
          <div style={{ fontSize: 9, fontFamily: "var(--mono)", color: "#ffffff30", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 8 }}>Algorithm</div>
          <div style={{ fontSize: 11, fontFamily: "var(--mono)", color: "#8B8FA3", lineHeight: 1.6 }}>
            <span style={{ color: "#4ECDC4" }}>Net</span>×.20 + <span style={{ color: "#A78BFA" }}>Act</span>×.20 + <span style={{ color: "#E8C547" }}>Con</span>×.25 + <span style={{ color: "#FF6B6B" }}>Vch</span>×.15 + <span style={{ color: "#F7B733" }}>Ctr</span>×.20
          </div>
          <div style={{ fontSize: 11, fontFamily: "var(--mono)", color: "#E8E6F0", marginTop: 6 }}>
            <span style={{ color: "#4ECDC4" }}>{member.trustData.network.score}</span>×.20 + <span style={{ color: "#A78BFA" }}>{member.trustData.activity.score}</span>×.20 + <span style={{ color: "#E8C547" }}>{member.trustData.connection.score}</span>×.25 + <span style={{ color: "#FF6B6B" }}>{member.trustData.voucher.score}</span>×.15 + <span style={{ color: "#F7B733" }}>{member.trustData.contribution.score}</span>×.20 = <strong>{score}</strong>
          </div>
        </div>

        {/* Dimension Breakdown */}
        <div style={{ padding: "0 20px" }}>
          {dims.map((dim, i) => (
            <div key={dim.key} style={{ padding: "14px 0", borderBottom: i < dims.length - 1 ? "1px solid #ffffff06" : "none", animation: `fadeIn 0.3s ease ${i * 0.06}s both` }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ color: dim.color, fontSize: 14 }}>{dim.icon}</span>
                  <span style={{ fontSize: 13, fontWeight: 500 }}>{dim.label}</span>
                  <span style={{ fontSize: 9, fontFamily: "var(--mono)", color: "#ffffff25" }}>{dim.weight}</span>
                </div>
                <span style={{ fontSize: 16, fontWeight: 600, fontFamily: "var(--mono)", color: dim.color }}>{dim.data.score}</span>
              </div>
              {/* Score bar */}
              <div style={{ height: 4, borderRadius: 2, background: "#ffffff06", marginBottom: 8 }}>
                <div style={{ height: "100%", borderRadius: 2, background: dim.color, width: `${dim.data.score}%`, transition: "width 0.8s ease", opacity: 0.8 }} />
              </div>
              {/* Detail metrics */}
              <div style={{ fontSize: 11, color: "#8B8FA3", lineHeight: 1.6, fontWeight: 300 }}>{dim.data.detail}</div>
              {/* Key stats */}
              <div style={{ display: "flex", gap: 8, marginTop: 8, flexWrap: "wrap" }}>
                {dim.key === "network" && <><Pill color={dim.color}>{dim.data.peers} peers</Pill><Pill color={dim.color}>{dim.data.daos} DAOs</Pill>{dim.data.crossDaoReach > 0 && <Pill color="#E8C547">{dim.data.crossDaoReach} cross-DAO</Pill>}</>}
                {dim.key === "activity" && <><Pill color={dim.color}>{dim.data.txLast30d} tx/30d</Pill><Pill color={dim.color}>{Math.round(dim.data.consistency * 100)}% consistent</Pill><Pill color={dim.data.daysSinceLast === 0 ? "#4ECDC4" : "#F7B733"}>{dim.data.daysSinceLast === 0 ? "Active today" : `${dim.data.daysSinceLast}d ago`}</Pill></>}
                {dim.key === "connection" && <><Pill color={dim.color}>{dim.data.directConns} connections</Pill><Pill color={dim.color}>avg {dim.data.avgConnScore}</Pill><Pill color={dim.color}>top {dim.data.topConnScore}</Pill></>}
                {dim.key === "voucher" && <>{dim.data.voucherAvg ? <Pill color={dim.color}>voucher avg {dim.data.voucherAvg}</Pill> : <Pill color={dim.color}>Founding — no voucher</Pill>}</>}
                {dim.key === "contribution" && <><Pill color={dim.color}>{dim.data.aidFulfilled} aided</Pill><Pill color={dim.color}>{dim.data.govVotes} votes</Pill><Pill color={dim.color}>{dim.data.resourcesShared} shared</Pill></>}
              </div>
            </div>
          ))}
        </div>

        {/* Vouch Chain */}
        <div style={{ margin: "16px 20px 0", padding: "14px", borderRadius: 12, background: "#ffffff04", border: "1px solid #ffffff06" }}>
          <div style={{ fontSize: 10, fontFamily: "var(--mono)", color: "#ffffff30", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 8 }}>Vouching Chain</div>
          <VouchChain member={member} />
          <div style={{ fontSize: 10, color: "#ffffff20", marginTop: 8, lineHeight: 1.5 }}>Each link is a signed on-chain attestation verified via Merkle proof.</div>
        </div>
      </div>
    </div>
  );
};

// ═══════════════════════════════════════════════
// MAIN APP — Mobile Optimized
// ═══════════════════════════════════════════════

export default function MyceliosApp() {
  const [view, setView] = useState("home");
  const [dao, setDao] = useState(null);
  const [tab, setTab] = useState("channels");
  const [channel, setChannel] = useState(null);
  const [proposal, setProposal] = useState(null);
  const [maView, setMaView] = useState("dash");
  const [maExpanded, setMaExpanded] = useState(null);
  const [maMember, setMaMember] = useState(null);
  const [maVerify, setMaVerify] = useState(0);
  const [maFilter, setMaFilter] = useState("all");
  const [trustPopup, setTrustPopup] = useState(null);
  const [grantStep, setGrantStep] = useState(-1);
  const [msgInput, setMsgInput] = useState("");
  const [securing, setSecuring] = useState(false);
  const msgEnd = useRef(null);

  const openDao = d => { setDao(d); if (d.module === "mutual-aid") { setView("ma"); setMaView("dash"); setMaMember(null); } else { setView("dao"); setTab("channels"); setChannel(d.channels[0] || null); } };
  const home = () => { setView("home"); setDao(null); setChannel(null); setProposal(null); setMaMember(null); setGrantStep(-1); };
  const maBack = () => { if (maMember) { setMaMember(null); setMaView("trust"); } else if (maView !== "dash") { setMaView("dash"); setMaVerify(0); } else home(); };
  const send = () => { if (!msgInput.trim()) return; setSecuring(true); setMsgInput(""); setTimeout(() => setSecuring(false), 1500); };
  useEffect(() => { msgEnd.current?.scrollIntoView({ behavior: "smooth" }); }, [channel]);

  const isBack = view !== "home";
  const backFn = view === "ma" && (maView !== "dash" || maMember) ? maBack : view === "dao" && grantStep >= 0 ? () => grantStep > 0 ? setGrantStep(grantStep - 1) : setGrantStep(-1) : home;

  return (
    <div style={{ width: "100%", maxWidth: 430, margin: "0 auto", minHeight: "100vh", background: "#0A0A10", fontFamily: "'Outfit', sans-serif", color: "#E8E6F0", position: "relative", overflow: "hidden", "--mono": "'IBM Plex Mono', monospace" }}>
      <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&family=IBM+Plex+Mono:wght@300;400;500&family=Playfair+Display:wght@400;500;600&display=swap" rel="stylesheet" />
      <style>{`
        @keyframes pulse{0%,100%{opacity:1}50%{opacity:.4}}
        @keyframes fadeIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:translateY(0)}}
        @keyframes slideUp{from{transform:translateY(100%)}to{transform:translateY(0)}}
        @keyframes popIn{from{opacity:0}to{opacity:1}}
        @keyframes securing{0%{width:0}100%{width:100%}}
        @keyframes glow{0%,100%{box-shadow:0 0 12px #4ECDC420}50%{box-shadow:0 0 24px #4ECDC440}}
        *{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
        *::-webkit-scrollbar{width:0;height:0}
        input,textarea,button{font-family:'Outfit',sans-serif}
      `}</style>

      {/* BG */}
      <div style={{ position: "fixed", inset: 0, opacity: 0.04, pointerEvents: "none", background: "radial-gradient(ellipse at 30% 20%, #4ECDC4, transparent 55%), radial-gradient(ellipse at 70% 80%, #A78BFA, transparent 55%)" }} />

      {/* ═══ HEADER ═══ */}
      <header style={{ position: "sticky", top: 0, zIndex: 100, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 16px", background: "#0A0A10F0", backdropFilter: "blur(16px)", borderBottom: "1px solid #ffffff06" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          {isBack && <button onClick={backFn} style={{ background: "none", border: "none", color: "#8B8FA3", cursor: "pointer", fontSize: 20, padding: "6px", borderRadius: 8, lineHeight: 1 }}>‹</button>}
          <span style={{ fontFamily: "'Playfair Display', serif", fontSize: 18, fontWeight: 500, background: "linear-gradient(135deg, #4ECDC4, #A78BFA)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Mycelios</span>
          {dao && <span style={{ fontSize: 11, color: "#ffffff30", fontWeight: 300, maxWidth: 140, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>/ {dao.name}</span>}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          {dao && <span style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 10, fontFamily: "var(--mono)", color: dao.health === "synced" ? "#4ECDC4" : dao.health === "syncing" ? "#F7B733" : "#FF6B6B" }}><span style={{ width: 5, height: 5, borderRadius: "50%", background: "currentColor", animation: dao.health !== "synced" ? "pulse 2s infinite" : "none" }} />{dao.health === "ble-only" ? "BLE" : dao.health}</span>}
          <button onClick={() => setView("relay")} style={{ padding: "5px 10px", borderRadius: 8, background: "#ffffff06", border: "1px solid #ffffff08", cursor: "pointer", display: "flex", alignItems: "center", gap: 5 }}>
            <span style={{ width: 5, height: 5, borderRadius: "50%", background: "#4ECDC4", boxShadow: "0 0 6px #4ECDC450" }} />
            <span style={{ fontSize: 10, fontFamily: "var(--mono)", color: "#8B8FA3" }}>{RELAY.peers}</span>
          </button>
        </div>
      </header>

      {/* Trust Score Popup */}
      <TrustScorePopup member={trustPopup} onClose={() => setTrustPopup(null)} />

      <main style={{ padding: "0 16px 90px" }}>

        {/* ──── HOME ──── */}
        {view === "home" && (
          <div style={{ animation: "fadeIn 0.3s ease" }}>
            <div style={{ padding: "20px 0 16px" }}>
              <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: 28, fontWeight: 500, margin: 0, letterSpacing: "-0.02em" }}>Your Network</h1>
              <p style={{ color: "#8B8FA3", fontSize: 13, marginTop: 4, fontWeight: 300 }}>{DAOS.length} DAOs · {DAOS.reduce((s, d) => s + d.members, 0)} members</p>
            </div>
            {/* Rotation notice */}
            <div style={{ padding: "12px 14px", borderRadius: 12, marginBottom: 14, background: "#F7B73306", border: "1px solid #F7B73315", display: "flex", alignItems: "center", gap: 10 }}>
              <ScoreRing score={Math.round((90-68)/90*100)} size={28} stroke={2.5} color="#F7B733" />
              <div><div style={{ fontSize: 12, fontWeight: 500 }}>Key rotation in 68 days</div><div style={{ fontSize: 10, color: "#8B8FA3" }}>3/5 shards online</div></div>
            </div>
            {DAOS.map((d, i) => (
              <button key={d.id} onClick={() => openDao(d)} style={{ display: "flex", alignItems: "center", gap: 12, padding: "14px", borderRadius: 14, background: "#ffffff03", border: "1px solid #ffffff06", cursor: "pointer", textAlign: "left", transition: "all 0.2s", animation: `fadeIn 0.3s ease ${i * 0.05}s both`, marginBottom: 8, width: "100%" }}>
                <div style={{ width: 42, height: 42, borderRadius: 12, background: `${d.color}10`, border: `1px solid ${d.color}20`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, color: d.color, flexShrink: 0 }}>{d.icon}</div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <span style={{ fontSize: 14, fontWeight: 500 }}>{d.name}</span>
                    {d.module && <Pill color="#A78BFA">AID</Pill>}
                  </div>
                  <div style={{ fontSize: 11, color: "#8B8FA3", marginTop: 2, fontWeight: 300 }}>{d.desc} · {d.members}</div>
                </div>
                <div style={{ textAlign: "right", flexShrink: 0 }}>
                  <div style={{ fontSize: 10, fontFamily: "var(--mono)", color: "#8B8FA3" }}>⧫{d.height.toLocaleString()}</div>
                  {d.unread > 0 && <div style={{ width: 18, height: 18, borderRadius: "50%", background: d.color, color: "#0A0A10", fontSize: 10, fontWeight: 600, display: "flex", alignItems: "center", justifyContent: "center", marginTop: 4, marginLeft: "auto" }}>{d.unread}</div>}
                </div>
              </button>
            ))}
          </div>
        )}

        {/* ──── STANDARD DAO ──── */}
        {view === "dao" && dao && grantStep < 0 && (
          <div style={{ animation: "fadeIn 0.3s ease" }}>
            <div style={{ padding: "16px 0 12px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div><h2 style={{ margin: 0, fontSize: 18, fontWeight: 600 }}>{dao.name}</h2><div style={{ fontSize: 11, color: "#8B8FA3", marginTop: 2 }}>{dao.wallets} wallets · ⧫{dao.height.toLocaleString()}</div></div>
              <button onClick={() => setGrantStep(0)} style={{ padding: "7px 12px", borderRadius: 8, background: `${dao.color}12`, border: `1px solid ${dao.color}20`, color: dao.color, fontSize: 11, fontWeight: 500, cursor: "pointer" }}>Grant</button>
            </div>
            {/* Tabs */}
            <div style={{ display: "flex", gap: 2, paddingBottom: 14, borderBottom: "1px solid #ffffff06", marginBottom: 14, overflowX: "auto" }}>
              {["channels", "governance", "members"].map(t => (
                <button key={t} onClick={() => { setTab(t); if (t === "channels") setChannel(dao.channels[0]); }}
                  style={{ padding: "6px 14px", borderRadius: 8, background: tab === t ? "#ffffff08" : "transparent", border: "none", color: tab === t ? "#E8E6F0" : "#8B8FA3", fontSize: 12, fontWeight: tab === t ? 500 : 400, cursor: "pointer", textTransform: "capitalize", whiteSpace: "nowrap", flexShrink: 0 }}>
                  {t}{t === "governance" && dao.proposals.length > 0 && <span style={{ marginLeft: 4, color: "#F7B733", fontSize: 10 }}>({dao.proposals.length})</span>}
                </button>
              ))}
            </div>
            {/* Channels */}
            {tab === "channels" && (
              <div style={{ display: "flex", flexDirection: "column", background: "#ffffff03", borderRadius: 14, border: "1px solid #ffffff06", height: 380, overflow: "hidden" }}>
                {/* Channel picker */}
                {dao.channels.length > 1 && <div style={{ display: "flex", gap: 4, padding: "10px 12px", borderBottom: "1px solid #ffffff06", overflowX: "auto" }}>
                  {dao.channels.map(ch => (<button key={ch.id} onClick={() => setChannel(ch)} style={{ padding: "4px 10px", borderRadius: 6, background: channel?.id === ch.id ? "#ffffff08" : "transparent", border: "none", color: channel?.id === ch.id ? "#E8E6F0" : "#8B8FA3", fontSize: 11, cursor: "pointer", whiteSpace: "nowrap" }}># {ch.name}</button>))}
                </div>}
                {channel && <>
                  <div style={{ flex: 1, padding: "12px", overflowY: "auto", display: "flex", flexDirection: "column", gap: 10 }}>
                    {MESSAGES.map((m, i) => (
                      <div key={m.id} style={{ alignSelf: m.mine ? "flex-end" : "flex-start", maxWidth: "80%", animation: `fadeIn 0.2s ease ${i * 0.04}s both` }}>
                        {!m.mine && <div style={{ fontSize: 10, color: dao.color, marginBottom: 3, fontFamily: "var(--mono)" }}>{m.from}</div>}
                        <div style={{ padding: "8px 12px", borderRadius: 12, background: m.mine ? `${dao.color}12` : "#ffffff06", border: `1px solid ${m.mine ? `${dao.color}18` : "#ffffff08"}`, fontSize: 13, lineHeight: 1.5, fontWeight: 300 }}>{m.text}</div>
                      </div>
                    ))}
                    <div ref={msgEnd} />
                  </div>
                  <div style={{ padding: "10px 12px", borderTop: "1px solid #ffffff06", position: "relative" }}>
                    {securing && <div style={{ position: "absolute", top: 0, left: 0, height: 2, background: dao.color, animation: "securing 1.5s ease forwards" }} />}
                    <div style={{ display: "flex", gap: 8 }}>
                      <input value={msgInput} onChange={e => setMsgInput(e.target.value)} onKeyDown={e => e.key === "Enter" && send()} placeholder="Message..." style={{ flex: 1, padding: "10px 12px", borderRadius: 10, background: "#ffffff06", border: "1px solid #ffffff08", color: "#E8E6F0", fontSize: 13, outline: "none", fontWeight: 300 }} />
                      <button onClick={send} style={{ padding: "10px 14px", borderRadius: 10, background: `${dao.color}15`, border: `1px solid ${dao.color}25`, color: dao.color, fontSize: 12, fontWeight: 500, cursor: "pointer", minWidth: 56 }}>{securing ? "..." : "Send"}</button>
                    </div>
                  </div>
                </>}
              </div>
            )}
            {/* Governance */}
            {tab === "governance" && dao.proposals.map(p => {
              const total = p.vFor + p.vAgainst + p.vAbstain;
              return (
              <div key={p.id} onClick={() => setProposal(proposal?.id === p.id ? null : p)} style={{ padding: "14px", borderRadius: 14, background: "#ffffff03", border: "1px solid #ffffff06", marginBottom: 10, cursor: "pointer" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 6 }}><Pill color={p.type === "merge" ? "#C9B1FF" : "#4ECDC4"}>{p.type}</Pill><Pill color="#F7B733">{p.ends}</Pill></div>
                <div style={{ fontSize: 14, fontWeight: 500 }}>{p.title}</div>
                <div style={{ display: "flex", height: 3, borderRadius: 2, overflow: "hidden", marginTop: 10, gap: 1 }}>
                  <div style={{ width: `${p.vFor/total*100}%`, background: "#4ECDC4" }} /><div style={{ width: `${p.vAgainst/total*100}%`, background: "#FF6B6B" }} /><div style={{ width: `${p.vAbstain/total*100}%`, background: "#ffffff15" }} />
                </div>
                <div style={{ display: "flex", gap: 12, marginTop: 6, fontSize: 10, color: "#8B8FA3" }}><span style={{ color: "#4ECDC4" }}>{p.vFor} for</span><span style={{ color: "#FF6B6B" }}>{p.vAgainst} against</span><span>{p.threshold}</span></div>
                {proposal?.id === p.id && (
                  <div style={{ marginTop: 12, paddingTop: 12, borderTop: "1px solid #ffffff06", animation: "fadeIn 0.2s ease" }}>
                    {p.signers.map((s, i) => (<div key={i} style={{ display: "flex", alignItems: "center", gap: 8, padding: "6px 0" }}><span style={{ width: 16, height: 16, borderRadius: "50%", background: s.s ? "#4ECDC418" : "#ffffff06", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 8, color: s.s ? "#4ECDC4" : "#8B8FA3" }}>{s.s ? "✓" : i+1}</span><span style={{ fontSize: 11, fontFamily: "var(--mono)", color: s.s ? "#E8E6F0" : "#8B8FA3" }}>{s.n}</span>{s.s && <span style={{ fontSize: 9, color: "#4ECDC460", marginLeft: "auto" }}>Signed</span>}</div>))}
                    <div style={{ display: "flex", gap: 8, marginTop: 10 }}><button style={{ flex: 1, padding: "9px", borderRadius: 8, background: "#4ECDC412", border: "1px solid #4ECDC420", color: "#4ECDC4", fontSize: 12, fontWeight: 500, cursor: "pointer" }}>Co-Sign</button><button style={{ padding: "9px 14px", borderRadius: 8, background: "#FF6B6B08", border: "1px solid #FF6B6B15", color: "#FF6B6B", fontSize: 12, cursor: "pointer" }}>Hold</button></div>
                  </div>
                )}
              </div>);
            })}
            {/* Members */}
            {tab === "members" && dao.membersList.map((m, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 0", borderBottom: "1px solid #ffffff04", animation: `fadeIn 0.2s ease ${i * 0.03}s both` }}>
                <span style={{ width: 6, height: 6, borderRadius: "50%", background: m.on ? "#4ECDC4" : "#ffffff12", flexShrink: 0 }} />
                <span style={{ fontSize: 12, fontFamily: "var(--mono)", flex: 1 }}>{m.name}</span>
                <Pill color={m.role === "Admin" ? "#C9B1FF" : "#8B8FA3"}>{m.role}</Pill>
                <span style={{ fontSize: 10, fontFamily: "var(--mono)", color: "#ffffff25" }}>{m.weight > 0 ? m.weight.toFixed(2) : "—"}</span>
              </div>
            ))}
          </div>
        )}

        {/* ──── GRANT FLOW (mobile) ──── */}
        {view === "dao" && grantStep >= 0 && dao && (
          <div style={{ paddingTop: 20, animation: "fadeIn 0.3s ease" }}>
            <div style={{ display: "flex", gap: 3, marginBottom: 24 }}>
              {["Scope","Recipient","Policy","Confirm"].map((s,i) => (<div key={s} style={{ flex: 1 }}><div style={{ height: 3, borderRadius: 2, background: i <= grantStep ? dao.color : "#ffffff08", transition: "background 0.3s" }} /><div style={{ fontSize: 9, fontFamily: "var(--mono)", color: i <= grantStep ? dao.color : "#ffffff30", textAlign: "center", marginTop: 4 }}>{s}</div></div>))}
            </div>
            {grantStep === 0 && <div>{[{l:"Full history",d:"All transactions",ic:"◈"},{l:"Date range",d:"Specific period",ic:"◷"},{l:"Individual",d:"Hand-picked items",ic:"◇"},{l:"Field-level",d:"Nested encryption",ic:"⊡"}].map((o,i) => (<button key={i} onClick={() => setGrantStep(1)} style={{ width:"100%", display:"flex", alignItems:"center", gap:12, padding:"14px", borderRadius:12, marginBottom:6, background:"#ffffff03", border:"1px solid #ffffff06", cursor:"pointer", textAlign:"left" }}><span style={{ fontSize:18, color:dao.color }}>{o.ic}</span><div><div style={{ fontSize:13, fontWeight:500 }}>{o.l}</div><div style={{ fontSize:11, color:"#8B8FA3", fontWeight:300 }}>{o.d}</div></div></button>))}</div>}
            {grantStep === 1 && <div><input placeholder="Wallet or .myce name..." style={{ width:"100%", padding:"12px 14px", borderRadius:12, background:"#ffffff06", border:"1px solid #ffffff08", color:"#E8E6F0", fontSize:14, outline:"none", marginBottom:14 }} /><div style={{ padding:"14px", borderRadius:12, background:"#4ECDC406", border:"1px solid #4ECDC412", marginBottom:14, textAlign:"center" }}><div style={{ fontSize:10, fontFamily:"var(--mono)", color:"#4ECDC4", marginBottom:8 }}>VISUAL FINGERPRINT</div><div style={{ fontFamily:"var(--mono)", fontSize:16, letterSpacing:"0.12em" }}><span style={{color:"#4ECDC4"}}>◈◇⬡</span> <span style={{color:"#A78BFA"}}>⬢◈◇</span> <span style={{color:"#FF6B6B"}}>⬡⬢◈</span></div><div style={{ fontSize:10, color:"#8B8FA3", marginTop:8 }}>Verify via independent channel</div></div><button onClick={() => setGrantStep(2)} style={{ width:"100%", padding:"12px", borderRadius:10, background:`${dao.color}12`, border:`1px solid ${dao.color}20`, color:dao.color, fontSize:13, fontWeight:500, cursor:"pointer" }}>Verified — Continue</button></div>}
            {grantStep === 2 && <div>{[{l:"Open",d:"Freely re-share",c:"#4ECDC4",ic:"↗"},{l:"Audited",d:"Logged on-chain",c:"#F7B733",ic:"⊙"},{l:"Locked",d:"Bound to recipient",c:"#FF6B6B",ic:"⊘"}].map((o,i) => (<button key={i} onClick={() => setGrantStep(3)} style={{ width:"100%", display:"flex", alignItems:"center", gap:12, padding:"14px", borderRadius:12, marginBottom:6, background:"#ffffff03", border:"1px solid #ffffff06", cursor:"pointer", textAlign:"left" }}><span style={{ fontSize:20, color:o.c }}>{o.ic}</span><div><div style={{ fontSize:14, fontWeight:500, color:o.c }}>{o.l}</div><div style={{ fontSize:11, color:"#8B8FA3", fontWeight:300 }}>{o.d}</div></div></button>))}</div>}
            {grantStep === 3 && <div><div style={{ padding:"14px", borderRadius:12, background:"#ffffff03", border:"1px solid #ffffff06", marginBottom:12 }}><div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8 }}>{[["Scope","Full history","#4ECDC4"],["Recipient","dave.myce","#A78BFA"],["Cascade","Audited","#F7B733"],["Requires","2-of-5","#FF6B6B"]].map(([l,v,c],i) => (<div key={i} style={{ padding:"8px 10px", borderRadius:8, background:`${c}06`, border:`1px solid ${c}10` }}><div style={{ fontSize:9, fontFamily:"var(--mono)", color:"#8B8FA3", textTransform:"uppercase" }}>{l}</div><div style={{ fontSize:12, fontWeight:500, color:"#E8E6F0", marginTop:2 }}>{v}</div></div>))}</div></div><div style={{ padding:"12px", borderRadius:10, background:"#F7B73306", border:"1px solid #F7B73315", marginBottom:14, fontSize:11, color:"#F7B733", lineHeight:1.6 }}><strong>Multi-sig required.</strong> 24h delay. All 5 notified.</div><div style={{ display:"flex", gap:8 }}><button onClick={() => setGrantStep(-1)} style={{ flex:1, padding:"12px", borderRadius:10, background:"transparent", border:"1px solid #ffffff10", color:"#8B8FA3", fontSize:13, cursor:"pointer" }}>Cancel</button><button onClick={() => setGrantStep(-1)} style={{ flex:1, padding:"12px", borderRadius:10, background:`${dao.color}15`, border:`1px solid ${dao.color}25`, color:dao.color, fontSize:13, fontWeight:600, cursor:"pointer" }}>Approve</button></div></div>}
          </div>
        )}

        {/* ════════════════════════════════════════════ */}
        {/* ──── MUTUAL AID MODULE ──── */}
        {/* ════════════════════════════════════════════ */}
        {view === "ma" && dao && (
          <div style={{ animation: "fadeIn 0.3s ease" }}>

            {/* Dashboard */}
            {maView === "dash" && !maMember && (
              <div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, padding: "16px 0" }}>
                  {[{ l: "Distributed", v: "$12,480", c: "#4ECDC4" }, { l: "Requests", v: "7", c: "#FF6B6B" }, { l: "Offers", v: "14", c: "#A78BFA" }, { l: "Verified", v: "31", c: "#E8C547" }].map((s, i) => (
                    <div key={i} style={{ padding: "12px", borderRadius: 12, background: `${s.c}05`, border: `1px solid ${s.c}10`, animation: `fadeIn 0.3s ease ${i * 0.05}s both` }}>
                      <div style={{ fontSize: 9, fontFamily: "var(--mono)", color: "#8B8FA3", textTransform: "uppercase", letterSpacing: "0.06em" }}>{s.l}</div>
                      <div style={{ fontSize: 20, fontWeight: 600, color: s.c, marginTop: 3, fontFamily: "'Playfair Display', serif" }}>{s.v}</div>
                    </div>
                  ))}
                </div>
                {/* Verify alert */}
                <div style={{ padding: "12px 14px", borderRadius: 12, marginBottom: 14, background: "#F7B73306", border: "1px solid #F7B73315", display: "flex", alignItems: "center", gap: 10 }}>
                  <span style={{ fontSize: 16 }}>⊙</span>
                  <div style={{ flex: 1 }}><div style={{ fontSize: 12, fontWeight: 600, color: "#F7B733" }}>Verification required</div><div style={{ fontSize: 10, color: "#8B8FA3", marginTop: 1 }}>1 request pending vouching</div></div>
                  <button onClick={() => { setMaView("verify"); setMaVerify(0); }} style={{ padding: "6px 12px", borderRadius: 8, background: "#F7B73312", border: "1px solid #F7B73320", color: "#F7B733", fontSize: 11, fontWeight: 600, cursor: "pointer" }}>Review</button>
                </div>
                {/* Nav cards */}
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 20 }}>
                  {[{ l: "Requests", d: "People needing help", n: 7, c: "#FF6B6B", v: "requests", ic: "↙" }, { l: "Offers", d: "People offering help", n: 14, c: "#A78BFA", v: "offers", ic: "↗" }, { l: "Verify", d: "Vouch for members", n: 1, c: "#E8C547", v: "verify", ic: "◈" }, { l: "Trust", d: "Vouching chains", n: null, c: "#4ECDC4", v: "trust", ic: "⬡" }].map((card, i) => (
                    <button key={card.v} onClick={() => { setMaView(card.v); if (card.v === "verify") setMaVerify(0); }}
                      style={{ padding: "16px 14px", borderRadius: 14, background: "#ffffff03", border: "1px solid #ffffff06", cursor: "pointer", textAlign: "left", transition: "all 0.2s", animation: `fadeIn 0.3s ease ${0.15 + i * 0.05}s both` }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                        <span style={{ fontSize: 22, color: card.c, opacity: 0.7 }}>{card.ic}</span>
                        {card.n > 0 && <span style={{ padding: "1px 6px", borderRadius: 6, background: `${card.c}12`, color: card.c, fontSize: 10, fontWeight: 600 }}>{card.n}</span>}
                      </div>
                      <div style={{ marginTop: 10, fontSize: 14, fontWeight: 600 }}>{card.l}</div>
                      <div style={{ fontSize: 11, color: "#8B8FA3", marginTop: 2, fontWeight: 300 }}>{card.d}</div>
                    </button>
                  ))}
                </div>
                {/* Recent */}
                <div style={{ fontSize: 11, fontWeight: 600, color: "#8B8FA3", marginBottom: 8 }}>Recent</div>
                {[{ t: "maria fulfilled grocery request", time: "1h", c: "#4ECDC4", ic: "✓" }, { t: "carlos vouched for new_member", time: "3h", c: "#E8C547", ic: "◈" }, { t: "priya offered health consults", time: "3d", c: "#A78BFA", ic: "↗" }].map((a, i) => (
                  <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, padding: "9px 0", borderBottom: "1px solid #ffffff04" }}>
                    <span style={{ color: a.c, fontSize: 11, width: 16, textAlign: "center" }}>{a.ic}</span>
                    <span style={{ flex: 1, fontSize: 12, fontWeight: 300 }}>{a.t}</span>
                    <span style={{ fontSize: 9, color: "#ffffff20", fontFamily: "var(--mono)" }}>{a.time}</span>
                  </div>
                ))}
              </div>
            )}

            {/* Requests */}
            {maView === "requests" && (
              <div style={{ paddingTop: 16 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
                  <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 22, fontWeight: 500, margin: 0 }}>Requests</h2>
                  <button onClick={() => setMaView("new-request")} style={{ padding: "6px 12px", borderRadius: 8, background: "#FF6B6B12", border: "1px solid #FF6B6B20", color: "#FF6B6B", fontSize: 11, fontWeight: 600, cursor: "pointer" }}>+ New</button>
                </div>
                <div style={{ display: "flex", gap: 4, marginBottom: 14, overflowX: "auto", paddingBottom: 4 }}>
                  <button onClick={() => setMaFilter("all")} style={{ padding: "4px 10px", borderRadius: 6, fontSize: 10, cursor: "pointer", background: maFilter === "all" ? "#ffffff08" : "transparent", border: `1px solid ${maFilter === "all" ? "#ffffff12" : "#ffffff06"}`, color: maFilter === "all" ? "#E8E6F0" : "#8B8FA3", whiteSpace: "nowrap", flexShrink: 0 }}>All</button>
                  {Object.entries(AID_CAT).map(([k, v]) => (<button key={k} onClick={() => setMaFilter(k)} style={{ padding: "4px 10px", borderRadius: 6, fontSize: 10, cursor: "pointer", background: maFilter === k ? `${v.c}08` : "transparent", border: `1px solid ${maFilter === k ? `${v.c}15` : "#ffffff06"}`, color: maFilter === k ? v.c : "#8B8FA3", whiteSpace: "nowrap", flexShrink: 0 }}>{v.icon}</button>))}
                </div>
                {AID_REQUESTS.filter(r => maFilter === "all" || r.category === maFilter).map((req, i) => (
                  <div key={req.id} onClick={() => setMaExpanded(maExpanded === req.id ? null : req.id)}
                    style={{ padding: "14px", borderRadius: 14, background: "#ffffff03", border: `1px solid ${req.status === "pending-verification" ? "#F7B73318" : "#ffffff06"}`, marginBottom: 8, cursor: "pointer", animation: `fadeIn 0.2s ease ${i * 0.04}s both` }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 6, flexWrap: "wrap" }}>
                      <Pill color={AID_CAT[req.category]?.c || "#8B8FA3"}>{AID_CAT[req.category]?.icon} {req.category}</Pill>
                      <Pill color={req.urgency === "critical" ? "#FF3B3B" : req.urgency === "high" ? "#FF6B6B" : "#F7B733"}>{req.urgency}</Pill>
                      {!req.verified && <Pill color="#F7B733">UNVERIFIED</Pill>}
                      {req.status === "matched" && <Pill color="#4ECDC4">MATCHED</Pill>}
                    </div>
                    <div style={{ fontSize: 14, fontWeight: 500 }}>{req.title}</div>
                    <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 4 }}>
                      <span style={{ fontSize: 11, fontFamily: "var(--mono)", color: "#8B8FA3" }}>{req.requester}</span>
                      <TrustBadge level={req.trust} score={computeTrustScore(MA_MEMBERS.find(m => m.name === req.requester))} onClick={(e) => { e.stopPropagation(); setTrustPopup(MA_MEMBERS.find(m => m.name === req.requester)); }} />
                      {req.amount && <span style={{ marginLeft: "auto", fontSize: 14, fontWeight: 600 }}>{req.amount}</span>}
                    </div>
                    {maExpanded === req.id && (
                      <div style={{ marginTop: 12, paddingTop: 12, borderTop: "1px solid #ffffff06", animation: "fadeIn 0.2s ease" }}>
                        <p style={{ fontSize: 12, lineHeight: 1.7, margin: "0 0 12px", fontWeight: 300 }}>{req.desc}</p>
                        <div style={{ padding: "10px 12px", borderRadius: 10, background: req.verified ? "#4ECDC405" : "#F7B73305", border: `1px solid ${req.verified ? "#4ECDC410" : "#F7B73310"}`, marginBottom: 10 }}>
                          <div style={{ fontSize: 10, fontFamily: "var(--mono)", color: req.verified ? "#4ECDC4" : "#F7B733", fontWeight: 500 }}>{req.verified ? "◆ IDENTITY VERIFIED" : "○ IDENTITY PENDING"}</div>
                          <div style={{ fontSize: 11, color: "#8B8FA3", marginTop: 4, lineHeight: 1.5, fontWeight: 300 }}>{req.verified ? "Vouching chain verified. Tap trust score for full breakdown." : <><strong style={{ color: "#F7B733" }}>No aid until verified.</strong></>}</div>
                        </div>
                        {req.verified && <button style={{ width: "100%", padding: "10px", borderRadius: 8, background: "#4ECDC412", border: "1px solid #4ECDC420", color: "#4ECDC4", fontSize: 12, fontWeight: 500, cursor: "pointer" }}>Offer to Help</button>}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Offers */}
            {maView === "offers" && (
              <div style={{ paddingTop: 16 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
                  <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 22, fontWeight: 500, margin: 0 }}>Offers</h2>
                  <button onClick={() => setMaView("new-offer")} style={{ padding: "6px 12px", borderRadius: 8, background: "#A78BFA12", border: "1px solid #A78BFA20", color: "#A78BFA", fontSize: 11, fontWeight: 600, cursor: "pointer" }}>+ New</button>
                </div>
                {AID_OFFERS.map((o, i) => (
                  <div key={o.id} onClick={() => setMaExpanded(maExpanded === o.id ? null : o.id)}
                    style={{ padding: "14px", borderRadius: 14, background: "#ffffff03", border: "1px solid #ffffff06", marginBottom: 8, cursor: "pointer", animation: `fadeIn 0.2s ease ${i * 0.04}s both` }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 6 }}>
                      <Pill color={AID_CAT[o.category]?.c || "#8B8FA3"}>{AID_CAT[o.category]?.icon} {o.category}</Pill>
                      {o.crossDao && <Pill color="#E8C547">CROSS-DAO</Pill>}
                      <span style={{ marginLeft: "auto", fontSize: 10, fontFamily: "var(--mono)", color: "#A78BFA" }}>{o.capacity}</span>
                    </div>
                    <div style={{ fontSize: 14, fontWeight: 500 }}>{o.title}</div>
                    <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 4 }}>
                      <span style={{ fontSize: 11, fontFamily: "var(--mono)", color: "#8B8FA3" }}>{o.offerer}</span>
                      <TrustBadge level={o.trust} score={computeTrustScore(MA_MEMBERS.find(m => m.name === o.offerer))} onClick={(e) => { e.stopPropagation(); setTrustPopup(MA_MEMBERS.find(m => m.name === o.offerer)); }} />
                    </div>
                    {maExpanded === o.id && (
                      <div style={{ marginTop: 12, paddingTop: 12, borderTop: "1px solid #ffffff06", animation: "fadeIn 0.2s ease" }}>
                        <p style={{ fontSize: 12, lineHeight: 1.7, margin: "0 0 10px", fontWeight: 300 }}>{o.desc}</p>
                        <div style={{ padding: "10px 12px", borderRadius: 10, background: "#4ECDC405", border: "1px solid #4ECDC410", marginBottom: 10 }}>
                          <div style={{ fontSize: 10, fontFamily: "var(--mono)", color: "#4ECDC4", fontWeight: 500 }}>◆ SOURCE VERIFIED</div>
                          <div style={{ fontSize: 11, color: "#8B8FA3", marginTop: 4, lineHeight: 1.5, fontWeight: 300 }}>
                            <strong style={{ color: TRUST_LEVELS[o.trust].color }}>{TRUST_LEVELS[o.trust].label}</strong> member. Tap score for full breakdown.
                          </div>
                          {o.crossDao && <div style={{ marginTop: 6, padding: "6px 10px", borderRadius: 6, background: "#E8C54706", border: "1px solid #E8C54710", fontSize: 10, color: "#E8C547" }}>◈ Licensed Practitioner — Health Workers Collective. Merkle verified.</div>}
                        </div>
                        <button style={{ width: "100%", padding: "10px", borderRadius: 8, background: "#A78BFA12", border: "1px solid #A78BFA20", color: "#A78BFA", fontSize: 12, fontWeight: 500, cursor: "pointer" }}>Request This Aid</button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Trust Network */}
            {maView === "trust" && !maMember && (
              <div style={{ paddingTop: 16 }}>
                <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 22, fontWeight: 500, margin: "0 0 4px" }}>Trust Network</h2>
                <p style={{ color: "#8B8FA3", fontSize: 12, margin: "0 0 16px", fontWeight: 300 }}>Tap any score for full algorithmic breakdown.</p>
                <div style={{ display: "flex", gap: 6, marginBottom: 16, flexWrap: "wrap" }}>
                  {Object.entries(TRUST_LEVELS).map(([k, v]) => (<div key={k} style={{ padding: "4px 10px", borderRadius: 6, background: `${v.color}06`, border: `1px solid ${v.color}10`, display: "flex", alignItems: "center", gap: 4 }}><span style={{ color: v.color, fontSize: 8 }}>{v.icon}</span><span style={{ fontSize: 10, color: v.color }}>{v.label}</span><span style={{ fontSize: 9, color: "#ffffff20" }}>≥{v.min}</span></div>))}
                </div>
                {MA_MEMBERS.map((m, i) => {
                  const s = computeTrustScore(m);
                  return (
                  <div key={m.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "12px", borderRadius: 12, background: "#ffffff03", border: "1px solid #ffffff06", marginBottom: 6, animation: `fadeIn 0.2s ease ${i * 0.04}s both` }}>
                    <div onClick={(e) => { e.stopPropagation(); setTrustPopup(m); }} style={{ cursor: "pointer" }}>
                      <ScoreRing score={s} size={38} stroke={3} />
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }} onClick={() => setMaMember(m)}>
                      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                        <span style={{ width: 6, height: 6, borderRadius: "50%", background: m.online ? "#4ECDC4" : "#ffffff10", flexShrink: 0 }} />
                        <span style={{ fontSize: 12, fontFamily: "var(--mono)", fontWeight: 500 }}>{m.name.split(".")[0]}</span>
                        {m.roles.map(r => <span key={r} style={{ fontSize: 8, fontFamily: "var(--mono)", color: "#8B8FA3", background: "#ffffff06", padding: "1px 5px", borderRadius: 3 }}>{r}</span>)}
                      </div>
                      <div style={{ marginTop: 4 }}><VouchChain member={m} /></div>
                      <div style={{ display: "flex", gap: 10, marginTop: 4, fontSize: 10, color: "#ffffff25" }}>
                        <span>{m.aided} aided</span><span>{m.vouched} vouched</span>
                        {m.crossDao.length > 0 && <span style={{ color: "#E8C54770" }}>{m.crossDao.length} cred</span>}
                      </div>
                    </div>
                  </div>);
                })}
              </div>
            )}

            {/* Member Detail */}
            {maMember && (
              <div style={{ paddingTop: 16, animation: "fadeIn 0.3s ease" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20 }}>
                  <div onClick={() => setTrustPopup(maMember)} style={{ cursor: "pointer" }}><ScoreRing score={computeTrustScore(maMember)} size={52} stroke={4} /></div>
                  <div><div style={{ fontSize: 16, fontFamily: "var(--mono)", fontWeight: 600 }}>{maMember.name}</div><div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 4 }}><Pill color={TRUST_LEVELS[maMember.trust].color}>{TRUST_LEVELS[maMember.trust].icon} {TRUST_LEVELS[maMember.trust].label}</Pill><span style={{ fontSize: 10, color: "#ffffff25" }}>{maMember.tenure}</span></div></div>
                </div>
                {/* Quick scores */}
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6, marginBottom: 14 }}>
                  {[{ l: "Network", v: maMember.trustData.network.score, c: "#4ECDC4" }, { l: "Activity", v: maMember.trustData.activity.score, c: "#A78BFA" }, { l: "Connections", v: maMember.trustData.connection.score, c: "#E8C547" }, { l: "Contribution", v: maMember.trustData.contribution.score, c: "#F7B733" }].map((s, i) => (
                    <div key={i} style={{ padding: "10px 12px", borderRadius: 10, background: `${s.c}04`, border: `1px solid ${s.c}08` }}>
                      <div style={{ display: "flex", justifyContent: "space-between" }}><span style={{ fontSize: 9, fontFamily: "var(--mono)", color: "#8B8FA3", textTransform: "uppercase" }}>{s.l}</span><span style={{ fontSize: 13, fontWeight: 600, color: s.c }}>{s.v}</span></div>
                      <div style={{ height: 3, borderRadius: 2, background: "#ffffff06", marginTop: 6 }}><div style={{ height: "100%", borderRadius: 2, background: s.c, width: `${s.v}%`, transition: "width 0.6s" }} /></div>
                    </div>
                  ))}
                </div>
                <div style={{ padding: "12px 14px", borderRadius: 12, background: "#ffffff03", border: "1px solid #ffffff06", marginBottom: 12 }}>
                  <div style={{ fontSize: 10, fontFamily: "var(--mono)", color: "#ffffff25", textTransform: "uppercase", marginBottom: 6 }}>Vouching Chain</div>
                  <VouchChain member={maMember} />
                </div>
                {maMember.crossDao.length > 0 && (
                  <div style={{ padding: "12px 14px", borderRadius: 12, background: "#E8C54704", border: "1px solid #E8C54708" }}>
                    <div style={{ fontSize: 10, fontFamily: "var(--mono)", color: "#E8C547", textTransform: "uppercase", marginBottom: 8 }}>Cross-DAO Credentials</div>
                    {maMember.crossDao.map((c, i) => (<div key={i} style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 0" }}><span style={{ color: "#E8C547" }}>◈</span><div style={{ flex: 1 }}><div style={{ fontSize: 12, fontWeight: 500 }}>{c.claim}</div><div style={{ fontSize: 10, color: "#8B8FA3", marginTop: 1 }}>{c.dao}</div></div><Pill color={c.verified ? "#4ECDC4" : "#FF6B6B"}>{c.verified ? "VERIFIED" : "PENDING"}</Pill></div>))}
                  </div>
                )}
                <button onClick={() => setTrustPopup(maMember)} style={{ width: "100%", marginTop: 14, padding: "12px", borderRadius: 10, background: "#ffffff04", border: "1px solid #ffffff08", color: "#8B8FA3", fontSize: 12, cursor: "pointer" }}>View Full Score Breakdown</button>
              </div>
            )}

            {/* Verify Identity */}
            {maView === "verify" && !maMember && (
              <div style={{ paddingTop: 16 }}>
                <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 22, fontWeight: 500, margin: "0 0 4px" }}>Verify Member</h2>
                <p style={{ color: "#8B8FA3", fontSize: 12, margin: "0 0 20px", fontWeight: 300, lineHeight: 1.6 }}>Your vouch links your trust reputation to this person on-chain.</p>
                <div style={{ display: "flex", gap: 3, marginBottom: 20 }}>
                  {["Check", "Fingerprint", "Attest", "Done"].map((s, i) => (<div key={s} style={{ flex: 1 }}><div style={{ height: 3, borderRadius: 2, background: i <= maVerify ? "#E8C547" : "#ffffff08", transition: "background 0.3s" }} /><div style={{ fontSize: 8, fontFamily: "var(--mono)", color: i <= maVerify ? "#E8C547" : "#ffffff25", textAlign: "center", marginTop: 4 }}>{s}</div></div>))}
                </div>
                {maVerify === 0 && <div>
                  <div style={{ padding: "14px", borderRadius: 12, background: "#ffffff03", border: "1px solid #ffffff06", marginBottom: 12 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}><span style={{ fontSize: 18, color: "#8B8FA3" }}>○</span><div><div style={{ fontFamily: "var(--mono)", fontSize: 13, fontWeight: 500 }}>new_member.myce</div><div style={{ fontSize: 10, color: "#8B8FA3" }}>Vouched by carlos · 8 days ago</div></div></div>
                    <div style={{ fontSize: 12, fontWeight: 600, color: "#E8C547", marginBottom: 8 }}>Confirm before vouching:</div>
                    {["Verified identity through trusted channel", "Understand my score links to their behavior", "Confirmed wallet via independent channel"].map((t, i) => (
                      <label key={i} style={{ display: "flex", gap: 8, padding: "8px 0", fontSize: 12, fontWeight: 300, lineHeight: 1.5, cursor: "pointer" }}><input type="checkbox" style={{ marginTop: 2, accentColor: "#E8C547" }} />{t}</label>
                    ))}
                  </div>
                  <button onClick={() => setMaVerify(1)} style={{ width: "100%", padding: "12px", borderRadius: 10, background: "#E8C54712", border: "1px solid #E8C54720", color: "#E8C547", fontSize: 13, fontWeight: 600, cursor: "pointer" }}>Continue</button>
                </div>}
                {maVerify === 1 && <div>
                  <div style={{ padding: "20px", borderRadius: 12, background: "#E8C54706", border: "1px solid #E8C54710", marginBottom: 12, textAlign: "center" }}>
                    <div style={{ fontSize: 10, fontFamily: "var(--mono)", color: "#E8C547", marginBottom: 10 }}>VISUAL FINGERPRINT</div>
                    <div style={{ fontFamily: "var(--mono)", fontSize: 18, letterSpacing: "0.12em" }}><span style={{ color: "#FF6B6B" }}>⬡◈◇</span> <span style={{ color: "#4ECDC4" }}>◆⬢○</span> <span style={{ color: "#E8C547" }}>◇⬡◈</span></div>
                    <div style={{ fontSize: 10, color: "#8B8FA3", marginTop: 10, lineHeight: 1.5 }}>Ask member to read via separate channel. Must match.</div>
                  </div>
                  <div style={{ display: "flex", gap: 8 }}><button onClick={() => setMaVerify(0)} style={{ flex: 1, padding: "12px", borderRadius: 10, background: "transparent", border: "1px solid #ffffff08", color: "#8B8FA3", fontSize: 12, cursor: "pointer" }}>Back</button><button onClick={() => setMaVerify(2)} style={{ flex: 1, padding: "12px", borderRadius: 10, background: "#E8C54712", border: "1px solid #E8C54720", color: "#E8C547", fontSize: 12, fontWeight: 600, cursor: "pointer" }}>Matches</button></div>
                </div>}
                {maVerify === 2 && <div>
                  <div style={{ padding: "14px", borderRadius: 12, background: "#ffffff03", border: "1px solid #ffffff06", marginBottom: 12 }}>
                    <div style={{ fontSize: 10, fontFamily: "var(--mono)", color: "#8B8FA3", marginBottom: 10 }}>ATTESTATION</div>
                    {[["Subject", "new_member.myce"], ["Trust", "Vouched (floor: 30)"], ["Probation", "30 days"], ["Slot", "1 of 3 used"]].map(([l, v], i) => (
                      <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "6px 0", borderBottom: i < 3 ? "1px solid #ffffff04" : "none" }}>
                        <span style={{ fontSize: 11, color: "#8B8FA3" }}>{l}</span><span style={{ fontSize: 11, fontFamily: "var(--mono)" }}>{v}</span>
                      </div>
                    ))}
                  </div>
                  <div style={{ display: "flex", gap: 8 }}><button onClick={() => setMaVerify(1)} style={{ flex: 1, padding: "12px", borderRadius: 10, background: "transparent", border: "1px solid #ffffff08", color: "#8B8FA3", fontSize: 12, cursor: "pointer" }}>Back</button><button onClick={() => setMaVerify(3)} style={{ flex: 1, padding: "12px", borderRadius: 10, background: "#E8C54712", border: "1px solid #E8C54720", color: "#E8C547", fontSize: 12, fontWeight: 600, cursor: "pointer" }}>Sign</button></div>
                </div>}
                {maVerify === 3 && <div style={{ textAlign: "center", padding: "30px 0" }}>
                  <div style={{ width: 52, height: 52, borderRadius: 14, background: "#4ECDC412", border: "1px solid #4ECDC420", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24, margin: "0 auto 16px", animation: "glow 2s ease infinite", color: "#4ECDC4" }}>◆</div>
                  <div style={{ fontSize: 18, fontWeight: 600 }}>Attestation Signed</div>
                  <p style={{ color: "#8B8FA3", fontSize: 12, margin: "8px 0 20px", fontWeight: 300, lineHeight: 1.6 }}>new_member now has <strong style={{ color: "#A78BFA" }}>Vouched</strong> status. 30-day probation.</p>
                  <div style={{ fontSize: 10, fontFamily: "var(--mono)", color: "#ffffff20", marginBottom: 16 }}>tx: 0x8f3a…c9 · ⧫{(dao.height + 1).toLocaleString()}</div>
                  <button onClick={() => { setMaView("dash"); setMaVerify(0); }} style={{ padding: "10px 20px", borderRadius: 10, background: "#4ECDC412", border: "1px solid #4ECDC420", color: "#4ECDC4", fontSize: 12, fontWeight: 600, cursor: "pointer" }}>Done</button>
                </div>}
              </div>
            )}

            {/* New Request / Offer Forms */}
            {(maView === "new-request" || maView === "new-offer") && (
              <div style={{ paddingTop: 16 }}>
                <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 22, fontWeight: 500, margin: "0 0 16px" }}>{maView === "new-request" ? "Request Aid" : "Offer Aid"}</h2>
                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  <div><div style={{ fontSize: 9, fontFamily: "var(--mono)", color: "#8B8FA3", marginBottom: 6, textTransform: "uppercase" }}>Category</div><div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>{Object.entries(AID_CAT).map(([k, v]) => (<button key={k} style={{ padding: "7px 12px", borderRadius: 8, background: `${v.c}06`, border: `1px solid ${v.c}12`, color: v.c, fontSize: 11, cursor: "pointer" }}>{v.icon} {k}</button>))}</div></div>
                  <div><div style={{ fontSize: 9, fontFamily: "var(--mono)", color: "#8B8FA3", marginBottom: 6, textTransform: "uppercase" }}>Title</div><input placeholder="Brief description..." style={{ width: "100%", padding: "12px", borderRadius: 10, background: "#ffffff04", border: "1px solid #ffffff06", color: "#E8E6F0", fontSize: 14, outline: "none", fontWeight: 300 }} /></div>
                  <div><div style={{ fontSize: 9, fontFamily: "var(--mono)", color: "#8B8FA3", marginBottom: 6, textTransform: "uppercase" }}>Details</div><textarea placeholder={maView === "new-request" ? "Your situation..." : "What you can offer..."} rows={3} style={{ width: "100%", padding: "12px", borderRadius: 10, background: "#ffffff04", border: "1px solid #ffffff06", color: "#E8E6F0", fontSize: 14, outline: "none", resize: "vertical", fontWeight: 300 }} /></div>
                  {maView === "new-request" && <div><div style={{ fontSize: 9, fontFamily: "var(--mono)", color: "#8B8FA3", marginBottom: 6, textTransform: "uppercase" }}>Urgency</div><div style={{ display: "flex", gap: 6 }}>{["low","medium","high","critical"].map(u => (<button key={u} style={{ flex: 1, padding: "8px", borderRadius: 8, background: "#ffffff04", border: "1px solid #ffffff06", color: u==="critical"?"#FF3B3B":u==="high"?"#FF6B6B":u==="medium"?"#F7B733":"#4ECDC4", fontSize: 11, cursor: "pointer", textTransform: "capitalize" }}>{u}</button>))}</div></div>}
                  {maView === "new-offer" && <div style={{ padding: "10px 12px", borderRadius: 10, background: "#E8C54704", border: "1px dashed #E8C54715", fontSize: 11, color: "#E8C547", cursor: "pointer", textAlign: "center" }}>◈ Attach cross-DAO credential</div>}
                  <button style={{ width: "100%", padding: "12px", borderRadius: 10, background: maView === "new-request" ? "#FF6B6B12" : "#A78BFA12", border: `1px solid ${maView === "new-request" ? "#FF6B6B20" : "#A78BFA20"}`, color: maView === "new-request" ? "#FF6B6B" : "#A78BFA", fontSize: 14, fontWeight: 600, cursor: "pointer" }}>{maView === "new-request" ? "Submit Request" : "Publish Offer"}</button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ──── RELAY ──── */}
        {view === "relay" && (
          <div style={{ paddingTop: 20, animation: "fadeIn 0.3s ease" }}>
            <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 22, fontWeight: 500, margin: "0 0 16px" }}>Relay Layer</h2>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 20 }}>
              {[["Peers", `${RELAY.peers} / ${RELAY.segments} seg`, "#4ECDC4"], ["Transport", RELAY.transport, "#A78BFA"], ["Padding", RELAY.padding, "#F7B733"], ["Anchor", RELAY.anchor, "#4ECDC4"]].map(([l, v, c], i) => (
                <div key={i} style={{ padding: "10px 12px", borderRadius: 10, background: `${c}06`, border: `1px solid ${c}10` }}>
                  <div style={{ fontSize: 9, fontFamily: "var(--mono)", color: "#8B8FA3", textTransform: "uppercase" }}>{l}</div>
                  <div style={{ fontSize: 12, fontWeight: 500, marginTop: 2 }}>{v}</div>
                </div>
              ))}
            </div>
            <div style={{ fontSize: 11, fontWeight: 600, color: "#8B8FA3", marginBottom: 8 }}>Attestations</div>
            {RELAY.attestations.map((a, i) => { const d = DAOS.find(x => x.name === a.dao); return (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 0", borderBottom: "1px solid #ffffff04" }}>
                <span style={{ color: d?.color, fontSize: 14 }}>{d?.icon}</span>
                <span style={{ flex: 1, fontSize: 12 }}>{a.dao}</span>
                <span style={{ fontSize: 9, fontFamily: "var(--mono)", color: "#8B8FA3" }}>{a.root}</span>
                <span style={{ fontSize: 9, fontFamily: "var(--mono)", color: a.fresh.includes("h") ? "#F7B733" : "#4ECDC4" }}>{a.fresh}</span>
              </div>); })}
            <div style={{ fontSize: 11, fontWeight: 600, color: "#8B8FA3", margin: "20px 0 8px" }}>Key Rotation</div>
            <div style={{ padding: "14px", borderRadius: 12, background: "#ffffff03", border: "1px solid #ffffff06", marginBottom: 16, display: "flex", alignItems: "center", gap: 14 }}>
              <ScoreRing score={Math.round((90-68)/90*100)} size={42} stroke={3} color="#4ECDC4" />
              <div><div style={{ fontSize: 14, fontWeight: 500 }}>{RELAY.rotation.next}</div><div style={{ fontSize: 10, color: "#8B8FA3" }}>{RELAY.rotation.shards} shards · ML-KEM + BIKE</div></div>
            </div>
            <div style={{ fontSize: 11, fontWeight: 600, color: "#8B8FA3", marginBottom: 8 }}>Rings</div>
            {[{ r: "0", n: "Transport", d: "Noise · Dandelion++ · BLE", c: "#FF6B6B" }, { r: "1", n: "Router", d: "Attestations · Cross-chain · Synthetic", c: "#F7B733" }, { r: "2", n: "Chain Engine", d: "Per-DAO state · Ratchet · HMAC", c: "#A78BFA" }, { r: "3", n: "View Model", d: "Grant scoping · Privacy mode", c: "#4ECDC4" }].map((ring, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", borderRadius: 10, background: `${ring.c}04`, border: `1px solid ${ring.c}10`, marginBottom: 6 }}>
                <span style={{ fontFamily: "var(--mono)", fontSize: 10, color: ring.c, fontWeight: 500, width: 14 }}>{ring.r}</span>
                <div><div style={{ fontSize: 12, fontWeight: 500 }}>{ring.n}</div><div style={{ fontSize: 10, color: "#8B8FA3", fontWeight: 300 }}>{ring.d}</div></div>
              </div>
            ))}
          </div>
        )}

      </main>
    </div>
  );
}
