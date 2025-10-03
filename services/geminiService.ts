

import { GoogleGenAI, GenerateContentResponse, Type } from "@google/genai";
import { Character, Message } from '../types';

let ai: GoogleGenAI | null = null;

const getAi = (apiKey: string) => {
    if (!ai) {
        if (!process.env.API_KEY && !apiKey) {
            throw new Error("API key is not set. Please provide it in the settings.");
        }
        ai = new GoogleGenAI({ apiKey: apiKey || process.env.API_KEY });
    }
    return ai;
};

export const callCharacterModel = async (
    apiKey: string,
    history: Message[],
    character: Character
): Promise<string> => {
    const ai = getAi(apiKey);
    const model = ai.models;

    const contents = history.map(msg => ({
        role: msg.role === 'user' ? 'user' : 'model',
        parts: [{ text: msg.content }]
    }));

    try {
        const response: GenerateContentResponse = await model.generateContent({
            model: 'gemini-2.5-flash',
            contents: contents,
            config: {
                systemInstruction: character.systemPrompt,
                temperature: 0.9,
            }
        });
        return response.text;
    } catch (error) {
        console.error("Gemini API Error (Character Model):", error);
        throw new Error("Failed to get response from character model.");
    }
};

export interface DirectorDecision {
    next_speaker: string;
    reasoning: string;
    message: string;
}

export const callDirectorModel = async (
    apiKey: string,
    history: Message[],
    availableCharacters: Character[],
    allCharacters: Character[]
): Promise<DirectorDecision> => {
    const ai = getAi(apiKey);
    const model = ai.models;

    const recentHistory = history.slice(-8).map(m => {
        const char = allCharacters.find(c => c.id === m.characterId);
        const speaker = m.role === 'user' ? 'User' : (char?.name || 'System');
        return `${speaker}: ${m.content}`;
    }).join('\n');
    
    const charList = availableCharacters.map(c => 
        `- ${c.name} "${c.title}" (id: ${c.id})`
    ).join('\n');

    const prompt = `You are the Scene Director orchestrating a group conversation.

Available characters:
${charList}

Recent conversation:
${recentHistory}

Choose which character should speak next and provide their opening line. Consider:
- Natural conversation flow
- Each character's unique personality
- Who hasn't spoken recently
- Making the dialogue engaging and dynamic

Respond with ONLY a valid JSON object matching the specified schema.
`;
    
    try {
        const response: GenerateContentResponse = await model.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        next_speaker: {
                            type: Type.STRING,
                            description: 'The character ID of the next speaker.'
                        },
                        reasoning: {
                            type: Type.STRING,
                            description: 'A brief explanation for your choice of speaker.'
                        },
                        message: {
                            type: Type.STRING,
                            description: "The character's opening line or initial thought."
                        }
                    },
                    required: ["next_speaker", "reasoning", "message"]
                },
            }
        });

        const jsonText = response.text.trim();
        return JSON.parse(jsonText) as DirectorDecision;

    } catch (error) {
        console.error("Gemini API Error (Director Model):", error);
        // Fallback for parsing or API error
        const randomChar = availableCharacters[Math.floor(Math.random() * availableCharacters.length)];
        return {
            next_speaker: randomChar.id,
            reasoning: "Fell back to random selection due to an API or parsing error.",
            message: "..."
        };
    }
};