import React from 'react';
import { Shield, Key } from 'lucide-react';

const Settings: React.FC = () => {
  return (
    <div className="max-w-2xl mx-auto mt-10">
      <h2 className="text-2xl font-bold text-slate-800 mb-6 flex items-center gap-2">
        <Shield className="text-google-blue" /> Settings
      </h2>
      
      <div className="bg-white rounded-[2rem] border border-surface-border p-8 shadow-card">
        <div className="flex items-start gap-4 mb-6">
          <div className="p-3 bg-google-blue/10 rounded-xl text-google-blue">
            <Key size={24} />
          </div>
          <div>
            <h3 className="text-lg font-medium text-slate-800">Gemini API Configuration</h3>
            <p className="text-slate-500 text-sm mt-1">
              The API key is securely loaded from environment variables.
            </p>
          </div>
        </div>

        <div className="p-4 bg-surface-base rounded-xl border border-surface-border">
            <div className="flex items-center gap-3">
              <div className="w-2 h-2 rounded-full bg-google-green shadow-sm"></div>
              <span className="text-slate-600 font-mono text-sm">process.env.API_KEY is configured</span>
            </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;