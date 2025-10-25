
export enum Page {
  Home = 'Home',
  Notes = 'Notes',
  Calculator = 'Calculator',
  Converter = 'Unit Converter',
  QRCode = 'QR Code',
  Settings = 'Settings',
}

export interface Note {
  id: string;
  text: string;
  color: string;
  createdAt: number;
}

export type Theme = 'light' | 'dark';

export interface AppContextType {
  theme: Theme;
  toggleTheme: () => void;
  page: Page;
  setPage: (page: Page) => void;
}
