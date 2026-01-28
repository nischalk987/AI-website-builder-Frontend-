import { Trash2, X, XIcon } from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react'

interface EditorPanelProps {
    selectedElement: {
        tagName: string;
        className: string;
        text: string;
        styles: {
            padding: string;
            margin: string;
            backgroundColor: string;
            color: string;
            fontSize: string;
        };
        hasChildren?: boolean;
        children?: any[];
    } | null;
    onUpdate: (updates: any) => void;
    onDelete: () => void;
    onDeleteChild: (index: number) => void;
    onClose: () => void;
}

// --- Specialized Inputs (Moved outside for stability) ---

const InputGroup = ({ label, children, className = "" }: { label: string, children: React.ReactNode, className?: string }) => (
    <div className={`flex flex-col gap-2 ${className}`}>
        <label className="text-[10px] uppercase tracking-wider font-semibold text-gray-500">{label}</label>
        {children}
    </div>
);

const TextInput = ({ value, onChange, placeholder, icon }: { value: string, onChange: (val: string) => void, placeholder?: string, icon?: React.ReactNode }) => (
    <div className="relative group">
        {icon && <div className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-blue-500 transition-colors pointer-events-none">{icon}</div>}
        <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onFocus={(e) => e.target.select()}
            placeholder={placeholder}
            className={`w-full bg-gray-50 border border-gray-200 text-gray-800 text-xs rounded-md ${icon ? 'pl-8' : 'px-3'} py-2 outline-none focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 transition-all duration-200 placeholder:text-gray-400`}
        />
    </div>
);

const Slider = ({ value, onChange, min = 0, max = 100, unit = "%" }: { value: string, onChange: (val: string) => void, min?: number, max?: number, unit?: string }) => {
    const numValue = parseInt(value) || 0;
    return (
        <div className="flex items-center gap-3">
            <input
                type="range"
                min={min}
                max={max}
                value={numValue}
                onChange={(e) => onChange(e.target.value + unit)}
                className="flex-1 h-1.5 bg-gray-200 rounded-full appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-blue-600 [&::-webkit-slider-thumb]:shadow-sm hover:[&::-webkit-slider-thumb]:scale-110 transition-all"
            />
            <span className="text-[10px] font-mono text-gray-500 w-8 text-right">{numValue}{unit}</span>
        </div>
    )
};

const Toggle = ({ checked, onChange, label }: { checked: boolean, onChange: (val: boolean) => void, label: string }) => (
    <div className="flex items-center justify-between cursor-pointer" onClick={() => onChange(!checked)}>
        <span className="text-xs text-gray-600 font-medium">{label}</span>
        <div className={`w-8 h-4 rounded-full relative transition-colors duration-300 ${checked ? 'bg-blue-500' : 'bg-gray-300'}`}>
            <div className={`absolute top-0.5 left-0.5 w-3 h-3 bg-white rounded-full shadow-sm transition-transform duration-300 ${checked ? 'translate-x-4' : 'translate-x-0'}`} />
        </div>
    </div>
);

const ColorInput = ({ value, onChange }: { value: string, onChange: (val: string) => void }) => (
    <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-md px-2 py-1.5 focus-within:ring-2 focus-within:ring-blue-500/10 focus-within:border-blue-500 focus-within:bg-white transition-all duration-200">
        <div className="w-5 h-5 rounded border border-gray-200 shadow-sm overflow-hidden flex-shrink-0 relative">
            <input
                type="color"
                value={value && value.startsWith('#') ? value : '#000000'}
                onChange={(e) => onChange(e.target.value)}
                className="absolute inset-[-4px] w-[150%] h-[150%] cursor-pointer p-0 border-0"
            />
        </div>
        <input
            type="text"
            value={value || ''}
            onChange={(e) => onChange(e.target.value)}
            onFocus={(e) => e.target.select()}
            className="flex-1 bg-transparent border-none text-[10px] text-gray-600 font-mono outline-none uppercase p-0"
            placeholder="#HEX"
        />
    </div>
);

const SegmentedControl = ({ options, value, onChange }: { options: { label: React.ReactNode, value: string }[], value: string, onChange: (val: string) => void }) => (
    <div className="flex p-1 bg-gray-100/80 rounded-lg">
        {options.map((opt) => (
            <button
                key={opt.value}
                onClick={() => onChange(opt.value)}
                className={`flex-1 flex items-center justify-center py-1 text-[10px] font-medium rounded-md transition-all duration-200 ${value === opt.value ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
            >
                {opt.label}
            </button>
        ))}
    </div>
);

const EditorPanel = ({ selectedElement, onUpdate, onDelete, onDeleteChild, onClose }: EditorPanelProps) => {

    const [values, setValues] = useState<any>(selectedElement)
    const fileInputRef = useRef<HTMLInputElement>(null)
    const textareaRef = useRef<HTMLTextAreaElement>(null)

    useEffect(() => {
        setValues(selectedElement);
        // Instant text selection on mount/change if it's a leaf node
        if (selectedElement && !selectedElement.hasChildren && textareaRef.current) {
            setTimeout(() => {
                textareaRef.current?.focus();
                textareaRef.current?.select();
            }, 100);
        }
    }, [selectedElement])

    if (!selectedElement || !values) return null

    const isImage = values.tagName === 'IMG';

    const handleChange = (field: string, value: string) => {
        const newValues = { ...values, [field]: value };
        setValues(newValues)
        onUpdate({ [field]: value })
    }

    const handleStyleChange = (styleName: string, value: string) => {
        const newStyles = { ...values.styles, [styleName]: value };
        setValues({ ...values, styles: newStyles });
        onUpdate({ styles: { [styleName]: value } })
    }

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                const result = reader.result as string;
                handleChange('src', result);
            }
            reader.readAsDataURL(file);
        }
    }

    // --- Helper Logic ---

    // Check for glow effect (simple check for box-shadow presence/color)
    const hasGlow = values.styles.boxShadow?.includes('0 0') || false;

    const toggleGlow = (enable: boolean) => {
        if (enable) {
            handleStyleChange('boxShadow', '0 0 20px 5px rgba(59, 130, 246, 0.5)'); // Default blue glow
        } else {
            handleStyleChange('boxShadow', 'none');
        }
    }

    return (
        <div className='absolute top-6 right-6 w-80 bg-white/95 backdrop-blur-md rounded-xl shadow-2xl border border-gray-100 flex flex-col overflow-hidden animate-fade-in z-50 transform transition-all select-none'>
            {/* Header */}
            <div className='flex items-center justify-between px-4 py-3 border-b border-gray-100 bg-gray-50/50'>
                <div className="flex items-center gap-2">
                    <span className="px-1.5 py-0.5 bg-blue-100 text-blue-700 text-[10px] font-bold rounded uppercase tracking-wider">{values.tagName}</span>
                    <h3 className='font-semibold text-sm text-gray-900'>Properties</h3>
                </div>
                <div className='flex items-center gap-1'>
                    <button onClick={onDelete} className='text-gray-400 hover:text-red-500 hover:bg-red-50 p-1.5 rounded-md transition-colors' title="Delete Element"><Trash2 size={16} /></button>
                    <button onClick={onClose} className='text-gray-400 hover:text-red-500 hover:bg-red-50 p-1.5 rounded-md transition-colors' title="Close Panel"><XIcon size={16} /></button>
                </div>
            </div>

            {/* Content Area */}
            <div className='p-4 space-y-6 max-h-[calc(100vh-12rem)] overflow-y-auto custom-scrollbar'>

                {/* --- IMAGE SPECIFIC CONTROLS --- */}
                {isImage && (
                    <>
                        <div className="space-y-4">
                            {/* Preview Card */}
                            <div className="bg-gray-50 rounded-lg p-3 border border-gray-100 flex gap-4 items-center">
                                <div className={`w-16 h-16 bg-white border border-gray-200 shadow-sm overflow-hidden flex-shrink-0 transition-all duration-300 ${values.styles.borderRadius === '50%' ? 'rounded-full' : 'rounded-md'}`}>
                                    <img src={values.src || "https://via.placeholder.com/150"} alt="Preview" className="w-full h-full object-cover" />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-xs font-medium text-gray-700 truncate mb-1">{values.src ? 'Custom Image' : 'Placeholder'}</p>
                                    <div className="flex gap-2">
                                        <button
                                            onClick={() => fileInputRef.current?.click()}
                                            className="text-[10px] bg-blue-50 text-blue-600 px-2 py-0.5 rounded hover:bg-blue-100 transition-colors"
                                        >
                                            Replace
                                        </button>
                                        <button className="text-[10px] text-red-500 hover:underline" onClick={() => handleChange('src', '')}>Remove</button>
                                        <input
                                            type="file"
                                            ref={fileInputRef}
                                            onChange={handleFileChange}
                                            accept="image/*"
                                            className="hidden"
                                        />
                                    </div>
                                </div>
                            </div>

                            <InputGroup label="Source URL">
                                <TextInput
                                    value={values.src || ''}
                                    onChange={(v) => handleChange('src', v)}
                                    placeholder="https://example.com/image.jpg"
                                />
                            </InputGroup>
                        </div>
                        <hr className='border-gray-100' />
                    </>
                )}

                {/* --- Common Controls (with Image nuances) --- */}

                {/* TEXT CONTENT / CHILD REMOVAL */}
                {!isImage && (
                    <InputGroup label="Content">
                        {values.hasChildren ? (
                            <div className="space-y-3">
                                <p className="text-[10px] text-gray-500 italic">Contains child elements. Click to delete one-by-one:</p>
                                <div className="flex flex-col gap-2">
                                    {values.children?.map((child: any) => (
                                        <div key={child.index} className="flex items-center justify-between p-2 bg-gray-50 border border-gray-100 rounded-md group hover:border-red-200 transition-all">
                                            <div className="flex flex-col min-w-0">
                                                <span className="text-[9px] font-bold text-blue-600 uppercase">{child.tagName}</span>
                                                <span className="text-[10px] text-gray-600 truncate">{child.text}</span>
                                            </div>
                                            <button
                                                onClick={() => onDeleteChild(child.index)}
                                                className="p-1 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded opacity-0 group-hover:opacity-100 transition-all"
                                                title="Delete this child"
                                            >
                                                <Trash2 size={12} />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ) : (
                            <div className="space-y-3">
                                <div className="flex flex-wrap gap-1 p-2 bg-gray-50 border border-gray-200 rounded-md min-h-[60px]">
                                    {values.text ? values.text.split(' ').filter(Boolean).map((word: string, i: number) => (
                                        <span key={i} className="px-1.5 py-0.5 bg-white border border-gray-200 text-gray-700 text-[10px] rounded hover:bg-red-50 hover:text-red-600 hover:border-red-200 transition-all cursor-pointer group flex items-center gap-1"
                                            onClick={() => {
                                                const words = values.text.split(' ').filter(Boolean);
                                                words.splice(i, 1);
                                                handleChange('text', words.join(' '));
                                            }}>
                                            {word}
                                            <X size={8} className="text-gray-300 group-hover:text-red-400" />
                                        </span>
                                    )) : <span className="text-[10px] text-gray-400 italic">No text content</span>}
                                </div>
                                <textarea
                                    ref={textareaRef}
                                    value={values.text}
                                    onChange={(e) => handleChange('text', e.target.value)}
                                    onFocus={(e) => e.target.select()}
                                    className='w-full bg-white border border-gray-200 text-gray-800 text-[10px] rounded-md px-3 py-2 outline-none focus:border-blue-500 transition-all min-h-[60px] resize-y placeholder:text-gray-400'
                                    placeholder="Edit full text here..."
                                />
                            </div>
                        )}
                    </InputGroup>
                )}

                {/* STYLING SECTION */}
                <div className="space-y-5">
                    <h4 className="text-xs font-bold text-gray-900 border-b border-gray-100 pb-2">Styling</h4>

                    {/* Dimensions & Fit */}
                    <div className="grid grid-cols-2 gap-3">
                        <div className="col-span-1">
                            <InputGroup label="Width">
                                <TextInput value={values.styles.width || ''} onChange={(v) => handleStyleChange('width', v)} placeholder="auto" />
                            </InputGroup>
                        </div>
                        <div className="col-span-1">
                            <InputGroup label="Height">
                                <TextInput value={values.styles.height || ''} onChange={(v) => handleStyleChange('height', v)} placeholder="auto" />
                            </InputGroup>
                        </div>
                        {isImage && (
                            <div className="col-span-2">
                                <InputGroup label="Object Fit">
                                    <SegmentedControl
                                        value={values.styles.objectFit || 'cover'}
                                        onChange={(v) => handleStyleChange('objectFit', v)}
                                        options={[
                                            { label: 'Cover', value: 'cover' },
                                            { label: 'Contain', value: 'contain' },
                                            { label: 'Fill', value: 'fill' }
                                        ]}
                                    />
                                </InputGroup>
                            </div>
                        )}
                    </div>

                    {/* Appearance */}
                    <InputGroup label="Corner Radius">
                        <Slider value={values.styles.borderRadius} onChange={(v) => handleStyleChange('borderRadius', v)} />
                    </InputGroup>

                    <InputGroup label="Effects">
                        <div className="space-y-3 bg-gray-50/50 p-3 rounded-lg border border-gray-100">
                            <Toggle label="Glow Effect" checked={hasGlow} onChange={toggleGlow} />
                            {hasGlow && (
                                <div className="pt-2 animate-fade-in">
                                    <ColorInput value={values.styles.boxShadow?.match(/rgba?\(.*?\)/)?.[0] || '#3b82f6'} onChange={(v) => handleStyleChange('boxShadow', `0 0 20px 5px ${v}`)} />
                                </div>
                            )}
                        </div>
                    </InputGroup>
                </div>

                <hr className='border-gray-100' />

                {/* LAYOUT SECTION */}
                <div className="space-y-5">
                    <h4 className="text-xs font-bold text-gray-900 border-b border-gray-100 pb-2">Layout</h4>

                    <div className="grid grid-cols-2 gap-3">
                        <InputGroup label="Inner Space (Padding)">
                            <TextInput value={values.styles.padding || ''} onChange={(v) => handleStyleChange('padding', v)} placeholder="e.g 1rem" />
                        </InputGroup>
                        <InputGroup label="Outer Space (Margin)">
                            <TextInput value={values.styles.margin || ''} onChange={(v) => handleStyleChange('margin', v)} placeholder="e.g 1rem" />
                        </InputGroup>
                    </div>

                    <InputGroup label="Classes">
                        <div className="flex flex-wrap gap-1.5 p-2 bg-gray-50 border border-gray-200 rounded-md min-h-[40px]">
                            {values.className ? values.className.split(' ').filter((c: string) => c && c !== 'ai-selected-element').map((cls: string, i: number) => (
                                <span key={i} className="flex items-center gap-1 px-2 py-0.5 bg-gray-200 text-gray-700 text-[10px] font-medium rounded-full group hover:bg-red-50 hover:text-red-600 transition-colors cursor-pointer"
                                    onClick={() => {
                                        const classes = values.className.split(' ').filter((c: string) => c !== cls);
                                        handleChange('className', classes.join(' '));
                                    }}>
                                    {cls}
                                    <X size={10} className="text-gray-400 group-hover:text-red-500" />
                                </span>
                            )) : <span className="text-[10px] text-gray-400 italic">No classes</span>}
                        </div>
                        <input
                            type="text"
                            placeholder="Add class and press Enter..."
                            className="w-full bg-white border border-gray-200 text-[10px] text-gray-800 rounded-md px-3 py-1.5 outline-none focus:border-blue-500 transition-all mt-1"
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                    const val = (e.currentTarget as HTMLInputElement).value.trim();
                                    if (val) {
                                        const classes = values.className ? values.className.split(' ').filter(Boolean) : [];
                                        if (!classes.includes(val)) {
                                            handleChange('className', [...classes, val].join(' '));
                                        }
                                        (e.currentTarget as HTMLInputElement).value = '';
                                    }
                                }
                            }}
                        />
                    </InputGroup>
                </div>
            </div>

            {/* Simple Footer */}
            <div className="px-4 py-2 bg-gray-50 border-t border-gray-100 text-[10px] text-gray-400 flex justify-between">
                <span>Auto-saved</span>
            </div>
        </div>
    )
}

export default EditorPanel
