import React from 'react';
import { Home, Compass, PlaySquare, Clock, ThumbsUp, ChevronRight, User as UserIcon } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';

interface SidebarProps {
  isOpen: boolean;
}

const Sidebar: React.FC<SidebarProps> = ({ isOpen }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const isActive = (path: string) => location.pathname === path;

  const MenuItem = ({ icon: Icon, label, path, onClick }: { icon: any, label: string, path?: string, onClick?: () => void }) => (
    <button
      onClick={() => {
        if (onClick) onClick();
        else if (path) navigate(path);
      }}
      className={`flex items-center gap-5 px-3 py-2 w-full rounded-lg hover:bg-[#272727] transition-colors ${
        path && isActive(path) ? 'bg-[#272727] font-medium' : 'font-normal'
      }`}
    >
      <Icon size={24} className={path && isActive(path) ? 'fill-current' : ''} />
      <span className={`text-sm truncate ${!isOpen ? 'hidden' : ''}`}>{label}</span>
    </button>
  );

  // Mini sidebar for collapsed state
  if (!isOpen) {
    return (
      <aside className="fixed left-0 top-14 bottom-0 w-[72px] bg-[#0f0f0f] hidden md:flex flex-col items-center py-2 gap-1 z-40">
        <div onClick={() => navigate('/')} className="flex flex-col items-center gap-1 py-4 px-1 rounded-lg hover:bg-[#272727] w-16 cursor-pointer">
          <Home size={24} />
          <span className="text-[10px]">Home</span>
        </div>
        <div className="flex flex-col items-center gap-1 py-4 px-1 rounded-lg hover:bg-[#272727] w-16 cursor-pointer">
          <Compass size={24} />
          <span className="text-[10px]">Shorts</span>
        </div>
        <div className="flex flex-col items-center gap-1 py-4 px-1 rounded-lg hover:bg-[#272727] w-16 cursor-pointer">
          <PlaySquare size={24} />
          <span className="text-[10px]">Subs</span>
        </div>
        <div onClick={() => navigate('/studio')} className="flex flex-col items-center gap-1 py-4 px-1 rounded-lg hover:bg-[#272727] w-16 cursor-pointer">
          <UserIcon size={24} />
          <span className="text-[10px]">You</span>
        </div>
      </aside>
    );
  }

  return (
    <aside className="fixed left-0 top-14 bottom-0 w-60 bg-[#0f0f0f] overflow-y-auto hover:overflow-y-scroll pb-4 z-40 pr-2">
      <div className="p-3 border-b border-[#272727]">
        <MenuItem icon={Home} label="Home" path="/" />
        <MenuItem icon={Compass} label="Shorts" />
        <MenuItem icon={PlaySquare} label="Subscriptions" />
      </div>
      
      <div className="p-3 border-b border-[#272727]">
        <div className="flex items-center gap-2 px-3 py-2 mb-1">
          <span className="text-base font-semibold">You</span>
          <ChevronRight size={16} />
        </div>
        <MenuItem icon={UserIcon} label="Your channel" path="/studio" />
        <MenuItem icon={Clock} label="History" />
        <MenuItem icon={PlaySquare} label="Your videos" />
        <MenuItem icon={Clock} label="Watch later" />
        <MenuItem icon={ThumbsUp} label="Liked videos" />
      </div>

      <div className="p-3">
        <div className="px-3 py-2 text-sm font-semibold mb-1">Subscriptions</div>
        {['Gemini Tech', 'Code Daily', 'AI News', 'React Tips'].map((sub, i) => (
          <div key={i} className="flex items-center gap-4 px-3 py-2 w-full rounded-lg hover:bg-[#272727] cursor-pointer">
            <div className="w-6 h-6 rounded-full bg-gray-600 flex-shrink-0" />
            <span className="text-sm truncate">{sub}</span>
          </div>
        ))}
      </div>
    </aside>
  );
};

export default Sidebar;