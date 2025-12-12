import React from 'react';
import { Activity, Award, ShieldCheck, Rocket, BrainCircuit, Mic, FileScan, TerminalSquare, LayoutDashboard } from 'lucide-react';
import { AppView } from '../types';
import { ALGO_TOPICS } from './AlgoCoach';

interface DashboardProps {
  setTab: (tab: AppView) => void;
  setAlgoTopic: (topic: string) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ setTab, setAlgoTopic }) => {
  // Rotate Daily Challenge based on day of year
  const dayOfYear = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000);
  const challengeTopic = ALGO_TOPICS[dayOfYear % ALGO_TOPICS.length];

  const handleStartChallenge = () => {
    setAlgoTopic(challengeTopic);
    setTab(AppView.ALGO_COACH);
  };
  
  const modules = [
    {
       id: AppView.ALGO_COACH,
       title: "Algo Coach",
       desc: "Master algorithms with AI-guided visualization, code analysis, and complexity breakdowns.",
       icon: <BrainCircuit size={20} className="text-google-blue" />,
       borderColor: 'border-t-google-blue',
       bgIcon: 'bg-blue-50'
    },
    {
       id: AppView.INTERVIEW_LAB,
       title: "Interview Lab",
       desc: "Practice behavioral and technical interviews with real-time audio/video feedback.",
       icon: <Mic size={20} className="text-google-red" />,
       borderColor: 'border-t-google-red',
       bgIcon: 'bg-red-50'
    },
    {
       id: AppView.RESUME_OPS,
       title: "Resume Ops",
       desc: "Optimize your resume for ATS systems with AI-powered scoring and keyword analysis.",
       icon: <FileScan size={20} className="text-google-yellow" />,
       borderColor: 'border-t-google-yellow',
       bgIcon: 'bg-yellow-50'
    },
    {
       id: AppView.TERMINAL,
       title: "Terminal Command",
       desc: "Natural language to CLI commands, error debugging, and shell mastery.",
       icon: <TerminalSquare size={20} className="text-google-green" />,
       borderColor: 'border-t-google-green',
       bgIcon: 'bg-green-50'
    },
    {
       id: AppView.PORTFOLIO,
       title: "Portfolio Builder",
       desc: "Generate professional, responsive portfolio websites instantly with AI architecture.",
       icon: <LayoutDashboard size={20} className="text-purple-600" />,
       borderColor: 'border-t-purple-600',
       bgIcon: 'bg-purple-50'
    }
  ];

  return (
    <div className="space-y-8 p-8 max-w-7xl mx-auto h-full overflow-y-auto">
      {/* Header Section */}
      <div className="flex items-center gap-5 mb-8">
         <div className="p-4 bg-white rounded-2xl text-google-blue border border-surface-border shadow-card relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-google-blue via-google-red to-google-yellow"></div>
            <Rocket size={32} />
         </div>
         <div>
            <h1 className="text-3xl font-bold text-slate-800 tracking-tight">Welcome to Mission Control</h1>
            <p className="text-slate-500 mt-2 text-lg max-w-2xl leading-relaxed">
              Your central command center for engineering excellence. Access AI-powered tools to master algorithms, perfect your interview presence, optimize your resume, and build your digital brand.
            </p>
         </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Daily Challenge Card */}
        <div 
          onClick={handleStartChallenge}
          className="group relative overflow-hidden p-8 rounded-[1.5rem] bg-white border border-surface-border hover:border-google-blue/30 transition-all cursor-pointer shadow-card hover:shadow-card-hover h-72 flex flex-col justify-between border-t-[6px] border-t-google-blue"
        >
          <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-10 transition-opacity transform group-hover:scale-110 duration-500">
            <Award size={140} className="text-google-blue" />
          </div>
          
          <div>
            <div className="flex items-center gap-2 mb-4">
               <span className="px-3 py-1 rounded-full bg-google-blue/10 text-google-blue text-xs font-bold uppercase tracking-wider">Daily Challenge</span>
            </div>
            <h3 className="text-3xl font-bold text-slate-800 mb-2 line-clamp-2 leading-tight">{challengeTopic}</h3>
            <p className="text-slate-500 text-sm">Blind 75 & Beyond • Top Interview Question</p>
          </div>

          <div className="mt-4 flex items-center gap-2 text-sm font-bold text-google-blue">
            <span className="px-5 py-2.5 rounded-full bg-google-blue text-white shadow-md group-hover:shadow-lg transition-all flex items-center gap-2">
               Start Practice <span className="group-hover:translate-x-1 transition-transform">&rarr;</span>
            </span>
          </div>
        </div>

        {/* System Status Card */}
        <div 
          onClick={() => setTab(AppView.SETTINGS)}
          className="p-8 rounded-[1.5rem] bg-white border border-surface-border h-72 flex flex-col cursor-pointer shadow-card hover:shadow-card-hover transition-all border-t-[6px] border-t-google-green"
        >
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-slate-500 font-bold text-sm uppercase tracking-wider">System Status</h3>
            <div className="p-2 bg-google-green/10 rounded-xl text-google-green">
               <ShieldCheck size={20} />
            </div>
          </div>
          
          <div className="flex-1 flex flex-col justify-end">
             <div className="flex items-center gap-3 mb-4">
                <div className="relative">
                   <div className="w-4 h-4 rounded-full bg-google-green"></div>
                   <div className="absolute inset-0 rounded-full bg-google-green animate-ping opacity-75"></div>
                </div>
                <span className="font-bold text-xl text-google-green">
                    System Online
                </span>
             </div>
             <div className="space-y-3">
                <div className="flex items-center justify-between text-xs text-slate-500 font-mono bg-surface-base p-2 rounded-lg border border-surface-border">
                   <span>Gemini 2.5 Flash</span>
                   <span className="text-google-green font-bold">Ready</span>
                </div>
                <div className="flex items-center justify-between text-xs text-slate-500 font-mono bg-surface-base p-2 rounded-lg border border-surface-border">
                   <span>Gemini 3.0 Pro</span>
                   <span className="text-google-green font-bold">Ready</span>
                </div>
             </div>
          </div>
        </div>
      </div>
      
      {/* Features Grid */}
      <div className="pt-8">
        <h3 className="text-slate-800 font-bold text-lg mb-6 flex items-center gap-2">
            <Activity size={20} className="text-google-blue" /> Platform Modules
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-5">
            {modules.map((mod) => (
                <div 
                    key={mod.id}
                    onClick={() => setTab(mod.id)}
                    className={`bg-white border border-surface-border p-6 rounded-[1.5rem] hover:-translate-y-1 transition-all cursor-pointer group flex flex-col h-full shadow-card hover:shadow-card-hover border-t-[5px] ${mod.borderColor}`}
                >
                    <div className="flex items-center justify-between mb-4">
                        <div className={`p-3 rounded-2xl border border-surface-border transition-colors ${mod.bgIcon}`}>
                            {mod.icon}
                        </div>
                    </div>
                    <h4 className="text-slate-800 font-bold text-sm mb-3">{mod.title}</h4>
                    <p className="text-slate-500 text-xs leading-relaxed flex-1">
                        {mod.desc}
                    </p>
                </div>
            ))}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;