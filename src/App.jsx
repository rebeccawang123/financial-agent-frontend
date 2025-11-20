import React, { useState, useEffect, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import { Play, Mic, BarChart3, RefreshCw, Terminal, ExternalLink, Search, Volume2, Download, AlertCircle } from 'lucide-react';

// ==============================================
// ⚠️ 核心配置区
// 请务必确认这里是您的 Railway 地址，并且以 https:// 开头
// ==============================================
const API_URL = "https://financial-agent-backend-production.up.railway.app"; 

const AgentCard = ({ icon: Icon, name, role, status }) => (
  <div className={`p-4 rounded-xl border transition-all duration-500 flex flex-col gap-3
    ${status === 'active' ? 'bg-blue-950/40 border-blue-500/50 shadow-[0_0_15px_rgba(59,130,246,0.2)]' : 
      status === 'done' ? 'bg-emerald-950/20 border-emerald-500/30 opacity-80' : 
      'bg-slate-900/50 border-slate-800 opacity-40'}`}>
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-3">
        <div className={`p-2 rounded-lg ${status === 'active' ? 'bg-blue-500 text-white' : 'bg-slate-800 text-slate-400'}`}>
          <Icon size={18} />
        </div>
        <div>
          <h3 className="text-sm font-semibold text-slate-200">{name}</h3>
          <p className="text-xs text-slate-500">{role}</p>
        </div>
      </div>
    </div>
  </div>
);

export default function App() {
  const [loading, setLoading] = useState(false);
  const [reportChinese, setReportChinese] = useState("");
  const [reportEnglish, setReportEnglish] = useState("");
  const [currentLanguage, setCurrentLanguage] = useState("zh");
  const [logs, setLogs] = useState([]);
  const [sources, setSources] = useState([]);
  const [audioChineseB64, setAudioChineseB64] = useState("");
  const [audioEnglishB64, setAudioEnglishB64] = useState("");
  const [pptB64, setPptB64] = useState("");
  const [isPlaying, setIsPlaying] = useState(false);
  const [error, setError] = useState("");
  
  const audioRef = useRef(new Audio());
  const logsEndRef = useRef(null);

  // 自动滚动日志
  const scrollToBottom = () => {
    logsEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };
  useEffect(() => { scrollToBottom(); }, [logs]);

  // 语音播放逻辑
  useEffect(() => {
    audioRef.current.onended = () => setIsPlaying(false);
    return () => {
      audioRef.current.pause();
      audioRef.current.onended = null;
    };
  }, []);

  const toggleAudio = (lang) => {
    const currentAudioB64 = lang === 'zh' ? audioChineseB64 : audioEnglishB64;
    if (!currentAudioB64) return;

    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.src = `data:audio/mpeg;base64,${currentAudioB64}`;
      audioRef.current.play().then(() => setIsPlaying(true)).catch(e => console.error("Audio play failed:", e));
    }
  };

  // --- 修复后的 PPT 下载逻辑 ---
  const downloadPpt = () => {
    if (!pptB64) return;
    try {
      const byteCharacters = atob(pptB64);
      const byteNumbers = new Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);
      const blob = new Blob([byteArray], { type: "application/vnd.openxmlformats-officedocument.presentationml.presentation" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `Financial_Briefing_${new Date().toISOString().slice(0,10)}.pptx`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (e) {
      console.error("PPT下载错误:", e);
      alert("PPT下载失败，请查看控制台");
    }
  };

  const generateReport = async () => {
    setLoading(true);
    setReportChinese("");
    setReportEnglish("");
    setSources([]);
    setLogs(["🚀 初始化智能体系统...", "📡 连接至 Railway 后端...", "🔎 准备进行深度数据调研..."]);
    setAudioChineseB64("");
    setAudioEnglishB64("");
    setPptB64("");
    setIsPlaying(false);
    setError("");
    audioRef.current.pause();

    try {
      const response = await fetch(`${API_URL}/generate_report`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic: "Crypto & Macro" })
      });

      if (!response.ok) {
        throw new Error(`后端连接失败 (Status: ${response.status})`);
      }

      const data = await response.json();
      
      const serverLogs = data.logs || [];
      let currentLogIndex = 0;

      const logInterval = setInterval(() => {
        if (currentLogIndex < serverLogs.length) {
          setLogs(prev => [...prev, serverLogs[currentLogIndex]]);
          currentLogIndex++;
        } else {
          clearInterval(logInterval);
          setReportChinese(data.report_chinese);
          setReportEnglish(data.report_english);
          setSources(data.sources || []);
          setAudioChineseB64(data.audio_chinese_b64);
          setAudioEnglishB64(data.audio_english_b64);
          setPptB64(data.ppt_b64);
          setLoading(false);
        }
      }, 500); 

    } catch (err) {
      setLogs(prev => [...prev, `❌ Error: ${err.message}`]);
      setError(err.message);
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0B0F19] text-slate-200 font-sans p-6 md:p-12 flex flex-col items-center">
      
      {/* Header */}
      <div className="w-full max-w-6xl flex justify-between items-end mb-8 border-b border-slate-800 pb-6">
        <div>
          <h1 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-emerald-400">
            AlphaBrief.ai
          </h1>
          <p className="text-slate-500 mt-1 text-sm">可解释性金融智能体 (Explainable AI Agent)</p>
        </div>
        <button 
          onClick={generateReport}
          disabled={loading}
          className={`px-6 py-3 rounded-lg font-medium text-sm transition-all flex items-center gap-2
            ${loading ? 'bg-slate-800 text-slate-500 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-500 text-white shadow-lg'}`}
        >
          {loading ? <RefreshCw size={16} className="animate-spin" /> : <Play size={16} />}
          {loading ? "正在深度调研..." : "生成今日研报"}
        </button>
      </div>

      {error && (
        <div className="w-full max-w-6xl mb-6 p-4 bg-red-900/20 border border-red-500/30 rounded-lg flex items-center gap-3 text-red-400">
          <AlertCircle size={20} />
          <span>{error} (请检查 Railway 地址是否正确)</span>
        </div>
      )}

      <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* 左侧：思考过程 */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-black/40 border border-slate-800 rounded-xl p-4 h-[400px] flex flex-col font-mono text-xs">
            <div className="flex items-center gap-2 text-slate-400 mb-3 border-b border-slate-800 pb-2">
              <Terminal size={14} />
              <span className="uppercase tracking-wider font-bold">Agent Thought Process</span>
            </div>
            <div className="flex-1 overflow-y-auto space-y-2 custom-scrollbar pr-2">
              {logs.length === 0 && <span className="text-slate-600 italic">等待指令...</span>}
              {logs.map((log, i) => (
                <div key={i} className="text-emerald-400/90 break-words">
                  <span className="text-slate-600 mr-2">[{new Date().toLocaleTimeString()}]</span>
                  {log}
                </div>
              ))}
              <div ref={logsEndRef} />
            </div>
          </div>

          {sources.length > 0 && (
            <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-4">
              <div className="flex items-center gap-2 text-slate-400 mb-3">
                <Search size={14} />
                <span className="uppercase tracking-wider font-bold text-xs">Data Sources Used</span>
              </div>
              <div className="space-y-2">
                {sources.map((source, i) => (
                  <a 
                    key={i} 
                    href={source.url} 
                    target="_blank" 
                    rel="noreferrer"
                    className="block p-3 rounded bg-slate-800 hover:bg-slate-700 transition-colors border-l-2 border-blue-500 group"
                  >
                    <div className="text-xs text-slate-300 truncate font-medium flex items-center justify-between">
                      {source.title}
                      <ExternalLink size={12} className="opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                    <div className="text-[10px] text-slate-500 truncate mt-1">{source.url}</div>
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* 右侧：最终报告 */}
        <div className="lg:col-span-8">
          <div className="bg-[#111625] border border-slate-800 rounded-xl min-h-[600px] p-8 shadow-2xl relative">
            
            {(reportChinese || reportEnglish) && (
              <div className="absolute top-4 right-4 flex items-center gap-3">
                {/* 语音播放 */}
                {(currentLanguage === 'zh' && audioChineseB64) || (currentLanguage === 'en' && audioEnglishB64) ? (
                  <button
                    onClick={() => toggleAudio(currentLanguage)}
                    className={`p-2 rounded-full transition-colors flex items-center justify-center
                      ${isPlaying ? 'bg-red-600 hover:bg-red-500' : 'bg-blue-600 hover:bg-blue-500'} text-white`}
                    title="播放语音解读"
                  >
                    <Volume2 size={16} className={isPlaying ? 'animate-pulse' : ''} />
                  </button>
                ) : null}

                {/* PPT 下载 */}
                {pptB64 && (
                  <button
                    onClick={downloadPpt}
                    className="p-2 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white transition-colors flex items-center justify-center"
                    title="下载 PPT"
                  >
                    <Download size={16} />
                  </button>
                )}

                {/* 语言切换 */}
                <div className="flex rounded-lg bg-slate-700 p-1">
                  <button 
                    onClick={() => setCurrentLanguage("zh")}
                    className={`px-3 py-1 rounded-md text-xs font-medium transition-colors 
                      ${currentLanguage === 'zh' ? 'bg-blue-500 text-white' : 'text-slate-400 hover:bg-slate-600'}`}
                  >
                    中文
                  </button>
                  <button 
                    onClick={() => setCurrentLanguage("en")}
                    className={`px-3 py-1 rounded-md text-xs font-medium transition-colors 
                      ${currentLanguage === 'en' ? 'bg-blue-500 text-white' : 'text-slate-400 hover:bg-slate-600'}`}
                  >
                    English
                  </button>
                </div>
              </div>
            )}

            {!reportChinese && !reportEnglish && !loading && (
              <div className="absolute inset-0 flex items-center justify-center text-slate-600">
                <div className="text-center space-y-2">
                  <BarChart3 size={48} className="mx-auto opacity-20" />
                  <p>点击生成按钮，查看 AI 如何搜集数据并生成报告</p>
                </div>
              </div>
            )}

            {loading && !(reportChinese || reportEnglish) && (
              <div className="absolute inset-0 flex items-center justify-center text-slate-500 animate-pulse">
                <p>正在连接华尔街数据源...</p>
              </div>
            )}

            {(currentLanguage === 'zh' && reportChinese) || (currentLanguage === 'en' && reportEnglish) ? (
              <div className="prose prose-invert prose-slate max-w-none prose-h2:text-blue-300 prose-strong:text-emerald-300 mt-12">
                <ReactMarkdown>{currentLanguage === 'zh' ? reportChinese : reportEnglish}</ReactMarkdown>
              </div>
            ) : null}
          </div>
        </div>

      </div>
    </div>
  );
}
