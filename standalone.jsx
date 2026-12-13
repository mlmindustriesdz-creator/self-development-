const { useState, useEffect } = React;

// --- UTILS & XP ---
function getCumulativeXpApprox(level) {
  if (level <= 0) return 0;
  return Math.floor(100 * Math.pow(level, 2.8) / 2.8);
}
function getLevel(totalXp) {
  if (totalXp <= 0) return 0;
  let lo = 0, hi = 1500;
  while (lo < hi) {
    const mid = Math.floor((lo + hi + 1) / 2);
    if (getCumulativeXpApprox(mid) <= totalXp) lo = mid;
    else hi = mid - 1;
  }
  return lo;
}
function getXpProgress(totalXp) {
  const currentLevel = getLevel(totalXp);
  const current = getCumulativeXpApprox(currentLevel);
  const next = getCumulativeXpApprox(currentLevel + 1);
  const xpIn = totalXp - current;
  const xpReq = next - current;
  return {
    currentLevel,
    xpInCurrentLevel: Math.max(0, xpIn),
    xpRequiredForNextLevel: Math.max(1, xpReq),
    percentage: Math.min(100, Math.max(0, (xpIn / xpReq) * 100)),
  };
}
function formatXp(xp) {
  if (xp >= 1000000) return (xp / 1000000).toFixed(1) + "M";
  if (xp >= 1000) return (xp / 1000).toFixed(1) + "K";
  return xp.toString();
}

const RANK_DATA = [
  { rank: "E", label: "RANK E", minLevel: 0, color: "text-slate-400", borderColor: "border-slate-500/50", bgColor: "bg-slate-500/10", description: "Awakening" },
  { rank: "D", label: "RANK D", minLevel: 100, color: "text-green-400", borderColor: "border-green-500/50", bgColor: "bg-green-500/10", description: "Initiate" },
  { rank: "C", label: "RANK C", minLevel: 200, color: "text-blue-400", borderColor: "border-blue-500/50", bgColor: "bg-blue-500/10", description: "Fighter" },
  { rank: "B", label: "RANK B", minLevel: 300, color: "text-purple-400", borderColor: "border-purple-500/50", bgColor: "bg-purple-500/10", description: "Elite" },
  { rank: "A", label: "RANK A", minLevel: 400, color: "text-yellow-400", borderColor: "border-yellow-500/50", bgColor: "bg-yellow-500/10", description: "Champion" },
  { rank: "S", label: "RANK S", minLevel: 500, color: "text-orange-400", borderColor: "border-orange-500/50", bgColor: "bg-orange-500/10", description: "Legend" },
  { rank: "SS", label: "RANK SS", minLevel: 700, color: "text-cyan-300", borderColor: "border-cyan-400/60", bgColor: "bg-cyan-400/10", description: "Mythical" },
  { rank: "SSS", label: "RANK SSS", minLevel: 1000, color: "text-pink-400", borderColor: "border-purple-400/70", bgColor: "bg-purple-500/20", description: "Absolute Supreme" },
];
function getRankInfo(level) {
  for (let i = RANK_DATA.length - 1; i >= 0; i--) {
    if (level >= RANK_DATA[i].minLevel) return RANK_DATA[i];
  }
  return RANK_DATA[0];
}
function getNextRank(level) {
  const current = getRankInfo(level);
  const idx = RANK_DATA.findIndex((r) => r.rank === current.rank);
  if (idx < RANK_DATA.length - 1) return RANK_DATA[idx + 1];
  return null;
}

const NONE = { pauldrons: false, chest: false, bracers: false, belt: false, greaves: false, cape: false, halo: false, wings: false, crown: false, cosmic: false };
const RANK_LOOKS = {
  E: { filter: "grayscale(0.92) brightness(0.78) contrast(1.05)", metal: "#8b98ab", metalDark: "#3f4a5a", energy: "#94a3b8", energySoft: "rgba(148,163,184,0.18)", rainbow: false, tiers: { ...NONE }, photo: "civilian", auraOpacity: 0.12 },
  D: { filter: "saturate(1.05) brightness(0.95) contrast(1.08)", metal: "#9fb3a8", metalDark: "#3d5248", energy: "#4ade80", energySoft: "rgba(74,222,128,0.22)", rainbow: false, tiers: { ...NONE, pauldrons: true, belt: true }, photo: "body", auraOpacity: 0.22 },
  C: { filter: "saturate(1.15) brightness(1.05) contrast(1.12)", metal: "#a8bdd6", metalDark: "#33465e", energy: "#60a5fa", energySoft: "rgba(96,165,250,0.26)", rainbow: false, tiers: { ...NONE, pauldrons: true, chest: true, bracers: true, belt: true }, photo: "body", auraOpacity: 0.3 },
  B: { filter: "saturate(1.25) brightness(1.08) contrast(1.15)", metal: "#b6a8d6", metalDark: "#43345e", energy: "#c084fc", energySoft: "rgba(192,132,252,0.3)", rainbow: false, tiers: { ...NONE, pauldrons: true, chest: true, bracers: true, belt: true, greaves: true, cape: true }, photo: "body", auraOpacity: 0.38 },
  A: { filter: "saturate(1.35) brightness(1.12) contrast(1.18)", metal: "#e0c86a", metalDark: "#5e4a12", energy: "#facc15", energySoft: "rgba(250,204,21,0.34)", rainbow: false, tiers: { ...NONE, pauldrons: true, chest: true, bracers: true, belt: true, greaves: true, cape: true, halo: true }, photo: "body", auraOpacity: 0.45 },
  S: { filter: "saturate(1.5) brightness(1.18) contrast(1.22)", metal: "#e8a06a", metalDark: "#6b3410", energy: "#fb923c", energySoft: "rgba(251,146,60,0.42)", rainbow: false, tiers: { ...NONE, pauldrons: true, chest: true, bracers: true, belt: true, greaves: true, cape: true, halo: true, wings: true }, photo: "body", auraOpacity: 0.52 },
  SS: { filter: "saturate(1.65) brightness(1.22) contrast(1.28)", metal: "#9fdfe8", metalDark: "#0d4a55", energy: "#67e8f9", energySoft: "rgba(103,232,249,0.5)", rainbow: false, tiers: { ...NONE, pauldrons: true, chest: true, bracers: true, belt: true, greaves: true, cape: true, halo: true, wings: true, crown: true }, photo: "body", auraOpacity: 0.6 },
  SSS: { filter: "saturate(1.8) brightness(1.26) contrast(1.32)", metal: "#f0c9f5", metalDark: "#4a1049", energy: "#e879f9", energySoft: "rgba(232,121,249,0.6)", rainbow: true, tiers: { ...NONE, pauldrons: true, chest: true, bracers: true, belt: true, greaves: true, cape: true, halo: true, wings: true, crown: true, cosmic: true }, photo: "body", auraOpacity: 0.7 },
};
function getRankLook(rank) { return RANK_LOOKS[rank] || RANK_LOOKS.E; }

// --- UI COMPONENTS ---
const Card = ({ children, className = "" }) => (
  <div className={`rounded-2xl border border-white/[0.06] bg-white/[0.03] p-5 backdrop-blur-xl ${className}`}>{children}</div>
);

const ProgressBar = ({ value, max, colorClass = "bg-blue-500", className = "" }) => {
  const pct = Math.min(100, Math.max(0, (value / Math.max(max, 1)) * 100));
  return (
    <div className={`h-2.5 w-full overflow-hidden rounded-full bg-slate-900/80 ${className}`}>
      <div className={`h-full rounded-full transition-all duration-700 ${colorClass}`} style={{ width: pct + '%' }} />
    </div>
  );
};

const Icon = ({ path, className = "h-4 w-4" }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d={path} />
  </svg>
);
const Icons = {
  Check: "M20 6 9 17l-5-5",
  Plus: "M12 5v14m-7-7h14",
  Zap: "M13 2L3 14h9l-1 8 10-12h-9l1-8z",
  Clock: "M12 2v10l4.5 4.5 M22 12A10 10 0 1 1 12 2a10 10 0 0 1 10 10z",
  Shield: "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z",
  Trash: "M3 6h18m-2 0v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6m3 0V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2",
};

// --- APP ---
function App() {
  const [state, setState] = useState(() => {
    const saved = localStorage.getItem("alpha_local_data");
    if (saved) return JSON.parse(saved);
    return {
      level: 0, totalXp: 0, tasks: [], skills: []
    };
  });

  useEffect(() => {
    localStorage.setItem("alpha_local_data", JSON.stringify(state));
  }, [state]);

  const addXp = (amount) => {
    setState(s => {
      const newXp = s.totalXp + amount;
      return { ...s, totalXp: newXp, level: getLevel(newXp) };
    });
  };

  const addTask = (e) => {
    e.preventDefault();
    const title = e.target.title.value.trim();
    if (!title) return;
    setState(s => ({
      ...s,
      tasks: [{ id: Date.now(), title, isCompleted: false }, ...s.tasks]
    }));
    e.target.reset();
  };

  const completeTask = (id) => {
    setState(s => {
      const task = s.tasks.find(t => t.id === id);
      if (!task || task.isCompleted) return s;
      const newTasks = s.tasks.map(t => t.id === id ? { ...t, isCompleted: true } : t);
      const newXp = s.totalXp + 50;
      return { ...s, tasks: newTasks, totalXp: newXp, level: getLevel(newXp) };
    });
  };

  const addSkill = (e) => {
    e.preventDefault();
    const name = e.target.name.value.trim();
    if (!name) return;
    setState(s => ({
      ...s,
      skills: [{ id: Date.now(), name, xp: 0, level: 0 }, ...s.skills]
    }));
    e.target.reset();
  };

  const logSkillTime = (id, minutes) => {
    const xpGained = minutes * 2;
    setState(s => {
      const newSkills = s.skills.map(sk => {
        if (sk.id === id) {
          const newSkXp = sk.xp + xpGained;
          return { ...sk, xp: newSkXp, level: getLevel(newSkXp) };
        }
        return sk;
      });
      const newTotal = s.totalXp + xpGained;
      return { ...s, skills: newSkills, totalXp: newTotal, level: getLevel(newTotal) };
    });
  };

  const resetDaily = () => {
    setState(s => ({ ...s, tasks: s.tasks.map(t => ({ ...t, isCompleted: false })) }));
  };

  const wipeAll = () => {
    if (confirm("Are you sure you want to wipe all local data?")) {
      setState({ level: 0, totalXp: 0, tasks: [], skills: [] });
    }
  };

  const xpProgress = getXpProgress(state.totalXp);
  const rankInfo = getRankInfo(state.level);
  const look = getRankLook(rankInfo.rank);
  const nextRank = getNextRank(state.level);
  const isSss = rankInfo.rank === "SSS";
  const completedTasks = state.tasks.filter(t => t.isCompleted).length;

  const photoSrc = look.photo === "civilian" ? window.IMG_CIVILIAN : window.IMG_BODY;

  return (
    <div className="mx-auto max-w-lg px-4 pb-20 pt-6">
      {/* Header */}
      <header className="mb-6 flex items-center justify-between border-b border-white/10 pb-4">
        <h1 className="text-xl font-black uppercase tracking-widest text-white">Alpha <span className="text-xs text-blue-400 ml-2">LOCAL</span></h1>
        <div className="rounded-lg border px-3 py-1 text-xs font-black uppercase tracking-widest text-white" style={{ borderColor: look.energy, backgroundColor: look.energySoft }}>
          {rankInfo.rank} <span className="opacity-50 ml-1">Lv.{state.level}</span>
        </div>
      </header>

      {/* Character Display */}
      <div className="relative flex flex-col items-center select-none w-full max-w-[320px] mx-auto mb-8 animate-float">
        <div className="pointer-events-none absolute left-1/2 top-1/2 h-[340px] w-[300px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[70px] transition-all duration-1000" style={{ backgroundColor: look.energySoft, opacity: look.auraOpacity }} />
        
        <div className="relative z-10 aspect-[2/3] w-full" style={{ filter: look.filter }}>
          <img src={photoSrc} className="w-full h-full object-contain object-bottom pointer-events-none" />
        </div>
        
        {/* Simplified Rank Badge */}
        <div className="relative z-20 mt-4 text-center">
          <div className={`inline-flex items-center gap-2 rounded-xl border px-6 py-2 text-sm font-black uppercase tracking-[0.35em] backdrop-blur-xl ${rankInfo.borderColor} ${rankInfo.bgColor}`}>
            <span style={{ color: isSss ? '#f472b6' : look.energy }}>{rankInfo.label}</span>
          </div>
          <p className="mt-2 text-[10px] font-semibold uppercase tracking-[0.28em] opacity-60" style={{ color: look.energy }}>
            {rankInfo.description} · Level {state.level}
          </p>
        </div>
      </div>

      {/* XP Card */}
      <Card className={`mb-8 border`} style={{ borderColor: look.energy }}>
        <div className="flex justify-between items-center mb-2">
          <div className="flex items-center gap-1.5 opacity-60">
            <Icon path={Icons.Zap} className="h-3.5 w-3.5" />
            <span className="text-[10px] font-bold uppercase tracking-widest">Experience</span>
          </div>
          <span className="text-xl font-black text-white">{formatXp(state.totalXp)} <span className="text-[10px] opacity-50 font-normal">XP</span></span>
        </div>
        <ProgressBar value={xpProgress.xpInCurrentLevel} max={xpProgress.xpRequiredForNextLevel} colorClass="bg-white" className="h-2 mb-2" />
        <div className="flex justify-between text-[10px] text-white/40">
          <span>Lv.{xpProgress.currentLevel} → Lv.{xpProgress.currentLevel+1}</span>
          <span>{formatXp(xpProgress.xpInCurrentLevel)} / {formatXp(xpProgress.xpRequiredForNextLevel)}</span>
        </div>
      </Card>

      {/* Tasks */}
      <section className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2 text-white/40">
            <Icon path={Icons.Check} className="h-4 w-4" />
            <span className="text-[11px] font-bold uppercase tracking-widest">Daily Challenges ({completedTasks}/{state.tasks.length})</span>
          </div>
          {completedTasks > 0 && (
             <button onClick={resetDaily} className="text-[10px] uppercase tracking-widest text-white/30 hover:text-white transition-colors">Reset</button>
          )}
        </div>

        <form onSubmit={addTask} className="mb-4 flex gap-2">
          <input name="title" placeholder="New challenge..." className="h-11 flex-1 rounded-xl bg-white/[0.04] px-4 text-sm text-white placeholder:text-white/20 border border-white/[0.06] focus:outline-none focus:border-white/20" />
          <button type="submit" className="h-11 px-4 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold"><Icon path={Icons.Plus} /></button>
        </form>

        <div className="space-y-2">
          {state.tasks.map(t => (
            <Card key={t.id} className={`p-3 flex items-center gap-3 ${t.isCompleted ? 'opacity-40' : ''}`}>
              <button onClick={() => completeTask(t.id)} className={`flex h-6 w-6 items-center justify-center rounded-full border border-white/20 ${t.isCompleted ? 'bg-green-500/20 border-green-500/50' : 'hover:bg-white/10'}`}>
                {t.isCompleted && <Icon path={Icons.Check} className="h-3.5 w-3.5 text-green-400" />}
              </button>
              <span className={`text-sm flex-1 ${t.isCompleted ? 'line-through text-white/40' : 'text-white/90'}`}>{t.title}</span>
              <span className="text-[10px] text-white/20">+50 XP</span>
            </Card>
          ))}
        </div>
      </section>

      {/* Skills */}
      <section className="mb-12">
        <div className="flex items-center gap-2 text-white/40 mb-4">
          <Icon path={Icons.Zap} className="h-4 w-4" />
          <span className="text-[11px] font-bold uppercase tracking-widest">Specializations</span>
        </div>

        <form onSubmit={addSkill} className="mb-4 flex gap-2">
          <input name="name" placeholder="New skill..." className="h-11 flex-1 rounded-xl bg-white/[0.04] px-4 text-sm text-white placeholder:text-white/20 border border-white/[0.06] focus:outline-none focus:border-white/20" />
          <button type="submit" className="h-11 px-4 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold"><Icon path={Icons.Plus} /></button>
        </form>

        <div className="space-y-3">
          {state.skills.map(sk => {
            const sp = getXpProgress(sk.xp);
            const sr = getRankInfo(sk.level);
            return (
              <Card key={sk.id} className="p-4">
                <div className="flex justify-between items-center mb-3">
                  <div>
                    <h3 className="font-bold text-white/90">{sk.name}</h3>
                    <p className="text-[10px] text-white/30">Lv.{sk.level} · {formatXp(sk.xp)} XP</p>
                  </div>
                  <span className={`text-[9px] font-black tracking-widest px-2 py-1 rounded ${sr.bgColor} ${sr.color}`}>{sr.rank}</span>
                </div>
                <ProgressBar value={sp.xpInCurrentLevel} max={sp.xpRequiredForNextLevel} colorClass="bg-white/80" className="h-1.5 mb-3" />
                <div className="flex gap-2">
                  {[15, 30, 60].map(m => (
                    <button key={m} onClick={() => logSkillTime(sk.id, m)} className="flex-1 py-1.5 rounded-lg border border-white/10 text-[10px] hover:bg-white/10 flex items-center justify-center gap-1">
                      <Icon path={Icons.Clock} className="h-3 w-3 opacity-40" /> +{m}m
                    </button>
                  ))}
                </div>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Danger */}
      <button onClick={wipeAll} className="w-full py-4 text-[10px] uppercase tracking-widest text-red-500/50 hover:text-red-400 flex justify-center items-center gap-2">
        <Icon path={Icons.Trash} className="h-3 w-3" /> Wipe Data
      </button>
    </div>
  );
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);
