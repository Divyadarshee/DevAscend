import React, { useState, useRef, useEffect, useCallback } from 'react';
import { 
  Mic, Video, Upload, Play, Square, Loader2, 
  ChevronDown, AlertCircle, CheckCircle, BarChart3, 
  Target, Zap, Clock, Info, Activity, Camera, Sparkles, RefreshCw, Send, PlayCircle, FileText
} from 'lucide-react';
import { analyzeInterviewSession, InterviewAnalysis } from '../services/gemini';

const QUESTIONS = [
  "Tell me about yourself.",
  "Describe a challenging project you worked on.",
  "What is your greatest weakness?",
  "How do you handle conflict in a team?",
  "Explain a complex technical concept to a non-technical person."
];

const InterviewLab: React.FC = () => {
  // --- STATE ---
  const [selectedQuestion, setSelectedQuestion] = useState(QUESTIONS[0]);
  const [inputMode, setInputMode] = useState<'live' | 'upload'>('live');
  const [status, setStatus] = useState<'idle' | 'recording' | 'review' | 'analyzing' | 'results'>('idle');
  const [timer, setTimer] = useState(0);
  const [analysis, setAnalysis] = useState<InterviewAnalysis | null>(null);
  
  // Media Recorder State
  const videoRef = useRef<HTMLVideoElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  
  // Playback State
  const [recordedVideoUrl, setRecordedVideoUrl] = useState<string | null>(null);

  // --- TIMER EFFECT ---
  useEffect(() => {
    let interval: number;
    if (status === 'recording') {
      interval = window.setInterval(() => setTimer(prev => prev + 1), 1000);
    } else {
      setTimer(0);
    }
    return () => clearInterval(interval);
  }, [status]);

  // --- HELPERS ---
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // --- HANDLERS: CAMERA ---
  const startCamera = async () => {
    // Avoid restarting if already active
    if (streamRef.current && streamRef.current.active) {
       // Ensure video element is connected to stream even if already active
       if (videoRef.current && !videoRef.current.srcObject) {
         videoRef.current.srcObject = streamRef.current;
       }
       return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.muted = true; // Prevent echo
      }
    } catch (err) {
      console.error("Error accessing camera:", err);
      if (inputMode === 'live' && (status === 'idle' || status === 'recording')) {
         alert("Could not access camera/microphone. Please check permissions.");
      }
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  };

  // Camera Lifecycle Management
  // 1. Cleanup on Unmount
  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  // 2. Sync Camera with App State (Idempotent)
  useEffect(() => {
    const shouldCameraBeOn = inputMode === 'live' && (status === 'idle' || status === 'recording');
    
    if (shouldCameraBeOn) {
      startCamera();
    } else {
      stopCamera();
    }
  }, [inputMode, status]);

  // --- HANDLERS: RECORDING ---
  const startRecording = () => {
    if (!streamRef.current) return;
    
    chunksRef.current = [];
    const recorder = new MediaRecorder(streamRef.current);
    
    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) chunksRef.current.push(e.data);
    };
    
    recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'video/mp4' });
        const url = URL.createObjectURL(blob);
        setRecordedVideoUrl(url);
        setStatus('review');
        // Camera stops automatically via useEffect dependency on status changing to 'review'
    };
    
    mediaRecorderRef.current = recorder;
    recorder.start();
    setStatus('recording');
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && status === 'recording') {
      mediaRecorderRef.current.stop();
    }
  };

  const handleRetake = () => {
    if (recordedVideoUrl) {
        URL.revokeObjectURL(recordedVideoUrl);
    }
    setRecordedVideoUrl(null);
    setUploadedFile(null);
    setAnalysis(null);
    setStatus('idle');
  };

  const handleAnalyze = async () => {
    setStatus('analyzing');
    
    let blob: Blob | null = null;
    
    if (inputMode === 'upload' && uploadedFile) {
        blob = uploadedFile;
    } else if (chunksRef.current.length > 0) {
        blob = new Blob(chunksRef.current, { type: 'video/mp4' });
    }

    if (!blob) {
        setStatus('idle');
        return;
    }
    
    // Trigger Analysis
    try {
      const result = await analyzeInterviewSession(blob);
      setAnalysis(result);
      setStatus('results');
    } catch (e) {
      console.error(e);
      setStatus('review'); // Return to review on error
      const msg = (e as Error).message;
      alert(msg.includes('too large') ? msg : "Analysis failed. Please try again.");
    }
  };

  // --- HANDLERS: UPLOAD ---
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadedFile(file);
    
    const url = URL.createObjectURL(file);
    setRecordedVideoUrl(url);
    setStatus('review');
  };

  // --- RENDER HELPERS ---
  const getScoreColor = (score: number) => {
    if (score >= 80) return '#34A853'; // Google Green
    if (score >= 60) return '#FBBC04'; // Google Yellow
    return '#EA4335'; // Google Red
  };

  return (
    <div className="flex flex-col h-full bg-surface-base text-surface-text">
      
      {/* 1. Header */}
      <div className="h-20 border-b border-surface-border flex items-center justify-between px-8 bg-white/80 backdrop-blur-md shrink-0">
        <div className="flex items-center gap-4">
          <div className="p-2.5 bg-google-red/10 rounded-xl text-google-red border border-google-red/20">
             <Video size={24} />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800 tracking-tight">HR Mock Interview</h1>
            <p className="text-xs text-slate-500">AI-Powered Behavioral Analysis</p>
          </div>
        </div>

        <div className="relative group">
           <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none">
             <ChevronDown size={16} className="text-slate-500" />
           </div>
           <select 
             value={selectedQuestion}
             onChange={(e) => setSelectedQuestion(e.target.value)}
             className="appearance-none bg-white border border-surface-border text-slate-800 pl-4 pr-10 py-3 rounded-full text-sm font-medium focus:ring-2 focus:ring-google-blue focus:outline-none min-w-[320px] hover:border-google-blue/50 transition-colors cursor-pointer shadow-sm"
           >
             {QUESTIONS.map((q, i) => <option key={i} value={q}>{q}</option>)}
           </select>
        </div>
      </div>

      {/* 2. Main Grid */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 gap-0 overflow-hidden">
        
        {/* LEFT PANEL: INPUT ZONE */}
        <div className="bg-white p-8 flex flex-col border-r border-surface-border relative overflow-y-auto">
           {/* Tabs */}
           <div className="flex items-center justify-between mb-6">
              <div className="flex bg-surface-base rounded-full p-1 border border-surface-border">
                 <button 
                   onClick={() => { setInputMode('live'); handleRetake(); }}
                   disabled={status === 'recording'}
                   className={`px-5 py-2 rounded-full text-xs font-bold transition-all flex items-center gap-2 ${inputMode === 'live' ? 'bg-white text-google-blue shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
                 >
                   <Camera size={14} /> Live Camera
                 </button>
                 <button 
                   onClick={() => { setInputMode('upload'); handleRetake(); }}
                   disabled={status === 'recording'}
                   className={`px-5 py-2 rounded-full text-xs font-bold transition-all flex items-center gap-2 ${inputMode === 'upload' ? 'bg-white text-google-blue shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
                 >
                   <Upload size={14} /> Upload Video
                 </button>
              </div>
              <div className="flex items-center gap-2 px-3 py-1 bg-google-blue/10 border border-google-blue/20 rounded-full">
                <Sparkles size={12} className="text-google-blue" />
                <span className="text-xs font-bold text-google-blue">Video Analysis</span>
              </div>
           </div>

           {/* Input Area */}
           <div className="flex-1 flex flex-col items-center justify-center bg-surface-highlight rounded-3xl border border-surface-border relative overflow-hidden shadow-inner aspect-video lg:aspect-auto min-h-[400px]">
              
              {inputMode === 'live' && !recordedVideoUrl ? (
                // --- LIVE CAMERA VIEW ---
                <>
                  <video 
                    ref={videoRef} 
                    autoPlay 
                    muted 
                    playsInline 
                    className="w-full h-full object-cover transform -scale-x-100" 
                  />
                  
                  {/* Overlay Controls */}
                  <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 flex items-center gap-6 bg-white/80 backdrop-blur-md px-8 py-4 rounded-full border border-surface-border shadow-2xl z-20">
                    <div className="font-mono text-slate-900 text-lg font-bold w-16 text-center">
                       {formatTime(timer)}
                    </div>
                    
                    {status === 'recording' ? (
                      <button 
                        onClick={stopRecording}
                        className="w-16 h-16 rounded-full bg-white border-2 border-google-red flex items-center justify-center hover:scale-105 transition-all group shadow-md"
                      >
                         <div className="w-6 h-6 bg-google-red rounded-sm group-hover:rounded-none transition-all"></div>
                      </button>
                    ) : (
                       <button 
                         onClick={startRecording}
                         disabled={status === 'analyzing'}
                         className="w-16 h-16 rounded-full bg-google-red border-4 border-white shadow-lg flex items-center justify-center hover:scale-105 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                       >
                         <div className="w-6 h-6 bg-white rounded-full"></div>
                       </button>
                    )}

                    <div className={`w-3 h-3 rounded-full ${status === 'recording' ? 'bg-google-red animate-pulse' : 'bg-slate-300'}`}></div>
                  </div>
                </>
              ) : recordedVideoUrl ? (
                // --- REPLAY / PREVIEW VIEW ---
                <div className="relative w-full h-full">
                    <video 
                      src={recordedVideoUrl} 
                      controls 
                      className="w-full h-full object-contain bg-black" 
                    />
                    
                    {/* Replay Controls (Visible in Review State) */}
                    {(status === 'review' || status === 'results') && (
                        <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 flex items-center gap-4 bg-white/90 backdrop-blur-md px-5 py-3 rounded-2xl border border-surface-border shadow-2xl z-20">
                            <button 
                                onClick={handleRetake}
                                className="flex items-center gap-2 px-5 py-2.5 rounded-full text-slate-600 hover:text-slate-900 hover:bg-surface-highlight transition-colors font-medium"
                            >
                                <RefreshCw size={18} />
                                <span className="text-sm">Retake</span>
                            </button>
                            
                            <div className="w-px h-6 bg-slate-300"></div>
                            
                            <button 
                                onClick={handleAnalyze}
                                className="flex items-center gap-2 px-6 py-2.5 rounded-full bg-google-blue hover:bg-blue-600 text-white shadow-md transition-all hover:scale-105"
                            >
                                <Zap size={18} fill="currentColor" />
                                <span className="text-sm font-bold">Analyze Interview</span>
                            </button>
                        </div>
                    )}
                </div>
              ) : (
                // --- UPLOAD PLACEHOLDER ---
                <div className="flex flex-col items-center justify-center p-8 text-center w-full h-full">
                   <div className="w-24 h-24 rounded-full bg-white flex items-center justify-center mb-6 border border-surface-border shadow-sm">
                      <Upload size={40} className="text-google-blue" />
                   </div>
                   <h3 className="text-2xl font-bold text-slate-800 mb-2">Drop your video here</h3>
                   <p className="text-slate-500 text-sm mb-8 max-w-xs">Supported formats: MP4, MOV, WebM. Max size 50MB.</p>
                   
                   <label className="cursor-pointer bg-google-blue hover:bg-blue-600 text-white px-8 py-3 rounded-full font-bold transition-all shadow-md">
                      Select File
                      <input type="file" className="hidden" accept="video/*" onChange={handleFileUpload} />
                   </label>
                   {uploadedFile && <p className="mt-4 text-google-green text-sm font-medium">{uploadedFile.name}</p>}
                </div>
              )}

              {/* Status Overlay (Loading) */}
              {status === 'analyzing' && (
                <div className="absolute inset-0 bg-white/90 backdrop-blur-sm flex flex-col items-center justify-center z-30">
                   <Loader2 size={64} className="text-google-blue animate-spin mb-6" />
                   <h3 className="text-2xl font-bold text-slate-800 animate-pulse">Gemini Vision Processing</h3>
                   <p className="text-slate-500 mt-2">Analyzing body language, tone, and content...</p>
                </div>
              )}
           </div>
        </div>

        {/* RIGHT PANEL: FEEDBACK DASHBOARD */}
        <div className="bg-surface-base p-8 flex flex-col relative overflow-y-auto">
          {status === 'idle' || status === 'recording' || status === 'review' ? (
             <div className="flex flex-col items-center justify-center h-full text-slate-400 opacity-80">
                <Activity size={80} className="mb-6" />
                <p className="text-xl font-medium">Ready for Analysis</p>
                <p className="text-sm mt-2">Record or upload a video to see insights.</p>
             </div>
          ) : status === 'analyzing' ? (
             <div className="flex flex-col items-center justify-center h-full">
                <div className="space-y-4 w-full max-w-xs">
                   <div className="h-2 bg-white rounded-full overflow-hidden border border-surface-border">
                      <div className="h-full bg-google-blue animate-progress w-full origin-left"></div>
                   </div>
                   <div className="flex justify-between text-xs text-slate-500">
                      <span>Uploading...</span>
                      <span>Processing Frames...</span>
                   </div>
                </div>
             </div>
          ) : analysis ? (
             <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                
                {/* 1. Top Stats Row */}
                <div className="grid grid-cols-2 gap-5">
                   {/* Communication Score (Radial) */}
                   <div className="bg-white p-6 rounded-[1.5rem] border border-surface-border flex flex-col items-center justify-center relative overflow-hidden shadow-card">
                      <h3 className="text-slate-500 text-xs font-bold uppercase tracking-wider mb-4">Communication Score</h3>
                      <div className="relative w-36 h-36 flex items-center justify-center">
                         <svg className="w-full h-full transform -rotate-90">
                            <circle cx="72" cy="72" r="60" stroke="#F1F3F4" strokeWidth="8" fill="transparent" />
                            <circle 
                              cx="72" cy="72" r="60" 
                              stroke={getScoreColor(analysis.communicationScore)} 
                              strokeWidth="8" 
                              fill="transparent" 
                              strokeDasharray={2 * Math.PI * 60}
                              strokeDashoffset={2 * Math.PI * 60 * (1 - analysis.communicationScore / 100)}
                              className="transition-all duration-1000 ease-out"
                            />
                         </svg>
                         <div className="absolute inset-0 flex items-center justify-center text-4xl font-bold text-slate-800">
                            {analysis.communicationScore}
                         </div>
                      </div>
                   </div>

                   {/* Stats Card (Sentiment & Filler Words) */}
                   <div className="bg-white p-6 rounded-[1.5rem] border border-surface-border flex flex-col justify-center shadow-card">
                      <h3 className="text-slate-500 text-xs font-bold uppercase tracking-wider mb-6 flex items-center gap-2">
                         <Activity size={14} /> Analysis Stats
                      </h3>
                      <div className="space-y-6">
                         <div className="flex items-center justify-between">
                            <span className="text-slate-600 text-sm">Sentiment</span>
                            <span className="text-google-blue font-bold bg-google-blue/10 px-4 py-1.5 rounded-full text-xs border border-google-blue/20">
                                {analysis.sentiment}
                            </span>
                         </div>
                         <div className="flex items-center justify-between">
                            <span className="text-slate-600 text-sm">Filler Words</span>
                            <span className="text-google-yellow font-bold bg-google-yellow/10 px-4 py-1.5 rounded-full text-xs border border-google-yellow/20">
                                {analysis.fillerWordCount} detected
                            </span>
                         </div>
                      </div>
                   </div>
                </div>

                {/* 2. Transcript Card */}
                <div className="bg-white p-6 rounded-[1.5rem] border border-surface-border shadow-card">
                   <h3 className="text-google-blue text-xs font-bold uppercase tracking-wider mb-3 flex items-center gap-2">
                      <FileText size={16} /> Transcript
                   </h3>
                   <p className="text-slate-600 text-sm leading-relaxed whitespace-pre-wrap">{analysis.transcript}</p>
                </div>

                {/* 3. Feedback Items */}
                <div className="bg-white rounded-[1.5rem] border border-surface-border overflow-hidden flex-1 shadow-card">
                   <div className="p-4 border-b border-surface-border bg-surface-base">
                      <h3 className="text-slate-500 text-xs font-bold uppercase tracking-wider flex items-center gap-2">
                         <Target size={14} /> Feedback
                      </h3>
                   </div>
                   <div className="divide-y divide-surface-border">
                      {analysis.feedback.map((item, i) => (
                         <div key={i} className="p-4 flex items-start gap-4 hover:bg-surface-highlight transition-colors">
                            <span className="px-2 py-1 bg-surface-highlight rounded text-xs font-mono text-slate-500 border border-surface-border">
                               {item.timestamp}
                            </span>
                            <div className="flex-1">
                               <div className={`flex items-center gap-2 text-sm font-bold mb-1 ${item.type === 'positive' ? 'text-google-green' : 'text-google-yellow'}`}>
                                  {item.type === 'positive' ? <CheckCircle size={14} /> : <AlertCircle size={14} />}
                                  {item.type === 'positive' ? 'Strength' : 'Improvement'}
                               </div>
                               <p className="text-xs text-slate-600">{item.message}</p>
                            </div>
                         </div>
                      ))}
                   </div>
                </div>
                
                {/* Reset Button */}
                <button 
                  onClick={handleRetake}
                  className="w-full py-3.5 rounded-full border border-surface-border text-slate-500 hover:text-google-blue hover:bg-white transition-colors font-bold text-sm shadow-sm bg-white"
                >
                  Start New Session
                </button>

             </div>
          ) : null}
        </div>
      </div>
    </div>
  );
};

export default InterviewLab;