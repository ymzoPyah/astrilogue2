
import React, { useState } from 'react';
import { Character } from '../../types';
import CustomCharacterModal from '../modals/CustomCharacterModal';

interface SetupScreenProps {
    allCharacters: Character[];
    onStart: (characterIds: string[]) => void;
    onStartLive: (characterIds: string[]) => void;
    setCustomCharacters: React.Dispatch<React.SetStateAction<Character[]>>;
}

const factions: Record<string, { name: string; color: string; auraColor: string; className: string; }> = {
    'arcane-core': { name: 'Arcane Core', color: '#d8b4fe', auraColor: 'rgba(216, 180, 254, 0.4)', className: 'arcane-aura' },
    'shadow-players': { name: 'Shadow Players', color: '#f87171', auraColor: 'rgba(248, 113, 113, 0.5)', className: 'shadow-aura' },
    'spire-mechanica': { name: 'Spire Mechanica', color: '#7dd3fc', auraColor: 'rgba(125, 211, 252, 0.4)', className: 'spire-aura' },
    'cultural-faces': { name: 'Cultural Faces', color: '#f472b6', auraColor: 'rgba(244, 114, 182, 0.6)', className: 'cultural-aura' },
    'corporate-titan': { name: 'Corporate Titan', color: '#fbbf24', auraColor: 'rgba(251, 191, 36, 0.4)', className: 'corporate-aura' },
    'catalyst': { name: 'The Catalyst', color: '#4ade80', auraColor: 'rgba(74, 222, 128, 0.6)', className: 'catalyst-aura' },
};

const FactionTitle: React.FC<{ faction: typeof factions[string] }> = ({ faction }) => (
    <h3 className="text-2xl font-bold text-center mb-4 tracking-wider" style={{ color: faction.color, textShadow: `0 0 15px ${faction.auraColor}` }}>
        {faction.name}
    </h3>
);

const SetupScreen: React.FC<SetupScreenProps> = ({ allCharacters, onStart, onStartLive, setCustomCharacters }) => {
    const [selectedIds, setSelectedIds] = useState<string[]>([]);
    const [isModalOpen, setIsModalOpen] = useState(false);

    const toggleCharacter = (id: string) => {
        setSelectedIds(prev => {
            if (prev.includes(id)) {
                return prev.filter(charId => charId !== id);
            }
            if (prev.length < 5) {
                return [...prev, id];
            }
            alert('Maximum 5 characters for group conversations. To select a new character, please deselect one first.');
            return prev;
        });
    };
    
    const handleAddCustomCharacter = (char: Character) => {
        setCustomCharacters(prev => [...prev, char]);
        setIsModalOpen(false);
    };

    const getFactionChars = (faction: string) => allCharacters.filter(c => c.faction === faction);

    // --- Ordered Character Lists ---
    const arcaneOrderIds = ['velasca', 'nirey', 'vikadge', 'kiox', 'ymzo', 'edara', 'nymira', 'shiznit', 'nippy'];
    const arcaneOrder = arcaneOrderIds.map(id => allCharacters.find(c => c.id === id)).filter(Boolean);

    const shadowChars = getFactionChars('shadow-players');
    
    const spireChars = getFactionChars('spire-mechanica');
    
    const culturalChars = getFactionChars('cultural-faces');
    
    const corporateChars = getFactionChars('corporate-titan');
    const vytal = corporateChars.find(c => c.id === 'vytal');
    const otherCorporate = corporateChars.filter(c => c.id !== 'vytal');
    const corporateOrder = [otherCorporate[0], otherCorporate[1], vytal, otherCorporate[2]].filter(Boolean);

    const catalystChars = getFactionChars('catalyst');

    return (
        <div className="max-w-7xl mx-auto">
             <div className="text-center mb-16">
                <h2 className="text-3xl font-bold bg-gradient-to-r from-purple-400 to-pink-500 text-transparent bg-clip-text">
                    Assemble Your Cast
                </h2>
                <p className="text-gray-400 mt-2">Select up to 5 for group chat, or one for a 1-on-1 text or live conversation.</p>
            </div>
            
            <div className="space-y-24">
                {/* 1. Arcane Core */}
                <div>
                    <FactionTitle faction={factions['arcane-core']} />
                    <div className="flex justify-center items-center gap-x-1 sm:gap-x-2 md:gap-x-4 mt-8 h-56">
                        {arcaneOrder.map((char, index) => {
                            const arcLevel = 4 - Math.abs(4 - index);
                            return (
                                <div key={char.id} className="transition-transform duration-500 ease-out" style={{ transform: `translateY(-${arcLevel * 20}px) scale(${1 + arcLevel * 0.02})`, zIndex: arcLevel }}>
                                    <CharacterCard 
                                        character={char} 
                                        isSelected={selectedIds.includes(char.id)}
                                        onClick={() => toggleCharacter(char.id)}
                                        factionAura={factions['arcane-core'].auraColor}
                                        factionClassName={factions['arcane-core'].className}
                                    />
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* 2. Shadow Players */}
                <div>
                    <FactionTitle faction={factions['shadow-players']} />
                    <div className="flex justify-center mt-6">
                        <div className="flex gap-x-1 sm:gap-x-2 md:gap-x-4 transform -rotate-2">
                            {shadowChars.map(char => (
                                <CharacterCard 
                                    key={char.id}
                                    character={char}
                                    isSelected={selectedIds.includes(char.id)}
                                    onClick={() => toggleCharacter(char.id)}
                                    factionAura={factions['shadow-players'].auraColor}
                                    factionClassName={factions['shadow-players'].className}
                                />
                            ))}
                        </div>
                    </div>
                </div>

                {/* Grid container for Spire & Cultural */}
                <div className="grid md:grid-cols-2 gap-x-16 gap-y-24 items-start">
                     {/* 3. Spire Mechanica */}
                    <div>
                        <FactionTitle faction={factions['spire-mechanica']} />
                        <div className="mt-6 p-4 bg-black/20 border border-cyan-500/30 rounded-lg" style={{boxShadow: 'inset 0 0 20px rgba(125, 211, 252, 0.2)'}}>
                            <div className="flex flex-col items-center gap-4">
                               <div className="flex justify-center gap-4">
                                {spireChars.slice(0,3).map(char => (
                                     <CharacterCard 
                                        key={char.id}
                                        character={char}
                                        isSelected={selectedIds.includes(char.id)}
                                        onClick={() => toggleCharacter(char.id)}
                                        factionAura={factions['spire-mechanica'].auraColor}
                                        factionClassName={factions['spire-mechanica'].className}
                                    />
                                ))}
                                </div>
                                <div className="flex justify-center gap-4">
                                {spireChars.slice(3,5).map(char => (
                                     <CharacterCard 
                                        key={char.id}
                                        character={char}
                                        isSelected={selectedIds.includes(char.id)}
                                        onClick={() => toggleCharacter(char.id)}
                                        factionAura={factions['spire-mechanica'].auraColor}
                                        factionClassName={factions['spire-mechanica'].className}
                                    />
                                ))}
                                </div>
                            </div>
                        </div>
                    </div>
                    {/* 4. Cultural Faces */}
                     <div>
                        <FactionTitle faction={factions['cultural-faces']} />
                        <div className="flex justify-center items-center gap-6 mt-6">
                           {culturalChars.map(char => (
                                <CharacterCard 
                                    key={char.id}
                                    character={char}
                                    isSelected={selectedIds.includes(char.id)}
                                    onClick={() => toggleCharacter(char.id)}
                                    factionAura={factions['cultural-faces'].auraColor}
                                    factionClassName={factions['cultural-faces'].className}
                                />
                            ))}
                        </div>
                    </div>
                </div>
                 
                {/* 5. Corporate Titan */}
                <div>
                    <FactionTitle faction={factions['corporate-titan']} />
                    <div className="flex justify-center items-center gap-2 sm:gap-4 mt-6 p-4 bg-gray-900/60 border border-amber-500/40 rounded-sm">
                        {corporateOrder.map(char => (
                            <CharacterCard 
                                key={char.id}
                                character={char}
                                isSelected={selectedIds.includes(char.id)}
                                onClick={() => toggleCharacter(char.id)}
                                factionAura={factions['corporate-titan'].auraColor}
                                factionClassName={`${factions['corporate-titan'].className} ${char.id === 'vytal' ? 'corporate-leader' : ''}`}
                            />
                        ))}
                    </div>
                </div>

                {/* 6. The Catalyst */}
                <div className="pt-12 border-t-2 border-emerald-500/30">
                    <FactionTitle faction={factions['catalyst']} />
                    <div className="flex justify-center gap-8 mt-6">
                        {catalystChars.map(char => (
                             <CharacterCard 
                                key={char.id}
                                character={char}
                                isSelected={selectedIds.includes(char.id)}
                                onClick={() => toggleCharacter(char.id)}
                                factionAura={factions['catalyst'].auraColor}
                                factionClassName={factions['catalyst'].className}
                            />
                        ))}
                    </div>
                </div>

            </div>

            <div className="text-center mt-24 flex flex-wrap justify-center items-center gap-4 sticky bottom-8 z-20">
                <div className="p-4 bg-black/80 backdrop-blur-md rounded-full shadow-lg border border-purple-500/30 flex flex-wrap justify-center items-center gap-4">
                    <button className="btn-secondary" onClick={() => setIsModalOpen(true)}>
                        ➕ Create Custom
                    </button>
                    <button className="btn-primary" onClick={() => onStart(selectedIds)} disabled={selectedIds.length === 0}>
                        Start Text Chat ({selectedIds.length}) →
                    </button>
                    <button
                        className="btn-live"
                        onClick={() => onStartLive(selectedIds)}
                        disabled={selectedIds.length === 0 || selectedIds.length > 5}
                        title={
                            selectedIds.length === 0 ? "Select at least one character" :
                            selectedIds.length > 5 ? "Maximum 5 characters for a live conversation" :
                            `Start live conversation with ${selectedIds.length} character(s)`
                        }
                    >
                        Start Live Conversation ({selectedIds.length}) 🎙️
                    </button>
                </div>
            </div>
            
            <CustomCharacterModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onAdd={handleAddCustomCharacter}
            />
            
            <style>{`
                @keyframes arcane-shimmer {
                    0%, 100% { box-shadow: 0 0 20px -5px var(--aura-color), 0 0 5px var(--gold-color); }
                    50% { box-shadow: 0 0 30px 0px var(--aura-color), 0 0 10px var(--gold-color); }
                }
                .arcane-aura {
                    --gold-color: rgba(251, 191, 36, 0.7);
                    animation: arcane-shimmer 5s infinite ease-in-out;
                }

                @keyframes shadow-glitch {
                    0%, 100% { opacity: 1; filter: none; }
                    48% { opacity: 1; filter: none; }
                    50% { opacity: 0.6; filter: drop-shadow(0 0 15px var(--aura-color)) saturate(2); }
                    52% { opacity: 1; filter: none; }
                    73% { opacity: 1; filter: none; }
                    75% { opacity: 0.7; filter: drop-shadow(0 0 25px var(--aura-color)) hue-rotate(20deg); }
                    77% { opacity: 1; filter: none; }
                }
                .shadow-aura {
                    animation: shadow-glitch 6s infinite ease-in-out;
                    background-image: radial-gradient(circle at center, rgba(239, 68, 68, 0.1), transparent 70%);
                }

                @keyframes spire-scan {
                    from { background-position: 0 0; }
                    to { background-position: 0 -40px; }
                }
                .spire-aura {
                    background-image: linear-gradient(rgba(125, 211, 252, 0.1) 1px, transparent 1px);
                    background-size: 100% 20px;
                    animation: spire-scan 2s linear infinite;
                }
                
                @keyframes cultural-spotlight {
                    0%, 100% { box-shadow: 0 0 30px -5px var(--aura-color); }
                    50% { box-shadow: 0 0 45px 5px var(--aura-color); }
                }
                .cultural-aura {
                    animation: cultural-spotlight 3s infinite ease-in-out;
                }

                .corporate-aura {
                    box-shadow: 0 0 15px -8px var(--aura-color), inset 0 0 10px rgba(0,0,0,0.5);
                    border-radius: 0.25rem; /* Sharper edges */
                }
                .corporate-leader {
                     transform: scale(1.1);
                     z-index: 10;
                }

                @keyframes catalyst-pulse {
                    0%, 100% { box-shadow: 0 0 25px -5px var(--aura-color), 0 0 5px 1px #fff; }
                    50% { box-shadow: 0 0 40px 5px var(--aura-color), 0 0 10px 2px #fff; }
                }
                .catalyst-aura {
                    animation: catalyst-pulse 3s infinite ease-in-out;
                }

                .btn-primary, .btn-secondary, .btn-live {
                    padding: 0.75rem 1.5rem;
                    border-radius: 9999px;
                    cursor: pointer;
                    transition: all 0.3s;
                    font-size: 1rem;
                    font-weight: 600;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }
                .btn-primary:hover:not(:disabled), .btn-secondary:hover:not(:disabled), .btn-live:hover:not(:disabled) {
                    transform: translateY(-2px);
                }
                .btn-primary:disabled, .btn-secondary:disabled, .btn-live:disabled {
                    opacity: 0.5;
                    cursor: not-allowed;
                }
                .btn-primary {
                    border: none;
                    background: linear-gradient(135deg, #a855f7, #ec4899);
                    color: white;
                    box-shadow: 0 4px 20px rgba(168, 85, 247, 0.3);
                }
                 .btn-secondary {
                    border: 1px solid rgba(168, 85, 247, 0.5);
                    background: rgba(168, 85, 247, 0.1);
                    color: #a855f7;
                }
                .btn-live {
                    border: 1px solid rgba(22, 163, 74, 0.6);
                    background: rgba(22, 163, 74, 0.2);
                    color: #22c55e;
                    box-shadow: 0 4px 20px rgba(22, 163, 74, 0.2);
                }
            `}</style>
        </div>
    );
};

interface CharacterCardProps {
    character: Character;
    isSelected: boolean;
    onClick: () => void;
    factionAura: string;
    factionClassName: string;
}

const CharacterCard: React.FC<CharacterCardProps> = ({ character, isSelected, onClick, factionAura, factionClassName }) => {
    
    const style = {
        '--char-color': character.color,
        '--aura-color': factionAura,
        transition: 'all 0.3s ease-in-out',
        borderColor: isSelected ? character.color : 'rgba(255, 255, 255, 0.1)',
        boxShadow: isSelected ? `0 0 40px ${character.color}, inset 0 0 15px ${character.color}33` : `0 0 20px -5px ${factionAura}`,
        transform: isSelected ? 'scale(1.1) translateY(-5px)' : 'scale(1)',
    } as React.CSSProperties;
    
    return (
        <div 
            className={`p-2 sm:p-4 bg-[#100c1c] border-2 rounded-2xl cursor-pointer text-center relative overflow-hidden h-full flex flex-col justify-between w-[100px] sm:w-[120px] md:w-[140px] aspect-[3/4] ${factionClassName}`}
            style={style}
            onClick={onClick}
        >
            <div className="flex-grow flex items-center justify-center">
                <div className="text-4xl sm:text-5xl" style={{ filter: `drop-shadow(0 0 10px var(--char-color))` }}>
                    {character.avatar}
                </div>
            </div>
            <div className="mt-2">
                 <div className="font-bold text-sm sm:text-base" style={{ color: character.color }}>{character.name}</div>
                <div className="text-[10px] sm:text-xs text-gray-400 h-8 flex items-center justify-center">{character.title}</div>
                {character.isCustom && <div className="text-xs text-yellow-500">Custom</div>}
            </div>
        </div>
    );
};

export default SetupScreen;
