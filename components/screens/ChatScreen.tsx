
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Session, Character } from '../../types';
import Message from '../chat/Message';
import { Spinner } from '../ui/Spinner';
import DirectorsNoteModal from '../modals/DirectorsNoteModal';
import { useSpeechRecognition } from '../../hooks/useSpeechRecognition';
import { ttsService } from '../../services/ttsService';

interface ChatScreenProps {
    session: Session;
    allCharacters: Character[];
    isGenerating: boolean;
    onSendMessage: (content: string, isDirectorsNote?: boolean) => void;
    onContinue: () => void;
}

const ChatScreen: React.FC<ChatScreenProps> = ({ session, allCharacters, isGenerating, onSendMessage, onContinue }) => {
    const [messageInput, setMessageInput] = useState('');
    const [mutedCharacters, setMutedCharacters] = useState<string[]>([]);
    const [isNoteModalOpen, setNoteModalOpen] = useState(false);
    const [speakingCharacterId, setSpeakingCharacterId] = useState<string | null>(null);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const characters = allCharacters.filter(c => session.characterIds.includes(c.id));

    const {
        isListening,
        transcript,
        startListening,
        stopListening,
        error: speechError,
        isSupported: speechIsSupported
    } = useSpeechRecognition();
    
    useEffect(() => {
        // When a new message from a character arrives, speak it.
        const lastMessage = session.messages[session.messages.length - 1];
        if (lastMessage && lastMessage.role === 'assistant' && lastMessage.characterId) {
            ttsService.speak(
                lastMessage.content,
                lastMessage.characterId,
                () => setSpeakingCharacterId(lastMessage.characterId!),
                () => setSpeakingCharacterId(null)
            );
        }
    }, [session.messages]);
    
    useEffect(() => {
        // Update text input with live transcript from microphone
        setMessageInput(transcript);
    }, [transcript]);

    const handleSend = useCallback(() => {
        const content = messageInput.trim();
        if (content) {
            onSendMessage(content);
            setMessageInput('');
        }
    }, [messageInput, onSendMessage]);
    
    const handleSendDirectorsNote = (note: string) => {
        onSendMessage(note, true);
        setNoteModalOpen(false);
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };
    
    const handleMicPress = () => {
        if (!speechIsSupported) {
            alert("Speech recognition is not supported in your browser.");
            return;
        }
        ttsService.stop(); // Stop any character speaking
        startListening();
    };

    const handleMicRelease = () => {
        stopListening();
        // The final transcript will be in messageInput, send it
        setTimeout(() => {
            // Use a timeout to allow the final transcript to settle
            const finalTranscript = (document.getElementById('message-input') as HTMLTextAreaElement)?.value;
            if (finalTranscript && finalTranscript.trim()) {
                onSendMessage(finalTranscript.trim());
                setMessageInput('');
            }
        }, 300);
    };
    
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [session.messages, speakingCharacterId]);

    const toggleMute = (id: string) => {
        setMutedCharacters(prev => prev.includes(id) ? prev.filter(charId => charId !== id) : [...prev, id]);
    };

    return (
        <div className="max-w-4xl mx-auto flex flex-col h-[calc(100vh-12rem)] bg-black/30 rounded-3xl border border-purple-500/30 overflow-hidden shadow-2xl shadow-black">
            <header className="p-6 bg-purple-900/20 border-b border-purple-500/30 flex justify-between items-center">
                <div className="flex flex-wrap items-center gap-4">
                    <span className="text-sm font-semibold text-gray-400">PARTICIPANTS:</span>
                    {characters.map(char => (
                        <div key={char.id} onClick={() => session.mode === 'group' && toggleMute(char.id)} title={session.mode === 'group' ? (mutedCharacters.includes(char.id) ? 'Click to unmute' : 'Click to mute') : char.title}
                             className={`px-4 py-2 bg-purple-900/20 border rounded-full flex items-center gap-2 text-sm transition-all duration-300 ${session.mode === 'group' ? 'cursor-pointer' : ''} ${mutedCharacters.includes(char.id) ? 'opacity-40 line-through' : ''} ${speakingCharacterId === char.id ? 'border-cyan-400 scale-110 shadow-lg shadow-cyan-500/30' : 'border-purple-500/30'}`}>
                            {speakingCharacterId === char.id && <span className="text-cyan-400 animate-pulse">🔊</span>}
                            <span>{char.avatar}</span>
                            <span>{char.name}</span>
                            {mutedCharacters.includes(char.id) && <span>🔇</span>}
                        </div>
                    ))}
                </div>
                {session.mode === 'group' && (
                    <button className="btn-secondary" onClick={onContinue} disabled={isGenerating}>
                        ▶️ Continue
                    </button>
                )}
            </header>

            <div className="flex-1 overflow-y-auto p-8 space-y-6">
                {session.messages.length === 0 ? (
                    <div className="text-center text-gray-500 pt-16">
                        <div className="text-5xl mb-4">💭</div>
                        <div>Start the conversation by typing or holding the mic button.</div>
                    </div>
                ) : (
                    session.messages.map(msg => <Message key={msg.id} message={msg} allCharacters={allCharacters} />)
                )}
                {isGenerating && (
                    <div className="flex gap-4 p-6 bg-white/5 rounded-2xl animate-[slideIn_0.3s_ease-out]" style={{animationName: 'slideIn'}}>
                         <div className="text-4xl">🎬</div>
                        <div className="flex-1">
                            <div className="font-bold mb-2 text-purple-400">{session.mode === 'group' ? 'Scene Director' : 'Thinking'}</div>
                            <div className="flex items-center gap-2 text-gray-300">
                                <Spinner />
                                <span>Generating response...</span>
                            </div>
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            <footer className="p-6 bg-black/50 border-t border-purple-500/30">
                <div className="flex gap-4 items-start">
                    <textarea
                        id="message-input"
                        value={messageInput}
                        onChange={(e) => setMessageInput(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder={isListening ? 'Listening...' : 'Type or hold 🎙️ to speak...'}
                        rows={2}
                        disabled={isGenerating}
                        className="flex-1 p-4 bg-white/5 border-2 border-purple-500/30 rounded-xl text-white resize-none focus:outline-none focus:border-purple-500 focus:bg-white/10 transition"
                    />
                     <button
                        onMouseDown={handleMicPress}
                        onMouseUp={handleMicRelease}
                        onTouchStart={handleMicPress}
                        onTouchEnd={handleMicRelease}
                        disabled={isGenerating || !speechIsSupported}
                        title={speechIsSupported ? "Hold to Speak" : "Speech not supported"}
                        className={`p-4 rounded-xl transition-colors ${isListening ? 'bg-red-500/80' : 'bg-purple-500/50 hover:bg-purple-500/70'}`}
                    >
                        🎙️
                    </button>
                    {session.mode === 'group' && (
                        <button className="btn-secondary p-4" onClick={() => setNoteModalOpen(true)} disabled={isGenerating} title="Inject Director's Note">
                            🎬
                        </button>
                    )}
                    <button className="btn-primary" onClick={handleSend} disabled={isGenerating || isListening}>Send</button>
                </div>
                <div className="text-xs text-gray-500 mt-2 h-4">
                     {speechError && <span className="text-red-400">Speech Error: {speechError}</span>}
                </div>
            </footer>
            
            <DirectorsNoteModal
                isOpen={isNoteModalOpen}
                onClose={() => setNoteModalOpen(false)}
                onSubmit={handleSendDirectorsNote}
            />

            <style>{`
                .btn-primary, .btn-secondary {
                    padding: 0.75rem 1.5rem;
                    border-radius: 0.75rem;
                    font-weight: 600;
                    transition: all 0.2s;
                    cursor: pointer;
                    white-space: nowrap;
                }
                .btn-primary {
                    background: linear-gradient(135deg, #a855f7, #ec4899);
                    color: white;
                    border: none;
                }
                 .btn-secondary {
                    background: rgba(168, 85, 247, 0.1);
                    color: #a855f7;
                    border: 1px solid rgba(168, 85, 247, 0.5);
                }
                .btn-primary:hover:not(:disabled), .btn-secondary:hover:not(:disabled) {
                    transform: translateY(-2px);
                    box-shadow: 0 4px 15px rgba(168, 85, 247, 0.4);
                }
                .btn-primary:disabled, .btn-secondary:disabled {
                    opacity: 0.5;
                    cursor: not-allowed;
                }
            `}</style>
        </div>
    );
};

export default ChatScreen;
