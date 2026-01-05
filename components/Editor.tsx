
import React, { useState, useRef } from 'react';
import { 
  Play, 
  Download, 
  RotateCcw, 
  Save, 
  Music, 
  Volume2, 
  Settings2,
  Sparkles,
  Loader2,
  Trash2,
  Check,
  Wand2,
  Clock,
  MoreHorizontal,
  History
} from 'lucide-react';
import { Project, ContentStyle, Emotion, VoiceSettings, Language } from '../types';
import { VOICES, TRANSLATIONS } from '../constants';
import { generateSpeech, generateScript } from '../services/geminiService';
import { createWavBlob, createMp3Blob } from '../services/audioUtils';

interface EditorProps {
  project: Project;
  onProjectChange: (p: Project) => void;
  onSave: (p: Project) => void;
  onApplyStyle: (s: ContentStyle) => void;
  lang: Language;
}

interface AudioVersion {
  id: string;
  url: string;
  buffer: AudioBuffer;
  timestamp: number;
  settings: VoiceSettings;
  duration: number;
}

export const Editor: React.FC<EditorProps> = ({ project, onProjectChange, onSave, onApplyStyle, lang }) => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [isWriting, setIsWriting] = useState(false);
  const [activeStyle, setActiveStyle] = useState<ContentStyle | null>(null);
  
  // Audio versions history for this session
  const [versions, setVersions] = useState<AudioVersion[]>([]);
  const [currentVersionId, setCurrentVersionId] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  
  const t = TRANSLATIONS[lang];

  const wordCount = project.text.trim() === '' ? 0 : project.text.trim().split(/\s+/).length;
  const currentVoice = VOICES.find(v => v.id === project.voiceId) || VOICES[0];

  const activeVersion = versions.find(v => v.id === currentVersionId);

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    onProjectChange({ ...project, text: e.target.value });
  };

  const handleSettingChange = (key: keyof VoiceSettings, value: any) => {
    onProjectChange({
      ...project,
      settings: { ...project.settings, [key]: value }
    });
  };

  const handleGenerate = async () => {
    if (!project.text.trim()) return;
    setIsGenerating(true);

    try {
      const buffer = await generateSpeech(
        project.text,
        currentVoice.geminiVoiceName,
        project.settings
      );
      
      const blob = createWavBlob(buffer);
      const url = URL.createObjectURL(blob);
      const newVersion: AudioVersion = {
        id: Math.random().toString(36).substr(2, 9),
        url,
        buffer,
        timestamp: Date.now(),
        settings: { ...project.settings },
        duration: buffer.duration
      };

      setVersions(prev => [newVersion, ...prev].slice(0, 5)); // Keep last 5
      setCurrentVersionId(newVersion.id);
      
    } catch (err) {
      alert(t.error_api);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleAiWrite = async () => {
    if (!project.title) {
      alert(t.error_title_req);
      return;
    }
    
    setIsWriting(true);
    try {
      const script = await generateScript(
        project.title, 
        activeStyle || (lang === 'ar' ? 'عام' : 'General')
      );
      onProjectChange({ ...project, text: script });
    } catch (err) {
      alert(t.error_write);
    } finally {
      setIsWriting(false);
    }
  };

  const handleDownload = (format: 'wav' | 'mp3') => {
    if (!activeVersion) return;
    
    let blob: Blob;
    if (format === 'mp3') {
      blob = createMp3Blob(activeVersion.buffer);
    } else {
      blob = createWavBlob(activeVersion.buffer);
    }
    
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${project.title || 'Misdah_Audio'}_${format === 'mp3' ? 'compressed' : 'hq'}.${format}`;
    a.click();
  };

  const styles: ContentStyle[] = [
    ContentStyle.Advertising,
    ContentStyle.Educational,
    ContentStyle.Documentary,
    ContentStyle.Podcast,
    ContentStyle.News,
    ContentStyle.SocialMedia
  ];

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 h-full animate-in fade-in duration-500">
      {/* Main Editor Column */}
      <div className="xl:col-span-8 flex flex-col gap-6 h-full">
        {/* Header Section */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <input 
            type="text" 
            value={project.title}
            onChange={(e) => onProjectChange({ ...project, title: e.target.value })}
            className="text-2xl font-bold bg-transparent border-none focus:outline-none focus:ring-2 focus:ring-primary-200 rounded-lg px-2 text-gray-800 dark:text-gray-100 w-full sm:w-1/2 placeholder-gray-400"
            placeholder={t.editor_title_placeholder}
          />
          <div className="flex gap-2 w-full sm:w-auto justify-end">
            <button 
              onClick={() => onSave(project)}
              className="flex items-center gap-2 px-5 py-2.5 text-primary-600 dark:text-primary-400 font-bold hover:bg-primary-50 dark:hover:bg-primary-900/30 rounded-xl transition-colors border border-primary-100 dark:border-primary-900"
            >
              <Save size={18} />
              <span className="hidden sm:inline">{t.save}</span>
            </button>
            <button 
              onClick={() => onProjectChange({ ...project, text: '' })}
              className="p-2.5 text-gray-400 hover:text-red-500 rounded-xl hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
            >
              <Trash2 size={20} />
            </button>
          </div>
        </div>

        {/* Style Selector */}
        <div className="bg-white dark:bg-gray-900 p-2 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 overflow-x-auto scrollbar-hide">
          <div className="flex items-center gap-2 p-1 min-w-max">
            <div className={`flex items-center gap-2 px-3 py-2 text-primary-600 dark:text-primary-400 ${lang === 'ar' ? 'border-l ml-2' : 'border-r mr-2'} border-gray-100 dark:border-gray-800`}>
              <Sparkles size={18} />
              <span className="text-sm font-bold">{t.styles}</span>
            </div>
            {styles.map((style) => (
              <button
                key={style}
                onClick={() => {
                  onApplyStyle(style);
                  setActiveStyle(style);
                }}
                className={`
                  px-4 py-2 text-sm font-medium rounded-xl transition-all border whitespace-nowrap
                  ${activeStyle === style 
                    ? 'bg-primary-600 text-white border-primary-600 shadow-md shadow-primary-200 dark:shadow-none' 
                    : 'text-gray-600 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-300 hover:bg-primary-50 dark:hover:bg-primary-900/20 border-transparent'}
                `}
              >
                {style}
              </button>
            ))}
          </div>
        </div>

        {/* Text Area */}
        <div className="flex-1 relative bg-white dark:bg-gray-900 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-800 flex flex-col overflow-hidden min-h-[400px]">
          <div className={`absolute top-4 ${lang === 'ar' ? 'left-4' : 'right-4'} z-10`}>
            <button
              onClick={handleAiWrite}
              disabled={isWriting}
              className="flex items-center gap-2 px-3 py-1.5 bg-primary-50 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 text-xs font-bold rounded-lg hover:bg-primary-100 dark:hover:bg-primary-900/50 transition-colors shadow-sm disabled:opacity-50"
              title={t.ai_write}
            >
              {isWriting ? <Loader2 size={14} className="animate-spin" /> : <Wand2 size={14} />}
              <span>{t.ai_write}</span>
            </button>
          </div>

          <textarea
            className="flex-1 w-full p-8 text-lg leading-relaxed text-gray-700 dark:text-gray-200 bg-transparent resize-none focus:outline-none placeholder:text-gray-300 dark:placeholder:text-gray-600 placeholder:italic"
            placeholder={t.text_placeholder}
            dir={lang === 'ar' ? 'rtl' : 'ltr'}
            value={project.text}
            onChange={handleTextChange}
          />
          
          <div className="p-4 bg-gray-50 dark:bg-gray-800/50 border-t border-gray-100 dark:border-gray-800 flex flex-wrap items-center justify-between text-sm text-gray-500 dark:text-gray-400 font-medium gap-2">
            <div className="flex gap-4">
              <span>{wordCount} {t.word_count}</span>
              <span>{project.text.length} {t.char_count}</span>
            </div>
            <div className="text-primary-600 dark:text-primary-400 text-xs sm:text-sm">
              {t.support_msg}
            </div>
          </div>
        </div>

        {/* Controls Bar & History */}
        <div className="flex flex-col gap-4">
          <div className="bg-white dark:bg-gray-900 p-6 rounded-3xl shadow-xl shadow-primary-50 dark:shadow-none border border-primary-50 dark:border-gray-800 flex flex-col md:flex-row items-center gap-6">
            <div className="flex-1 w-full">
              {activeVersion ? (
                <div className="flex flex-col sm:flex-row items-center gap-4 animate-in fade-in slide-in-from-bottom-2">
                  <audio 
                    ref={audioRef} 
                    key={activeVersion.id} // Force re-render on new version
                    src={activeVersion.url} 
                    controls 
                    className="flex-1 w-full sm:w-auto h-12 custom-audio rounded-xl" 
                  />
                  <div className="flex gap-2">
                    <button 
                      onClick={() => handleDownload('wav')}
                      className="px-4 py-2 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-xl font-bold hover:bg-gray-200 dark:hover:bg-gray-700 transition-all text-sm whitespace-nowrap"
                    >
                      WAV
                    </button>
                    <button 
                      onClick={() => handleDownload('mp3')}
                      className="px-4 py-2 bg-emerald-500 text-white rounded-xl font-bold hover:bg-emerald-600 transition-all shadow-lg shadow-emerald-100 dark:shadow-none text-sm whitespace-nowrap"
                    >
                      MP3
                    </button>
                  </div>
                </div>
              ) : (
                <div className="text-gray-400 dark:text-gray-500 text-center md:text-start font-medium px-4">
                  {isGenerating ? t.generating : t.waiting}
                </div>
              )}
            </div>
            
            <button 
              onClick={handleGenerate}
              disabled={isGenerating || !project.text.trim()}
              className={`
                w-full md:w-auto flex items-center justify-center gap-3 px-8 py-4 bg-primary-600 text-white rounded-2xl font-bold text-lg
                hover:bg-primary-700 transition-all shadow-xl shadow-primary-200 dark:shadow-none active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed
              `}
            >
              {isGenerating ? (
                <Loader2 className="animate-spin" size={24} />
              ) : (
                <Play fill="currentColor" size={24} />
              )}
              <span>{activeVersion ? (lang === 'ar' ? 'توليد مرة أخرى' : 'Regenerate') : t.generate_btn}</span>
            </button>
          </div>

          {/* Versions History */}
          {versions.length > 0 && (
            <div className="bg-white dark:bg-gray-900 rounded-2xl p-4 border border-gray-100 dark:border-gray-800">
              <div className="text-sm font-bold text-gray-500 dark:text-gray-400 mb-3 flex items-center gap-2">
                <History size={16} />
                {t.takes_history}
              </div>
              <div className="flex gap-3 overflow-x-auto pb-2 custom-scrollbar">
                {versions.map((v, idx) => (
                  <button
                    key={v.id}
                    onClick={() => setCurrentVersionId(v.id)}
                    className={`
                      flex flex-col gap-1 p-3 rounded-xl min-w-[120px] border transition-all text-start relative
                      ${currentVersionId === v.id 
                        ? 'bg-primary-50 dark:bg-primary-900/30 border-primary-200 dark:border-primary-800' 
                        : 'bg-gray-50 dark:bg-gray-800/50 border-transparent hover:bg-gray-100 dark:hover:bg-gray-800'}
                    `}
                  >
                    <span className="text-xs font-bold text-gray-700 dark:text-gray-300">Take {versions.length - idx}</span>
                    <span className="text-[10px] text-gray-400 font-mono">
                      {new Date(v.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                    </span>
                    {currentVersionId === v.id && (
                      <div className="absolute top-2 right-2 w-2 h-2 rounded-full bg-primary-500"></div>
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Right/Bottom Column: Settings & Voice Selection */}
      <div className="xl:col-span-4 flex flex-col gap-6">
        {/* Voice Selection Panel */}
        <div className="bg-white dark:bg-gray-900 p-6 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-800">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-bold text-lg flex items-center gap-2 text-gray-900 dark:text-gray-100">
              <Volume2 className="text-primary-600" size={22} />
              {t.select_voice}
            </h3>
            <span className="text-xs bg-primary-100 dark:bg-primary-900 text-primary-700 dark:text-primary-300 px-3 py-1 rounded-full font-bold">{t.voice_ar_badge}</span>
          </div>

          <div className="space-y-3 max-h-[300px] xl:max-h-none overflow-y-auto pr-1 custom-scrollbar">
            {VOICES.map((voice) => (
              <button
                key={voice.id}
                onClick={() => onProjectChange({ ...project, voiceId: voice.id })}
                className={`
                  w-full flex items-center gap-4 p-4 rounded-2xl transition-all border group
                  ${project.voiceId === voice.id 
                    ? 'bg-primary-50 dark:bg-primary-900/20 border-primary-200 dark:border-primary-800 shadow-sm' 
                    : 'bg-white dark:bg-gray-800/30 border-gray-50 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800 hover:border-gray-200 dark:hover:border-gray-700'}
                `}
              >
                <div className={`
                  w-12 h-12 rounded-xl flex items-center justify-center text-xl shadow-sm
                  ${voice.gender === 'male' ? 'bg-blue-100 text-blue-600 dark:bg-blue-900/50 dark:text-blue-300' : 'bg-pink-100 text-pink-600 dark:bg-pink-900/50 dark:text-pink-300'}
                `}>
                  {voice.gender === 'male' ? '👨' : '👩'}
                </div>
                <div className={`flex-1 ${lang === 'ar' ? 'text-right' : 'text-left'}`}>
                  <div className="flex items-center justify-between">
                    <p className="font-bold text-gray-900 dark:text-gray-100">{lang === 'ar' ? voice.name : voice.nameEn}</p>
                    {project.voiceId === voice.id && <Check size={16} className="text-primary-600" />}
                  </div>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 line-clamp-1">{lang === 'ar' ? voice.description : voice.descriptionEn}</p>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Emotion & Tone Panel */}
        <div className="bg-white dark:bg-gray-900 p-6 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-800">
          <div className="flex items-center gap-2 mb-6 text-gray-900 dark:text-gray-100">
            <Settings2 className="text-primary-600" size={22} />
            <h3 className="font-bold text-lg">{t.emotion_ctrl}</h3>
          </div>

          <div className="space-y-8">
            {/* Emotion Selector */}
            <div>
              <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-4">{t.emotion_label}</label>
              <div className="grid grid-cols-2 gap-2">
                {Object.values(Emotion).map((emo) => (
                  <button
                    key={emo}
                    onClick={() => handleSettingChange('emotion', emo)}
                    className={`
                      px-3 py-2 text-sm rounded-xl font-medium transition-all border
                      ${project.settings.emotion === emo 
                        ? 'bg-primary-600 text-white border-primary-600 shadow-md shadow-primary-100 dark:shadow-none' 
                        : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-400 border-gray-100 dark:border-gray-700 hover:border-primary-200 dark:hover:border-primary-700'}
                    `}
                  >
                    {emo}
                  </button>
                ))}
              </div>
            </div>

            {/* Slider Controls */}
            {[
              { label: lang === 'ar' ? 'مستوى المشاعر' : 'Emotion Level', key: 'emotionLevel', icon: Sparkles, min: 0, max: 100, step: 1 },
              { label: lang === 'ar' ? 'سرعة الإلقاء' : 'Speed', key: 'speed', icon: Play, min: 0.5, max: 2, step: 0.05 },
              { label: lang === 'ar' ? 'نبرة الصوت (Pitch)' : 'Pitch', key: 'pitch', icon: Music, min: 0.5, max: 1.5, step: 0.1 },
              { label: lang === 'ar' ? 'قوة التعبير' : 'Intensity', key: 'intensity', icon: Volume2, min: 0, max: 100, step: 1 },
            ].map((control) => (
              <div key={control.key}>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2 text-sm font-bold text-gray-700 dark:text-gray-300">
                    <control.icon size={16} className="text-primary-400" />
                    <span>{control.label}</span>
                  </div>
                  <span className="text-xs font-bold bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 px-2 py-0.5 rounded">
                    {control.key === 'speed' || control.key === 'pitch' ? `x${project.settings[control.key as keyof VoiceSettings]}` : `${project.settings[control.key as keyof VoiceSettings]}%`}
                  </span>
                </div>
                <input
                  type="range"
                  min={control.min}
                  max={control.max}
                  step={control.step}
                  value={project.settings[control.key as keyof VoiceSettings] as number}
                  onChange={(e) => handleSettingChange(control.key as keyof VoiceSettings, parseFloat(e.target.value))}
                  className="w-full h-1.5 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer accent-primary-600"
                />
              </div>
            ))}
          </div>

          <button 
            onClick={() => handleSettingChange('emotionLevel', 50)}
            className="w-full mt-8 flex items-center justify-center gap-2 py-3 text-sm font-medium text-gray-400 dark:text-gray-500 hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
          >
            <RotateCcw size={14} />
            <span>{t.reset_settings}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
