import React, { useState, useRef, useEffect } from 'react';
import { TerminalSquare, Send, Copy, AlertTriangle, ShieldAlert, Cpu, ChevronRight, SquareTerminal } from 'lucide-react';
import { askTerminalCommand } from '../services/gemini';

interface Message {
  role: 'user' | 'ai';
  content: string;
  isDestructive?: boolean;
}

const SUGGESTIONS = [
  "Git: Undo last commit",
  "Docker: Remove all stopped containers",
  "K8s: Get pod logs by label",
  "Linux: Find file by name",
  "Git: Stash changes",
  "Docker: Build image from Dockerfile",
  "NPM: List global packages"
];

const TerminalHelp: React.FC = () => {
  const [query, setQuery] = useState('');
  const [history, setHistory] = useState<Message[]>([
    { role: 'ai', content: 'DevAscend Terminal v2.0.0 [Online]\nType a query or paste an error to get started...' }
  ]);
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [history, loading]);

  const handleCommand = async (text: string) => {
    if (!text.trim()) return;

    // Add User Message
    const userMsg: Message = { role: 'user', content: text };
    setHistory(prev => [...prev, userMsg]);
    setQuery('');
    setLoading(true);

    try {
      // Build context from last 3 exchanges
      const context = history.slice(-6).map(m => `${m.role.toUpperCase()}: ${m.content}`).join('\n');
      const response = await askTerminalCommand(text, context);
      
      const cleanContent = response.text?.replace('[[DESTRUCTIVE]]', '').trim() || "No response received.";
      
      setHistory(prev => [...prev, { 
        role: 'ai', 
        content: cleanContent, 
        isDestructive: response.isDestructive 
      }]);
    } catch (err) {
      setHistory(prev => [...prev, { role: 'ai', content: `Error: ${(err as Error).message}` }]);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = (code: string) => {
    navigator.clipboard.writeText(code);
  };

  // Custom Markdown-ish Parser for Code Blocks
  const renderContent = (content: string, isDestructive: boolean | undefined) => {
    const parts = content.split(/```/);
    return (
      <div className="space-y-2">
        {isDestructive && (
          <div className="bg-google-red/10 border border-google-red/50 rounded p-2 flex items-center gap-2 text-google-red text-xs font-bold uppercase tracking-wider mb-2">
            <ShieldAlert size={16} />
            Warning: Destructive Command
          </div>
        )}
        {parts.map((part, index) => {
          if (index % 2 === 1) {
            // Code Block
            const [lang, ...codeLines] = part.split('\n');
            const code = codeLines.join('\n').trim();
            const language = lang.trim() || 'bash';
            return (
              <div key={index} className="relative group rounded-lg overflow-hidden border border-gray-700 bg-[#1e1e1e] my-2">
                <div className="flex items-center justify-between px-3 py-1.5 bg-[#2d2d2d] border-b border-gray-700">
                   <span className="text-xs text-gray-400 font-mono">{language}</span>
                   <button 
                     onClick={() => handleCopy(code)}
                     className="text-gray-400 hover:text-white transition-colors p-1"
                     title="Copy Command"
                   >
                     <Copy size={12} />
                   </button>
                </div>
                <pre className="p-4 overflow-x-auto text-sm font-mono text-google-green">
                  <code>{code}</code>
                </pre>
              </div>
            );
          } else {
            // Text Block
            if (!part.trim()) return null;
            return (
              <p key={index} className="whitespace-pre-wrap text-slate-300 leading-relaxed">
                {part.trim()}
              </p>
            );
          }
        })}
      </div>
    );
  };

  return (
    <div className="flex flex-col h-full bg-[#131620] font-mono relative overflow-hidden text-slate-200">
      
      {/* 1. Terminal Header */}
      <div className="h-10 bg-[#0B0F19] border-b border-gray-800 flex items-center justify-between px-4 shrink-0 select-none">
         <div className="flex items-center gap-2">
            <div className="flex gap-1.5">
               <div className="w-3 h-3 rounded-full bg-google-red/80"></div>
               <div className="w-3 h-3 rounded-full bg-google-yellow/80"></div>
               <div className="w-3 h-3 rounded-full bg-google-green/80"></div>
            </div>
            <span className="ml-3 text-xs text-slate-500 font-medium flex items-center gap-1.5">
               <Cpu size={12} /> user@devascend:~/cmd
            </span>
         </div>
         <div className="text-[10px] text-slate-600 font-bold uppercase tracking-widest">
            Bash
         </div>
      </div>

      {/* 2. Output Area (Scrollable) */}
      <div 
        ref={scrollRef} 
        className="flex-1 overflow-y-auto p-4 space-y-4 scroll-smooth"
        style={{ paddingBottom: '160px' }} // Space for input area
      >
         {history.map((msg, idx) => (
            <div key={idx} className={`animate-in fade-in slide-in-from-bottom-2 duration-300 ${msg.role === 'ai' ? 'mb-6' : 'mb-2'}`}>
               {msg.role === 'user' ? (
                  <div className="flex items-start gap-2 text-google-blue">
                     <span className="mt-1 font-bold">➜</span>
                     <span className="mt-1 font-bold">~</span>
                     <p className="text-white whitespace-pre-wrap mt-1">{msg.content}</p>
                  </div>
               ) : (
                  <div className="flex items-start gap-3 ml-1">
                     <div className={`mt-1 w-1 h-full min-h-[20px] rounded-full ${msg.isDestructive ? 'bg-google-red' : 'bg-gray-700'}`}></div>
                     <div className="flex-1 overflow-hidden">
                        <span className="text-xs text-slate-500 mb-1 block font-bold">[AI Assistant]</span>
                        <div className="text-sm">
                           {renderContent(msg.content, msg.isDestructive)}
                        </div>
                     </div>
                  </div>
               )}
            </div>
         ))}
         
         {loading && (
            <div className="flex items-center gap-2 text-slate-500 ml-5 animate-pulse">
               <span className="w-2 h-4 bg-slate-500 block animate-pulse"></span>
               Processing...
            </div>
         )}
      </div>

      {/* 3. Input & Actions Area (Fixed Bottom) */}
      <div className="absolute bottom-0 left-0 right-0 bg-[#0B0F19]/95 backdrop-blur border-t border-gray-800 p-4 z-10">
         
         {/* Suggestion Chips */}
         <div className="flex gap-2 overflow-x-auto pb-3 mb-2 scrollbar-none mask-fade-right">
            {SUGGESTIONS.map((sug, i) => (
               <button
                 key={i}
                 onClick={() => handleCommand(sug)}
                 className="whitespace-nowrap px-4 py-1.5 bg-gray-800 border border-gray-700 rounded-full text-xs text-slate-400 hover:text-white hover:border-google-blue/50 transition-colors flex items-center gap-2"
               >
                 <SquareTerminal size={12} /> {sug}
               </button>
            ))}
         </div>

         {/* Input Bar */}
         <div className="flex items-center gap-2 bg-gray-900 border border-gray-700 rounded-xl px-4 py-3 shadow-xl focus-within:border-google-blue/50 focus-within:ring-1 focus-within:ring-google-blue/20 transition-all">
            <span className="text-google-green font-bold">➜</span>
            <input 
               type="text" 
               value={query}
               onChange={(e) => setQuery(e.target.value)}
               onKeyDown={(e) => e.key === 'Enter' && handleCommand(query)}
               placeholder="Undo my last commit..."
               className="flex-1 bg-transparent border-none outline-none text-slate-200 placeholder-slate-600 font-mono text-sm"
               autoFocus
            />
            <button 
               onClick={() => handleCommand(query)}
               disabled={!query.trim() || loading}
               className="text-slate-500 hover:text-google-blue disabled:opacity-50 transition-colors"
            >
               <Send size={18} />
            </button>
         </div>
         <div className="text-[10px] text-slate-600 text-center mt-2">
            AI can make mistakes. Verify commands before execution.
         </div>
      </div>

    </div>
  );
};

export default TerminalHelp;