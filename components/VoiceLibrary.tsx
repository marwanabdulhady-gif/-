
import React, { useState, useRef } from 'react';
import { Play, User, Star, Search, Filter, Headphones, Loader2, Volume2, ChevronDown } from 'lucide-react';
import { VOICES, TRANSLATIONS } from '../constants';
import { generateSpeech } from '../services/geminiService';
import { Emotion, Language } from '../types';

interface VoiceLibraryProps {
  selectedVoiceId: string;
  onSelect: (id: string) => void;
  lang: Language;
}

export const VoiceLibrary: React.FC<VoiceLibraryProps> = ({ selectedVoiceId, onSelect, lang }) => {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'male' | 'female'>('all');
  const [selectedTag, setSelectedTag] = useState<string>('all');
  const [loadingVoiceId, setLoadingVoiceId] = useState<string | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const currentSourceRef = useRef<AudioBufferSourceNode | null>(null);

  const t = TRANSLATIONS[lang];

  // Extract unique tags from all voices
  const allTags = Array.from(new Set(VOICES.flatMap(v => v.tags)));

  const filteredVoices = VOICES.filter(v => {
    const name = lang === 'ar' ? v.name : v.nameEn;
    const desc = lang === 'ar' ? v.description : v.descriptionEn;
    const matchesSearch = name.toLowerCase().includes(search.toLowerCase()) || desc.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = filter === 'all' || v.gender === filter;
    const matchesTag = selectedTag === 'all' || v.tags.includes(selectedTag);
    return matchesSearch && matchesFilter && matchesTag;
  });

  const handlePreview = async (voice: typeof VOICES[0]) => {
    if (loadingVoiceId) return;

    if (currentSourceRef.current) {
      currentSourceRef.current.stop();
      currentSourceRef.current = null;
    }

    setLoadingVoiceId(voice.id);

    try {
      const buffer = await generateSpeech(
        voice.previewText,
        voice.geminiVoiceName,
        {
          emotion: Emotion.Neutral,
          emotionLevel: 50,
          pitch: 1.0,
          speed: 1.0,
          intensity: 50
        }
      );

      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }

      const source = audioContextRef.current.createBufferSource();
      source.buffer = buffer;
      source.connect(audioContextRef.current.destination);
      source.onended = () => {
        setLoadingVoiceId(null);
      };
      
      currentSourceRef.current = source;
      source.start(0);
      setLoadingVoiceId(voice.id + '_playing');
      
      setTimeout(() => {
        if (loadingVoiceId === voice.id + '_playing') setLoadingVoiceId(null);
      }, (buffer.duration * 1000) + 100);

    } catch (err) {
      console.error("Preview failed:", err);
      alert(t.error_api);
      setLoadingVoiceId(null);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-6">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white mb-2">{t.voice_lib_title}</h1>
          <p className="text-gray-500 dark:text-gray-400 text-lg">{t.voice_lib_desc}</p>
        </div>
        
        <div className="flex flex-col md:flex-row gap-4">
          {/* Tag Filter Dropdown */}
          <div className="relative">
            <Filter className={`absolute ${lang === 'ar' ? 'right-3' : 'left-3'} top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none`} size={18} />
            <select
              value={selectedTag}
              onChange={(e) => setSelectedTag(e.target.value)}
              className={`
                appearance-none w-full md:w-auto
                ${lang === 'ar' ? 'pr-10 pl-8' : 'pl-10 pr-8'} py-3 
                bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 
                rounded-2xl focus:ring-2 focus:ring-primary-200 focus:outline-none 
                cursor-pointer text-gray-600 dark:text-gray-300 font-medium min-w-[160px]
              `}
            >
              <option value="all">{t.all_tags}</option>
              {allTags.map(tag => (
                <option key={tag} value={tag}>{tag}</option>
              ))}
            </select>
            <ChevronDown className={`absolute ${lang === 'ar' ? 'left-3' : 'right-3'} top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none`} size={16} />
          </div>

          {/* Search Bar */}
          <div className="relative flex-1 md:flex-none">
            <Search className={`absolute ${lang === 'ar' ? 'right-3' : 'left-3'} top-1/2 -translate-y-1/2 text-gray-400`} size={18} />
            <input 
              type="text"
              placeholder={t.search_voice}
              className={`
                ${lang === 'ar' ? 'pr-10 pl-4' : 'pl-10 pr-4'} py-3 
                bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 
                rounded-2xl focus:ring-2 focus:ring-primary-200 focus:outline-none 
                w-full md:w-64 text-gray-700 dark:text-gray-200
                ${lang === 'ar' ? 'text-right' : 'text-left'}
              `}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {/* Gender Filter */}
          <div className="flex bg-white dark:bg-gray-800 p-1 rounded-2xl border border-gray-200 dark:border-gray-700">
            {[
              { id: 'all', label: t.filter_all },
              { id: 'male', label: t.filter_male },
              { id: 'female', label: t.filter_female }
            ].map((f) => (
              <button
                key={f.id}
                onClick={() => setFilter(f.id as any)}
                className={`
                  flex-1 md:flex-none px-6 py-2 rounded-xl text-sm font-bold transition-all
                  ${filter === f.id ? 'bg-primary-600 text-white shadow-lg' : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'}
                `}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 pb-8">
        {filteredVoices.map((voice) => (
          <div 
            key={voice.id}
            className={`
              bg-white dark:bg-gray-900 rounded-3xl p-6 border-2 transition-all group relative overflow-hidden
              ${selectedVoiceId === voice.id ? 'border-primary-600 shadow-xl shadow-primary-50 dark:shadow-none' : 'border-transparent hover:border-primary-100 dark:hover:border-gray-700 shadow-sm dark:shadow-none dark:bg-gray-800/50'}
            `}
          >
            <div className="flex items-start justify-between mb-6">
              <div className={`
                w-16 h-16 rounded-2xl flex items-center justify-center text-3xl shadow-inner
                ${voice.gender === 'male' ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400' : 'bg-pink-50 dark:bg-pink-900/30 text-pink-600 dark:text-pink-400'}
              `}>
                {voice.gender === 'male' ? '👨' : '👩'}
              </div>
              <div className="flex flex-col items-end">
                <div className="flex gap-1 mb-1">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star key={s} size={14} className="fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${voice.gender === 'male' ? 'bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300' : 'bg-pink-100 dark:bg-pink-900/50 text-pink-700 dark:text-pink-300'}`}>
                  {voice.gender === 'male' ? t.filter_male : t.filter_female}
                </span>
              </div>
            </div>

            <div className={`mb-6 ${lang === 'ar' ? 'text-right' : 'text-left'}`}>
              <h3 className="text-xl font-extrabold text-gray-900 dark:text-white mb-2">{lang === 'ar' ? voice.name : voice.nameEn}</h3>
              <p className="text-gray-500 dark:text-gray-400 text-sm leading-relaxed mb-4 h-10 line-clamp-2">{lang === 'ar' ? voice.description : voice.descriptionEn}</p>
              <div className={`flex flex-wrap gap-2 ${lang === 'ar' ? 'justify-start flex-row-reverse' : 'justify-start'}`}>
                {voice.tags.map(tag => (
                  <span 
                    key={tag} 
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedTag(tag);
                    }}
                    className={`
                      text-xs font-bold px-3 py-1 rounded-full cursor-pointer transition-colors
                      ${selectedTag === tag ? 'bg-primary-100 dark:bg-primary-900 text-primary-700 dark:text-primary-300' : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'}
                    `}
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            </div>

            <div className="bg-gray-50 dark:bg-gray-800 rounded-2xl p-4 mb-6 relative overflow-hidden group/preview border border-gray-100 dark:border-gray-700">
              <div className="flex justify-between items-center mb-2">
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    handlePreview(voice);
                  }}
                  disabled={loadingVoiceId === voice.id}
                  className="p-2 bg-white dark:bg-gray-700 rounded-full shadow-md text-primary-600 dark:text-primary-400 hover:bg-primary-50 dark:hover:bg-gray-600 transition-all active:scale-95 disabled:opacity-50 z-10"
                  title={t.play_sample}
                >
                  {loadingVoiceId === voice.id ? (
                    <Loader2 size={18} className="animate-spin" />
                  ) : loadingVoiceId === voice.id + '_playing' ? (
                    <Volume2 size={18} className="animate-pulse" />
                  ) : (
                    <Play fill="currentColor" size={18} />
                  )}
                </button>
                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">{t.preview_text_label}</p>
              </div>
              <p className={`text-sm text-gray-600 dark:text-gray-300 line-clamp-2 italic leading-relaxed ${lang === 'ar' ? 'text-right' : 'text-left'}`}>"{voice.previewText}"</p>
            </div>

            <button
              onClick={() => onSelect(voice.id)}
              className={`
                w-full py-4 rounded-2xl font-bold transition-all flex items-center justify-center gap-2
                ${selectedVoiceId === voice.id 
                  ? 'bg-primary-600 text-white shadow-lg shadow-primary-200 dark:shadow-none' 
                  : 'bg-white dark:bg-transparent text-primary-600 dark:text-primary-400 border border-primary-100 dark:border-primary-900 hover:bg-primary-50 dark:hover:bg-primary-900/20'}
              `}
            >
              {selectedVoiceId === voice.id ? (
                <>
                  <Headphones size={20} />
                  <span>{t.selected_voice}</span>
                </>
              ) : (
                <span>{t.select_this_voice}</span>
              )}
            </button>
          </div>
        ))}
      </div>
      
      {filteredVoices.length === 0 && (
        <div className="text-center py-20 bg-white dark:bg-gray-900 rounded-3xl border-2 border-dashed border-gray-100 dark:border-gray-800">
          <div className="w-20 h-20 bg-gray-50 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-6">
            <User size={40} className="text-gray-300 dark:text-gray-600" />
          </div>
          <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">{t.no_voices}</h3>
          <button 
            onClick={() => {
              setSearch('');
              setFilter('all');
              setSelectedTag('all');
            }}
            className="mt-4 text-primary-600 dark:text-primary-400 font-bold hover:underline"
          >
            Clear Filters
          </button>
        </div>
      )}
    </div>
  );
};
