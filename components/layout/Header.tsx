
import React from 'react';
import { SidebarType } from '../../types';

interface HeaderProps {
    showBackButton: boolean;
    onBack: () => void;
    dryRun: boolean;
    killSwitch: boolean;
    onToggleSidebar: (type: SidebarType) => void;
    onToggleKillSwitch: () => void;
}

const Header: React.FC<HeaderProps> = ({ showBackButton, onBack, dryRun, killSwitch, onToggleSidebar, onToggleKillSwitch }) => {
    return (
        <header className="sticky top-0 z-50 px-4 sm:px-8 py-4 bg-black/80 backdrop-blur-lg border-b border-purple-500/30 flex flex-col md:flex-row justify-between items-center gap-4 shadow-2xl shadow-black">
            <div className="flex items-center gap-4 flex-wrap">
                {showBackButton && <button className="btn" onClick={onBack}>← Back</button>}
                <div className="text-2xl font-black tracking-widest bg-gradient-to-r from-purple-500 via-pink-500 to-cyan-500 text-transparent bg-clip-text" style={{ textShadow: '0 0 30px rgba(168, 85, 247, 0.5)' }}>ASTRILOGUE</div>
                {dryRun && <span className="badge-yellow">DRY RUN MODE</span>}
                {killSwitch && <span className="badge-red">KILL SWITCH ACTIVE</span>}
            </div>
            <div className="flex gap-3 flex-wrap">
                <button className="btn" onClick={() => onToggleSidebar('history')}>📚 History</button>
                <button className={`btn ${killSwitch ? 'animate-pulse border-red-500/50 bg-red-500/20 text-red-400' : ''}`} style={killSwitch ? { animationName: 'pulse' } : {}} onClick={onToggleKillSwitch}>
                    {killSwitch ? '🔴 KILL' : '🛡️ Guard'}
                </button>
                <button className="btn" onClick={() => onToggleSidebar('settings')}>⚙️ Settings</button>
            </div>
            <style>{`
                .btn {
                    padding: 0.5rem 1rem;
                    border: 1px solid rgba(168, 85, 247, 0.5);
                    background: rgba(168, 85, 247, 0.1);
                    color: #a855f7;
                    border-radius: 0.5rem;
                    cursor: pointer;
                    transition: all 0.3s;
                    font-size: 0.875rem;
                    font-weight: 600;
                    text-transform: uppercase;
                    letter-spacing: 0.05em;
                }
                .btn:hover:not(:disabled) {
                    background: rgba(168, 85, 247, 0.2);
                    border-color: #a855f7;
                    transform: translateY(-2px);
                    box-shadow: 0 4px 15px rgba(168, 85, 247, 0.4);
                }
                .btn:disabled {
                    opacity: 0.5;
                    cursor: not-allowed;
                }
                .badge-yellow {
                    padding: 0.25rem 0.75rem;
                    background: rgba(234, 179, 8, 0.2);
                    border: 1px solid rgba(234, 179, 8, 0.5);
                    border-radius: 1rem;
                    color: #eab308;
                    font-size: 0.75rem;
                    font-weight: 600;
                }
                .badge-red {
                    padding: 0.25rem 0.75rem;
                    background: rgba(239, 68, 68, 0.2);
                    border: 1px solid rgba(239, 68, 68, 0.5);
                    border-radius: 1rem;
                    color: #ef4444;
                    font-size: 0.75rem;
                    font-weight: 600;
                }
            `}</style>
        </header>
    );
};

export default Header;
