
import React, { useContext } from 'react';
import { AppContext } from '../App';
import { Page } from '../types';
import { StickyNote, Plus, Repeat, QrCode } from 'lucide-react';

interface HomeCardProps {
  icon: React.ReactNode;
  title: Page;
  onClick: () => void;
}

const HomeCard: React.FC<HomeCardProps> = ({ icon, title, onClick }) => (
  <button
    onClick={onClick}
    className="flex flex-col items-center justify-center gap-4 p-6 bg-b2 dark:bg-dark-b2 rounded-xl shadow-md hover:shadow-lg hover:-translate-y-1 transform transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-opacity-50"
  >
    <div className="bg-primary text-white p-4 rounded-full">{icon}</div>
    <span className="font-semibold text-lg text-text-light dark:text-text-dark">{title}</span>
  </button>
);

const HomePage: React.FC = () => {
  const context = useContext(AppContext);

  const navigateTo = (page: Page) => {
    context?.setPage(page);
  };

  const features = [
    { icon: <StickyNote size={32} />, title: Page.Notes },
    { icon: <Plus size={32} />, title: Page.Calculator },
    { icon: <Repeat size={32} />, title: Page.Converter },
    { icon: <QrCode size={32} />, title: Page.QRCode },
  ];

  return (
    <div className="grid grid-cols-2 gap-4 sm:gap-6">
      {features.map((feature) => (
        <HomeCard
          key={feature.title}
          icon={feature.icon}
          title={feature.title}
          onClick={() => navigateTo(feature.title)}
        />
      ))}
    </div>
  );
};

export default HomePage;
