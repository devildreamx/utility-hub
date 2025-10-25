
import React, { useState, createContext, useCallback, useEffect } from 'react';
import { Page, Theme, AppContextType } from './types';
import { useLocalStorage } from './hooks/useLocalStorage';
import HomePage from './pages/HomePage';
import NotesPage from './pages/NotesPage';
import CalculatorPage from './pages/CalculatorPage';
import UnitConverterPage from './pages/UnitConverterPage';
import QRCodePage from './pages/QRCodePage';
import SettingsPage from './pages/SettingsPage';
import { Menu, X, ArrowLeft, Sun, Moon } from 'lucide-react';

export const AppContext = createContext<AppContextType | null>(null);

const Header: React.FC<{ onMenuClick: () => void }> = ({ onMenuClick }) => {
  const context = React.useContext(AppContext);
  if (!context) return null;
  const { page, setPage } = context;

  return (
    <header className="bg-b2 dark:bg-dark-b2 text-text-light dark:text-text-dark shadow-md sticky top-0 z-20 flex items-center justify-between p-4">
      <div className="flex items-center gap-4">
        {page !== Page.Home ? (
          <button onClick={() => setPage(Page.Home)} className="p-2 rounded-full hover:bg-b3 dark:hover:bg-dark-b3">
            <ArrowLeft size={24} />
          </button>
        ) : (
          <div className="w-10 h-10"></div> // Placeholder for alignment
        )}
        <h1 className="text-xl font-bold">{page}</h1>
      </div>
      <button onClick={onMenuClick} className="p-2 rounded-full hover:bg-b3 dark:hover:bg-dark-b3">
        <Menu size={24} />
      </button>
    </header>
  );
};

const Sidebar: React.FC<{ isOpen: boolean; onClose: () => void }> = ({ isOpen, onClose }) => {
  const context = React.useContext(AppContext);
  if (!context) return null;
  const { theme, toggleTheme, setPage } = context;

  const handleSettingsClick = () => {
    setPage(Page.Settings);
    onClose();
  };
  
  return (
    <>
      <div 
        className={`fixed inset-0 bg-black transition-opacity duration-300 z-30 ${isOpen ? 'opacity-50' : 'opacity-0 pointer-events-none'}`} 
        onClick={onClose}
      />
      <div className={`fixed top-0 right-0 h-full w-64 bg-b1 dark:bg-dark-b1 shadow-lg transform transition-transform duration-300 z-40 ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}>
        <div className="flex justify-between items-center p-4 border-b border-b3 dark:border-dark-b3">
          <h2 className="text-lg font-semibold text-text-light dark:text-text-dark">Menu</h2>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-b3 dark:hover:bg-dark-b3 text-text-light dark:text-text-dark">
            <X size={24} />
          </button>
        </div>
        <nav className="p-4 flex flex-col gap-4">
          <button onClick={toggleTheme} className="flex items-center justify-between w-full text-left p-2 rounded-lg hover:bg-b2 dark:hover:bg-dark-b2 text-text-light dark:text-text-dark">
            <span>Toggle Theme</span>
            {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
          </button>
          <button onClick={handleSettingsClick} className="w-full text-left p-2 rounded-lg hover:bg-b2 dark:hover:bg-dark-b2 text-text-light dark:text-text-dark">
            Settings
          </button>
        </nav>
      </div>
    </>
  );
};

export default function App() {
  const [theme, setTheme] = useLocalStorage<Theme>('app-theme', 'light');
  const [page, setPage] = useState<Page>(Page.Home);
  const [isSidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme(prevTheme => (prevTheme === 'light' ? 'dark' : 'light'));
  }, [setTheme]);

  const renderPage = () => {
    switch (page) {
      case Page.Notes:
        return <NotesPage />;
      case Page.Calculator:
        return <CalculatorPage />;
      case Page.Converter:
        return <UnitConverterPage />;
      case Page.QRCode:
        return <QRCodePage />;
      case Page.Settings:
        return <SettingsPage />;
      case Page.Home:
      default:
        return <HomePage />;
    }
  };

  const appContextValue: AppContextType = {
    theme,
    toggleTheme,
    page,
    setPage,
  };

  return (
    <AppContext.Provider value={appContextValue}>
      <div className="min-h-screen bg-b1 dark:bg-dark-b1 text-text-light dark:text-text-dark font-sans transition-colors duration-300">
        <Header onMenuClick={() => setSidebarOpen(true)} />
        <Sidebar isOpen={isSidebarOpen} onClose={() => setSidebarOpen(false)} />
        <main className="p-4 sm:p-6">{renderPage()}</main>
      </div>
    </AppContext.Provider>
  );
}
