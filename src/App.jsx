import { useState, useRef, useCallback, useEffect } from "react";

// ─── helpers ─────────────────────────────────────────────────────────────────
const AI_MODEL = "claude-sonnet-4-20250514";
const API_URL  = "https://api.anthropic.com/v1/messages";

async function callAI(systemPrompt, userMessage) {
  const res = await fetch(API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: AI_MODEL,
      max_tokens: 1000,
      system: systemPrompt,
      messages: [{ role: "user", content: userMessage }],
    }),
  });
  const data = await res.json();
  if (data.error) throw new Error(data.error.message);
  return data.content[0].text;
}

function readFileAsText(file) {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (e) => resolve(e.target.result);
    reader.readAsText(file);
  });
}

function CircleScore({ score, size = 80, stroke = 7 }) {
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const pct = Math.max(0, Math.min(100, score));
  const dash = (pct / 100) * circ;
  const color = pct >= 75 ? "#22c55e" : pct >= 50 ? "#f59e0b" : "#ef4444";
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="#e5e7eb" strokeWidth={stroke}/>
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth={stroke}
        strokeDasharray={`${dash} ${circ}`} strokeLinecap="round"
        transform={`rotate(-90 ${size/2} ${size/2})`}
        style={{transition:"stroke-dasharray 1s ease"}}/>
      <text x="50%" y="50%" textAnchor="middle" dominantBaseline="central"
        fontSize={size * 0.22} fontWeight="700" fill={color}>{pct}</text>
    </svg>
  );
}

function Badge({ label, color = "blue" }) {
  const map = {
    blue:   "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300",
    green:  "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300",
    red:    "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300",
    amber:  "bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-300",
    purple: "bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300",
  };
  return (
    <span className={`inline-block px-2 py-0.5 rounded text-xs font-medium ${map[color] || map.blue}`}>
      {label}
    </span>
  );
}

function Spinner({ label = "Analyzing…" }) {
  return (
    <div className="flex flex-col items-center gap-3 py-10">
      <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"/>
      <p className="text-sm text-slate-500 dark:text-slate-400 animate-pulse">{label}</p>
    </div>
  );
}

function Card({ children, className = "" }) {
  return (
    <div className={`bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm p-5 ${className}`}>
      {children}
    </div>
  );
}

// ─── pages ───────────────────────────────────────────────────────────────────

function Landing({ onGetStarted }) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 dark:from-slate-900 dark:via-slate-800 dark:to-indigo-950">
      {/* hero */}
      <div className="max-w-5xl mx-auto px-6 pt-24 pb-20 text-center">
        <div className="inline-flex items-center gap-2 bg-indigo-100 dark:bg-indigo-900 text-indigo-700 dark:text-indigo-300 text-xs font-semibold px-4 py-1.5 rounded-full mb-6">
          ✦ AI-Powered Resume Intelligence
        </div>
        <h1 className="text-5xl md:text-6xl font-black text-slate-900 dark:text-white leading-tight mb-6">
          Get Your Resume<br/>
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-500 to-purple-600">
            Hired Faster
          </span>
        </h1>
        <p className="text-xl text-slate-500 dark:text-slate-400 max-w-2xl mx-auto mb-10">
          Upload your resume and get instant AI analysis — ATS score, skill gaps, 
          job match %, and personalized improvement suggestions in seconds.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button onClick={onGetStarted}
            className="px-8 py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-lg transition-all shadow-lg shadow-indigo-200 dark:shadow-indigo-900 hover:scale-105">
            Analyze My Resume →
          </button>
          <button className="px-8 py-4 border-2 border-slate-200 dark:border-slate-600 text-slate-700 dark:text-slate-300 font-semibold rounded-xl text-lg hover:border-indigo-300 transition-all">
            See Demo
          </button>
        </div>
      </div>

      {/* feature grid */}
      <div className="max-w-5xl mx-auto px-6 pb-24">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[
            { icon: "🎯", title: "ATS Score", desc: "See exactly how applicant tracking systems rate your resume." },
            { icon: "🔍", title: "Skill Extraction", desc: "Automatically identify and categorize all your skills." },
            { icon: "📊", title: "Job Match %", desc: "Paste any job description and get an instant match score." },
            { icon: "💡", title: "Smart Suggestions", desc: "AI-powered tips to strengthen every section." },
            { icon: "❓", title: "Interview Prep", desc: "Generate likely interview questions from your resume." },
            { icon: "📄", title: "Export Report", desc: "Download your full analysis as a formatted report." },
          ].map((f) => (
            <div key={f.title}
              className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl p-6 hover:shadow-md hover:-translate-y-0.5 transition-all">
              <div className="text-3xl mb-3">{f.icon}</div>
              <h3 className="font-bold text-slate-900 dark:text-white mb-1">{f.title}</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400">{f.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function UploadPage({ onAnalyzed, history, onViewHistory }) {
  const [file, setFile]           = useState(null);
  const [text, setText]           = useState("");
  const [jobDesc, setJobDesc]     = useState("");
  const [dragging, setDragging]   = useState(false);
  const [loading, setLoading]     = useState(false);
  const [loadMsg, setLoadMsg]     = useState("");
  const [error, setError]         = useState("");
  const fileRef = useRef();

  const handleFile = async (f) => {
    if (!f) return;
    setFile(f);
    const t = await readFileAsText(f);
    setText(t.slice(0, 6000));
  };

  const onDrop = useCallback((e) => {
    e.preventDefault(); setDragging(false);
    const f = e.dataTransfer.files[0];
    if (f) handleFile(f);
  }, []);

  const loadingMessages = [
    "Parsing resume structure…",
    "Extracting skills & keywords…",
    "Computing ATS compatibility score…",
    "Generating personalized feedback…",
  ];

  const analyze = async () => {
    if (!text.trim()) { setError("Please upload a resume first."); return; }
    setError(""); setLoading(true);
    let mi = 0;
    setLoadMsg(loadingMessages[0]);
    const interval = setInterval(() => {
      mi = (mi + 1) % loadingMessages.length;
      setLoadMsg(loadingMessages[mi]);
    }, 2200);

    try {
      const SYSTEM = `You are an expert resume analyst and career coach. 
Respond ONLY with valid JSON, no markdown fences, no preamble.
The JSON schema is:
{
  "atsScore": number 0-100,
  "sections": { "contact":number,"summary":number,"experience":number,"education":number,"skills":number },
  "skills": { "found": string[], "missing": string[] },
  "strengths": string[],
  "weaknesses": string[],
  "suggestions": string[],
  "summary": string,
  "jobMatch": number or null,
  "missingKeywords": string[],
  "interviewQuestions": string[]
}`;
      const prompt = `Resume text:\n${text}\n\n${jobDesc ? `Job Description:\n${jobDesc}\n\nCalculate jobMatch 0-100 comparing resume to JD. List missingKeywords from JD not in resume.` : "Set jobMatch to null and missingKeywords to []."}\n\nAnalyze thoroughly.`;
      const raw = await callAI(SYSTEM, prompt);
      const result = JSON.parse(raw.replace(/```json|```/g, "").trim());
      clearInterval(interval);
      const entry = { id: Date.now(), filename: file?.name || "Pasted Resume", date: new Date().toLocaleDateString(), ...result };
      onAnalyzed(entry);
    } catch (err) {
      clearInterval(interval);
      setError("Analysis failed: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-2">Analyze Resume</h2>
      <p className="text-slate-500 dark:text-slate-400 mb-8">Upload your resume and optionally paste a job description for match analysis.</p>

      {/* dropzone */}
      <div
        onDrop={onDrop} onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onClick={() => fileRef.current.click()}
        className={`cursor-pointer border-2 border-dashed rounded-2xl p-10 text-center transition-all mb-6
          ${dragging ? "border-indigo-500 bg-indigo-50 dark:bg-indigo-950" : "border-slate-300 dark:border-slate-600 hover:border-indigo-400 hover:bg-slate-50 dark:hover:bg-slate-800"}`}>
        <input ref={fileRef} type="file" accept=".pdf,.docx,.txt" className="hidden" onChange={(e) => handleFile(e.target.files[0])}/>
        <div className="text-4xl mb-3">📄</div>
        {file ? (
          <p className="font-semibold text-indigo-600 dark:text-indigo-400">{file.name}</p>
        ) : (
          <>
            <p className="font-semibold text-slate-700 dark:text-slate-300">Drop your resume here</p>
            <p className="text-sm text-slate-400 mt-1">PDF, DOCX, or TXT — or click to browse</p>
          </>
        )}
      </div>

      {/* paste textarea */}
      <div className="mb-6">
        <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
          Or paste resume text
        </label>
        <textarea value={text} onChange={(e) => setText(e.target.value)} rows={6}
          placeholder="Paste your resume content here…"
          className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-indigo-400"/>
      </div>

      {/* job description */}
      <div className="mb-8">
        <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
          Job Description <span className="text-slate-400 font-normal">(optional — enables match %)</span>
        </label>
        <textarea value={jobDesc} onChange={(e) => setJobDesc(e.target.value)} rows={5}
          placeholder="Paste the job description here to get a match score and missing keywords…"
          className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-indigo-400"/>
      </div>

      {error && <p className="text-red-500 text-sm mb-4">{error}</p>}

      {loading ? (
        <Spinner label={loadMsg}/>
      ) : (
        <button onClick={analyze}
          className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-lg transition-all shadow-md hover:shadow-lg">
          🚀 Analyze with AI
        </button>
      )}

      {history.length > 0 && (
        <button onClick={onViewHistory}
          className="w-full mt-4 py-3 border border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-300 font-medium rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-all">
          View Past Analyses ({history.length})
        </button>
      )}
    </div>
  );
}

function ScoreBar({ label, value }) {
  const color = value >= 75 ? "bg-green-500" : value >= 50 ? "bg-amber-500" : "bg-red-400";
  return (
    <div className="mb-3">
      <div className="flex justify-between text-xs font-medium mb-1">
        <span className="text-slate-600 dark:text-slate-400 capitalize">{label}</span>
        <span className="text-slate-800 dark:text-slate-200">{value}/100</span>
      </div>
      <div className="h-2 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
        <div className={`h-full rounded-full ${color} transition-all duration-1000`} style={{ width: `${value}%` }}/>
      </div>
    </div>
  );
}

function ResultsPage({ result, onBack, onNewAnalysis }) {
  const [tab, setTab] = useState("overview");
  const [exporting, setExporting] = useState(false);

  const exportReport = async () => {
    setExporting(true);
    const text = `
RESUME ANALYSIS REPORT
Generated: ${new Date().toLocaleString()}
File: ${result.filename}

ATS SCORE: ${result.atsScore}/100
${result.jobMatch !== null ? `JOB MATCH: ${result.jobMatch}%` : ""}

SUMMARY:
${result.summary}

STRENGTHS:
${result.strengths?.map(s => `• ${s}`).join("\n")}

AREAS FOR IMPROVEMENT:
${result.weaknesses?.map(w => `• ${w}`).join("\n")}

SUGGESTIONS:
${result.suggestions?.map(s => `• ${s}`).join("\n")}

SKILLS FOUND: ${result.skills?.found?.join(", ")}
${result.skills?.missing?.length ? `SUGGESTED SKILLS TO ADD: ${result.skills.missing.join(", ")}` : ""}
${result.missingKeywords?.length ? `MISSING JOB KEYWORDS: ${result.missingKeywords.join(", ")}` : ""}

INTERVIEW QUESTIONS:
${result.interviewQuestions?.map((q, i) => `${i + 1}. ${q}`).join("\n")}
`;
    const blob = new Blob([text], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url;
    a.download = `resume-analysis-${result.filename}.txt`; a.click();
    URL.revokeObjectURL(url); setExporting(false);
  };

  const tabs = ["overview", "skills", "suggestions", "job match", "interview"];

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      {/* header */}
      <div className="flex items-start justify-between mb-8 flex-wrap gap-4">
        <div>
          <button onClick={onBack} className="text-sm text-indigo-500 hover:text-indigo-700 mb-2 flex items-center gap-1">
            ← Back
          </button>
          <h2 className="text-2xl font-black text-slate-900 dark:text-white">{result.filename}</h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm">{result.date}</p>
        </div>
        <div className="flex gap-3">
          <button onClick={onNewAnalysis}
            className="px-4 py-2 text-sm border border-slate-200 dark:border-slate-600 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all">
            + New Analysis
          </button>
          <button onClick={exportReport} disabled={exporting}
            className="px-4 py-2 text-sm bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-all">
            {exporting ? "Exporting…" : "📥 Export Report"}
          </button>
        </div>
      </div>

      {/* score cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        <Card className="text-center col-span-2 sm:col-span-1">
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-2">ATS Score</p>
          <CircleScore score={result.atsScore} size={80}/>
        </Card>
        {result.jobMatch !== null && (
          <Card className="text-center">
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-2">Job Match</p>
            <CircleScore score={result.jobMatch} size={80}/>
          </Card>
        )}
        <Card>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Skills Found</p>
          <p className="text-3xl font-black text-slate-900 dark:text-white">{result.skills?.found?.length ?? 0}</p>
        </Card>
        <Card>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Suggestions</p>
          <p className="text-3xl font-black text-slate-900 dark:text-white">{result.suggestions?.length ?? 0}</p>
        </Card>
      </div>

      {/* tabs */}
      <div className="flex gap-1 bg-slate-100 dark:bg-slate-900 p-1 rounded-xl mb-6 overflow-x-auto">
        {tabs.map((t) => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-4 py-2 text-sm font-medium rounded-lg capitalize whitespace-nowrap transition-all flex-1
              ${tab === t ? "bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-sm" : "text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"}`}>
            {t}
          </button>
        ))}
      </div>

      {/* tab content */}
      {tab === "overview" && (
        <div className="grid md:grid-cols-2 gap-5">
          <Card>
            <h3 className="font-bold text-slate-800 dark:text-white mb-4">Section Scores</h3>
            {result.sections && Object.entries(result.sections).map(([k, v]) => (
              <ScoreBar key={k} label={k} value={v}/>
            ))}
          </Card>
          <div className="flex flex-col gap-5">
            <Card>
              <h3 className="font-bold text-slate-800 dark:text-white mb-3">✅ Strengths</h3>
              <ul className="space-y-2">
                {result.strengths?.map((s, i) => (
                  <li key={i} className="flex gap-2 text-sm text-slate-600 dark:text-slate-300">
                    <span className="text-green-500 mt-0.5">●</span> {s}
                  </li>
                ))}
              </ul>
            </Card>
            <Card>
              <h3 className="font-bold text-slate-800 dark:text-white mb-3">⚠️ Weaknesses</h3>
              <ul className="space-y-2">
                {result.weaknesses?.map((w, i) => (
                  <li key={i} className="flex gap-2 text-sm text-slate-600 dark:text-slate-300">
                    <span className="text-amber-500 mt-0.5">●</span> {w}
                  </li>
                ))}
              </ul>
            </Card>
          </div>
          <Card className="md:col-span-2">
            <h3 className="font-bold text-slate-800 dark:text-white mb-2">AI Professional Summary</h3>
            <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed">{result.summary}</p>
          </Card>
        </div>
      )}

      {tab === "skills" && (
        <div className="grid md:grid-cols-2 gap-5">
          <Card>
            <h3 className="font-bold text-slate-800 dark:text-white mb-4">Skills Detected</h3>
            <div className="flex flex-wrap gap-2">
              {result.skills?.found?.map((s) => <Badge key={s} label={s} color="green"/>)}
              {!result.skills?.found?.length && <p className="text-slate-400 text-sm">No skills detected.</p>}
            </div>
          </Card>
          <Card>
            <h3 className="font-bold text-slate-800 dark:text-white mb-4">Recommended to Add</h3>
            <div className="flex flex-wrap gap-2">
              {result.skills?.missing?.map((s) => <Badge key={s} label={s} color="amber"/>)}
              {!result.skills?.missing?.length && <p className="text-slate-400 text-sm">Your skill coverage looks good!</p>}
            </div>
          </Card>
        </div>
      )}

      {tab === "suggestions" && (
        <Card>
          <h3 className="font-bold text-slate-800 dark:text-white mb-4">Improvement Suggestions</h3>
          <div className="space-y-3">
            {result.suggestions?.map((s, i) => (
              <div key={i} className="flex gap-3 p-3 bg-indigo-50 dark:bg-indigo-950/40 rounded-xl">
                <span className="text-indigo-500 font-bold text-sm mt-0.5">{i + 1}.</span>
                <p className="text-sm text-slate-700 dark:text-slate-300">{s}</p>
              </div>
            ))}
          </div>
        </Card>
      )}

      {tab === "job match" && (
        <div className="space-y-5">
          {result.jobMatch === null ? (
            <Card className="text-center py-10">
              <p className="text-4xl mb-3">📋</p>
              <p className="text-slate-500 dark:text-slate-400">No job description was provided.</p>
              <p className="text-sm text-slate-400 mt-1">Go back and paste a job description to enable match analysis.</p>
            </Card>
          ) : (
            <>
              <Card className="text-center py-8">
                <p className="text-sm text-slate-500 dark:text-slate-400 mb-3">Overall Match Score</p>
                <CircleScore score={result.jobMatch} size={120} stroke={10}/>
                <p className="text-slate-500 dark:text-slate-400 text-sm mt-3">
                  {result.jobMatch >= 75 ? "Excellent fit! 🎉" : result.jobMatch >= 50 ? "Good fit with room to improve." : "Significant gaps — see missing keywords below."}
                </p>
              </Card>
              <Card>
                <h3 className="font-bold text-slate-800 dark:text-white mb-4">Missing Keywords from JD</h3>
                <div className="flex flex-wrap gap-2">
                  {result.missingKeywords?.map((k) => <Badge key={k} label={k} color="red"/>)}
                  {!result.missingKeywords?.length && <p className="text-green-500 text-sm">All key terms covered! ✓</p>}
                </div>
              </Card>
            </>
          )}
        </div>
      )}

      {tab === "interview" && (
        <Card>
          <h3 className="font-bold text-slate-800 dark:text-white mb-4">Likely Interview Questions</h3>
          <div className="space-y-3">
            {result.interviewQuestions?.map((q, i) => (
              <div key={i} className="flex gap-3 p-3 border border-slate-200 dark:border-slate-700 rounded-xl">
                <span className="w-6 h-6 bg-purple-100 dark:bg-purple-900 text-purple-700 dark:text-purple-300 rounded-full text-xs font-bold flex items-center justify-center flex-shrink-0 mt-0.5">
                  {i + 1}
                </span>
                <p className="text-sm text-slate-700 dark:text-slate-300">{q}</p>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}

function DashboardPage({ history, onViewResult, onNewAnalysis }) {
  if (!history.length) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <div className="text-5xl mb-4">📊</div>
        <h2 className="text-2xl font-black text-slate-800 dark:text-white mb-2">No analyses yet</h2>
        <p className="text-slate-500 dark:text-slate-400 mb-6">Upload your first resume to get started.</p>
        <button onClick={onNewAnalysis}
          className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl transition-all">
          Analyze Resume
        </button>
      </div>
    );
  }
  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <div className="flex items-center justify-between mb-8">
        <h2 className="text-2xl font-black text-slate-900 dark:text-white">Dashboard</h2>
        <button onClick={onNewAnalysis}
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold rounded-xl transition-all">
          + New Analysis
        </button>
      </div>

      {/* summary stats */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        {[
          { label: "Analyses", value: history.length },
          { label: "Avg ATS Score", value: Math.round(history.reduce((a, h) => a + h.atsScore, 0) / history.length) },
          { label: "Best Score", value: Math.max(...history.map(h => h.atsScore)) },
        ].map((s) => (
          <Card key={s.label} className="text-center">
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">{s.label}</p>
            <p className="text-3xl font-black text-indigo-600 dark:text-indigo-400">{s.value}</p>
          </Card>
        ))}
      </div>

      {/* history list */}
      <div className="space-y-3">
        {history.map((h) => (
          <div key={h.id}
            onClick={() => onViewResult(h)}
            className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-4 flex items-center gap-4 cursor-pointer hover:border-indigo-300 hover:shadow-sm transition-all group">
            <CircleScore score={h.atsScore} size={50} stroke={5}/>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-slate-800 dark:text-white truncate">{h.filename}</p>
              <p className="text-xs text-slate-400">{h.date}</p>
            </div>
            <div className="flex gap-2 flex-wrap justify-end">
              {h.jobMatch !== null && <Badge label={`Match: ${h.jobMatch}%`} color="purple"/>}
              <Badge label={`${h.skills?.found?.length ?? 0} skills`} color="blue"/>
            </div>
            <span className="text-slate-300 group-hover:text-indigo-400 transition-colors">→</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── root app ─────────────────────────────────────────────────────────────────
export default function App() {
  const [page, setPage]       = useState("landing");
  const [dark, setDark]       = useState(false);
  const [history, setHistory] = useState([]);
  const [current, setCurrent] = useState(null);

  useEffect(() => {
    if (dark) document.documentElement.classList.add("dark");
    else document.documentElement.classList.remove("dark");
  }, [dark]);

  const handleAnalyzed = (result) => {
    setHistory((h) => [result, ...h]);
    setCurrent(result);
    setPage("results");
  };

  const navItems = [
    { id: "upload", label: "Analyze" },
    { id: "dashboard", label: "Dashboard" },
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 transition-colors duration-300">
      {/* nav */}
      <nav className="sticky top-0 z-50 bg-white/80 dark:bg-slate-900/80 backdrop-blur border-b border-slate-200 dark:border-slate-700">
        <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
          <button onClick={() => setPage("landing")}
            className="font-black text-lg text-indigo-600 dark:text-indigo-400 tracking-tight">
            ResumeAI
          </button>
          <div className="flex items-center gap-1">
            {navItems.map((n) => (
              <button key={n.id} onClick={() => setPage(n.id)}
                className={`px-3 py-1.5 text-sm rounded-lg font-medium transition-all
                  ${page === n.id ? "bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400" : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"}`}>
                {n.label}
              </button>
            ))}
            <button onClick={() => setDark(!dark)}
              className="ml-2 w-8 h-8 flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all">
              {dark ? "☀️" : "🌙"}
            </button>
          </div>
        </div>
      </nav>

      {/* pages */}
      {page === "landing" && <Landing onGetStarted={() => setPage("upload")}/>}
      {page === "upload" && (
        <UploadPage onAnalyzed={handleAnalyzed} history={history} onViewHistory={() => setPage("dashboard")}/>
      )}
      {page === "results" && current && (
        <ResultsPage result={current} onBack={() => setPage("upload")} onNewAnalysis={() => setPage("upload")}/>
      )}
      {page === "dashboard" && (
        <DashboardPage history={history} onViewResult={(r) => { setCurrent(r); setPage("results"); }} onNewAnalysis={() => setPage("upload")}/>
      )}
    </div>
  );
}
