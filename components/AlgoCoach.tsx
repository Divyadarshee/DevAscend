import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import * as Lucide from 'lucide-react';
import { 
  Search, Play, Pause, RotateCcw, Sparkles, Code, BookOpen, Mic, BrainCircuit, RefreshCw, Volume2, StopCircle, Zap, Box, List, X, Grid, Shuffle, MessageSquare, Maximize, Clock, Database
} from 'lucide-react';
import * as FramerMotion from 'framer-motion';
import { motion, AnimatePresence } from 'framer-motion';
import { fetchBruteForce, fetchOptimal, fetchAlgorithmTrace, connectAlgoLiveSession, decode, decodeAudioData, createBlob } from '../services/gemini';
import { LiveServerMessage } from '@google/genai';

// --- Types ---
interface SolutionTier {
  text: string;
  timeComplexity: string;
  spaceComplexity: string;
  codeJS: string;
  codePython: string;
  codeJava: string;
  codeCpp: string;
  codeGo: string;
}

interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  isPartial?: boolean;
}

interface AlgoCoachProps {
  initialTopic?: string;
}

// --- Extended Algorithm List ---
export const ALGO_TOPICS = [
  // Array
  "Two Sum", "Best Time to Buy and Sell Stock", "Contains Duplicate", "Product of Array Except Self", "Maximum Subarray", "Maximum Product Subarray", "Find Minimum in Rotated Sorted Array", "Search in Rotated Sorted Array", "3Sum", "Container With Most Water",
  // Binary
  "Sum of Two Integers", "Number of 1 Bits", "Counting Bits", "Missing Number", "Reverse Bits",
  // DP
  "Climbing Stairs", "Coin Change", "Longest Increasing Subsequence", "Longest Common Subsequence", "Word Break", "Combination Sum", "House Robber", "House Robber II", "Decode Ways", "Unique Paths", "Jump Game",
  // Graph
  "Clone Graph", "Course Schedule", "Pacific Atlantic Water Flow", "Number of Islands", "Longest Consecutive Sequence", "Alien Dictionary", "Graph Valid Tree", "Number of Connected Components in an Undirected Graph",
  // Interval
  "Insert Interval", "Merge Intervals", "Non-overlapping Intervals", "Meeting Rooms", "Meeting Rooms II",
  // Linked List
  "Reverse Linked List", "Linked List Cycle", "Merge Two Sorted Lists", "Merge k Sorted Lists", "Remove Nth Node From End of List", "Reorder List",
  // Matrix
  "Set Matrix Zeroes", "Spiral Matrix", "Rotate Image", "Word Search",
  // String
  "Longest Substring Without Repeating Characters", "Longest Repeating Character Replacement", "Minimum Window Substring", "Valid Anagram", "Group Anagrams", "Valid Parentheses", "Valid Palindrome", "Longest Palindromic Substring", "Palindromic Substrings", "Encode and Decode Strings",
  // Tree
  "Maximum Depth of Binary Tree", "Same Tree", "Invert Binary Tree", "Binary Tree Maximum Path Sum", "Binary Tree Level Order Traversal", "Serialize and Deserialize Binary Tree", "Subtree of Another Tree", "Construct Binary Tree from Preorder and Inorder Traversal", "Validate Binary Search Tree", "Kth Smallest Element in a BST", "Lowest Common Ancestor of a Binary Search Tree", "Implement Trie (Prefix Tree)", "Design Add and Search Words Data Structure", "Word Search II",
  // Heap
  "Top K Frequent Elements", "Find Median from Data Stream",
  // Sorting
  "Quicksort", "Merge Sort", "Heap Sort", "Bubble Sort", "Insertion Sort", "Selection Sort",
  // Advanced Graph
  "Dijkstra’s Algorithm", "Bellman-Ford Algorithm", "Floyd-Warshall Algorithm", "Prim’s Algorithm", "Kruskal’s Algorithm", "Kahn’s Algorithm",
  // Advanced DP
  "0/1 Knapsack Problem", "Unbounded Knapsack", "Longest Palindromic Subsequence", "Edit Distance",
  // Math & Sampling
  "Sieve of Eratosthenes", "Euclidean Algorithm", "Reservoir Sampling"
];


// --- Dynamic Visualizer Component ---
const DynamicVisualizer: React.FC<{ 
  code: string | null, 
  loading: boolean, 
  onRegenerate: () => void 
}> = ({ code, loading, onRegenerate }) => {
  const [Component, setComponent] = useState<React.FC | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!code) {
      setComponent(null);
      return;
    }

    try {
      // Construct the function from the generated code string
      // We pass React, Lucide, and FramerMotion as dependencies to the function
      const func = new Function('React', 'Lucide', 'FramerMotion', `
        try {
          ${code}
          return Animation;
        } catch (e) {
          console.error("Component execution error:", e);
          throw e;
        }
      `);
      
      const Comp = func(React, Lucide, FramerMotion);
      setComponent(() => Comp);
      setError(null);
    } catch (e) {
      console.error("Error compiling dynamic component:", e);
      setError((e as Error).toString());
    }
  }, [code]);

  if (loading) {
    return (
      <div className="flex flex-col h-full bg-surface-highlight items-center justify-center text-surface-muted gap-4">
        <div className="relative w-16 h-16">
           <div className="absolute inset-0 rounded-full border-4 border-surface-border"></div>
           <div className="absolute inset-0 rounded-full border-4 border-t-google-blue animate-spin"></div>
        </div>
        <div className="text-sm font-medium animate-pulse text-google-blue">Generative UI is thinking...</div>
        <div className="text-xs text-surface-muted max-w-[200px] text-center">Constructing custom visualization logic</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col h-full bg-surface-highlight items-center justify-center text-google-red p-8 text-center">
        <Zap size={48} className="mb-4 opacity-50" />
        <p className="font-bold mb-2">Visualization Error</p>
        <p className="text-xs font-mono bg-white p-2 rounded max-w-full overflow-hidden text-ellipsis mb-4 border border-surface-border">{error}</p>
        <div className="text-xs text-surface-muted mb-4">The AI likely used JSX which is not supported in this runtime.</div>
        <button onClick={onRegenerate} className="px-6 py-2 bg-white hover:bg-surface-highlight rounded-full text-sm text-surface-text border border-surface-border shadow-sm">Retry Generation</button>
      </div>
    );
  }

  if (!Component) {
    return (
      <div className="flex flex-col h-full bg-surface-highlight items-center justify-center text-surface-muted p-8 text-center">
        <BrainCircuit size={48} className="opacity-20 mb-4" />
        <p>No visualization loaded.</p>
        <p className="text-xs mt-2 opacity-50">Select 'Optimal Solution' to generate.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-surface-highlight overflow-hidden relative">
      <div className="flex-1 overflow-auto relative">
         <Component />
      </div>
      
      {/* Overlay Controls */}
      <div className="absolute top-4 right-4 z-50">
        <button 
          onClick={onRegenerate} 
          title="Regenerate Visualization"
          className="p-2.5 bg-white hover:bg-surface-base text-surface-muted hover:text-google-blue rounded-full transition-colors shadow-md border border-surface-border"
        >
          <Shuffle size={18} />
        </button>
      </div>
    </div>
  );
};


// --- Main AlgoCoach Component ---
const AlgoCoach: React.FC<AlgoCoachProps> = ({ initialTopic }) => {
  const [selectedTopic, setSelectedTopic] = useState(initialTopic || 'Two Sum');
  const [selectedTier, setSelectedTier] = useState<'bruteForce' | 'optimal'>('bruteForce');
  const [showPlaylist, setShowPlaylist] = useState(false);
  
  // Update topic if initialTopic prop changes
  useEffect(() => {
    if (initialTopic) {
      setSelectedTopic(initialTopic);
    }
  }, [initialTopic]);
  
  // Split Data States
  const [bruteData, setBruteData] = useState<SolutionTier | null>(null);
  const [optimalData, setOptimalData] = useState<SolutionTier | null>(null);
  const [visCode, setVisCode] = useState<string | null>(null);
  
  // Loading States
  const [loadingBrute, setLoadingBrute] = useState(false);
  const [loadingOptimal, setLoadingOptimal] = useState(false);
  const [loadingVis, setLoadingVis] = useState(false);
  
  // UI State
  const [activeTab, setActiveTab] = useState<'explanation' | 'code' | 'chat'>('explanation');
  const [codeLang, setCodeLang] = useState<'codePython' | 'codeJS' | 'codeJava' | 'codeCpp' | 'codeGo'>('codeJS');

  // --- Chat State ---
  const [isChatConnected, setIsChatConnected] = useState(false);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const nextStartTimeRef = useRef<number>(0);
  const audioContextRef = useRef<AudioContext | null>(null);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const chatScrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll chat
  useEffect(() => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [chatMessages]);

  // Cleanup Chat on Unmount or Tab Switch
  useEffect(() => {
    return () => {
      if (audioContextRef.current) {
        audioContextRef.current.close();
        audioContextRef.current = null;
      }
      setIsChatConnected(false);
    };
  }, [selectedTopic]); // Also disconnect when topic changes

  const handleStartChat = async () => {
    if (isChatConnected) return;
    try {
      const inputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      const outputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      audioContextRef.current = outputCtx;
      
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const source = inputCtx.createMediaStreamSource(stream);
      const processor = inputCtx.createScriptProcessor(4096, 1, 1);
      
      const sessionPromise = connectAlgoLiveSession(
        selectedTopic,
        () => setIsChatConnected(true),
        async (msg: LiveServerMessage) => {
           // 1. Handle Audio
           const audioData = msg.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
           if (audioData && outputCtx) {
             const buffer = await decodeAudioData(decode(audioData), outputCtx, 24000, 1);
             const src = outputCtx.createBufferSource();
             src.buffer = buffer;
             src.connect(outputCtx.destination);
             const now = outputCtx.currentTime;
             const start = Math.max(nextStartTimeRef.current, now);
             src.start(start);
             nextStartTimeRef.current = start + buffer.duration;
             sourcesRef.current.add(src);
             src.onended = () => sourcesRef.current.delete(src);
           }

           // 2. Handle Transcription (User)
           const userInput = msg.serverContent?.inputTranscription?.text;
           if (userInput) {
              setChatMessages(prev => {
                const last = prev[prev.length - 1];
                if (last && last.role === 'user' && last.isPartial) {
                   return [...prev.slice(0, -1), { role: 'user', text: userInput, isPartial: !msg.serverContent?.turnComplete }]; // Update existing partial
                }
                return [...prev, { role: 'user', text: userInput, isPartial: !msg.serverContent?.turnComplete }];
              });
           }

           // 3. Handle Transcription (Model)
           const modelOutput = msg.serverContent?.outputTranscription?.text;
           if (modelOutput) {
             setChatMessages(prev => {
               const last = prev[prev.length - 1];
               if (last && last.role === 'model' && last.isPartial) {
                  return [...prev.slice(0, -1), { role: 'model', text: last.text + modelOutput, isPartial: !msg.serverContent?.turnComplete }]; // Append
               }
               return [...prev, { role: 'model', text: modelOutput, isPartial: !msg.serverContent?.turnComplete }];
             });
           }
           
           if (msg.serverContent?.turnComplete) {
              setChatMessages(prev => prev.map(m => ({ ...m, isPartial: false })));
           }
        },
        () => setIsChatConnected(false),
        (err) => {
          console.error(err);
          setIsChatConnected(false);
        }
      );

      processor.onaudioprocess = (e) => {
        const inputData = e.inputBuffer.getChannelData(0);
        const pcmBlob = createBlob(inputData);
        sessionPromise.then(session => session.sendRealtimeInput({ media: pcmBlob }));
      };

      source.connect(processor);
      processor.connect(inputCtx.destination);

    } catch (e) {
      console.error(e);
      alert('Microphone permission required for Voice Chat.');
    }
  };

  const handleStopChat = () => {
     if (audioContextRef.current) {
        audioContextRef.current.close();
     }
     setIsChatConnected(false);
     setChatMessages(prev => [...prev, { role: 'model', text: 'Session ended.', isPartial: false }]);
  };


  // Logic: Parallel Fetching
  useEffect(() => {
    if (!selectedTopic) return;
    
    // Keys
    const bruteKey = `algo_brute_${selectedTopic}`;
    const optimalKey = `algo_optimal_${selectedTopic}`;
    const visKey = `algo_vis_code_new_${selectedTopic}`; // New key to force refresh

    // Reset UI State
    setSelectedTier('bruteForce'); 
    
    // --- 1. BRUTE FORCE ---
    const cachedBrute = localStorage.getItem(bruteKey);
    if (cachedBrute) {
      setBruteData(JSON.parse(cachedBrute));
      setLoadingBrute(false);
    } else {
      setBruteData(null);
      setLoadingBrute(true);
      fetchBruteForce(selectedTopic)
        .then(data => {
          setBruteData(data);
          localStorage.setItem(bruteKey, JSON.stringify(data));
        })
        .catch(console.error)
        .finally(() => setLoadingBrute(false));
    }

    // --- 2. OPTIMAL ---
    const cachedOptimal = localStorage.getItem(optimalKey);
    if (cachedOptimal) {
      setOptimalData(JSON.parse(cachedOptimal));
      setLoadingOptimal(false);
    } else {
      setOptimalData(null);
      setLoadingOptimal(true);
      fetchOptimal(selectedTopic)
        .then(data => {
          setOptimalData(data);
          localStorage.setItem(optimalKey, JSON.stringify(data));
        })
        .catch(console.error)
        .finally(() => setLoadingOptimal(false));
    }

    // --- 3. VISUALIZATION CODE ---
    const cachedVis = localStorage.getItem(visKey);
    if (cachedVis) {
      setVisCode(JSON.parse(cachedVis));
      setLoadingVis(false);
    } else {
      setVisCode(null);
      setLoadingVis(true);
      fetchAlgorithmTrace(selectedTopic)
        .then(data => {
          if (data && data.reactCode) {
            setVisCode(data.reactCode);
            localStorage.setItem(visKey, JSON.stringify(data.reactCode));
          }
        })
        .catch(console.error)
        .finally(() => setLoadingVis(false));
    }

  }, [selectedTopic]);

  const handleRegenerateTrace = () => {
    setLoadingVis(true);
    fetchAlgorithmTrace(selectedTopic)
      .then(data => {
        if (data && data.reactCode) {
          setVisCode(data.reactCode);
          // Update cache
          const visKey = `algo_vis_code_new_${selectedTopic}`;
          localStorage.setItem(visKey, JSON.stringify(data.reactCode));
        }
      })
      .catch(console.error)
      .finally(() => setLoadingVis(false));
  };

  const currentTierData = selectedTier === 'bruteForce' ? bruteData : optimalData;
  const isLoadingCurrent = selectedTier === 'bruteForce' ? loadingBrute : loadingOptimal;

  // Helper to fix code newlines if they come in escaped
  const formatCode = (code: string | undefined) => {
    if (!code) return "// Code not available";
    return code.replace(/\\n/g, '\n'); 
  };

  const handleTopicSelect = (topic: string) => {
    setSelectedTopic(topic);
    setShowPlaylist(false);
    // Reset Chat
    setChatMessages([]);
    if (isChatConnected) {
       handleStopChat();
    }
  }

  return (
    <div className="h-full flex flex-col bg-surface-base relative">
      
      {/* Playlist Modal */}
      <AnimatePresence>
        {showPlaylist && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="absolute inset-0 z-50 bg-white/95 backdrop-blur-xl flex flex-col p-8"
          >
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-3">
                <BrainCircuit className="text-google-blue" />
                Blind 75 & Beyond
              </h2>
              <button 
                onClick={() => setShowPlaylist(false)}
                className="p-3 hover:bg-surface-highlight rounded-full text-surface-muted hover:text-surface-text transition-colors"
              >
                <X size={24} />
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 overflow-y-auto pb-8">
              {ALGO_TOPICS.map((topic, idx) => (
                <button
                  key={idx}
                  onClick={() => handleTopicSelect(topic)}
                  className={`p-4 rounded-2xl text-left border transition-all ${selectedTopic === topic ? 'bg-google-blue/10 border-google-blue text-google-blue font-semibold' : 'bg-white border-surface-border text-surface-muted hover:border-google-blue/50'}`}
                >
                  <span className="text-xs font-mono opacity-50 block mb-1">#{idx + 1}</span>
                  <span className="font-medium text-sm">{topic}</span>
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header Bar - Fixed Layout */}
      <div className="h-24 border-b border-surface-border bg-white px-8 flex items-center justify-between shrink-0 relative overflow-hidden shadow-sm">
        {/* Brand Accent Line */}
        <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r from-google-blue via-google-red to-google-green"></div>

        <div className="flex items-center gap-6 h-full z-10">
          {/* Title Section */}
          <div className="flex items-center gap-5">
             <div className="w-12 h-12 bg-google-blue/10 rounded-2xl flex items-center justify-center text-google-blue border border-google-blue/20">
               <BrainCircuit size={28} />
             </div>
             <div>
               <div className="flex items-center gap-3">
                 <h2 className="text-slate-800 font-bold text-xl leading-tight">{selectedTopic}</h2>
                 <button 
                  onClick={handleRegenerateTrace}
                  title="Regenerate Visualization"
                  className="p-1.5 hover:bg-surface-highlight rounded-full text-surface-muted hover:text-google-blue transition-colors"
                 >
                   <Shuffle size={16} />
                 </button>
               </div>
               <div className="flex items-center gap-2 text-xs text-surface-muted font-medium mt-1">
                 <span>Blind 75 & Beyond</span>
                 <span className="w-1 h-1 rounded-full bg-slate-400"></span>
                 <span className="text-google-green font-bold">Practice</span>
               </div>
             </div>
          </div>
        </div>

        {/* Toggle Controls */}
        <div className="flex items-center bg-surface-highlight p-1.5 rounded-full border border-surface-border z-10">
           <button 
             onClick={() => setSelectedTier('bruteForce')}
             className={`px-5 py-2.5 rounded-full text-xs font-bold transition-all flex items-center gap-2 ${selectedTier === 'bruteForce' ? 'bg-google-red text-white shadow-md' : 'text-surface-muted hover:text-surface-text'}`}
           >
             Brute Force
           </button>
           <button 
             onClick={() => setSelectedTier('optimal')}
             className={`px-5 py-2.5 rounded-full text-xs font-bold transition-all flex items-center gap-2 ${selectedTier === 'optimal' ? 'bg-google-green text-white shadow-md' : 'text-surface-muted hover:text-surface-text'}`}
           >
             Optimal Solution
           </button>
        </div>
      </div>

      {/* Main Content: Split View */}
      <div className="flex-1 flex overflow-hidden">
        
        {/* LEFT PANE: Content (Flexible Width) */}
        <div className={`flex flex-col border-r border-surface-border transition-all duration-300 ${selectedTier === 'bruteForce' ? 'w-full' : 'w-1/2'}`}>
           {/* Playlist Bar (Simplified) */}
           <div className="h-12 border-b border-surface-border bg-white flex items-center px-4 shrink-0 gap-2">
              <button 
                onClick={() => setShowPlaylist(true)}
                className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-google-blue hover:bg-google-blue/10 px-4 py-2 rounded-full transition-colors"
              >
                <List size={14} /> Playlist
              </button>
           </div>

           {/* Tabs */}
           <div className="flex border-b border-surface-border px-4 bg-white">
             <button onClick={() => setActiveTab('explanation')} className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 ${activeTab === 'explanation' ? 'border-google-blue text-google-blue' : 'border-transparent text-surface-muted hover:text-surface-text'}`}>
               <BookOpen size={16} /> Explanation
             </button>
             <button onClick={() => setActiveTab('code')} className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 ${activeTab === 'code' ? 'border-google-blue text-google-blue' : 'border-transparent text-surface-muted hover:text-surface-text'}`}>
               <Code size={16} /> Code
             </button>
             <button onClick={() => setActiveTab('chat')} className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 ${activeTab === 'chat' ? 'border-google-blue text-google-blue' : 'border-transparent text-surface-muted hover:text-surface-text'}`}>
               <Mic size={16} /> AI Chat
             </button>
           </div>

           <div className="flex-1 overflow-y-auto p-6 bg-white relative scroll-smooth">
             {isLoadingCurrent ? (
               <div className="space-y-4 animate-pulse">
                 <div className="h-4 bg-surface-highlight rounded w-3/4"></div>
                 <div className="h-4 bg-surface-highlight rounded w-full"></div>
                 <div className="h-4 bg-surface-highlight rounded w-5/6"></div>
                 <div className="h-32 bg-surface-highlight rounded-xl border border-surface-border mt-6"></div>
               </div>
             ) : currentTierData ? (
               <>
                 {activeTab === 'explanation' && (
                   <div className="space-y-8">
                     <div className="prose prose-slate prose-sm max-w-none text-slate-600 leading-relaxed">
                       <div className="whitespace-pre-wrap">{currentTierData.text}</div>
                     </div>

                     {/* Complexity Section */}
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-6 border-t border-surface-border">
                        <div className="bg-surface-base p-4 rounded-xl border border-surface-border border-t-[3px] border-t-google-yellow">
                          <div className="flex items-center gap-2 mb-2 text-google-yellow">
                             <Clock size={16} />
                             <span className="text-xs font-bold uppercase tracking-wider text-slate-600">Time Complexity</span>
                          </div>
                          <p className="text-sm text-slate-700 font-semibold">{currentTierData.timeComplexity}</p>
                        </div>
                        <div className="bg-surface-base p-4 rounded-xl border border-surface-border border-t-[3px] border-t-google-green">
                          <div className="flex items-center gap-2 mb-2 text-google-green">
                             <Database size={16} />
                             <span className="text-xs font-bold uppercase tracking-wider text-slate-600">Space Complexity</span>
                          </div>
                          <p className="text-sm text-slate-700 font-semibold">{currentTierData.spaceComplexity}</p>
                        </div>
                     </div>
                   </div>
                 )}
                 {activeTab === 'code' && (
                    <div className="h-full flex flex-col">
                       <div className="flex justify-end mb-2">
                          <select 
                            value={codeLang} 
                            onChange={(e) => setCodeLang(e.target.value as any)}
                            className="bg-white border border-surface-border text-surface-text text-xs rounded-lg px-3 py-1.5 focus:outline-none focus:border-google-blue"
                          >
                             <option value="codeJS">JavaScript</option>
                             <option value="codePython">Python</option>
                             <option value="codeJava">Java</option>
                             <option value="codeCpp">C++</option>
                             <option value="codeGo">Go</option>
                          </select>
                       </div>
                       {/* Code blocks remain dark for contrast */}
                       <div className="font-mono text-sm text-gray-200 bg-[#1e1e1e] p-5 rounded-xl border border-surface-border border-t-[3px] border-t-google-blue overflow-x-auto shadow-inner">
                          <pre className="whitespace-pre">{formatCode(currentTierData[codeLang])}</pre>
                       </div>
                    </div>
                 )}
                 {activeTab === 'chat' && (
                   <div className="h-full flex flex-col">
                      {!isChatConnected ? (
                         <div className="flex flex-col items-center justify-center h-full text-surface-muted gap-6">
                            <div className="relative group cursor-pointer" onClick={handleStartChat}>
                               <div className="absolute inset-0 bg-google-blue blur-xl opacity-20 rounded-full animate-pulse group-hover:opacity-40 transition-opacity"></div>
                               <button 
                                 className="relative bg-google-blue hover:bg-blue-600 text-white w-20 h-20 rounded-full flex items-center justify-center transition-all shadow-glow hover:scale-105"
                               >
                                  <Mic size={32} />
                               </button>
                            </div>
                            <div className="text-center max-w-xs">
                               <h3 className="text-slate-800 font-bold text-lg mb-2">Start Voice Session</h3>
                               <p className="text-sm">Speak with the AI Coach about <span className="text-google-blue font-bold">{selectedTopic}</span>. Ask about edge cases, complexity, or alternative approaches.</p>
                            </div>
                         </div>
                      ) : (
                         <div className="flex flex-col h-full">
                            {/* Chat History */}
                            <div className="flex-1 overflow-y-auto space-y-4 mb-4 pr-2 scroll-smooth" ref={chatScrollRef}>
                               {chatMessages.length === 0 && (
                                  <div className="text-center text-surface-muted text-xs mt-4">Session Started. Listening...</div>
                               )}
                               {chatMessages.map((msg, idx) => (
                                  <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                     <div className={`max-w-[80%] px-5 py-3 rounded-2xl text-sm leading-relaxed ${
                                        msg.role === 'user' 
                                          ? 'bg-google-blue text-white rounded-tr-sm shadow-md' 
                                          : 'bg-surface-highlight border border-surface-border text-slate-800 rounded-tl-sm'
                                     } ${msg.isPartial ? 'opacity-70 animate-pulse' : ''}`}>
                                        {msg.text}
                                     </div>
                                  </div>
                               ))}
                            </div>
                            
                            {/* Control Bar */}
                            <div className="border-t border-surface-border pt-4 flex items-center justify-between">
                               <div className="flex items-center gap-2">
                                  <div className="w-2 h-2 bg-google-red rounded-full animate-pulse"></div>
                                  <span className="text-xs font-mono text-google-red font-bold">LIVE AUDIO</span>
                               </div>
                               <button 
                                 onClick={handleStopChat}
                                 className="px-5 py-2.5 bg-white hover:bg-red-50 text-slate-600 hover:text-google-red rounded-full text-xs font-bold flex items-center gap-2 transition-colors border border-surface-border"
                               >
                                  <StopCircle size={14} /> End Session
                               </button>
                            </div>
                         </div>
                      )}
                   </div>
                 )}
               </>
             ) : (
               <div className="text-center text-surface-muted mt-10">Select a problem to begin.</div>
             )}
           </div>
        </div>

        {/* RIGHT PANE: Visualizer (Only visible if Optimal) */}
        {selectedTier === 'optimal' && (
          <div className="w-1/2 bg-surface-highlight flex flex-col border-l border-surface-border relative">
             <DynamicVisualizer 
               code={visCode} 
               loading={loadingVis} 
               onRegenerate={handleRegenerateTrace} 
             />
          </div>
        )}

      </div>
    </div>
  );
};

export default AlgoCoach;