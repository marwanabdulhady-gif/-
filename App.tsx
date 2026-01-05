
import React, { useState, useEffect } from 'react';
import { Layout } from './components/Layout';
import { Editor } from './components/Editor';
import { ProjectsList } from './components/ProjectsList';
import { Pricing } from './components/Pricing';
import { VoiceLibrary } from './components/VoiceLibrary';
import { Project, ContentStyle, Emotion, VoiceSettings, Language } from './types';
import { STYLE_PRESETS, VOICES, TRANSLATIONS } from './constants';

type Page = 'editor' | 'projects' | 'pricing' | 'voices';

export default function App() {
  const [currentPage, setCurrentPage] = useState<Page>('editor');
  const [projects, setProjects] = useState<Project[]>([]);
  const [lang, setLang] = useState<Language>('ar');
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [currentProject, setCurrentProject] = useState<Project>({
    id: 'temp',
    title: 'مشروع جديد',
    text: '',
    voiceId: VOICES[0].id,
    settings: {
      emotion: Emotion.Neutral,
      emotionLevel: 50,
      pitch: 1.0,
      speed: 1.0,
      intensity: 50
    },
    createdAt: Date.now()
  });

  // Load state from local storage
  useEffect(() => {
    const savedProjects = localStorage.getItem('misdah_projects');
    if (savedProjects) setProjects(JSON.parse(savedProjects));

    const savedLang = localStorage.getItem('misdah_lang') as Language;
    if (savedLang) setLang(savedLang);

    const savedTheme = localStorage.getItem('misdah_theme');
    if (savedTheme === 'dark') setIsDarkMode(true);
  }, []);

  // Update HTML attributes for Dir and Dark Mode
  useEffect(() => {
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
    localStorage.setItem('misdah_lang', lang);
  }, [lang]);

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('misdah_theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('misdah_theme', 'light');
    }
  }, [isDarkMode]);

  const saveProject = (project: Project) => {
    const newProjects = projects.find(p => p.id === project.id)
      ? projects.map(p => p.id === project.id ? project : p)
      : [...projects, { ...project, id: Math.random().toString(36).substr(2, 9) }];
    
    setProjects(newProjects);
    localStorage.setItem('misdah_projects', JSON.stringify(newProjects));
  };

  const handleImportProject = (project: Project) => {
    // Generate new ID if conflict, or just upsert
    const importedProject = { ...project, id: Math.random().toString(36).substr(2, 9) };
    setProjects(prev => [...prev, importedProject]);
    localStorage.setItem('misdah_projects', JSON.stringify([...projects, importedProject]));
    setCurrentProject(importedProject);
    setCurrentPage('editor');
  };

  const handleStyleChange = (style: ContentStyle) => {
    const preset = STYLE_PRESETS[style];
    setCurrentProject(prev => ({
      ...prev,
      voiceId: preset.voiceId || prev.voiceId,
      settings: {
        ...prev.settings,
        emotion: preset.emotion || prev.settings.emotion,
        emotionLevel: preset.emotionLevel || prev.settings.emotionLevel,
        speed: preset.speed || prev.settings.speed,
        intensity: preset.intensity || prev.settings.intensity,
      }
    }));
  };

  return (
    <Layout 
      currentPage={currentPage} 
      onNavigate={setCurrentPage}
      userName="Khalid Abdullah"
      lang={lang}
      setLang={setLang}
      isDarkMode={isDarkMode}
      toggleTheme={() => setIsDarkMode(!isDarkMode)}
    >
      {currentPage === 'editor' && (
        <Editor 
          project={currentProject} 
          onProjectChange={setCurrentProject}
          onSave={saveProject}
          onApplyStyle={handleStyleChange}
          lang={lang}
        />
      )}
      {currentPage === 'projects' && (
        <ProjectsList 
          projects={projects} 
          onSelect={(p) => {
            setCurrentProject(p);
            setCurrentPage('editor');
          }}
          onDelete={(id) => {
            const updated = projects.filter(p => p.id !== id);
            setProjects(updated);
            localStorage.setItem('misdah_projects', JSON.stringify(updated));
          }}
          onImport={handleImportProject}
          lang={lang}
        />
      )}
      {currentPage === 'voices' && (
        <VoiceLibrary 
          selectedVoiceId={currentProject.voiceId}
          onSelect={(voiceId) => {
            setCurrentProject(prev => ({ ...prev, voiceId }));
            setCurrentPage('editor');
          }}
          lang={lang}
        />
      )}
      {currentPage === 'pricing' && <Pricing lang={lang} />}
    </Layout>
  );
}
