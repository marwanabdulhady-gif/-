
import React from 'react';
import { 
  Mic2, 
  History, 
  CreditCard, 
  User, 
  Menu, 
  X, 
  Settings,
  Moon,
  Sun,
  Globe,
  Waves
} from 'lucide-react';
import { Language } from '../types';
import { TRANSLATIONS } from '../constants';

interface LayoutProps {
  children: React.ReactNode;
  currentPage: string;
  onNavigate: (page: any) => void;
  userName: string;
  lang: Language;
  setLang: (l: Language) => void;
  isDarkMode: boolean;
  toggleTheme: () => void;
}

export const Layout: React.FC<LayoutProps> = ({ 
  children, 
  currentPage, 
  onNavigate, 
  userName,
  lang,
  setLang,
  isDarkMode,
  toggleTheme
}) => {
  const [isSidebarOpen, setIsSidebarOpen] = React.useState(false);
  const t = TRANSLATIONS[lang];

  const navItems = [
    { id: 'editor', label: t.nav_editor, icon: Mic2 },
    { id: 'voices', label: t.nav_voices, icon: User },
    { id: 'projects', label: t.nav_projects, icon: History },
    { id: 'pricing', label: t.nav_pricing, icon: CreditCard },
  ];

  const handleLogoClick = () => {
    onNavigate('editor');
    setIsSidebarOpen(false);
  };

  const Logo = () => (
    <div 
      className="flex items-center gap-3 cursor-pointer group"
      onClick={handleLogoClick}
    >
      <div className="relative">
        <div className="absolute inset-0 bg-primary-600 blur-lg opacity-40 group-hover:opacity-60 transition-opacity rounded-full"></div>
        <div className="bg-gradient-to-br from-primary-500 to-primary-700 p-2.5 rounded-2xl shadow-xl shadow-primary-200/50 dark:shadow-none relative z-10">
          <Waves size={24} className="text-white" />
        </div>
      </div>
      <div className="flex flex-col">
        <span className="font-extrabold text-2xl tracking-tight text-gray-900 dark:text-white font-sans">
          {lang === 'ar' ? 'مصداح' : 'Misdah'}
        </span>
        <span className="text-[10px] uppercase tracking-widest text-primary-600 dark:text-primary-400 font-bold -mt-1">
          AI Voice Studio
        </span>
      </div>
    </div>
  );

  const HeaderControls = () => (
    <div className="flex items-center gap-2">
      <button 
        onClick={toggleTheme}
        className="p-2 rounded-xl text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800 transition-all"
        title={isDarkMode ? 'Light Mode' : 'Dark Mode'}
      >
        {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
      </button>
      <button 
        onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}
        className="p-2 rounded-xl text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800 transition-all font-bold text-sm flex items-center gap-1"
      >
        <Globe size={18} />
        <span>{lang === 'ar' ? 'EN' : 'عربي'}</span>
      </button>
      <div className="h-6 w-px bg-gray-200 dark:bg-gray-700 mx-1 hidden sm:block"></div>
      <div className="hidden sm:flex items-center gap-3">
        <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-primary-100 to-primary-200 flex items-center justify-center text-primary-700 font-bold border-2 border-white dark:border-gray-700 shadow-sm text-sm">
          {userName.charAt(0)}
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-gray-50 dark:bg-gray-950 transition-colors duration-300">
      {/* Mobile Header */}
      <header className="md:hidden flex items-center justify-between p-4 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md border-b border-gray-100 dark:border-gray-800 sticky top-0 z-50">
        <div onClick={handleLogoClick}>
          <div className="flex items-center gap-2">
            <div className="bg-primary-600 p-1.5 rounded-lg text-white">
              <Waves size={20} />
            </div>
            <span className="font-bold text-xl text-gray-900 dark:text-white">{lang === 'ar' ? 'مصداح' : 'Misdah'}</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
           {/* Mobile Controls embedded in header or inside menu */}
          <button 
            onClick={() => setIsSidebarOpen(true)}
            className="p-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg"
          >
            <Menu size={24} />
          </button>
        </div>
      </header>

      {/* Sidebar Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 md:hidden backdrop-blur-sm"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed inset-y-0 z-50 w-72 bg-white dark:bg-gray-900 border-gray-100 dark:border-gray-800 transition-transform duration-300 md:relative md:translate-x-0 border-e
        ${lang === 'ar' ? 'right-0' : 'left-0'}
        ${isSidebarOpen ? 'translate-x-0' : (lang === 'ar' ? 'translate-x-full' : '-translate-x-full') + ' md:translate-x-0'}
      `}>
        <div className="flex flex-col h-full">
          {/* Logo Area */}
          <div className="p-6 flex justify-between items-center">
            <Logo />
            <button 
              onClick={() => setIsSidebarOpen(false)}
              className="md:hidden p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg"
            >
              <X size={20} />
            </button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-4 py-6 space-y-2">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  onNavigate(item.id);
                  setIsSidebarOpen(false);
                }}
                className={`
                  w-full flex items-center gap-4 px-4 py-3.5 rounded-2xl font-bold transition-all duration-200 group
                  ${currentPage === item.id 
                    ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400' 
                    : 'text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-gray-100'}
                `}
              >
                <item.icon size={22} className={`transition-colors ${currentPage === item.id ? 'text-primary-600 dark:text-primary-400' : 'text-gray-400 group-hover:text-gray-600 dark:group-hover:text-gray-300'}`} />
                <span>{item.label}</span>
                {currentPage === item.id && (
                  <div className={`w-1.5 h-1.5 rounded-full bg-primary-600 dark:bg-primary-400 ${lang === 'ar' ? 'mr-auto' : 'ml-auto'}`} />
                )}
              </button>
            ))}
          </nav>

          {/* Sidebar Footer (Mobile Only for settings) */}
          <div className="p-4 border-t border-gray-100 dark:border-gray-800 md:hidden">
            <div className="flex items-center justify-between bg-gray-50 dark:bg-gray-800 rounded-xl p-3">
               <HeaderControls />
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden h-screen relative">
         {/* Desktop Header */}
        <div className="hidden md:flex items-center justify-between px-8 py-5 border-b border-gray-100 dark:border-gray-800 bg-white/50 dark:bg-gray-900/50 backdrop-blur-sm sticky top-0 z-30">
          <h2 className="text-xl font-bold text-gray-800 dark:text-gray-200">
             {navItems.find(i => i.id === currentPage)?.label}
          </h2>
          <HeaderControls />
        </div>

        <div className="flex-1 overflow-y-auto p-4 md:p-8 scroll-smooth">
          <div className="max-w-7xl mx-auto w-full pb-20 md:pb-0">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
};
