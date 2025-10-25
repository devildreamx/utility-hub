
import React, { useContext } from 'react';
import { Trash2 } from 'lucide-react';
import { AppContext } from '../App';
import { Theme } from '../types';
import { Moon, Sun } from 'lucide-react';

const SettingsPage: React.FC = () => {
  const context = useContext(AppContext);
  if (!context) return null;
  const { theme, toggleTheme } = context;

  const clearData = (key: string, name: string) => {
    if (window.confirm(`Are you sure you want to clear all ${name}? This action cannot be undone.`)) {
      localStorage.removeItem(key);
      alert(`${name} cleared!`);
    }
  };

  return (
    <div className="max-w-md mx-auto flex flex-col gap-6">
      <div className="bg-b2 dark:bg-dark-b2 p-4 rounded-lg shadow-md">
        <h2 className="text-xl font-bold mb-4 border-b border-b3 dark:border-dark-b3 pb-2">Appearance</h2>
        <div className="flex justify-between items-center">
          <span className="font-semibold">Theme</span>
          <button onClick={toggleTheme} className="flex items-center gap-2 px-4 py-2 bg-b3 dark:bg-dark-b3 rounded-lg hover:bg-opacity-80 transition-opacity">
            {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
            {theme === 'light' ? 'Dark' : 'Light'} Mode
          </button>
        </div>
      </div>
      
      <div className="bg-b2 dark:bg-dark-b2 p-4 rounded-lg shadow-md">
        <h2 className="text-xl font-bold mb-4 border-b border-b3 dark:border-dark-b3 pb-2">Manage Data</h2>
        <div className="flex flex-col gap-3">
          <button
            onClick={() => clearData('app-notes', 'Notes')}
            className="flex items-center justify-between w-full text-left p-3 rounded-lg bg-b1 dark:bg-dark-b1 hover:bg-red-100 dark:hover:bg-red-900/50 transition-colors"
          >
            <span>Clear All Notes</span>
            <Trash2 size={20} className="text-red-500" />
          </button>
          <button
            onClick={() => clearData('app-calc-history', 'Calculator History')}
            className="flex items-center justify-between w-full text-left p-3 rounded-lg bg-b1 dark:bg-dark-b1 hover:bg-red-100 dark:hover:bg-red-900/50 transition-colors"
          >
            <span>Clear Calculator History</span>
            <Trash2 size={20} className="text-red-500" />
          </button>
          <button
            onClick={() => clearData('app-converter-history', 'Converter History')}
            className="flex items-center justify-between w-full text-left p-3 rounded-lg bg-b1 dark:bg-dark-b1 hover:bg-red-100 dark:hover:bg-red-900/50 transition-colors"
          >
            <span>Clear Converter History</span>
            <Trash2 size={20} className="text-red-500" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;
