import React, { useState } from 'react';
import { Menu, Search, Video, Bell, User, Mic } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface HeaderProps {
  toggleSidebar: () => void;
}

const Header: React.FC<HeaderProps> = ({ toggleSidebar }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/results?search_query=${encodeURIComponent(searchQuery)}`);
    }
  };

  return (
    <header className="fixed top-0 left-0 right-0 h-14 bg-[#0f0f0f] flex items-center justify-between px-4 z-50">
      <div className="flex items-center gap-4">
        <button 
          onClick={toggleSidebar}
          className="p-2 hover:bg-[#272727] rounded-full text-white"
        >
          <Menu size={24} />
        </button>
        <div 
          onClick={() => navigate('/')}
          className="flex items-center gap-1 cursor-pointer"
        >
          <div className="w-8 h-8 bg-red-600 text-white rounded-lg flex items-center justify-center font-bold text-xl">
            ▶
          </div>
          <span className="text-white text-xl font-bold tracking-tighter">GeminiTube</span>
        </div>
      </div>

      <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-[600px] mx-4 items-center">
        <div className="flex w-full items-center">
          <input
            type="text"
            placeholder="Search"
            className="w-full bg-[#121212] border border-[#303030] rounded-l-full py-2 px-4 text-white focus:outline-none focus:border-blue-500 placeholder-gray-500 h-10"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <button type="submit" className="bg-[#222] border border-l-0 border-[#303030] rounded-r-full px-5 py-2 hover:bg-[#303030] h-10 flex items-center justify-center text-white">
            <Search size={20} />
          </button>
        </div>
        <button type="button" className="ml-4 p-2.5 bg-[#121212] hover:bg-[#303030] rounded-full text-white">
          <Mic size={20} />
        </button>
      </form>

      <div className="flex items-center gap-2 md:gap-4">
        <button 
          onClick={() => navigate('/studio')}
          className="hidden sm:flex items-center gap-2 bg-[#222] hover:bg-[#303030] text-white px-3 py-1.5 rounded-full transition-colors border border-[#303030]"
        >
          <Video size={20} className="text-red-500" />
          <span className="text-sm font-medium">Create</span>
        </button>
        <button className="p-2 hover:bg-[#272727] rounded-full text-white">
          <Bell size={24} />
        </button>
        <div className="w-8 h-8 bg-purple-600 rounded-full flex items-center justify-center text-white font-medium cursor-pointer">
          G
        </div>
      </div>
    </header>
  );
};

export default Header;