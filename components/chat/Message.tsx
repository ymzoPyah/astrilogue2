
import React from 'react';
import { Message as MessageType, Character } from '../../types';

interface MessageProps {
    message: MessageType;
    allCharacters: Character[];
}

const Message: React.FC<MessageProps> = ({ message, allCharacters }) => {
    const character = allCharacters.find(c => c.id === message.characterId);
    
    const isUser = message.role === 'user';
    const isSystem = message.role === 'system';
    
    const avatar = isUser ? '👤' : isSystem ? '🎬' : (character?.avatar || '🤖');
    const senderName = isUser ? 'You' : isSystem ? 'System' : (character?.name || 'Unknown');
    const color = isUser ? '#06b6d4' : isSystem ? '#eab308' : (character?.color || '#9ca3af');

    const containerClasses = `flex gap-4 p-6 rounded-2xl animate-[slideIn_0.3s_ease-out]`;
    const themeClasses = 
        isUser ? 'bg-cyan-500/10 border border-cyan-500/30' : 
        isSystem ? 'bg-yellow-500/10 border border-yellow-500/30 italic' : 
        'bg-white/5 border border-white/10';
        
    return (
        <div className={`${containerClasses} ${themeClasses}`} style={{ animationName: 'slideIn' }}>
            <div 
                className="text-4xl flex-shrink-0 w-12 h-12 flex items-center justify-center filter" 
                style={{ '--char-color': color, filter: `drop-shadow(0 0 10px var(--char-color))` } as React.CSSProperties}
            >
                {avatar}
            </div>
            <div className="flex-1 min-w-0">
                <div className="font-bold text-lg mb-2" style={{ color }}>{senderName}</div>
                <p className="leading-relaxed text-gray-200 whitespace-pre-wrap break-words">{message.content}</p>
                <div className="text-xs text-gray-500 mt-2">{new Date(message.timestamp).toLocaleTimeString()}</div>
            </div>
        </div>
    );
};

export default Message;
