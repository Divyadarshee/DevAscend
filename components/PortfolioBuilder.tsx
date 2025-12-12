import React, { useState } from 'react';
import { 
  LayoutDashboard, Loader2, Play, Download, Copy, Plus, Trash2, 
  Code, Palette, Globe, Monitor, ExternalLink, Sparkles
} from 'lucide-react';
import { generatePortfolio, PortfolioData } from '../services/gemini';

const PortfolioBuilder: React.FC = () => {
  const [formData, setFormData] = useState<PortfolioData>({
    fullName: '',
    title: '',
    about: '',
    skills: '',
    projects: [{ title: '', description: '', link: '' }]
  });
  
  const [selectedStyle, setSelectedStyle] = useState('Minimalist');
  const [customStyle, setCustomStyle] = useState('');
  const [generatedHtml, setGeneratedHtml] = useState<string>('');
  const [loading, setLoading] = useState(false);

  const handleInputChange = (field: keyof PortfolioData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleProjectChange = (index: number, field: string, value: string) => {
    const newProjects = [...formData.projects];
    (newProjects[index] as any)[field] = value;
    setFormData(prev => ({ ...prev, projects: newProjects }));
  };

  const addProject = () => {
    setFormData(prev => ({
      ...prev,
      projects: [...prev.projects, { title: '', description: '', link: '' }]
    }));
  };

  const removeProject = (index: number) => {
    if (formData.projects.length > 1) {
      setFormData(prev => ({
        ...prev,
        projects: prev.projects.filter((_, i) => i !== index)
      }));
    }
  };

  const handleGenerate = async () => {
    setLoading(true);
    try {
      // Combine preset and custom instructions
      const finalStyle = customStyle.trim() 
        ? `${selectedStyle}. Custom Instructions: ${customStyle}`
        : selectedStyle;

      let html = await generatePortfolio(formData, finalStyle);
      // Cleanup any markdown code fences if Gemini adds them despite instructions
      html = html.replace(/```html/g, '').replace(/```/g, '').trim();
      setGeneratedHtml(html);
    } catch (err) {
      console.error(err);
      alert('Failed to generate portfolio. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = () => {
    const blob = new Blob([generatedHtml], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'portfolio.html';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(generatedHtml);
    alert("Code copied to clipboard!");
  };

  return (
    <div className="flex flex-col h-full bg-surface-base text-surface-text">
      
      {/* Header */}
      <div className="h-20 border-b border-surface-border flex items-center justify-between px-8 bg-white/80 backdrop-blur-md shrink-0">
        <div className="flex items-center gap-4">
          <div className="p-2.5 bg-purple-500/10 rounded-xl text-purple-500 border border-purple-500/20">
             <LayoutDashboard size={24} />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800 tracking-tight">Instant Portfolio Generator</h1>
            <p className="text-xs text-slate-500">AI-Architected Personal Websites</p>
          </div>
        </div>
      </div>

      {/* Main Content: Split Screen */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 gap-0 overflow-hidden">
        
        {/* LEFT PANEL: The Architect (Inputs) */}
        <div className="bg-white border-r border-surface-border p-8 flex flex-col relative overflow-y-auto">
          
          <div className="space-y-8 max-w-2xl mx-auto w-full">
            {/* 1. Identity */}
            <div className="space-y-4">
              <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-2">
                 <Monitor size={14} /> Identity
              </h3>
              <div className="grid grid-cols-2 gap-4">
                 <div>
                    <label className="text-xs text-slate-500 block mb-1">Full Name</label>
                    <input 
                      type="text" 
                      value={formData.fullName}
                      onChange={(e) => handleInputChange('fullName', e.target.value)}
                      placeholder="Jane Doe"
                      className="w-full bg-surface-base border border-surface-border rounded-xl p-3 text-sm focus:border-purple-500 focus:outline-none transition-colors"
                    />
                 </div>
                 <div>
                    <label className="text-xs text-slate-500 block mb-1">Professional Title</label>
                    <input 
                      type="text" 
                      value={formData.title}
                      onChange={(e) => handleInputChange('title', e.target.value)}
                      placeholder="Full Stack Engineer"
                      className="w-full bg-surface-base border border-surface-border rounded-xl p-3 text-sm focus:border-purple-500 focus:outline-none transition-colors"
                    />
                 </div>
              </div>
              <div>
                <label className="text-xs text-slate-500 block mb-1">About Me</label>
                <textarea 
                  value={formData.about}
                  onChange={(e) => handleInputChange('about', e.target.value)}
                  placeholder="Briefly describe your experience and passion..."
                  className="w-full bg-surface-base border border-surface-border rounded-xl p-3 text-sm focus:border-purple-500 focus:outline-none transition-colors h-24 resize-none"
                />
              </div>
              <div>
                <label className="text-xs text-slate-500 block mb-1">Skills (Comma Separated)</label>
                <input 
                  type="text" 
                  value={formData.skills}
                  onChange={(e) => handleInputChange('skills', e.target.value)}
                  placeholder="React, TypeScript, Node.js, AWS, Docker"
                  className="w-full bg-surface-base border border-surface-border rounded-xl p-3 text-sm focus:border-purple-500 focus:outline-none transition-colors"
                />
              </div>
            </div>

            <div className="w-full h-px bg-surface-border my-6"></div>

            {/* 2. Projects */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-2">
                   <Code size={14} /> Key Projects
                </h3>
                <button 
                  onClick={addProject}
                  className="text-xs flex items-center gap-1 text-purple-500 hover:text-purple-600 font-bold"
                >
                   <Plus size={12} /> Add Project
                </button>
              </div>
              
              <div className="space-y-4">
                {formData.projects.map((proj, idx) => (
                   <div key={idx} className="bg-surface-base p-5 rounded-2xl border border-surface-border relative group shadow-sm">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
                         <input 
                           type="text" 
                           placeholder="Project Title"
                           value={proj.title}
                           onChange={(e) => handleProjectChange(idx, 'title', e.target.value)}
                           className="bg-white border border-surface-border rounded-lg p-2.5 text-xs focus:border-purple-500 focus:outline-none"
                         />
                         <input 
                           type="text" 
                           placeholder="Link (Github/Live)"
                           value={proj.link}
                           onChange={(e) => handleProjectChange(idx, 'link', e.target.value)}
                           className="bg-white border border-surface-border rounded-lg p-2.5 text-xs focus:border-purple-500 focus:outline-none"
                         />
                      </div>
                      <textarea 
                         placeholder="Short Description"
                         value={proj.description}
                         onChange={(e) => handleProjectChange(idx, 'description', e.target.value)}
                         className="w-full bg-white border border-surface-border rounded-lg p-2.5 text-xs focus:border-purple-500 focus:outline-none h-16 resize-none"
                      />
                      {formData.projects.length > 1 && (
                        <button 
                          onClick={() => removeProject(idx)}
                          className="absolute -top-2 -right-2 p-1.5 bg-white rounded-full text-slate-400 hover:text-google-red border border-surface-border opacity-0 group-hover:opacity-100 transition-opacity shadow-sm"
                        >
                           <Trash2 size={14} />
                        </button>
                      )}
                   </div>
                ))}
              </div>
            </div>

            <div className="w-full h-px bg-surface-border my-6"></div>

            {/* 3. Style & Generate */}
            <div className="space-y-4">
               <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-2">
                 <Palette size={14} /> Design System
               </h3>
               
               <div className="grid grid-cols-3 gap-3">
                  {['Minimalist', 'Cyberpunk', 'Corporate'].map(style => (
                    <button
                      key={style}
                      onClick={() => setSelectedStyle(style)}
                      className={`py-3 px-2 rounded-xl border text-xs font-medium transition-all ${
                        selectedStyle === style 
                          ? 'bg-purple-50 border-purple-500 text-purple-700 shadow-sm' 
                          : 'bg-white border-surface-border text-slate-500 hover:bg-surface-highlight'
                      }`}
                    >
                      {style}
                    </button>
                  ))}
               </div>

               <div className="relative">
                 <div className="absolute top-4 left-4 text-slate-400">
                    <Sparkles size={14} />
                 </div>
                 <textarea 
                    value={customStyle}
                    onChange={(e) => setCustomStyle(e.target.value)}
                    placeholder="Custom Style Prompt: e.g. 'Glassmorphism with purple gradients' or paste a design link..."
                    className="w-full bg-surface-base border border-surface-border rounded-2xl pl-10 pr-4 py-3.5 text-xs text-slate-700 placeholder-slate-400 focus:border-purple-500 focus:outline-none transition-colors h-24 resize-none"
                 />
               </div>
               
               <button 
                 onClick={handleGenerate}
                 disabled={loading}
                 className="w-full py-4 mt-4 bg-gradient-to-r from-blue-500 via-purple-500 to-red-500 hover:opacity-90 text-white font-bold rounded-full shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
               >
                 {loading ? <Loader2 size={18} className="animate-spin" /> : <Play size={18} fill="currentColor" />}
                 {loading ? 'Architecting Website...' : 'Generate Website'}
               </button>
            </div>
            
          </div>
        </div>

        {/* RIGHT PANEL: Live Preview */}
        <div className="bg-surface-base flex flex-col relative overflow-hidden">
           {/* Preview Toolbar */}
           <div className="h-12 bg-white border-b border-surface-border flex items-center justify-between px-4">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                 <Globe size={14} />
                 <span>localhost:3000/preview</span>
              </div>
              <div className="flex items-center gap-2">
                 <button 
                   onClick={handleCopy}
                   disabled={!generatedHtml}
                   className="p-2 text-slate-400 hover:text-slate-700 hover:bg-surface-highlight rounded-full transition-colors disabled:opacity-30"
                   title="Copy Code"
                 >
                    <Copy size={16} />
                 </button>
                 <button 
                   onClick={handleDownload}
                   disabled={!generatedHtml}
                   className="flex items-center gap-2 px-4 py-1.5 bg-surface-highlight hover:bg-white text-slate-600 rounded-full text-xs font-medium transition-colors disabled:opacity-30 border border-surface-border"
                 >
                    <Download size={14} />
                    Download .html
                 </button>
              </div>
           </div>

           {/* Iframe Container */}
           <div className="flex-1 bg-white relative">
              {generatedHtml ? (
                 <iframe 
                   srcDoc={generatedHtml}
                   className="w-full h-full border-none"
                   title="Portfolio Preview"
                 />
              ) : (
                 <div className="absolute inset-0 bg-surface-highlight flex flex-col items-center justify-center text-slate-400">
                    <LayoutDashboard size={48} className="opacity-20 mb-4" />
                    <p className="text-lg font-medium">Preview Canvas</p>
                    <p className="text-sm opacity-60 max-w-xs text-center mt-2">
                       Fill out the details on the left and hit generate to see your site come to life.
                    </p>
                 </div>
              )}
              
              {/* Loading Overlay */}
              {loading && (
                 <div className="absolute inset-0 bg-white/80 backdrop-blur-sm flex flex-col items-center justify-center z-10">
                    <Loader2 size={48} className="text-purple-500 animate-spin mb-4" />
                    <h3 className="text-xl font-bold text-slate-800">Generating Code...</h3>
                    <p className="text-slate-500 text-sm mt-2">Writing HTML & Tailwind CSS</p>
                 </div>
              )}
           </div>
        </div>
      </div>
    </div>
  );
};

export default PortfolioBuilder;