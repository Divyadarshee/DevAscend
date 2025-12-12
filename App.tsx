import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import AlgoCoach from './components/AlgoCoach';
import InterviewLab from './components/InterviewLab';
import ResumeOps from './components/ResumeOps';
import TerminalHelp from './components/TerminalHelp';
import Settings from './components/Settings';
import PortfolioBuilder from './components/PortfolioBuilder';
import { AppView } from './types';
import { ChevronRight, Home } from 'lucide-react';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<AppView>(AppView.DASHBOARD);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [selectedAlgoTopic, setSelectedAlgoTopic] = useState<string>('Two Sum');

  const renderContent = () => {
    switch (activeTab) {
      case AppView.ALGO_COACH:
        return <AlgoCoach initialTopic={selectedAlgoTopic} />;
      case AppView.INTERVIEW_LAB:
        return <InterviewLab />;
      case AppView.RESUME_OPS:
        return <ResumeOps />;
      case AppView.TERMINAL:
        return <TerminalHelp />;
      case AppView.PORTFOLIO:
        return <PortfolioBuilder />;
      case AppView.SETTINGS:
        return <Settings />;
      default:
        return <Dashboard setTab={setActiveTab} setAlgoTopic={setSelectedAlgoTopic} />;
    }
  };

  return (
    <div className="flex min-h-screen bg-surface-base text-surface-text font-sans selection:bg-google-blue/30 selection:text-google-blue">
      <Sidebar 
        activeTab={activeTab} 
        onTabChange={setActiveTab} 
        collapsed={sidebarCollapsed}
        setCollapsed={setSidebarCollapsed}
      />
      
      <main 
        className={`flex-1 flex flex-col h-screen overflow-hidden transition-all duration-300 ease-in-out ${
          sidebarCollapsed ? 'ml-[72px]' : 'ml-[260px]'
        }`}
      >
        {/* Top Bar */}
        <header className="h-16 border-b border-surface-border bg-surface-card/90 backdrop-blur-md flex items-center justify-between px-8 z-40 sticky top-0 shrink-0 relative">
          {/* Google Brand Line */}
          <div className="absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-google-blue via-google-red via-google-yellow to-google-green"></div>
          
          <div className="flex items-center gap-2 text-sm text-surface-muted">
            <Home size={14} className="hover:text-google-blue cursor-pointer transition-colors" onClick={() => setActiveTab(AppView.DASHBOARD)} />
            <ChevronRight size={14} />
            <span className="text-surface-text font-medium capitalize">
              {activeTab.toLowerCase().replace('_', ' ')}
            </span>
          </div>

          <div className="flex items-center gap-3">
             <div className="flex items-center gap-2 px-3 py-1 bg-surface-base border border-surface-border rounded-full shadow-sm">
               <div className="w-2 h-2 rounded-full bg-google-green animate-pulse"></div>
               <span className="text-xs font-bold text-slate-600">System Online</span>
             </div>
          </div>
        </header>

        {/* Dynamic Content Area */}
        <div className="flex-1 overflow-hidden relative">
           {renderContent()}
        </div>
      </main>
    </div>
  );
};

export default App;