
import React, { useState, useRef, useEffect } from 'react';
import { ai, encodeAudio, decode, decodeAudioData, getSystemInstruction, generateImage, provideCodeTool } from '../geminiService';
import { Message } from '../types';
import Button from './Button';
import { Modality, LiveServerMessage } from '@google/genai';

type VoiceType = 'male' | 'female';
type ConnectionStatus = 'idle' | 'connecting' | 'connected' | 'error';

const translations = {
  ar: {
    welcome: 'مرحباً بك قائدي، أنا AI WEB PRO. نظامك السيادي للبرمجة المتقدمة، هندسة السيارات، والتحليل الاستراتيجي العالمي.',
    maleVoice: '👨‍💼 رجل',
    femaleVoice: '👩‍💼 امرأة',
    inCall: 'اتصال مشفر نشط',
    readyCall: 'نظام الاتصال جاهز',
    connecting: 'جاري تأمين الاتصال...',
    error: 'فشل في النظام',
    placeholder: 'أدخل أوامرك البرمجية أو الاستراتيجية هنا...',
    copy: 'نسخ المصدر',
    copied: 'تم النسخ ✅',
    download: 'تحميل كملف',
    userLabel: 'المستخدم',
    aiLabel: 'AI WEB PRO',
    footer: 'AI WEB • SUPREME INTELLIGENCE SYSTEM 2026',
    statusLabel: 'النظام النشط',
    capture: 'التقاط عينة',
    close: 'إغلاق',
    camera: 'كاميرا التحليل',
    generating: 'جاري توليد الكود الاستراتيجي...'
  },
  en: {
    welcome: 'Welcome Commander, I am AI WEB PRO. Your sovereign system for advanced programming, automotive engineering, and global strategic analysis.',
    maleVoice: '👨‍💼 Male',
    femaleVoice: '👩‍💼 Female',
    inCall: 'Encrypted Call Active',
    readyCall: 'Comm System Ready',
    connecting: 'Securing Connection...',
    error: 'System Failure',
    placeholder: 'Enter your programming or strategic commands...',
    copy: 'Copy Source',
    copied: 'Copied ✅',
    download: 'Download File',
    userLabel: 'User',
    aiLabel: 'AI WEB PRO',
    footer: 'AI WEB • SUPREME INTELLIGENCE SYSTEM 2026',
    statusLabel: 'Active System',
    capture: 'Capture Sample',
    close: 'Close',
    camera: 'Analysis Camera',
    generating: 'Generating Strategic Code...'
  }
};

const CodeBlock: React.FC<{ code: string; language?: string; lang: 'ar' | 'en' }> = ({ code, language, lang }) => {
  const [copied, setCopied] = useState(false);
  const t = translations[lang];

  const handleCopy = async () => {
    await navigator.clipboard.writeText(code.trim());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const ext = language === 'javascript' ? 'js' : language === 'python' ? 'py' : language === 'html' ? 'html' : language === 'css' ? 'css' : 'txt';
    const blob = new Blob([code.trim()], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ai_web_source_${Date.now()}.${ext}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const isEmpty = !code || code.trim().length === 0;

  return (
    <div className="relative my-8 group overflow-hidden rounded-2xl border border-blue-500/20 bg-[#05080f] shadow-[0_20px_50px_rgba(0,0,0,0.6)] w-full ltr">
      <div className="flex items-center justify-between px-5 py-3 bg-white/5 border-b border-white/5">
        <div className="flex items-center gap-3">
           <div className="flex gap-1.5">
             <span className="w-2.5 h-2.5 rounded-full bg-[#ff5f56]"></span>
             <span className="w-2.5 h-2.5 rounded-full bg-[#ffbd2e]"></span>
             <span className="w-2.5 h-2.5 rounded-full bg-[#27c93f]"></span>
           </div>
           <span className="ml-3 text-[11px] font-black text-blue-400 uppercase tracking-widest">{language || 'SOURCE'}</span>
        </div>
        {!isEmpty && (
          <div className="flex gap-4">
            <button onClick={handleDownload} className="text-[10px] font-bold text-slate-400 hover:text-white transition-all flex items-center gap-1">
              💾 {t.download}
            </button>
            <button onClick={handleCopy} className="text-[10px] font-bold text-slate-400 hover:text-white transition-all flex items-center gap-1">
              {copied ? `✅ ${t.copied}` : `📋 ${t.copy}`}
            </button>
          </div>
        )}
      </div>
      <div className="p-5 md:p-8 overflow-x-auto custom-scrollbar min-h-[120px] bg-[#020617]/50">
        {isEmpty ? (
          <div className="flex items-center gap-3 text-blue-400/50 animate-pulse font-mono text-sm py-4">
            <div className="w-2 h-2 bg-blue-500 rounded-full animate-ping"></div>
            {t.generating}
          </div>
        ) : (
          <pre className="text-[14px] md:text-[16px] font-mono text-blue-100 leading-relaxed text-left whitespace-pre">
            <code>{code.trim()}</code>
          </pre>
        )}
      </div>
      <div className="px-5 py-2 bg-blue-600/10 border-t border-white/5 flex items-center justify-between">
        <span className="text-[8px] font-black text-blue-400/50 uppercase tracking-[0.2em]">System Output Protocol V4.2</span>
        <span className="text-[8px] font-black text-white/20 uppercase">Encrypted</span>
      </div>
    </div>
  );
};

interface ChatInterfaceProps {
  lang: 'ar' | 'en';
  onToggleLang: () => void;
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({ lang, onToggleLang }) => {
  const t = translations[lang];
  const [messages, setMessages] = useState<Message[]>([
    { id: '1', role: 'assistant', content: t.welcome, timestamp: new Date() }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isCalling, setIsCalling] = useState(false);
  const [connStatus, setConnStatus] = useState<ConnectionStatus>('idle');
  const [selectedVoice, setSelectedVoice] = useState<VoiceType>('male');
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isCameraActive, setIsCameraActive] = useState(false);

  const scrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sessionPromiseRef = useRef<Promise<any> | null>(null);
  const outAudioContextRef = useRef<AudioContext | null>(null);
  const inAudioContextRef = useRef<AudioContext | null>(null);
  const nextStartTimeRef = useRef(0);
  const activeSourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const currentLiveMessageId = useRef<string | null>(null);
  const currentOutputTranscription = useRef("");

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: 'smooth'
      });
    }
  }, [messages, isLoading]);

  const stopAllAudio = () => {
    activeSourcesRef.current.forEach(source => { try { source.stop(); } catch(e) {} });
    activeSourcesRef.current.clear();
    nextStartTimeRef.current = 0;
  };

  const startCall = async () => {
    if (isCalling || connStatus === 'connecting') { endCall(); return; }
    setConnStatus('connecting');
    stopAllAudio();
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (!outAudioContextRef.current) outAudioContextRef.current = new AudioContext({ sampleRate: 24000 });
      const outCtx = outAudioContextRef.current;
      if (outCtx.state === 'suspended') await outCtx.resume();
      const inCtx = new AudioContext({ sampleRate: 16000 });
      inAudioContextRef.current = inCtx;
      const voiceName = selectedVoice === 'male' ? 'Fenrir' : 'Kore';
      
      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-12-2025',
        config: {
          responseModalities: [Modality.AUDIO],
          systemInstruction: getSystemInstruction(lang),
          tools: [{ functionDeclarations: [provideCodeTool] }],
          speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName } } },
          inputAudioTranscription: {},
          outputAudioTranscription: {}
        },
        callbacks: {
          onopen: () => {
            setConnStatus('connected'); setIsCalling(true);
            const source = inCtx.createMediaStreamSource(stream);
            const scriptProcessor = inCtx.createScriptProcessor(4096, 1, 1);
            scriptProcessor.onaudioprocess = (e) => {
              const inputData = e.inputBuffer.getChannelData(0);
              const int16 = new Int16Array(inputData.length);
              for (let i = 0; i < inputData.length; i++) int16[i] = inputData[i] * 32768;
              sessionPromise.then(s => s.sendRealtimeInput({ media: { data: encodeAudio(new Uint8Array(int16.buffer)), mimeType: 'audio/pcm;rate=16000' } }));
            };
            source.connect(scriptProcessor); scriptProcessor.connect(inCtx.destination);
            (window as any).callProcessor = scriptProcessor; (window as any).callStream = stream;
          },
          onmessage: async (m: LiveServerMessage) => {
            // Handle Code Tool Calls
            if (m.toolCall) {
              for (const fc of m.toolCall.functionCalls) {
                if (fc.name === 'provide_code') {
                  const { language, code, explanation } = fc.args as any;
                  const formattedCode = `\n\`\`\`${language}\n${code}\n\`\`\``;
                  updateAssistantMessage(explanation ? explanation + formattedCode : formattedCode, true);
                  sessionPromise.then(s => s.sendToolResponse({
                    functionResponses: [{ id: fc.id, name: fc.name, response: { result: "Code processed and rendered." } }]
                  }));
                }
              }
            }

            // CRITICAL: Handle text parts directly from the turn (for code blocks)
            if (m.serverContent?.modelTurn?.parts) {
              for (const part of m.serverContent.modelTurn.parts) {
                if (part.text) {
                  currentOutputTranscription.current += part.text;
                  updateAssistantMessage(currentOutputTranscription.current);
                }
              }
            }

            // Handle Audio Transcription as fallback/complement
            if (m.serverContent?.outputTranscription) {
              // Only add if it's significantly new text to avoid double-rendering with parts.text
              const newText = m.serverContent.outputTranscription.text;
              if (!currentOutputTranscription.current.includes(newText)) {
                currentOutputTranscription.current += newText;
                updateAssistantMessage(currentOutputTranscription.current);
              }
            }

            // Handle Audio Output
            const base64Audio = m.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
            if (base64Audio) {
              const audioBuffer = await decodeAudioData(decode(base64Audio), outCtx);
              const source = outCtx.createBufferSource();
              source.buffer = audioBuffer; source.connect(outCtx.destination);
              nextStartTimeRef.current = Math.max(nextStartTimeRef.current, outCtx.currentTime);
              source.start(nextStartTimeRef.current); nextStartTimeRef.current += audioBuffer.duration;
              activeSourcesRef.current.add(source); source.onended = () => activeSourcesRef.current.delete(source);
            }

            if (m.serverContent?.interrupted) stopAllAudio();
            if (m.serverContent?.turnComplete) {
              currentLiveMessageId.current = null;
              currentOutputTranscription.current = "";
            }
          },
          onclose: () => { setIsCalling(false); setConnStatus('idle'); },
          onerror: () => { setConnStatus('error'); setIsCalling(false); }
        }
      });
      sessionPromiseRef.current = sessionPromise;
    } catch (e) { setConnStatus('error'); setIsCalling(false); }
  };

  const endCall = () => {
    setIsCalling(false); setConnStatus('idle'); stopAllAudio();
    if ((window as any).callProcessor) (window as any).callProcessor.disconnect();
    if ((window as any).callStream) (window as any).callStream.getTracks().forEach((t: any) => t.stop());
    if (sessionPromiseRef.current) sessionPromiseRef.current.then(s => s.close());
    currentLiveMessageId.current = null;
  };

  const startCamera = async () => {
    try {
      setIsCameraActive(true);
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      if (videoRef.current) videoRef.current.srcObject = stream;
    } catch (err) {
      console.error("Camera error:", err);
      setIsCameraActive(false);
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      (videoRef.current.srcObject as MediaStream).getTracks().forEach(track => track.stop());
    }
    setIsCameraActive(false);
  };

  const captureImage = () => {
    if (videoRef.current && canvasRef.current) {
      const context = canvasRef.current.getContext('2d');
      canvasRef.current.width = videoRef.current.videoWidth;
      canvasRef.current.height = videoRef.current.videoHeight;
      context?.drawImage(videoRef.current, 0, 0);
      setSelectedImage(canvasRef.current.toDataURL('image/jpeg'));
      stopCamera();
    }
  };

  const updateAssistantMessage = (text: string, forceNew = false) => {
    setMessages(prev => {
      if (!currentLiveMessageId.current || forceNew) {
        const newId = 'live-' + Date.now();
        currentLiveMessageId.current = forceNew ? null : newId;
        return [...prev, { id: newId, role: 'assistant', content: text, timestamp: new Date() }];
      }
      return prev.map(m => m.id === currentLiveMessageId.current ? { ...m, content: text } : m);
    });
  };

  const renderMessageContent = (content: string) => {
    const segments = [];
    let lastIndex = 0;
    // Enhanced regex to handle unclosed blocks at end of stream
    const codeRegex = /```(\w+)?\n?([\s\S]*?)(?:```|$)/g;
    let match;

    while ((match = codeRegex.exec(content)) !== null) {
      if (match.index > lastIndex) {
        const text = content.substring(lastIndex, match.index);
        if (text.trim()) segments.push({ type: 'text', content: text });
      }
      segments.push({
        type: 'code',
        language: (match[1] || '').trim(),
        code: match[2] || ''
      });
      lastIndex = codeRegex.lastIndex;
    }

    if (lastIndex < content.length) {
      const text = content.substring(lastIndex);
      if (text.trim()) segments.push({ type: 'text', content: text });
    }

    if (segments.length === 0 && content.trim()) {
      segments.push({ type: 'text', content });
    }

    return segments.map((seg, i) => {
      if (seg.type === 'code') {
        return <CodeBlock key={i} language={seg.language} code={seg.code} lang={lang} />;
      }
      return <div key={i} className="whitespace-pre-wrap leading-relaxed mb-4 text-slate-100">{seg.content}</div>;
    });
  };

  const handleSend = async () => {
    if (!input.trim() && !selectedImage) return;
    const userMsg: Message = { id: Date.now().toString(), role: 'user', content: input, timestamp: new Date(), attachment: selectedImage || undefined };
    setMessages(prev => [...prev, userMsg]);
    setIsLoading(true); setInput(''); setSelectedImage(null);

    try {
      if (/صمم|ارسم|صورة|image|draw/i.test(userMsg.content) && !userMsg.attachment) {
        const imageUrl = await generateImage(userMsg.content);
        if (imageUrl) setMessages(prev => [...prev, { id: Date.now().toString(), role: 'assistant', content: lang === 'ar' ? "تم توليد النموذج بنجاح قائدي:" : "System has successfully generated the model, Commander:", timestamp: new Date(), attachment: imageUrl }]);
      } else {
        const parts: any[] = [];
        if (userMsg.attachment) {
          parts.push({ inlineData: { data: userMsg.attachment.split(',')[1], mimeType: 'image/jpeg' } });
        }
        parts.push({ text: userMsg.content || (lang === 'ar' ? 'حلل البيانات في هذه الصورة بأقصى دقة فنية' : 'Analyze image with max precision') });
        
        const response = await ai.models.generateContent({ 
          model: 'gemini-3-pro-preview', 
          contents: [{ parts }], 
          config: { systemInstruction: getSystemInstruction(lang), tools: [{ googleSearch: {} }] } 
        });
        setMessages(prev => [...prev, { id: Date.now().toString(), role: 'assistant', content: response.text, timestamp: new Date() }]);
      }
    } catch (e) { 
      setMessages(prev => [...prev, { id: Date.now().toString(), role: 'assistant', content: lang === 'ar' ? "خطأ تقني في النظام." : "System error.", timestamp: new Date() }]);
    } finally { setIsLoading(false); }
  };

  return (
    <div className="flex flex-col h-[100dvh] max-w-7xl mx-auto px-2 md:px-4 py-3 md:py-6 bg-[#020617] font-sans">
      {isCameraActive && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95 p-4 animate-in fade-in duration-300">
          <div className="glass-card w-full max-w-2xl rounded-[2.5rem] overflow-hidden flex flex-col border-blue-500/20">
            <video ref={videoRef} autoPlay playsInline className="w-full bg-black aspect-video object-cover"></video>
            <div className="p-8 flex justify-between gap-6 bg-[#0f172a]">
              <Button onClick={stopCamera} variant="secondary" className="flex-1 rounded-2xl">{t.close}</Button>
              <Button onClick={captureImage} className="flex-1 rounded-2xl bg-blue-600 hover:bg-blue-500">{t.capture}</Button>
            </div>
          </div>
          <canvas ref={canvasRef} className="hidden"></canvas>
        </div>
      )}

      <header className="flex flex-col sm:flex-row items-center justify-between mb-4 md:mb-8 glass-card p-4 md:p-6 rounded-2xl md:rounded-[3rem] border-blue-500/10 shadow-2xl relative overflow-hidden gap-4 md:gap-6">
        <div className="flex items-center gap-3 md:gap-5 w-full sm:w-auto">
          <div className="w-12 h-12 md:w-16 md:h-16 bg-[#0f172a] rounded-2xl md:rounded-3xl flex flex-col items-center justify-center font-black text-white border border-blue-500/20 shadow-lg">
            <span className="text-blue-400 text-[10px] md:text-xs">AI</span>
            <span className="text-[6px] md:text-[7px] opacity-50">WEB</span>
          </div>
          <div className="min-w-0">
            <h2 className="font-black text-lg md:text-2xl text-white truncate uppercase tracking-tight">AI WEB PRO</h2>
            <div className="flex items-center gap-2 text-[8px] md:text-[10px] text-blue-400/80 font-bold uppercase tracking-widest">
              <span className={`w-2 h-2 rounded-full ${connStatus === 'connected' ? 'bg-green-500' : connStatus === 'connecting' ? 'bg-yellow-500' : 'bg-slate-700'}`}></span>
              <span>{isCalling ? t.inCall : t.readyCall}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 md:gap-4 w-full sm:w-auto sm:justify-end">
          {!isCalling && (
            <div className="flex bg-[#0f172a] p-1 rounded-xl md:rounded-2xl border border-white/5">
              <button onClick={() => setSelectedVoice('male')} className={`px-2 md:px-4 py-1.5 rounded-lg md:rounded-xl text-[8px] md:text-[10px] font-black transition-all ${selectedVoice === 'male' ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-500'}`}>{t.maleVoice}</button>
              <button onClick={() => setSelectedVoice('female')} className={`px-2 md:px-4 py-1.5 rounded-lg md:rounded-xl text-[8px] md:text-[10px] font-black transition-all ${selectedVoice === 'female' ? 'bg-pink-600 text-white shadow-lg' : 'text-slate-500'}`}>{t.femaleVoice}</button>
            </div>
          )}
          <button onClick={startCall} className={`w-14 h-14 md:w-20 md:h-20 rounded-full transition-all shadow-xl flex items-center justify-center text-2xl md:text-4xl active:scale-90 ${isCalling ? 'bg-red-500 ring-8 ring-red-500/20 animate-pulse' : 'bg-green-600 ring-8 ring-green-500/5 hover:bg-green-500'}`}>{isCalling ? '📵' : '📞'}</button>
        </div>
      </header>

      <div ref={scrollRef} className="flex-1 overflow-y-auto space-y-6 md:space-y-12 mb-4 md:mb-8 px-2 md:px-4 custom-scrollbar">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-start' : 'justify-end'} animate-in fade-in slide-in-from-bottom-2 duration-500`}>
            <div className={`max-w-[95%] sm:max-w-[85%] p-5 md:p-10 rounded-2xl md:rounded-[3rem] shadow-2xl border ${msg.role === 'user' ? 'bg-blue-600 border-blue-400/30 text-white' : 'glass-card border-white/5 text-slate-100'}`}>
              {msg.attachment && <img src={msg.attachment} className="w-full max-w-sm rounded-2xl mb-8 border border-white/10 shadow-2xl" alt="Data Preview" />}
              <div className={`text-sm md:text-[1.15rem] font-medium tracking-tight overflow-hidden break-words leading-relaxed ${lang === 'en' ? 'ltr' : 'rtl'}`}>
                {renderMessageContent(msg.content)}
              </div>
              <div className="mt-6 pt-5 border-t border-white/5 flex justify-between items-center opacity-40 text-[8px] md:text-[10px] font-black uppercase tracking-widest">
                <span>{msg.role === 'user' ? t.userLabel : t.aiLabel}</span>
                <span>{msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
              </div>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-end animate-in fade-in">
            <div className="glass-card p-4 rounded-[2rem] flex gap-2.5 items-center">
              <div className="w-2.5 h-2.5 bg-blue-500 rounded-full animate-bounce"></div>
              <div className="w-2.5 h-2.5 bg-blue-500 rounded-full animate-bounce [animation-delay:0.2s]"></div>
              <div className="w-2.5 h-2.5 bg-blue-500 rounded-full animate-bounce [animation-delay:0.4s]"></div>
            </div>
          </div>
        )}
      </div>

      <div className="w-full">
        {selectedImage && (
          <div className="relative inline-block mb-4 ml-6 animate-in zoom-in duration-300">
            <img src={selectedImage} alt="Preview" className="h-24 w-24 object-cover rounded-2xl border-2 border-blue-500 shadow-2xl" />
            <button onClick={() => setSelectedImage(null)} className="absolute -top-3 -right-3 bg-red-600 text-white rounded-full w-7 h-7 flex items-center justify-center text-[14px] border-2 border-[#020617] shadow-lg">✕</button>
          </div>
        )}
        <div className="glass-card p-2 md:p-5 rounded-3xl md:rounded-[4rem] flex items-center gap-2 md:gap-5 border-white/10 shadow-[0_20px_60px_rgba(0,0,0,0.4)] focus-within:border-blue-500/40 ring-4 ring-transparent focus-within:ring-blue-500/5 transition-all">
          <input type="file" ref={fileInputRef} onChange={(e) => { const f = e.target.files?.[0]; if (f) { const r = new FileReader(); r.onload = () => setSelectedImage(r.result as string); r.readAsDataURL(f); } }} accept="image/*" className="hidden" />
          <button onClick={() => fileInputRef.current?.click()} className="p-3 md:p-6 rounded-2xl md:rounded-full hover:bg-white/5 text-slate-400 transition-all text-2xl" title="Upload">📎</button>
          <button onClick={startCamera} className="p-3 md:p-6 rounded-2xl md:rounded-full hover:bg-white/5 text-slate-400 transition-all text-2xl" title="Camera">📷</button>
          <textarea 
            value={input} 
            onChange={(e) => setInput(e.target.value)} 
            onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); } }} 
            placeholder={t.placeholder} 
            className={`flex-1 bg-transparent border-none focus:ring-0 resize-none py-4 md:py-6 px-1 text-slate-100 placeholder-slate-600 text-sm md:text-xl min-h-[50px] md:min-h-[70px] ${lang === 'en' ? 'ltr' : 'rtl'}`} 
            rows={1} 
          />
          <Button onClick={handleSend} isLoading={isLoading} className="rounded-2xl md:rounded-full h-14 w-14 md:h-20 md:w-20 p-0 bg-blue-600 text-2xl">🚀</Button>
        </div>
      </div>
      
      <footer className="mt-8 md:mt-12 text-center pb-4 opacity-30 tracking-[0.6em] uppercase text-[10px] text-slate-500 font-black">{t.footer}</footer>
    </div>
  );
};

export default ChatInterface;
