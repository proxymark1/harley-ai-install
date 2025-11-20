import React, { useState, useEffect, useRef } from 'react';
import { Settings, Mic, Send, Volume2, X, Plus, Trash2, Save, BookOpen, Search, Wifi, WifiOff, HardDrive, Cloud, Globe, Brain, Zap } from 'lucide-react';

// --- AUDIO UTILS ---
const writeString = (view, offset, string) => {
  for (let i = 0; i < string.length; i++) {
    view.setUint8(offset + i, string.charCodeAt(i));
  }
};

const encodeWAV = (samples, sampleRate) => {
  const buffer = new ArrayBuffer(44 + samples.length * 2);
  const view = new DataView(buffer);
  writeString(view, 0, 'RIFF');
  view.setUint32(4, 36 + samples.length * 2, true);
  writeString(view, 8, 'WAVE');
  writeString(view, 12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeString(view, 36, 'data');
  view.setUint32(40, samples.length * 2, true);
  const floatTo16BitPCM = (output, offset, input) => {
    for (let i = 0; i < input.length; i++, offset += 2) {
      const s = Math.max(-1, Math.min(1, input[i]));
      output.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7FFF, true);
    }
  };
  floatTo16BitPCM(view, 44, samples);
  return view;
};

const pcmToAudioBlob = (base64PCM, sampleRate = 24000) => {
  const binaryString = window.atob(base64PCM);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) bytes[i] = binaryString.charCodeAt(i);
  const int16Array = new Int16Array(bytes.buffer);
  const float32Array = new Float32Array(int16Array.length);
  for (let i = 0; i < int16Array.length; i++) float32Array[i] = int16Array[i] / 32768.0;
  const wavData = encodeWAV(float32Array, sampleRate);
  return new Blob([wavData], { type: 'audio/wav' });
};

// --- FOREST SPIRIT AVATAR ---
const ForestSpirit = ({ mood, isSpeaking }) => {
  return (
    <div className="relative w-72 h-72 flex items-center justify-center">
      {/* Nature Aura */}
      <div className={`absolute inset-0 rounded-full blur-3xl opacity-30 transition-colors duration-1000
        ${mood === 'thinking' ? 'bg-amber-300' :
          mood === 'searching' ? 'bg-blue-400' :
          mood === 'listening' ? 'bg-emerald-400' :
          isSpeaking ? 'bg-orange-300' : 'bg-green-200'}`}
      />

      {/* BODY */}
      <div className={`relative w-56 h-64 bg-slate-400 rounded-[45%] shadow-xl overflow-visible transition-transform duration-700 ease-in-out flex flex-col items-center justify-end pb-4
         ${mood === 'listening' ? 'scale-105 -translate-y-2' : 'animate-breathe'}`}
         style={{ background: 'linear-gradient(135deg, #94a3b8 0%, #64748b 100%)' }}
      >

        {/* EARS */}
        <div className="absolute -top-8 left-6 w-10 h-20 bg-slate-400 rounded-full rotate-[-15deg] -z-10 border-4 border-slate-500/20" />
        <div className="absolute -top-8 right-6 w-10 h-20 bg-slate-400 rounded-full rotate-[15deg] -z-10 border-4 border-slate-500/20" />

        {/* LEAF ON HEAD */}
        <div className={`absolute -top-6 left-1/2 -translate-x-1/2 w-12 h-12 text-emerald-500 drop-shadow-md origin-bottom transition-all duration-500
            ${mood === 'searching' ? 'animate-spin-slow text-blue-400' : 'animate-sway'}`}>
           <svg viewBox="0 0 24 24" fill="currentColor">
             <path d="M12 2L15.5 8.5C15.5 8.5 21 9.5 21 12C21 14.5 15.5 15.5 15.5 15.5L12 22L8.5 15.5C8.5 15.5 3 14.5 3 12C3 9.5 8.5 8.5 8.5 8.5L12 2Z" />
           </svg>
        </div>

        {/* EYES */}
        <div className="absolute top-20 w-full flex justify-center gap-12">
            <div className={`w-6 h-6 bg-slate-800 rounded-full relative transition-all duration-200 ${mood === 'listening' ? 'scale-125' : 'animate-blink'}`}>
               <div className="absolute top-1 left-1 w-2 h-2 bg-white rounded-full opacity-80" />
            </div>
            <div className={`w-6 h-6 bg-slate-800 rounded-full relative transition-all duration-200 ${mood === 'listening' ? 'scale-125' : 'animate-blink'}`}>
               <div className="absolute top-1 left-1 w-2 h-2 bg-white rounded-full opacity-80" />
            </div>
        </div>

        {/* NOSE/WHISKERS */}
        <div className="absolute top-28 w-4 h-2 bg-slate-800 rounded-full opacity-50" />
        <div className="absolute top-32 w-full px-8 flex justify-between opacity-30">
           <div className="space-y-2">
              <div className="w-8 h-0.5 bg-slate-800 rotate-12" />
              <div className="w-8 h-0.5 bg-slate-800" />
           </div>
           <div className="space-y-2">
              <div className="w-8 h-0.5 bg-slate-800 -rotate-12" />
              <div className="w-8 h-0.5 bg-slate-800" />
           </div>
        </div>

        {/* MOUTH */}
        <div className="absolute top-36">
            {isSpeaking ? (
               <div className="w-8 h-6 bg-red-900 rounded-full animate-talk border-2 border-slate-600 overflow-hidden">
                  <div className="w-4 h-4 bg-red-400 rounded-full absolute bottom-[-5px] left-2" />
               </div>
            ) : mood === 'searching' ? (
               <div className="w-6 h-2 bg-slate-800 rounded-full animate-pulse" />
            ) : (
               <div className="w-4 h-1 bg-slate-800 rounded-full opacity-60" />
            )}
        </div>

        {/* BELLY */}
        <div className="w-40 h-32 bg-orange-50 rounded-t-[50%] rounded-b-[40%] flex flex-col items-center pt-6 shadow-inner">
            <div className="flex gap-4 mb-2">
                <div className="text-slate-400 text-lg font-bold">^</div>
                <div className="text-slate-400 text-lg font-bold">^</div>
                <div className="text-slate-400 text-lg font-bold">^</div>
            </div>
            <div className="flex gap-4">
                <div className="text-slate-400 text-lg font-bold">^</div>
                <div className="text-slate-400 text-lg font-bold">^</div>
            </div>
        </div>
      </div>
    </div>
  );
};

const ChatMessage = ({ role, text, thoughts }) => (
  <div className={`flex w-full mb-6 ${role === 'user' ? 'justify-end' : 'justify-start'}`}>
    <div className={`flex flex-col max-w-[85%] ${role === 'user' ? 'items-end' : 'items-start'}`}>

        {/* Thought Process Bubble (if exists) */}
        {thoughts && thoughts.length > 0 && (
            <div className="mb-2 bg-stone-100 border border-stone-200 rounded-xl p-3 text-xs font-mono text-stone-500 w-full space-y-1">
                <div className="flex items-center gap-2 font-bold text-stone-400 uppercase tracking-wider border-b border-stone-200 pb-1 mb-2">
                    <Brain size={12} /> Agent Process
                </div>
                {thoughts.map((t, i) => (
                    <div key={i} className="flex gap-2">
                        <span className="text-stone-300 select-none">{i+1}.</span>
                        <span>{t}</span>
                    </div>
                ))}
            </div>
        )}

        {/* Main Message */}
        <div className={`p-4 rounded-2xl shadow-sm border text-sm leading-relaxed
          ${role === 'user'
            ? 'bg-emerald-600 text-white rounded-br-none'
            : 'bg-white text-slate-700 border-slate-200 rounded-bl-none'
          }`}
        >
          {text}
        </div>
    </div>
  </div>
);

// --- MAIN APP ---

export default function ForestSpiritApp() {
  // Settings
  const [provider, setProvider] = useState('gemini'); // 'gemini' or 'ollama'
  const [apiKey, setApiKey] = useState('');
  const [ollamaUrl, setOllamaUrl] = useState('http://localhost:11434');
  const [ollamaModel, setOllamaModel] = useState('llama3');
  const [tavilyKey, setTavilyKey] = useState('');

  // State
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [memories, setMemories] = useState([]);
  const [researchMode, setResearchMode] = useState(false);

  // Status
  const [isLoading, setIsLoading] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [statusText, setStatusText] = useState('');
  const [mood, setMood] = useState('idle');
  const [currentThoughts, setCurrentThoughts] = useState([]); // Store thoughts during generation

  const [showSettings, setShowSettings] = useState(false);
  const [newMemoryTitle, setNewMemoryTitle] = useState('');
  const [newMemoryContent, setNewMemoryContent] = useState('');

  const chatRef = useRef(null);
  const audioRef = useRef(null);
  const recognitionRef = useRef(null);

  // --- INIT ---
  useEffect(() => {
    // Load Config
    setApiKey(localStorage.getItem('forest_api_key') || '');
    setOllamaUrl(localStorage.getItem('forest_ollama_url') || 'http://localhost:11434');
    setTavilyKey(localStorage.getItem('forest_tavily_key') || '');

    const savedMemories = localStorage.getItem('forest_memories');
    if (savedMemories) {
        setMemories(JSON.parse(savedMemories));
    } else {
        setMemories([{ id: 'init', title: 'Identity', content: 'You are Mori, a helpful forest spirit assistant. You are wise, calm, and helpful.' }]);
    }

    // Init Speech
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        recognitionRef.current = new SpeechRecognition();
        recognitionRef.current.continuous = false;
        recognitionRef.current.interimResults = false;
        recognitionRef.current.onresult = (event) => {
            const transcript = event.results[0][0].transcript;
            setInput(transcript);
            handleSend(transcript);
        };
        recognitionRef.current.onend = () => {
            setIsListening(false);
            setMood('idle');
        };
    }
  }, []);

  useEffect(() => {
    if (chatRef.current) chatRef.current.scrollTop = chatRef.current.scrollHeight;
  }, [messages, currentThoughts]);

  // --- LOGIC ---

  const saveMemory = () => {
    if (!newMemoryTitle || !newMemoryContent) return;
    const newSet = { id: Date.now().toString(), title: newMemoryTitle, content: newMemoryContent };
    const updated = [...memories, newSet];
    setMemories(updated);
    localStorage.setItem('forest_memories', JSON.stringify(updated));
    setNewMemoryTitle('');
    setNewMemoryContent('');
  };

  const deleteMemory = (id) => {
    const updated = memories.filter(d => d.id !== id);
    setMemories(updated);
    localStorage.setItem('forest_memories', JSON.stringify(updated));
  };

  const toggleListening = () => {
    if (isListening) {
        recognitionRef.current?.stop();
    } else {
        setIsListening(true);
        setMood('listening');
        recognitionRef.current?.start();
    }
  };

  // --- AGENTIC SEARCH LOGIC ---

  const performTavilySearch = async (query) => {
      if (!tavilyKey) return null;
      try {
          const response = await fetch("https://api.tavily.com/search", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                  api_key: tavilyKey,
                  query: query,
                  search_depth: "basic",
                  include_answer: true,
                  max_results: 3
              })
          });
          const data = await response.json();
          return data.results.map(r => `Title: ${r.title}\nURL: ${r.url}\nContent: ${r.content}`).join('\n\n');
      } catch (e) {
          console.error("Search Failed", e);
          return null;
      }
  };

  const handleSend = async (overrideInput) => {
    const textToSend = overrideInput || input;
    if (!textToSend.trim()) return;

    setMessages(prev => [...prev, { role: 'user', text: textToSend }]);
    setInput('');
    setIsLoading(true);
    setMood('thinking');
    setCurrentThoughts([]); // Reset thoughts for this turn

    // 1. CONTEXT
    const context = memories.map(m => `[MEMORY: ${m.title}]\n${m.content}`).join('\n\n');
    let fullContext = `You are Mori, a Forest Spirit assistant. \n\nCONTEXT:\n${context}`;
    let aiText = "";
    const thoughts = [];

    try {
        // --- PATH A: RESEARCH MODE ---
        if (researchMode && (tavilyKey || provider === 'gemini')) {
            setMood('searching');

            // Step 1: Generate Search Query
            setStatusText("Planning search...");
            thoughts.push("Analyzing user request for search topics...");
            setCurrentThoughts([...thoughts]);

            let searchQuery = textToSend;

            // If using Ollama, we need to ask it to formulate a query first
            if (provider === 'ollama' && tavilyKey) {
                 const queryResp = await fetch(`${ollamaUrl}/api/generate`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        model: ollamaModel,
                        prompt: `Extract a simple, effective web search query to answer this user request: "${textToSend}". Respond ONLY with the search query, no quotes.`,
                        stream: false
                    })
                 });
                 const queryData = await queryResp.json();
                 searchQuery = queryData.response.trim();
            }

            thoughts.push(`Generated Search Query: "${searchQuery}"`);
            setCurrentThoughts([...thoughts]);
            setStatusText(`Searching: ${searchQuery.substring(0, 20)}...`);

            // Step 2: Execute Search
            let searchResults = "";

            if (provider === 'gemini' && !tavilyKey) {
                // Use Gemini's built-in tool
                // Note: We don't have a direct "Get Query" step for Gemini Tool use in this simple flow,
                // we just enable the tool in the final call.
                thoughts.push("Delegating search to Gemini Knowledge Engine...");
            } else if (tavilyKey) {
                // Use Tavily (Works for both Ollama AND Gemini)
                const rawResults = await performTavilySearch(searchQuery);
                if (rawResults) {
                    searchResults = rawResults;
                    thoughts.push("Retrieved search results from Tavily.");
                    thoughts.push("Reading and analyzing content...");
                } else {
                    thoughts.push("Search returned no results. Using internal knowledge.");
                }
            }
            setCurrentThoughts([...thoughts]);

            // Step 3: Final Synthesis
            setStatusText("Synthesizing answer...");

            if (searchResults) {
                fullContext += `\n\n[WEB SEARCH RESULTS]:\n${searchResults}\n\nINSTRUCTION: Answer the user's request using the search results above. Cite sources if possible.`;
            }
        }

        // --- PATH B: GENERATE RESPONSE ---

        if (provider === 'gemini') {
             const tools = (researchMode && !tavilyKey) ? [{ google_search: {} }] : [];

             const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    contents: [{ parts: [{ text: fullContext + "\n\nUser: " + textToSend }] }],
                    tools: tools
                })
            });
            const data = await response.json();
            aiText = data.candidates?.[0]?.content?.parts?.[0]?.text || "I couldn't connect to the stars.";

            // Check for Gemini Grounding
            const grounding = data.candidates?.[0]?.groundingMetadata;
            if (grounding?.groundingChunks?.length > 0) {
                thoughts.push("Verified facts with Google Search.");
            }

            speak(aiText);

        } else {
            // OLLAMA GENERATION
            const response = await fetch(`${ollamaUrl}/api/chat`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    model: ollamaModel,
                    messages: [
                        { role: 'system', content: fullContext },
                        { role: 'user', content: textToSend }
                    ],
                    stream: false
                })
            });
            const data = await response.json();
            aiText = data.message?.content || "My local spirit is silent.";
        }

        setCurrentThoughts([...thoughts, "Response generated."]);
        setMessages(prev => [...prev, { role: 'assistant', text: aiText, thoughts: thoughts }]);

    } catch (error) {
        console.error(error);
        setMessages(prev => [...prev, { role: 'error', text: "Connection interrupted. " + error.message }]);
    } finally {
        setIsLoading(false);
        setMood('idle');
        setStatusText('');
        setCurrentThoughts([]);
    }
  };

  const speak = async (text) => {
    if (provider !== 'gemini') return;

    try {
      const ttsResponse = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-tts:generateContent?key=${apiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text }] }],
          generationConfig: {
            responseModalities: ["AUDIO"],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: { voiceName: "Kore" }
              }
            }
          }
        })
      });
      const ttsData = await ttsResponse.json();
      const audioBase64 = ttsData.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (audioBase64) {
        const audioBlob = pcmToAudioBlob(audioBase64);
        const audioUrl = URL.createObjectURL(audioBlob);
        if (audioRef.current) {
          audioRef.current.src = audioUrl;
          audioRef.current.play();
          setIsSpeaking(true);
          audioRef.current.onended = () => { setIsSpeaking(false); };
        }
      }
    } catch (e) { console.error("TTS Error", e); }
  };

  // --- RENDER ---
  return (
    <div className="min-h-screen bg-stone-100 text-slate-800 font-sans flex flex-col md:flex-row overflow-hidden">
      <style>{`
        @keyframes breathe { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.02); } }
        .animate-breathe { animation: breathe 6s infinite ease-in-out; }
        @keyframes sway { 0%, 100% { transform: rotate(-5deg); } 50% { transform: rotate(5deg); } }
        .animate-sway { animation: sway 3s infinite ease-in-out; }
        @keyframes spin-slow { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        .animate-spin-slow { animation: spin-slow 3s linear infinite; }
        @keyframes blink { 0%, 96%, 100% { transform: scaleY(1); } 98% { transform: scaleY(0.1); } }
        .animate-blink { animation: blink 5s infinite; }
        @keyframes talk { 0%, 100% { height: 6px; } 50% { height: 16px; } }
        .animate-talk { animation: talk 0.2s infinite; }
      `}</style>

      <audio ref={audioRef} className="hidden" />

      {/* LEFT: AVATAR & STATUS */}
      <div className="flex-1 bg-stone-200/50 flex flex-col items-center justify-center p-8 relative border-r border-stone-300">

         {/* Status Bar */}
         <div className="absolute top-6 left-6 flex flex-col gap-2">
            <div className={`flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold tracking-wide
                ${provider === 'gemini' ? 'bg-blue-100 text-blue-700' : 'bg-orange-100 text-orange-700'}`}>
                {provider === 'gemini' ? <Cloud size={14} /> : <HardDrive size={14} />}
                {provider === 'gemini' ? 'CLOUD MODE' : 'LOCAL MODE'}
            </div>
            {researchMode && (
                <div className="flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold tracking-wide bg-purple-100 text-purple-700 animate-in fade-in">
                    <Globe size={14} /> RESEARCH AGENT
                </div>
            )}
         </div>

         <ForestSpirit mood={mood} isSpeaking={isSpeaking} />

         <div className="mt-16 text-center h-12">
            <h1 className="text-3xl font-bold text-slate-700 tracking-tight">Mori</h1>
            <p className="text-stone-500 text-sm mt-2 font-medium animate-pulse">
                {statusText || (isListening ? "Listening..." : isSpeaking ? "Speaking..." : "Forest Guardian")}
            </p>
         </div>
      </div>

      {/* RIGHT: INTERFACE */}
      <div className={`flex-1 flex flex-col bg-stone-50 transition-all duration-500 relative ${showSettings ? 'translate-x-0' : ''}`}>

        {/* HEADER */}
        <div className="h-16 border-b border-stone-200 bg-white/50 backdrop-blur flex items-center justify-between px-6">
           <div className="flex items-center gap-2 text-stone-600">
              <BookOpen size={18} />
              <span className="text-sm font-semibold">Memory</span>
              <span className="bg-stone-200 text-stone-600 px-2 py-0.5 rounded-full text-xs">{memories.length}</span>
           </div>
           <button
             onClick={() => setShowSettings(!showSettings)}
             className={`p-2 rounded-xl transition-colors ${showSettings ? 'bg-emerald-500 text-white' : 'hover:bg-stone-200 text-stone-500'}`}
           >
             <Settings size={20} />
           </button>
        </div>

        {showSettings ? (
            /* SETTINGS PANEL */
            <div className="flex-1 overflow-y-auto p-8 space-y-8 animate-in fade-in slide-in-from-right-4">

                {/* PROVIDER SELECTOR */}
                <section className="space-y-4">
                   <h3 className="text-xs font-bold text-stone-400 uppercase tracking-widest">Brain Source</h3>
                   <div className="grid grid-cols-2 gap-4">
                      <button
                        onClick={() => setProvider('gemini')}
                        className={`p-4 rounded-2xl border-2 text-left transition-all
                            ${provider === 'gemini' ? 'border-blue-500 bg-blue-50' : 'border-stone-200 hover:border-stone-300'}`}
                      >
                        <div className="font-bold text-slate-700 flex items-center gap-2"><Cloud size={16} /> Gemini Cloud</div>
                        <div className="text-xs text-slate-500 mt-1">Smartest. Native Search. TTS.</div>
                      </button>

                      <button
                        onClick={() => setProvider('ollama')}
                        className={`p-4 rounded-2xl border-2 text-left transition-all
                            ${provider === 'ollama' ? 'border-orange-500 bg-orange-50' : 'border-stone-200 hover:border-stone-300'}`}
                      >
                        <div className="font-bold text-slate-700 flex items-center gap-2"><HardDrive size={16} /> Local (Ollama)</div>
                        <div className="text-xs text-slate-500 mt-1">Private. Requires app running.</div>
                      </button>
                   </div>

                   {provider === 'gemini' ? (
                      <div className="space-y-2">
                        <label className="text-sm font-medium text-stone-600">Gemini API Key</label>
                        <input
                            type="password"
                            value={apiKey}
                            onChange={(e) => {
                                setApiKey(e.target.value);
                                localStorage.setItem('forest_api_key', e.target.value);
                            }}
                            className="w-full p-3 rounded-xl bg-white border border-stone-300 text-sm outline-none focus:border-blue-400"
                            placeholder="Enter API Key"
                        />
                      </div>
                   ) : (
                      <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                             <div className="space-y-2">
                                <label className="text-sm font-medium text-stone-600">Ollama URL</label>
                                <input
                                    value={ollamaUrl}
                                    onChange={(e) => {
                                        setOllamaUrl(e.target.value);
                                        localStorage.setItem('forest_ollama_url', e.target.value);
                                    }}
                                    className="w-full p-3 rounded-xl bg-white border border-stone-300 text-sm outline-none focus:border-orange-400"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-stone-600">Model Name</label>
                                <input
                                    value={ollamaModel}
                                    onChange={(e) => setOllamaModel(e.target.value)}
                                    className="w-full p-3 rounded-xl bg-white border border-stone-300 text-sm outline-none focus:border-orange-400"
                                    placeholder="llama3"
                                />
                            </div>
                        </div>
                      </div>
                   )}
                </section>

                {/* RESEARCH CONFIG */}
                <section className="space-y-4 pt-4 border-t border-stone-200">
                   <h3 className="text-xs font-bold text-stone-400 uppercase tracking-widest flex items-center gap-2">
                       <Globe size={14} /> Research Configuration
                   </h3>
                   <div className="bg-purple-50 border border-purple-100 p-4 rounded-xl space-y-3">
                       <p className="text-xs text-purple-800">To enable <strong>Agentic Web Search</strong> for Local Models, you need a search provider.</p>
                       <div className="space-y-2">
                            <label className="text-sm font-medium text-stone-600">Tavily API Key (Optional)</label>
                            <input
                                type="password"
                                value={tavilyKey}
                                onChange={(e) => {
                                    setTavilyKey(e.target.value);
                                    localStorage.setItem('forest_tavily_key', e.target.value);
                                }}
                                className="w-full p-3 rounded-xl bg-white border border-purple-200 text-sm outline-none focus:border-purple-400"
                                placeholder="tvly-..."
                            />
                            <p className="text-[10px] text-stone-400">Use Tavily for cleaner data (great for agents). If empty, Cloud mode uses Google Search.</p>
                        </div>
                   </div>
                </section>

                {/* MEMORY BANK */}
                <section className="space-y-4 pt-4 border-t border-stone-200">
                    <h3 className="text-xs font-bold text-stone-400 uppercase tracking-widest">Long-term Memory</h3>
                    <div className="space-y-2">
                        {memories.map(m => (
                            <div key={m.id} className="flex justify-between items-center bg-white p-3 rounded-xl border border-stone-200 shadow-sm">
                                <span className="text-sm font-medium text-stone-700">{m.title}</span>
                                <button onClick={() => deleteMemory(m.id)} className="text-stone-400 hover:text-red-500"><Trash2 size={16}/></button>
                            </div>
                        ))}
                    </div>
                    <div className="bg-stone-200/50 p-4 rounded-xl space-y-3">
                        <input
                            placeholder="Memory Title (e.g. Grocery List)"
                            value={newMemoryTitle}
                            onChange={e => setNewMemoryTitle(e.target.value)}
                            className="w-full p-2 rounded-lg border-none text-sm"
                        />
                        <textarea
                            placeholder="Details to remember..."
                            value={newMemoryContent}
                            onChange={e => setNewMemoryContent(e.target.value)}
                            className="w-full p-2 rounded-lg border-none text-sm h-20 resize-none"
                        />
                        <button
                            onClick={saveMemory}
                            className="w-full py-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg text-sm font-bold flex items-center justify-center gap-2"
                        >
                            <Plus size={16}/> Add to Memory
                        </button>
                    </div>
                </section>
            </div>
        ) : (
            /* CHAT AREA */
            <>
                <div ref={chatRef} className="flex-1 overflow-y-auto p-6">
                    {messages.length === 0 && (
                        <div className="h-full flex flex-col items-center justify-center text-stone-400 space-y-4 opacity-60">
                            <div className="w-16 h-16 bg-stone-200 rounded-full flex items-center justify-center">
                                <Mic size={24} />
                            </div>
                            <p>Say "Hello" to start</p>
                        </div>
                    )}
                    {messages.map((m, i) => <ChatMessage key={i} role={m.role} text={m.text} thoughts={m.thoughts} />)}

                    {/* CURRENT THOUGHTS (Streaming) */}
                    {isLoading && currentThoughts.length > 0 && (
                         <div className="mb-6 flex w-full justify-start">
                            <div className="max-w-[85%] w-full space-y-1">
                                <div className="bg-stone-100 border border-stone-200 rounded-xl p-3 text-xs font-mono text-stone-500 w-full animate-pulse">
                                    <div className="flex items-center gap-2 font-bold text-stone-400 uppercase tracking-wider border-b border-stone-200 pb-1 mb-2">
                                        <Zap size={12} className="text-yellow-500"/> Active Thought Stream
                                    </div>
                                    {currentThoughts.map((t, i) => (
                                        <div key={i} className="flex gap-2">
                                            <span className="text-stone-300">{i+1}.</span>
                                            <span>{t}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* INPUT AREA */}
                <div className="p-4 bg-white border-t border-stone-200">
                    <div className="flex gap-2 items-center mb-2">
                        <button
                            onClick={() => setResearchMode(!researchMode)}
                            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold border transition-all
                                ${researchMode ? 'bg-purple-100 text-purple-700 border-purple-200' : 'bg-white text-stone-400 border-stone-200 hover:border-stone-300'}`}
                        >
                            <Globe size={12} /> {researchMode ? 'Research ON' : 'Research OFF'}
                        </button>
                    </div>
                    <div className="flex gap-2">
                        <button
                            onClick={toggleListening}
                            className={`p-4 rounded-2xl transition-all duration-300 ${isListening ? 'bg-red-500 text-white animate-pulse' : 'bg-stone-100 text-stone-600 hover:bg-stone-200'}`}
                        >
                            {isListening ? <Wifi size={24} /> : <Mic size={24} />}
                        </button>
                        <input
                            value={input}
                            onChange={e => setInput(e.target.value)}
                            onKeyDown={e => e.key === 'Enter' && handleSend()}
                            placeholder={isListening ? "Listening..." : researchMode ? "Enter a research topic..." : "Message Mori..."}
                            className="flex-1 bg-stone-100 rounded-2xl px-4 text-stone-700 outline-none focus:ring-2 focus:ring-emerald-500/20"
                        />
                        <button
                            onClick={() => handleSend()}
                            disabled={!input.trim() || isLoading}
                            className="p-4 bg-emerald-500 text-white rounded-2xl hover:bg-emerald-600 disabled:opacity-50 transition-colors"
                        >
                            <Send size={24} />
                        </button>
                    </div>
                </div>
            </>
        )}

      </div>
    </div>
  );
}
