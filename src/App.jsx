import React, { useState, useEffect, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import { Play, Mic, BarChart3, RefreshCw, Terminal, ExternalLink, Search, Volume2, AlertCircle } from 'lucide-react';

// ⚠️ 请确保这里是您的 Railway 地址 (不要带 /docs)
const API_URL = "https://financial-agent-backend-production.up.railway.app"; 

export default function App() {
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState(""); // 现在的报告是单语言的深度研报
  const [logs, setLogs] = useState([]);
  const [audioB64, setAudioB64] = useState("");
  const [isPlaying, setIsPlaying] = useState(false);
  const [error, setError] = useState("");
  
  const audioRef = useRef(new Audio());
  const logsEndRef = useRef(null);

  // 日志自动滚动到底部
  useEffect(() => {
    logsEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [logs]);

  // 语音播放监听
  useEffect(() => {
    audioRef.current.onended = () => setIsPlaying(false);
    return () => {
      audioRef.current.pause();
      audioRef.current.onended = null;
    };
  }, []);

  const toggleAudio = () => {
    if (!audioB64) return;

    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.src = `data:audio/mpeg;base64,${audioB64}`;
      audioRef.current.play().then(() => setIsPlaying(true)).catch(e => console.error("Audio play failed:", e));
    }
  };

  const generateReport = async () => {
    setLoading(true);
    setReport("");
    setLogs(["🚀 启动宏观数据扫描...", "🌍 正在连接全球 10+ 个数据源..."]);
    setAudioB64("");
    setIsPlaying(false);
    setError("");
    audioRef.current.pause();

    try {
      // 发送请求
      const response = await fetch(`${API_URL}/generate_report`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic: "Global Macro" })
      });

      if (!response.ok) {
        throw new Error(`后端连接失败 (Status: ${response.status})`);
      }

      const data = await response.json();
      
      // 模拟日志滚动效果
      const serverLogs = data.logs || [];
      let currentLogIndex = 0;

      const logInterval = setInterval(() => {
        if (currentLogIndex < serverLogs.length) {
          setLogs(prev => [...prev, serverLogs[currentLogIndex]]);
          currentLogIndex++;
        } else {
          clearInterval(logInterval);
          // 日志播完后，显示报告和音频按钮
          setReport(data.report);
          setAudioB64(data.audio);
          setLoading(false);
        }
      }, 300); // 稍微快一点，0.3秒一条日志

    } catch (err) {
      setLogs(prev => [...prev, `❌ Error: ${err.message}`]);
      setError(err.message);
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0B0F19] text-slate-200 font-sans p-6 md:p-12 flex flex-col items-center">
      
      {/* 顶部标题区 */}
      <div className="w-full max-w-6xl flex justify-between items-end mb-8 border-b border-slate-800 pb-6">
        <div>
          <h1 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-emerald-400">
            AlphaBrief.ai
          </h1>
          <p className="text-slate-500 mt-1 text-sm">宏观对冲基金级 · 深度研报系统</p>
        </div>
        <button 
          onClick={generateReport}
          disabled={loading}
          className={`px-6 py-3 rounded-lg font-medium text-sm transition-all flex items-center gap-2
            ${loading ? 'bg-slate-800 text-slate-500 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-500 text-white shadow-lg'}`}
        >
          {loading ? <RefreshCw size={16} className="animate-spin" /> : <Play size={16} />}
          {loading ? "全网扫描中..." : "生成深度研报"}
        </button>
      </div>

      {/* 错误提示 */}
      {error && (
        <div className="w-full max-w-6xl mb-6 p-4 bg-red-900/20 border border-red-500/30 rounded-lg flex items-center gap-3 text-red-400">
          <AlertCircle size={20} />
          <span>{error}</span>
        </div>
      )}

      <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* 左侧：思考过程日志 */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-black/40 border border-slate-800 rounded-xl p-4 h-[600px] flex flex-col font-mono text-xs">
            <div className="flex items-center gap-2 text-slate-400 mb-3 border-b border-slate-800 pb-2">
              <Terminal size={14} />
              <span className="uppercase tracking-wider font-bold">Macro Scout Logs</span>
            </div>
            <div className="flex-1 overflow-y-auto space-y-2 custom-scrollbar pr-2">
              {logs.length === 0 && <span className="text-slate-600 italic">等待指令...</span>}
              {logs.map((log, i) => (
                <div key={i} className="text-emerald-400/90 break-words border-l-2 border-slate-800 pl-2 py-1">
                  <span className="text-slate-600 mr-2">[{new Date().toLocaleTimeString()}]</span>
                  {log}
                </div>
              ))}
              <div ref={logsEndRef} />
            </div>
          </div>
        </div>

        {/* 右侧：研报展示区 */}
        <div className="lg:col-span-8">
          <div className="bg-[#111625] border border-slate-800 rounded-xl min-h-[600px] p-8 shadow-2xl relative">
            
            {/* 只有当有报告时，才显示播放按钮 */}
            {report && audioB64 && (
              <div className="absolute top-6 right-6">
                <button
                  onClick={toggleAudio}
                  className={`p-3 rounded-full transition-colors flex items-center justify-center shadow-lg
                    ${isPlaying ? 'bg-red-600 hover:bg-red-500' : 'bg-emerald-600 hover:bg-emerald-500'} text-white`}
                  title="播放摘要广播"
                >
                  <Volume2 size={20} className={isPlaying ? 'animate-pulse' : ''} />
                </button>
              </div>
            )}

            {/* 空状态 */}
            {!report && !loading && (
              <div className="absolute inset-0 flex items-center justify-center text-slate-600">
                <div className="text-center space-y-2">
                  <BarChart3 size={64} className="mx-auto opacity-20" />
                  <p>点击右上角生成按钮，开始搜集全球宏观数据</p>
                </div>
              </div>
            )}

            {/* 加载中状态 */}
            {loading && !report && (
              <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-500 animate-pulse gap-4">
                <RefreshCw size={48} className="animate-spin opacity-50" />
                <p>正在交叉验证 10+ 个数据源...</p>
              </div>
            )}

            {/* 核心修改：Markdown 渲染配置 */}
            {report && (
              <div className="prose prose-invert prose-slate max-w-none prose-h2:text-blue-300 prose-strong:text-emerald-300 mt-4">
                <ReactMarkdown 
                  components={{
                    // 👇 这里的代码就是为了让链接在新标签页打开，并防止安全风险
                    a: ({node, ...props}) => (
                      <a 
                        {...props} 
                        target="_blank" 
                        rel="noopener noreferrer" 
                        className="no-underline hover:underline" 
                      />
                    )
                  }}
                >
                  {report}
                </ReactMarkdown>
              </div>
            )}
            
          </div>
        </div>

      </div>
    </div>
  );
}