
import React, { useRef } from 'react';
import { Project, Emotion, Language } from '../types';
import { VOICES, TRANSLATIONS } from '../constants';
import { 
  PlusCircle, 
  Trash2, 
  ExternalLink, 
  Calendar, 
  Clock,
  Mic2,
  History,
  Download,
  Upload
} from 'lucide-react';

interface ProjectsListProps {
  projects: Project[];
  onSelect: (p: Project) => void;
  onDelete: (id: string) => void;
  lang: Language;
  onImport?: (p: Project) => void;
}

export const ProjectsList: React.FC<ProjectsListProps> = ({ projects, onSelect, onDelete, lang, onImport }) => {
  const t = TRANSLATIONS[lang];
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExport = (project: Project, e: React.MouseEvent) => {
    e.stopPropagation();
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(project));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", (project.title || "project") + ".json");
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const json = JSON.parse(event.target?.result as string);
        if (json.id && json.settings) {
          // It's likely a valid project
          if (onImport) onImport(json);
        } else {
          alert("Invalid project file");
        }
      } catch (err) {
        alert("Error parsing file");
      }
    };
    reader.readAsText(file);
    // Reset val
    e.target.value = '';
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white mb-2">{t.projects_title}</h1>
          <p className="text-gray-500 dark:text-gray-400">{t.projects_desc}</p>
        </div>
        <div className="flex gap-3">
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileChange} 
            accept=".json" 
            className="hidden" 
          />
          <button 
            onClick={handleImportClick}
            className="flex items-center gap-2 px-5 py-3 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 border border-gray-200 dark:border-gray-700 rounded-2xl font-bold hover:bg-gray-50 dark:hover:bg-gray-700 transition-all shadow-sm"
          >
            <Upload size={20} />
            <span className="hidden sm:inline">{t.import_project}</span>
          </button>
          <button 
            onClick={() => onSelect({
              id: 'temp',
              title: lang === 'ar' ? 'مشروع جديد' : 'New Project',
              text: '',
              voiceId: VOICES[0].id,
              settings: { emotion: Emotion.Neutral, emotionLevel: 50, pitch: 1, speed: 1, intensity: 50 },
              createdAt: Date.now()
            })}
            className="flex items-center gap-2 px-6 py-3 bg-primary-600 text-white rounded-2xl font-bold hover:bg-primary-700 transition-all shadow-lg shadow-primary-100 dark:shadow-none"
          >
            <PlusCircle size={20} />
            <span>{t.new_project}</span>
          </button>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-800 overflow-hidden">
        {projects.length > 0 ? (
          <div className="overflow-x-auto">
            <table className={`w-full ${lang === 'ar' ? 'text-right' : 'text-left'}`}>
              <thead>
                <tr className="bg-gray-50 dark:bg-gray-800 border-b border-gray-100 dark:border-gray-800 text-gray-500 dark:text-gray-400 text-sm font-bold">
                  <th className="px-8 py-5 whitespace-nowrap">{t.col_project}</th>
                  <th className="px-8 py-5 whitespace-nowrap">{t.col_voice}</th>
                  <th className="px-8 py-5 whitespace-nowrap">{t.col_date}</th>
                  <th className="px-8 py-5 whitespace-nowrap">{t.col_size}</th>
                  <th className="px-8 py-5 whitespace-nowrap">{t.col_actions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                {projects.map((p) => {
                  const voice = VOICES.find(v => v.id === p.voiceId);
                  const date = new Date(p.createdAt).toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-US');
                  return (
                    <tr key={p.id} className="group hover:bg-primary-50/30 dark:hover:bg-primary-900/10 transition-colors cursor-pointer" onClick={() => onSelect(p)}>
                      <td className="px-8 py-5">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-primary-100 dark:bg-primary-900/50 text-primary-600 dark:text-primary-400 rounded-lg group-hover:scale-110 transition-transform">
                            <Mic2 size={18} />
                          </div>
                          <div>
                            <p className="font-bold text-gray-900 dark:text-gray-100">{p.title || (lang === 'ar' ? 'مشروع بدون عنوان' : 'Untitled')}</p>
                            <p className="text-xs text-gray-400 line-clamp-1 max-w-[200px]">{p.text.substring(0, 50)}...</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-8 py-5">
                        <div className="flex items-center gap-2">
                          <span className="text-xl">{voice?.gender === 'male' ? '👨' : '👩'}</span>
                          <span className="font-medium text-gray-700 dark:text-gray-300">{lang === 'ar' ? voice?.name : voice?.nameEn}</span>
                        </div>
                      </td>
                      <td className="px-8 py-5">
                        <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400 text-sm">
                          <Calendar size={14} />
                          <span>{date}</span>
                        </div>
                      </td>
                      <td className="px-8 py-5">
                        <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400 text-sm">
                          <Clock size={14} />
                          <span>{Math.ceil(p.text.length / 10)}s</span>
                        </div>
                      </td>
                      <td className="px-8 py-5">
                        <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                          <button 
                            onClick={(e) => handleExport(p, e)}
                            className="p-2 text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 hover:bg-white dark:hover:bg-gray-800 rounded-lg shadow-sm border border-transparent hover:border-primary-100 dark:hover:border-primary-900 transition-all"
                            title={t.export_project}
                          >
                            <Download size={18} />
                          </button>
                          <button 
                            onClick={() => onDelete(p.id)}
                            className="p-2 text-gray-400 hover:text-red-500 hover:bg-white dark:hover:bg-gray-800 rounded-lg shadow-sm border border-transparent hover:border-red-100 dark:hover:border-red-900 transition-all"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-20 text-center">
            <div className="w-24 h-24 bg-gray-50 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-6 border-4 border-white dark:border-gray-700 shadow-inner">
              <History size={40} className="text-gray-200 dark:text-gray-600" />
            </div>
            <h3 className="text-2xl font-extrabold text-gray-900 dark:text-white mb-2">{t.no_projects}</h3>
            <p className="text-gray-500 dark:text-gray-400 mb-8 max-w-md mx-auto">{t.projects_desc}</p>
            <div className="flex gap-3 justify-center">
                <button 
                    onClick={handleImportClick}
                    className="px-6 py-4 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 border border-gray-200 dark:border-gray-700 rounded-2xl font-bold hover:bg-gray-50 dark:hover:bg-gray-700 transition-all shadow-sm"
                >
                    {t.import_project}
                </button>
                <button 
                onClick={() => onSelect({
                    id: 'temp',
                    title: lang === 'ar' ? 'مشروع جديد' : 'New Project',
                    text: '',
                    voiceId: VOICES[0].id,
                    settings: { emotion: Emotion.Neutral, emotionLevel: 50, pitch: 1, speed: 1, intensity: 50 },
                    createdAt: Date.now()
                })}
                className="px-10 py-4 bg-primary-600 text-white rounded-2xl font-bold hover:bg-primary-700 transition-all shadow-xl shadow-primary-100 dark:shadow-none"
                >
                {t.start_now}
                </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
