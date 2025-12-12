import React from 'react';
import { 
  BrainCircuit, 
  Mic, 
  FileScan, 
  TerminalSquare, 
  LayoutDashboard, 
  Settings,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { AppView, NavItem } from '../types';

interface SidebarProps {
  activeTab: AppView;
  onTabChange: (tab: AppView) => void;
  collapsed: boolean;
  setCollapsed: (v: boolean) => void;
}

const navItems: NavItem[] = [
  { id: AppView.ALGO_COACH, label: 'Algo Coach', icon: <BrainCircuit size={20} /> },
  { id: AppView.INTERVIEW_LAB, label: 'Interview Lab', icon: <Mic size={20} /> },
  { id: AppView.RESUME_OPS, label: 'Resume Ops', icon: <FileScan size={20} /> },
  { id: AppView.TERMINAL, label: 'Terminal', icon: <TerminalSquare size={20} /> },
  { id: AppView.PORTFOLIO, label: 'Portfolio', icon: <LayoutDashboard size={20} /> },
];

const Sidebar: React.FC<SidebarProps> = ({ activeTab, onTabChange, collapsed, setCollapsed }) => {
  return (
    <aside 
      className={`fixed left-0 top-0 h-screen flex flex-col bg-surface-card border-r border-surface-border z-50 transition-all duration-300 ease-in-out shadow-sm ${
        collapsed ? 'w-[72px]' : 'w-[260px]'
      }`}
    >
      <div className="p-5 flex items-center justify-between h-20">
        <div 
          className="flex items-center gap-3 cursor-pointer overflow-hidden group" 
          onClick={() => onTabChange(AppView.DASHBOARD)}
        >
          {/* App Icon */}
          <img 
            src="https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&q=80&w=64&h=64" 
            alt="DevAscend Logo" 
            className="w-10 h-10 rounded-xl object-cover shadow-sm border border-surface-border flex-shrink-0"
          />
          
          <span className={`text-xl font-bold tracking-tight text-slate-700 whitespace-nowrap transition-opacity duration-300 ${collapsed ? 'opacity-0 w-0' : 'opacity-100'}`}>
            Dev<span className="text-google-blue">Ascend</span>
          </span>
        </div>
      </div>

      <nav className="flex-1 px-4 space-y-2 mt-4">
        {navItems.map((item) => {
            // Determine border color for active state based on tab
            let activeColorClass = 'text-google-blue bg-google-blue/10';
            if (activeTab === item.id) {
               if (item.id === AppView.INTERVIEW_LAB) activeColorClass = 'text-google-red bg-google-red/10';
               if (item.id === AppView.RESUME_OPS) activeColorClass = 'text-google-yellow bg-google-yellow/10';
               if (item.id === AppView.TERMINAL) activeColorClass = 'text-google-green bg-google-green/10';
               if (item.id === AppView.PORTFOLIO) activeColorClass = 'text-purple-600 bg-purple-100';
            }

            return (
              <button
                key={item.id}
                onClick={() => onTabChange(item.id)}
                title={collapsed ? item.label : undefined}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-r-full rounded-l-lg text-sm font-semibold transition-all duration-200 overflow-hidden border-l-[3px] ${
                  activeTab === item.id 
                    ? `${activeColorClass} border-current` 
                    : 'text-surface-muted border-transparent hover:text-slate-800 hover:bg-surface-highlight'
                } ${collapsed ? 'justify-center px-0' : 'justify-start'}`}
              >
                <div className="flex-shrink-0">{item.icon}</div>
                <span className={`whitespace-nowrap transition-all duration-300 ${collapsed ? 'opacity-0 w-0 hidden' : 'opacity-100 block'}`}>
                  {item.label}
                </span>
              </button>
            )
        })}
      </nav>

      <div className="p-4 border-t border-surface-border space-y-2">
         <button
          onClick={() => setCollapsed(!collapsed)}
          className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200 hover:bg-surface-highlight text-surface-muted ${collapsed ? 'justify-center px-0' : 'justify-between'}`}
        >
          <span className={`transition-opacity duration-300 ${collapsed ? 'opacity-0 w-0 hidden' : 'opacity-100 block'}`}>Collapse</span>
          {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
        </button>

        <button
          onClick={() => onTabChange(AppView.SETTINGS)}
          className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200 overflow-hidden ${
            activeTab === AppView.SETTINGS
              ? 'bg-surface-highlight text-slate-800'
              : 'text-surface-muted hover:text-slate-800 hover:bg-surface-highlight'
          } ${collapsed ? 'justify-center px-0' : 'justify-start'}`}
        >
          <div className="flex-shrink-0"><Settings size={20} /></div>
          <span className={`whitespace-nowrap transition-all duration-300 ${collapsed ? 'opacity-0 w-0 hidden' : 'opacity-100 block'}`}>
            Settings
          </span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;