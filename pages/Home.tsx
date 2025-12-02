import React, { useEffect, useState } from 'react';
import { fetchTrendingVideos } from '../services/geminiService';
import { Video } from '../types';
import { useNavigate } from 'react-router-dom';

const ChipBar = () => {
  const chips = ['All', 'Gaming', 'Music', 'Live', 'Mixes', 'React Routers', 'Computer programming', 'Podcasts', 'News', 'Recently uploaded', 'Watched', 'New to you'];
  return (
    <div className="flex gap-3 overflow-x-auto pb-4 scrollbar-hide mb-4">
      {chips.map((chip, i) => (
        <button
          key={i}
          className={`px-3 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
            i === 0 
              ? 'bg-white text-black hover:bg-gray-200' 
              : 'bg-[#272727] text-white hover:bg-[#3f3f3f]'
          }`}
        >
          {chip}
        </button>
      ))}
    </div>
  );
};

const Home: React.FC = () => {
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    let mounted = true;
    const loadData = async () => {
      // Simple caching mechanism
      const cached = sessionStorage.getItem('gemini_home_feed');
      if (cached) {
        setVideos(JSON.parse(cached));
        setLoading(false);
      } else {
        const data = await fetchTrendingVideos();
        if (mounted) {
          setVideos(data);
          sessionStorage.setItem('gemini_home_feed', JSON.stringify(data));
          setLoading(false);
        }
      }
    };
    loadData();
    return () => { mounted = false; };
  }, []);

  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 mt-12">
        {[...Array(8)].map((_, i) => (
          <div key={i} className="animate-pulse">
            <div className="bg-[#272727] aspect-video rounded-xl mb-3"></div>
            <div className="flex gap-3">
              <div className="w-9 h-9 bg-[#272727] rounded-full"></div>
              <div className="flex-1">
                <div className="h-4 bg-[#272727] rounded w-[80%] mb-2"></div>
                <div className="h-3 bg-[#272727] rounded w-[60%]"></div>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <>
      <ChipBar />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-4 gap-y-8">
        {videos.map((video) => (
          <div 
            key={video.id} 
            className="group cursor-pointer flex flex-col gap-2"
            onClick={() => navigate(`/watch/${video.id}`, { state: { video } })}
          >
            <div className="relative aspect-video rounded-xl overflow-hidden bg-[#1f1f1f]">
              <img 
                src={video.thumbnailUrl} 
                alt={video.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                loading="lazy"
              />
              <div className="absolute bottom-1 right-1 bg-black/80 text-white text-xs px-1 rounded font-medium">
                {video.duration}
              </div>
            </div>
            <div className="flex gap-3 items-start">
              <img 
                src={video.avatarUrl} 
                alt={video.channelName} 
                className="w-9 h-9 rounded-full object-cover flex-shrink-0" 
              />
              <div className="flex flex-col">
                <h3 className="text-white font-semibold text-base leading-tight line-clamp-2" title={video.title}>
                  {video.title}
                </h3>
                <div className="text-[#aaa] text-sm mt-1">
                  <div className="hover:text-white transition-colors">{video.channelName}</div>
                  <div className="flex items-center">
                    <span>{video.views} views</span>
                    <span className="mx-1">•</span>
                    <span>{video.postedAt}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </>
  );
};

export default Home;