import React, { useState, useEffect, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import { Play, Mic, BarChart3, RefreshCw, Terminal, ExternalLink, Search } from 'lucide-react';

// ⚠️ 记得换成你的 Railway 地址
const API_URL = "YOUR_RAILWAY_URL_HERE"; 

export default function App() {
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState("");
  const [logs, setLogs] = useState([]);
  const [sources, setSources] = useState([]);
  
  //用于自动滚动日志
  const logsEndRef = useRef(null);

  const scrollToBottom = () => {
    logsEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [logs]);

  const generateReport = async () => {
    setLoading(true);
    setReport("");
    setSources([]);
    setLogs(["🚀 初始化智能体系统...", "📡 连接至 Railway 后端..."]);

    try {
      const response = await fetch(`${API_URL}/generate_report`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic: "Crypto & Macro" })
      });

      const data = await response.json();
      
      // 模拟逐行打印日志的效果 (为了视觉体验)
      const serverLogs = data.logs || [];
      let currentLogIndex = 0;

      const logInterval = setInterval(() => {
        if (currentLogIndex < serverLogs.length) {
          setLogs(prev => [...prev, serverLogs[currentLogIndex]]);
          currentLogIndex++;
        } else {
          clearInterval(logInterval);
          setReport(data.report);
          setSources(data.sources || []);
          setLoading(false);
        }
      }, 800); // 每0.8秒显示一条日志

    } catch (err) {
      setLogs(prev => [...prev, `❌ Error: ${err.message}`]);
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

      <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* 左侧：思考过程 (Thought Process) */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* 1. 终端日志区 */}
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

          {/* 2. 数据来源区 (Sources) */}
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
            {!report && !loading && (
              <div className="absolute inset-0 flex items-center justify-center text-slate-600">
                <div className="text-center space-y-2">
                  <BarChart3 size={48} className="mx-auto opacity-20" />
                  <p>点击生成按钮，查看 AI 如何搜集数据并生成报告</p>
                </div>
              </div>
            )}

            {report && (
              <div className="prose prose-invert prose-slate max-w-none prose-h2:text-blue-300 prose-strong:text-emerald-300">
                <ReactMarkdown>{report}</ReactMarkdown>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}