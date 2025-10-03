
import React, { useState, FormEvent } from 'react';
import { Character } from '../../types';

interface CustomCharacterModalProps {
    isOpen: boolean;
    onClose: () => void;
    onAdd: (character: Character) => void;
}

const CustomCharacterModal: React.FC<CustomCharacterModalProps> = ({ isOpen, onClose, onAdd }) => {
    const [name, setName] = useState('');
    const [title, setTitle] = useState('');
    const [avatar, setAvatar] = useState('🤖');
    const [color, setColor] = useState('#a855f7');
    const [systemPrompt, setSystemPrompt] = useState('');

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        if (!name || !systemPrompt) {
            alert('Name and System Prompt are required.');
            return;
        }
        onAdd({
            id: `custom-${Date.now()}`,
            name,
            title,
            avatar,
            color,
            systemPrompt,
            isCustom: true,
        });
        // Reset form
        setName('');
        setTitle('');
        setAvatar('🤖');
        setColor('#a855f7');
        setSystemPrompt('');
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center z-50 animate-[fadeIn_0.2s]" style={{animationName: 'fadeIn'}} onClick={onClose}>
            <div className="bg-[#1a1a2e] border-2 border-purple-500/50 rounded-2xl p-8 max-w-lg w-full max-h-[90vh] overflow-y-auto shadow-2xl shadow-purple-900/50 animate-[modalSlide_0.3s_ease-out]" style={{animationName: 'modalSlide'}} onClick={e => e.stopPropagation()}>
                <h2 className="modal-title">Create Custom Character</h2>
                <form onSubmit={handleSubmit}>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="form-group"><label className="label">Name*</label><input type="text" className="input" value={name} onChange={e => setName(e.target.value)} required /></div>
                        <div className="form-group"><label className="label">Title</label><input type="text" className="input" value={title} onChange={e => setTitle(e.target.value)} /></div>
                        <div className="form-group"><label className="label">Avatar (Emoji)</label><input type="text" className="input" value={avatar} onChange={e => setAvatar(e.target.value)} /></div>
                        <div className="form-group"><label className="label">Color</label><input type="color" className="input h-12" value={color} onChange={e => setColor(e.target.value)} /></div>
                    </div>
                    <div className="form-group mt-4">
                        <label className="label">System Prompt* (Personality)</label>
                        <textarea className="input min-h-[120px]" value={systemPrompt} onChange={e => setSystemPrompt(e.target.value)} required />
                    </div>
                    <div className="flex justify-end gap-4 mt-6">
                        <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
                        <button type="submit" className="btn-primary">Add Character</button>
                    </div>
                </form>
            </div>
             <style>{`
                .modal-title { font-size: 1.75rem; font-weight: 700; margin-bottom: 1.5rem; color: #a855f7; }
                .form-group { margin-bottom: 1rem; }
                .label { display: block; margin-bottom: 0.5rem; font-size: 0.875rem; font-weight: 600; color: #9ca3af; text-transform: uppercase; letter-spacing: 0.05em; }
                .input { width: 100%; padding: 0.75rem 1rem; background: rgba(255, 255, 255, 0.05); border: 1px solid rgba(168, 85, 247, 0.3); border-radius: 0.5rem; color: white; font-size: 0.9375rem; transition: all 0.3s; }
                .input:focus { outline: none; border-color: #a855f7; box-shadow: 0 0 0 3px rgba(168, 85, 247, 0.1); }
                .btn-primary { padding: 0.5rem 1rem; border: none; background: linear-gradient(135deg, #a855f7, #ec4899); color: white; border-radius: 0.5rem; cursor: pointer; transition: all 0.3s; font-weight: 600; }
                .btn-secondary { padding: 0.5rem 1rem; border: 1px solid rgba(168, 85, 247, 0.5); background: rgba(168, 85, 247, 0.1); color: #a855f7; border-radius: 0.5rem; cursor: pointer; transition: all 0.3s; font-weight: 600; }
            `}</style>
        </div>
    );
};

export default CustomCharacterModal;
