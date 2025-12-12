import React, { useState } from 'react';
import { 
  FileScan, Upload, X, CheckCircle, AlertTriangle, 
  TrendingUp, Target, Cpu, Layers, FileText, Loader2, Sparkles, ChevronRight, Briefcase, FileType, AlignLeft
} from 'lucide-react';
import { scanResume, ResumeAnalysis } from '../services/gemini';

const ResumeOps: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<ResumeAnalysis | null>(null);
  const [loading, setLoading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  
  // Job Description State
  const [jdMode, setJdMode] = useState<'text' | 'file'>('text');
  const [jobDescriptionText, setJobDescriptionText] = useState('');
  const [jobDescriptionFile, setJobDescriptionFile] = useState<File | null>(null);

  // --- HANDLERS: RESUME FILE ---
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    processFile(selected);
  };

  const processFile = (selected: File | undefined) => {
    if (!selected) return;
    setFile(selected);
    setAnalysis(null);

    // Create preview if image
    if (selected.type.startsWith('image/')) {
      const url = URL.createObjectURL(selected);
      setPreviewUrl(url);
    } else {
      setPreviewUrl(null);
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const clearFile = () => {
    setFile(null);
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    setAnalysis(null);
  };

  // --- HANDLERS: JD FILE ---
  const handleJdFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (selected) setJobDescriptionFile(selected);
  };

  const handleScan = async () => {
    if (!file) return;
    setLoading(true);
    try {
      // Determine what to pass for JD
      let jdPayload: string | File | undefined = undefined;
      if (jdMode === 'text' && jobDescriptionText.trim()) {
        jdPayload = jobDescriptionText;
      } else if (jdMode === 'file' && jobDescriptionFile) {
        jdPayload = jobDescriptionFile;
      }

      const result = await scanResume(file, jdPayload);
      setAnalysis(result);
    } catch (e) {
      alert("Scan failed. Please try again or use a smaller file.");
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  // Helper for Score Color
  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-google-green border-google-green/50';
    if (score >= 50) return 'text-google-yellow border-google-yellow/50';
    return 'text-google-red border-google-red/50';
  };

  const getScoreStrokeColor = (score: number) => {
    if (score >= 80) return '#34A853';
    if (score >= 50) return '#FBBC04';
    return '#EA4335';
  };

  return (
    <div className="flex flex-col h-full bg-surface-base text-surface-text">
      
      {/* Header */}
      <div className="h-20 border-b border-surface-border flex items-center justify-between px-8 bg-white/80 backdrop-blur-md shrink-0">
        <div className="flex items-center gap-4">
          <div className="p-2.5 bg-google-yellow/10 rounded-xl text-google-yellow border border-google-yellow/20">
             <FileScan size={24} />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800 tracking-tight">ATS Resume Scanner</h1>
            <p className="text-xs text-slate-500">AI-Powered Audit & Optimization</p>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 gap-0 overflow-hidden">
        
        {/* LEFT PANEL: INPUTS */}
        <div className="bg-white border-r border-surface-border p-6 md:p-8 flex flex-col relative overflow-y-auto">
          
          {/* 1. Job Description Section */}
          <div className="mb-8 shrink-0 flex flex-col gap-3">
             <div className="flex items-center justify-between text-slate-500 text-sm font-medium mb-1">
                <div className="flex items-center gap-2 text-google-blue">
                   <Briefcase size={16} />
                   <span className="font-bold uppercase tracking-wider text-xs">Job Description (Optional)</span>
                </div>
                {/* JD Toggle */}
                <div className="flex bg-surface-base rounded-full p-1 border border-surface-border">
                  <button 
                    onClick={() => setJdMode('text')}
                    className={`p-2 rounded-full transition-all ${jdMode === 'text' ? 'bg-white text-google-blue shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
                    title="Text Input"
                  >
                    <AlignLeft size={16} />
                  </button>
                  <button 
                    onClick={() => setJdMode('file')}
                    className={`p-2 rounded-full transition-all ${jdMode === 'file' ? 'bg-white text-google-blue shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
                    title="File Upload"
                  >
                    <FileType size={16} />
                  </button>
                </div>
             </div>

             {jdMode === 'text' ? (
               <textarea 
                 value={jobDescriptionText}
                 onChange={(e) => setJobDescriptionText(e.target.value)}
                 placeholder="Paste the Job Description here to get a more accurate ATS score..."
                 className="w-full bg-surface-base border border-surface-border rounded-2xl p-4 text-sm text-slate-700 placeholder-slate-400 focus:outline-none focus:border-google-blue focus:ring-1 focus:ring-google-blue transition-all resize-none h-32"
               />
             ) : (
               <div className="w-full h-32 bg-surface-base border-2 border-dashed border-surface-border rounded-2xl flex flex-col items-center justify-center relative hover:border-google-blue/30 transition-colors">
                  {jobDescriptionFile ? (
                     <div className="flex flex-col items-center gap-1 animate-in fade-in zoom-in duration-300">
                        <FileText size={20} className="text-google-blue" />
                        <span className="text-xs font-bold text-slate-600 max-w-[200px] truncate">{jobDescriptionFile.name}</span>
                        <button 
                          onClick={() => setJobDescriptionFile(null)}
                          className="text-[10px] text-google-red hover:underline"
                        >
                          Remove
                        </button>
                     </div>
                  ) : (
                    <>
                      <FileType size={24} className="text-slate-400 mb-2" />
                      <p className="text-[10px] text-slate-500 mb-3">Upload PDF or Text File</p>
                      <label className="cursor-pointer bg-white hover:bg-surface-highlight text-slate-600 text-xs px-4 py-2 rounded-full border border-surface-border transition-colors shadow-sm">
                        Choose File
                        <input type="file" className="hidden" accept=".pdf,.txt,.md,.json" onChange={handleJdFileSelect} />
                      </label>
                    </>
                  )}
               </div>
             )}
          </div>

          {/* 2. Resume Section */}
          <div className="flex-1 flex flex-col min-h-0">
             <div className="flex items-center gap-2 mb-3 text-google-yellow text-sm font-medium">
                <FileText size={16} />
                <span className="font-bold uppercase tracking-wider text-xs">Resume Document</span>
             </div>
             
             {!file ? (
                <div 
                  className={`flex-1 border-2 border-dashed rounded-[1.5rem] flex flex-col items-center justify-center p-8 transition-all min-h-[150px] ${
                      dragActive ? 'border-google-blue bg-google-blue/5' : 'border-surface-border bg-surface-base hover:bg-surface-highlight'
                  }`}
                  onDragEnter={handleDrag}
                  onDragLeave={handleDrag}
                  onDragOver={handleDrag}
                  onDrop={handleDrop}
                >
                    <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mb-6 shadow-sm border border-surface-border">
                      <Upload size={24} className="text-google-blue" />
                    </div>
                    <h3 className="text-xl font-bold text-slate-800 mb-2">Drag & Drop Resume</h3>
                    <p className="text-slate-500 text-xs mb-8 text-center max-w-xs">Supports PDF, PNG, JPG.</p>
                    
                    <label className="cursor-pointer bg-google-blue hover:bg-blue-600 text-white px-8 py-3 rounded-full font-bold transition-all shadow-md text-sm">
                      Browse Files
                      <input type="file" className="hidden" accept=".pdf,image/*" onChange={handleFileSelect} />
                    </label>
                </div>
             ) : (
                <div className="flex-1 flex flex-col h-full min-h-0 bg-white border border-surface-border rounded-[1.5rem] overflow-hidden shadow-card">
                   {/* File Bar */}
                   <div className="flex items-center justify-between p-4 border-b border-surface-border bg-white shrink-0">
                      <div className="flex items-center gap-3 overflow-hidden">
                         <div className={`p-2 rounded-lg ${file.type === 'application/pdf' ? 'bg-red-50 text-red-500' : 'bg-blue-50 text-blue-500'}`}>
                           {file.type === 'application/pdf' ? <FileText size={18} /> : <Layers size={18} />}
                         </div>
                         <span className="font-medium text-sm text-slate-700 truncate max-w-[200px]">{file.name}</span>
                      </div>
                      <button onClick={clearFile} className="p-2 hover:bg-surface-highlight rounded-full text-slate-400 hover:text-slate-800 transition-colors">
                         <X size={18} />
                      </button>
                   </div>
                   
                   {/* Preview */}
                   <div className="flex-1 bg-surface-base relative overflow-hidden flex items-center justify-center p-6">
                      {previewUrl ? (
                         <img src={previewUrl} alt="Resume Preview" className="max-h-full max-w-full object-contain shadow-md rounded" />
                      ) : (
                         <div className="flex flex-col items-center text-slate-400">
                            <FileText size={64} className="mb-4 opacity-30" />
                            <p className="text-sm font-medium">PDF Document Loaded</p>
                         </div>
                      )}
                   </div>

                   {/* Action */}
                   <div className="p-4 border-t border-surface-border bg-white shrink-0">
                      <button 
                        onClick={handleScan}
                        disabled={loading}
                        className="w-full py-3.5 rounded-full bg-google-blue hover:bg-blue-600 text-white font-bold text-sm shadow-md disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
                      >
                        {loading ? <Loader2 size={18} className="animate-spin" /> : <FileScan size={18} />}
                        {loading ? 'Analyzing...' : 'Run ATS Audit'}
                      </button>
                   </div>
                </div>
             )}
          </div>
        </div>

        {/* RIGHT PANEL: AUDIT REPORT */}
        <div className="bg-surface-base flex flex-col relative overflow-y-auto">
          {!analysis ? (
             <div className="flex-1 flex flex-col relative">
                {/* Minimal Header Placeholder */}
                <div className="h-16 border-b border-surface-border flex items-center px-6 text-slate-500 bg-white/50">
                   <Target size={16} className="mr-2" />
                   <span className="text-xs font-bold uppercase tracking-wider">Audit Report Preview</span>
                </div>
                
                {/* Empty State Watermark */}
                <div className="flex-1 flex flex-col items-center justify-center opacity-30 pointer-events-none p-8 select-none">
                   <div className="w-64 h-64 border-2 border-dashed border-slate-300 rounded-full flex items-center justify-center mb-8">
                      <span className="text-8xl font-bold text-slate-300">--</span>
                   </div>
                   <div className="space-y-6 w-full max-w-md">
                      <div className="h-4 bg-slate-200 rounded w-3/4 mx-auto"></div>
                      <div className="h-4 bg-slate-200 rounded w-1/2 mx-auto"></div>
                      <div className="h-32 bg-slate-200 rounded-xl w-full mt-12 opacity-50"></div>
                   </div>
                   <p className="mt-12 text-sm font-medium text-slate-500">Results will appear here after scanning</p>
                </div>
             </div>
          ) : (
             <div className="p-8 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                
                {/* 1. Score Card */}
                <div className="bg-white p-8 rounded-[2rem] border border-surface-border flex flex-col md:flex-row gap-8 shadow-card">
                   {/* Circle - Fixed clipping with viewBox and margins */}
                   <div className="relative w-40 h-40 flex-shrink-0 flex items-center justify-center mx-auto md:mx-0">
                      <svg className="w-full h-full transform -rotate-90" viewBox="0 0 160 160">
                         {/* Background Track */}
                         <circle cx="80" cy="80" r="70" stroke="#F1F3F4" strokeWidth="12" fill="transparent" />
                         {/* Progress Indicator */}
                         <circle 
                           cx="80" cy="80" r="70" 
                           stroke={getScoreStrokeColor(analysis.score)} 
                           strokeWidth="12" 
                           fill="transparent" 
                           strokeLinecap="round"
                           strokeDasharray={2 * Math.PI * 70}
                           strokeDashoffset={2 * Math.PI * 70 * (1 - analysis.score / 100)}
                           className="transition-all duration-1000 ease-out"
                         />
                      </svg>
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                         <span className={`text-5xl font-bold ${analysis.score >= 50 ? 'text-slate-800' : 'text-google-red'}`}>{analysis.score}</span>
                         <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider mt-1">ATS Score</span>
                      </div>
                   </div>
                   
                   {/* Summary & Factors */}
                   <div className="flex-1 flex flex-col justify-center">
                      <div className="mb-6">
                        <h3 className="text-lg font-bold text-slate-800 mb-2 flex items-center gap-2">
                            <Sparkles size={18} className="text-google-yellow" /> Executive Summary
                        </h3>
                        <p className="text-sm text-slate-600 leading-relaxed">{analysis.summary}</p>
                      </div>

                      {/* Factor Bars */}
                      {analysis.scoreBreakdown && (
                        <div className="grid grid-cols-2 gap-x-8 gap-y-4">
                            {Object.entries(analysis.scoreBreakdown).map(([key, val]) => (
                                <div key={key}>
                                    <div className="flex justify-between text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">
                                        <span>{key}</span>
                                        <span className={val >= 70 ? 'text-google-green' : val >= 50 ? 'text-google-yellow' : 'text-google-red'}>{val}</span>
                                    </div>
                                    <div className="h-2 bg-surface-base rounded-full overflow-hidden">
                                        <div 
                                            className={`h-full rounded-full transition-all duration-1000 ${val >= 75 ? 'bg-google-green' : val >= 50 ? 'bg-google-yellow' : 'bg-google-red'}`}
                                            style={{ width: `${val}%` }}
                                        ></div>
                                    </div>
                                </div>
                            ))}
                        </div>
                      )}
                   </div>
                </div>

                {/* 2. Skills Analysis */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                   <div className="bg-white p-6 rounded-[1.5rem] border border-surface-border shadow-card">
                      <h3 className="text-xs font-bold text-google-green uppercase tracking-wider mb-4 flex items-center gap-2">
                         <CheckCircle size={14} /> Detected Skills
                      </h3>
                      <div className="flex flex-wrap gap-2">
                         {analysis.skillsDetected.map((skill, i) => (
                            <span key={i} className="px-3 py-1 bg-google-green/10 border border-google-green/20 text-google-green rounded-full text-xs font-medium">
                               {skill}
                            </span>
                         ))}
                      </div>
                   </div>
                   <div className="bg-white p-6 rounded-[1.5rem] border border-surface-border shadow-card">
                      <h3 className="text-xs font-bold text-google-red uppercase tracking-wider mb-4 flex items-center gap-2">
                         <AlertTriangle size={14} /> Missing Critical Skills
                      </h3>
                      <div className="flex flex-wrap gap-2">
                         {analysis.skillsMissing.map((skill, i) => (
                            <span key={i} className="px-3 py-1 bg-google-red/10 border border-google-red/20 text-google-red rounded-full text-xs font-medium">
                               {skill}
                            </span>
                         ))}
                         {analysis.skillsMissing.length === 0 && (
                            <span className="text-slate-500 text-xs italic">No critical gaps detected.</span>
                         )}
                      </div>
                   </div>
                </div>

                {/* 3. Impact Analysis (Improvements) */}
                <div className="bg-white rounded-[1.5rem] border border-surface-border overflow-hidden shadow-card">
                   <div className="p-4 border-b border-surface-border bg-surface-base">
                      <h3 className="text-slate-500 text-xs font-bold uppercase tracking-wider flex items-center gap-2">
                         <TrendingUp size={14} /> Impact Improvements
                      </h3>
                   </div>
                   <div className="divide-y divide-surface-border">
                      {analysis.improvements.map((item, i) => (
                         <div key={i} className="p-5 flex items-start gap-4 hover:bg-surface-highlight transition-colors group">
                            <span className="mt-0.5 w-6 h-6 rounded-full bg-google-yellow/10 flex items-center justify-center text-google-yellow flex-shrink-0">
                               <ChevronRight size={14} />
                            </span>
                            <div>
                               <span className="text-xs font-bold text-slate-500 uppercase mb-1 block">{item.section}</span>
                               <p className="text-sm text-slate-700">{item.feedback}</p>
                            </div>
                         </div>
                      ))}
                   </div>
                </div>

             </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ResumeOps;