
import React from 'react';

interface WelcomeScreenProps {
    onStart: () => void;
}

const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ onStart }) => {
    return (
        <div className="max-w-4xl mx-auto my-16 text-center">
            <h1 className="text-5xl md:text-6xl font-black mb-4 bg-gradient-to-r from-purple-500 via-pink-500 to-cyan-500 text-transparent bg-clip-text animate-[glow_3s_ease-in-out_infinite]" style={{ animationName: 'glow', textShadow: '0 0 50px rgba(168, 85, 247, 0.5)' }}>
                Astrilogue: the aiConductor
            </h1>
            <p className="text-lg text-gray-400 mb-12 leading-relaxed">
                Orchestrate group text chats or have a live, one-on-one voice conversation
                <br />
                with distinct AI personalities.
            </p>
            <div className="mt-12">
                <button
                    onClick={onStart}
                    className="px-8 py-4 bg-gradient-to-r from-purple-500 to-pink-500 text-white font-bold text-lg rounded-full shadow-lg shadow-purple-500/30 transform transition-all duration-300 hover:scale-110 hover:shadow-2xl hover:shadow-purple-500/50"
                >
                    Start New Conversation
                </button>
            </div>
        </div>
    );
};

export default WelcomeScreen;
