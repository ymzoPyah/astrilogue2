
import React from 'react';
import { Usage, Limits } from '../../types';
import ProgressBar from '../ui/ProgressBar';

interface SettingsPanelProps {
    apiKey: string;
    setApiKey: (key: string) => void;
    usage: Usage;
    limits: Limits;
    setLimits: React.Dispatch<React.SetStateAction<Limits>>;
    dryRun: boolean;
    setDryRun: (dryRun: boolean) => void;
    killSwitch: boolean;
    setKillSwitch: (killSwitch: boolean) => void;
    resetUsage: () => void;
}

const SettingsPanel: React.FC<SettingsPanelProps> = ({ apiKey, setApiKey, usage, limits, setLimits, dryRun, setDryRun, killSwitch, setKillSwitch, resetUsage }) => {
    
    const updateLimit = (field: keyof Limits, value: number) => {
        if (!isNaN(value) && value >= 0) {
            setLimits(prev => ({ ...prev, [field]: value }));
        }
    };
    
    return (
        <div>
            <h2 className="modal-title">⚙️ Settings & Guard</h2>
            
            <Section title="API Configuration">
                <div className="form-group">
                    <label className="label">Gemini API Key</label>
                    <input type="password" className="input" value={apiKey} onChange={(e) => setApiKey(e.target.value)} placeholder="Enter your Gemini API key..." />
                    <div className="text-xs text-gray-500 mt-2">
                        Get your key at <a href="https://makersuite.google.com/app/apikey" target="_blank" rel="noopener noreferrer" className="text-purple-400 hover:underline">Google AI Studio</a>
                    </div>
                </div>
            </Section>
            
            <Section title="Usage Monitor">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <StatCard label="Spend" value={`$${usage.cost.toFixed(4)}`} limit={`$${limits.maxCost.toFixed(2)}`} percent={(usage.cost / limits.maxCost) * 100} />
                    <StatCard label="Tokens" value={usage.tokens.toLocaleString()} limit={limits.maxTokens.toLocaleString()} percent={(usage.tokens / limits.maxTokens) * 100} />
                    <StatCard label="Requests" value={usage.requests.toString()} limit={limits.maxRequests.toString()} percent={(usage.requests / limits.maxRequests) * 100} />
                </div>
                <button className="btn-secondary w-full mt-4" onClick={resetUsage}>Reset Usage Statistics</button>
            </Section>
            
            <Section title="Budget Limits">
                <div className="form-group">
                    <label className="label">Max Spend ($)</label>
                    <input type="number" className="input" value={limits.maxCost} step="0.01" min="0" onChange={(e) => updateLimit('maxCost', parseFloat(e.target.value))} />
                </div>
                <div className="form-group">
                    <label className="label">Max Tokens</label>
                    <input type="number" className="input" value={limits.maxTokens} step="1000" min="0" onChange={(e) => updateLimit('maxTokens', parseInt(e.target.value))} />
                </div>
                <div className="form-group">
                    <label className="label">Max Requests</label>
                    <input type="number" className="input" value={limits.maxRequests} step="10" min="0" onChange={(e) => updateLimit('maxRequests', parseInt(e.target.value))} />
                </div>
            </Section>

            <Section title="Safety Controls">
                <button className={`btn-secondary w-full mb-2 ${dryRun ? 'bg-purple-500/30 border-purple-400' : ''}`} onClick={() => setDryRun(!dryRun)}>
                    {dryRun ? '✓ Dry Run Active' : 'Enable Dry Run Mode'}
                </button>
                <p className="text-xs text-gray-500 mb-4">Dry Run simulates API calls without spending money.</p>
                <button className={`btn-secondary w-full ${killSwitch ? 'bg-red-500/30 border-red-400' : ''}`} onClick={() => setKillSwitch(!killSwitch)}>
                    {killSwitch ? '🔴 Deactivate Kill Switch' : '🛡️ Activate Kill Switch'}
                </button>
                <p className="text-xs text-gray-500 mt-2">Kill Switch blocks all API requests.</p>
            </Section>

            <style>{`
                .modal-title { font-size: 1.75rem; font-weight: 700; margin-bottom: 1.5rem; color: #a855f7; }
                .section-title { font-size: 1.1rem; font-weight: 600; margin-bottom: 1rem; color: #ec4899; }
                .form-group { margin-bottom: 1.5rem; }
                .label { display: block; margin-bottom: 0.5rem; font-size: 0.875rem; font-weight: 600; color: #9ca3af; text-transform: uppercase; letter-spacing: 0.05em; }
                .input { width: 100%; padding: 0.75rem 1rem; background: rgba(255, 255, 255, 0.05); border: 1px solid rgba(168, 85, 247, 0.3); border-radius: 0.5rem; color: white; font-size: 0.9375rem; transition: all 0.3s; }
                .input:focus { outline: none; border-color: #a855f7; box-shadow: 0 0 0 3px rgba(168, 85, 247, 0.1); }
                .btn-secondary { padding: 0.5rem 1rem; border: 1px solid rgba(168, 85, 247, 0.5); background: rgba(168, 85, 247, 0.1); color: #a855f7; border-radius: 0.5rem; cursor: pointer; transition: all 0.3s; font-weight: 600; }
                .btn-secondary:hover { background: rgba(168, 85, 247, 0.2); }
            `}</style>
        </div>
    );
};

const Section: React.FC<{title: string, children: React.ReactNode}> = ({title, children}) => (
    <div className="mb-8">
        <h3 className="section-title">{title}</h3>
        {children}
    </div>
);

const StatCard: React.FC<{label: string, value: string, limit: string, percent: number}> = ({label, value, limit, percent}) => (
    <div className="p-4 bg-purple-900/10 border border-purple-500/20 rounded-lg">
        <div className="text-xs text-gray-400 uppercase tracking-wider mb-2">{label}</div>
        <div className="text-xl font-bold text-purple-400">{value}</div>
        <div className="text-xs text-gray-500">/ {limit}</div>
        <ProgressBar percent={percent} />
    </div>
);

export default SettingsPanel;
