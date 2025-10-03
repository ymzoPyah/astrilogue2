
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Character, Message, Session, Usage, Limits, View, SidebarType } from './types';
import { CHARACTERS } from './constants';
import Header from './components/layout/Header';
import Sidebar from './components/layout/Sidebar';
import WelcomeScreen from './components/screens/WelcomeScreen';
import SetupScreen from './components/screens/SetupScreen';
import ChatScreen from './components/screens/ChatScreen';
import LiveChatScreen from './components/screens/LiveChatScreen';
import SettingsPanel from './components/settings/SettingsPanel';
import HistoryPanel from './components/history/HistoryPanel';
import { callCharacterModel, callDirectorModel, DirectorDecision } from './services/geminiService';

const App: React.FC = () => {
    const [apiKey, setApiKey] = useState<string>(() => localStorage.getItem('astrilogue-api-key') || '');
    const [view, setView] = useState<View>(View.Welcome);
    const [sessions, setSessions] = useState<Session[]>(() => JSON.parse(localStorage.getItem('astrilogue-sessions') || '[]'));
    const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
    const [customCharacters, setCustomCharacters] = useState<Character[]>(() => JSON.parse(localStorage.getItem('astrilogue-custom-chars') || '[]'));
    const [liveCharacters, setLiveCharacters] = useState<Character[] | null>(null);
    
    const [usage, setUsage] = useState<Usage>({ requests: 0, tokens: 0, cost: 0 }); // This would typically be persisted
    const [limits, setLimits] = useState<Limits>({ maxRequests: 1000, maxTokens: 1000000, maxCost: 10.00 });
    const [killSwitch, setKillSwitch] = useState<boolean>(false);
    const [dryRun, setDryRun] = useState<boolean>(false);
    const [isGenerating, setIsGenerating] = useState<boolean>(false);
    const [sidebar, setSidebar] = useState<SidebarType>(null);

    const allCharacters = useMemo(() => [...CHARACTERS, ...customCharacters], [customCharacters]);
    
    const activeSession = useMemo(() => sessions.find(s => s.id === activeSessionId), [sessions, activeSessionId]);

    useEffect(() => {
        localStorage.setItem('astrilogue-api-key', apiKey);
    }, [apiKey]);

    useEffect(() => {
        localStorage.setItem('astrilogue-sessions', JSON.stringify(sessions));
    }, [sessions]);

    useEffect(() => {
        localStorage.setItem('astrilogue-custom-chars', JSON.stringify(customCharacters));
    }, [customCharacters]);

    const addMessageToSession = useCallback((sessionId: string, message: Message) => {
        setSessions(prev =>
            prev.map(session =>
                session.id === sessionId
                    ? { ...session, messages: [...session.messages, message], updatedAt: Date.now() }
                    : session
            )
        );
    }, []);
    
    const handleSendMessage = useCallback(async (content: string, isDirectorsNote: boolean = false) => {
        if (!content.trim() || isGenerating || !activeSessionId) return;

        const userMessage: Message = {
            id: `msg-${Date.now()}`,
            role: isDirectorsNote ? 'system' : 'user',
            content: isDirectorsNote ? `🎬 DIRECTOR'S NOTE: ${content}` : content,
            timestamp: Date.now(),
        };

        addMessageToSession(activeSessionId, userMessage);
        setIsGenerating(true);

        try {
            const currentSession = sessions.find(s => s.id === activeSessionId);
            if (!currentSession) throw new Error("Active session not found.");
            
            const history = [...currentSession.messages, userMessage];

            if (currentSession.mode === '1on1') {
                const character = allCharacters.find(c => c.id === currentSession.characterIds[0]);
                if (!character) throw new Error("Character not found for 1-on-1 chat.");

                const responseText = await callCharacterModel(apiKey, history.slice(-10), character);
                addMessageToSession(activeSessionId, { id: `msg-${Date.now()}-ai`, role: 'assistant', content: responseText, characterId: character.id, timestamp: Date.now() });
            } else { // Group mode
                const availableChars = allCharacters.filter(c => currentSession.characterIds.includes(c.id));
                if (availableChars.length === 0) throw new Error("No characters available in this group session.");

                const directorDecision: DirectorDecision = await callDirectorModel(apiKey, history, availableChars, allCharacters);
                const nextChar = allCharacters.find(c => c.id === directorDecision.next_speaker);

                if (!nextChar) throw new Error("Director chose an invalid character.");
                
                const thoughtMessage: { id: string; role: 'user'; content: string; timestamp: number } = {
                    id: `msg-${Date.now()}-thought`,
                    role: 'user', 
                    content: directorDecision.message,
                    timestamp: Date.now(),
                };
                const charHistory = [...history, thoughtMessage];
                const responseText = await callCharacterModel(apiKey, charHistory.slice(-10), nextChar);

                addMessageToSession(activeSessionId, { id: `msg-${Date.now()}-ai`, role: 'assistant', content: responseText, characterId: nextChar.id, timestamp: Date.now() });
            }

        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : "An unknown error occurred.";
            addMessageToSession(activeSessionId, { id: `msg-err-${Date.now()}`, role: 'system', content: `❌ Error: ${errorMessage}`, timestamp: Date.now() });
        } finally {
            setIsGenerating(false);
        }
    }, [isGenerating, activeSessionId, sessions, apiKey, addMessageToSession, allCharacters]);
    
     const handleContinue = useCallback(async () => {
        if (!activeSessionId) return;
        handleSendMessage("...continue the conversation.", true);
    }, [activeSessionId, handleSendMessage]);

    const startConversation = (characterIds: string[]) => {
        if (characterIds.length === 0) return;
        const mode = characterIds.length > 1 ? 'group' : '1on1';
        const sessionName = mode === 'group' ? 'Group' : allCharacters.find(c => c.id === characterIds[0])?.name || '1-on-1';

        const newSession: Session = {
            id: `session-${Date.now()}`,
            name: `${sessionName} Chat - ${new Date().toLocaleDateString()}`,
            mode,
            characterIds,
            messages: [],
            createdAt: Date.now(),
            updatedAt: Date.now(),
        };
        setSessions(prev => [newSession, ...prev]);
        setActiveSessionId(newSession.id);
        setView(View.Chat);
    };

    const startLiveConversation = (characterIds: string[]) => {
        const characters = characterIds
            .map(id => allCharacters.find(c => c.id === id))
            .filter((c): c is Character => c !== undefined);

        if (characters.length > 0) {
            setLiveCharacters(characters);
            setView(View.LiveChat);
        }
    };
    
    const handleStart = () => {
        if (!apiKey) {
            alert('⚠️ Please set your API key in Settings first!');
            setSidebar('settings');
            return;
        }
        setView(View.Setup);
    };

    const loadSession = (sessionId: string) => {
        const session = sessions.find(s => s.id === sessionId);
        if (session) {
            setActiveSessionId(session.id);
            setLiveCharacters(null);
            setView(View.Chat);
            setSidebar(null);
        }
    };
    
    const deleteSession = (sessionId: string) => {
        if(confirm('Are you sure you want to delete this session?')) {
            setSessions(prev => prev.filter(s => s.id !== sessionId));
            if (activeSessionId === sessionId) {
                setActiveSessionId(null);
                setView(View.Welcome);
            }
        }
    };

    const goBack = () => {
        if (view === View.Chat || view === View.LiveChat) {
            setLiveCharacters(null);
            setView(View.Setup);
        }
        else if (view === View.Setup) setView(View.Welcome);
    };
    
    const toggleSidebar = (type: SidebarType) => {
        setSidebar(current => current === type ? null : type);
    };


    const renderView = () => {
        switch (view) {
            case View.Setup:
                return <SetupScreen 
                    allCharacters={allCharacters} 
                    onStart={startConversation} 
                    onStartLive={startLiveConversation}
                    setCustomCharacters={setCustomCharacters} 
                />;
            case View.Chat:
                return activeSession ? <ChatScreen 
                    key={activeSession.id}
                    session={activeSession} 
                    allCharacters={allCharacters} 
                    isGenerating={isGenerating}
                    onSendMessage={handleSendMessage}
                    onContinue={handleContinue}
                    /> : <WelcomeScreen onStart={handleStart} />;
            case View.LiveChat:
                return liveCharacters ? <LiveChatScreen
                    key={liveCharacters.map(c => c.id).join('-')}
                    characters={liveCharacters}
                    apiKey={apiKey}
                    onEnd={() => { setLiveCharacters(null); setView(View.Setup); }}
                /> : <SetupScreen allCharacters={allCharacters} onStart={startConversation} onStartLive={startLiveConversation} setCustomCharacters={setCustomCharacters} />;
            case View.Welcome:
            default:
                return <WelcomeScreen onStart={handleStart} />;
        }
    };

    return (
        <div className="min-h-screen bg-radial-gradient-top from-[#1a0b2e] via-[#0a0f] to-[#0a0f] relative">
            <div className="fixed inset-0 bg-[radial-gradient(2px_2px_at_20%_30%,white,transparent),radial-gradient(2px_2px_at_60%_70%,white,transparent),radial-gradient(1px_1px_at_50%_50%,white,transparent),radial-gradient(1px_1px_at_80%_10%,white,transparent),radial-gradient(2px_2px_at_90%_60%,white,transparent),radial-gradient(1px_1px_at_30%_80%,white,transparent)] bg-[length:200%_200%] opacity-40 pointer-events-none z-0 animate-[twinkle_8s_ease-in-out_infinite]" style={{ animationName: 'twinkle' }}></div>

            <Header 
                showBackButton={view !== View.Welcome} 
                onBack={goBack}
                dryRun={dryRun}
                killSwitch={killSwitch}
                onToggleSidebar={toggleSidebar}
                onToggleKillSwitch={() => setKillSwitch(k => !k)}
            />
            
            <main className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {renderView()}
            </main>

            <Sidebar isOpen={sidebar === 'history'} onClose={() => setSidebar(null)}>
                <HistoryPanel sessions={sessions} activeSessionId={activeSessionId} onLoadSession={loadSession} onDeleteSession={deleteSession} />
            </Sidebar>

            <Sidebar isOpen={sidebar === 'settings'} onClose={() => setSidebar(null)}>
                <SettingsPanel 
                    apiKey={apiKey}
                    setApiKey={setApiKey}
                    usage={usage}
                    limits={limits}
                    setLimits={setLimits}
                    dryRun={dryRun}
                    setDryRun={setDryRun}
                    killSwitch={killSwitch}
                    setKillSwitch={setKillSwitch}
                    resetUsage={() => setUsage({requests: 0, tokens: 0, cost: 0})}
                />
            </Sidebar>
        </div>
    );
};

export default App;
