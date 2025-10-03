
import React from 'react';
import { Session } from '../../types';

interface HistoryPanelProps {
    sessions: Session[];
    activeSessionId: string | null;
    onLoadSession: (sessionId: string) => void;
    onDeleteSession: (sessionId: string) => void;
}

const HistoryPanel: React.FC<HistoryPanelProps> = ({ sessions, activeSessionId, onLoadSession, onDeleteSession }) => {
    
    const getModeIcon = (mode: '1on1' | 'group') => {
        switch (mode) {
            case 'group': return '🎭 Group';
            case '1on1':
            default: return '💬 1-on-1';
        }
    }

    return (
        <div>
            <h2 className="text-2xl font-bold mb-6 text-purple-400">📚 Conversation History</h2>
            {sessions.length === 0 ? (
                <div className="text-center text-gray-500 py-16">
                    <div className="text-5xl mb-4">📭</div>
                    <div>No conversations yet</div>
                    <div className="text-sm mt-2">Start chatting to create history!</div>
                </div>
            ) : (
                <div className="space-y-4">
                    {sessions.map(session => (
                        <div 
                            key={session.id}
                            className={`p-5 bg-white/5 border border-white/10 rounded-lg cursor-pointer transition-all duration-300 hover:bg-purple-500/10 hover:border-purple-500/30 hover:-translate-x-1 ${session.id === activeSessionId ? 'bg-purple-500/20 border-purple-500' : ''}`}
                            onClick={() => onLoadSession(session.id)}
                        >
                            <div className="font-bold text-purple-400 mb-2 truncate">{session.name}</div>
                            <div className="text-xs text-gray-400 flex flex-wrap gap-x-4 gap-y-1">
                                <span>{getModeIcon(session.mode)}</span>
                                <span>{session.messages.length} messages</span>
                                <span>{new Date(session.updatedAt).toLocaleDateString()}</span>
                            </div>
                            <button 
                                className="mt-3 px-2 py-1 text-xs bg-red-500/20 text-red-400 border border-red-500/30 rounded hover:bg-red-500/40"
                                onClick={(e) => { e.stopPropagation(); onDeleteSession(session.id); }}
                            >
                                🗑️ Delete
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default HistoryPanel;