import React, { useEffect, useState, useRef } from 'react';
import { useParams, useLocation } from 'react-router-dom';
import { Video, Comment } from '../types';
import { generateComments, fetchTrendingVideos } from '../services/geminiService';
import { ThumbsUp, ThumbsDown, Share2, Scissors, MoreHorizontal, User } from 'lucide-react';

const Watch: React.FC = () => {
  const { id } = useParams();
  const location = useLocation();
  const videoState = location.state?.video as Video | undefined;
  
  const [video, setVideo] = useState<Video | null>(videoState || null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [related, setRelated] = useState<Video[]>([]);
  const [loadingComments, setLoadingComments] = useState(true);
  
  // Ref for video player to avoid re-render issues
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    // Scroll to top on new video
    window.scrollTo(0, 0);

    // If we navigated here directly without state, we might need to fetch info (simulated)
    if (!video && id) {
       // In a real app, fetchById. Here, just stub it.
       setVideo({
         id,
         title: "Loading Video...",
         channelName: "Loading...",
         views: "0",
         postedAt: "Just now",
         duration: "10:00",
         thumbnailUrl: "",
         avatarUrl: "",
         description: "Loading content via Gemini..."
       });
    }

    const loadContext = async () => {
      if (videoState || video) {
        const currentTitle = videoState?.title || "Unknown Video";
        setLoadingComments(true);
        
        // Parallel fetch
        const [fetchedComments, fetchedRelated] = await Promise.all([
          generateComments(id!, currentTitle),
          fetchTrendingVideos() // Simulate related videos
        ]);

        setComments(fetchedComments);
        setRelated(fetchedRelated.slice(0, 10)); // Just take 10
        setLoadingComments(false);
      }
    };

    loadContext();
  }, [id, videoState]);

  if (!video) return <div className="p-8">Loading...</div>;

  return (
    <div className="flex flex-col lg:flex-row gap-6">
      {/* Primary Column */}
      <div className="flex-1 min-w-0">
        {/* Player Container */}
        <div className="w-full aspect-video bg-black rounded-xl overflow-hidden shadow-lg relative">
          <video 
            ref={videoRef}
            className="w-full h-full object-contain"
            controls
            autoPlay
            src={video.videoUrl || "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4"}
            poster={video.thumbnailUrl}
          >
             Your browser does not support the video tag.
          </video>
        </div>

        {/* Video Info */}
        <div className="mt-4 pb-4 border-b border-[#272727]">
          <h1 className="text-xl font-bold line-clamp-2 text-white">{video.title}</h1>
          
          <div className="flex flex-col sm:flex-row sm:items-center justify-between mt-3 gap-4">
            <div className="flex items-center gap-4">
              <img src={video.avatarUrl} className="w-10 h-10 rounded-full bg-gray-700" />
              <div>
                <div className="font-semibold text-white">{video.channelName}</div>
                <div className="text-xs text-[#aaa]">1.2M subscribers</div>
              </div>
              <button className="bg-white text-black px-4 py-2 rounded-full font-medium hover:bg-gray-200 transition-colors ml-2">
                Subscribe
              </button>
            </div>

            <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide">
              <div className="flex items-center bg-[#272727] rounded-full h-9">
                <button className="flex items-center gap-2 px-4 border-r border-[#3f3f3f] hover:bg-[#3f3f3f] rounded-l-full h-full transition-colors">
                  <ThumbsUp size={18} />
                  <span className="text-sm font-medium">12K</span>
                </button>
                <button className="px-4 hover:bg-[#3f3f3f] rounded-r-full h-full transition-colors">
                  <ThumbsDown size={18} />
                </button>
              </div>
              <button className="flex items-center gap-2 bg-[#272727] hover:bg-[#3f3f3f] px-4 py-2 rounded-full transition-colors h-9">
                <Share2 size={18} />
                <span className="text-sm font-medium">Share</span>
              </button>
              <button className="hidden sm:flex items-center gap-2 bg-[#272727] hover:bg-[#3f3f3f] px-4 py-2 rounded-full transition-colors h-9">
                <Scissors size={18} />
                <span className="text-sm font-medium">Clip</span>
              </button>
              <button className="bg-[#272727] hover:bg-[#3f3f3f] p-2 rounded-full transition-colors w-9 h-9 flex items-center justify-center">
                <MoreHorizontal size={18} />
              </button>
            </div>
          </div>
        </div>

        {/* Description */}
        <div className="mt-4 bg-[#272727] rounded-xl p-3 cursor-pointer hover:bg-[#3f3f3f] transition-colors">
            <div className="flex gap-2 text-sm font-medium mb-1">
                <span>{video.views} views</span>
                <span>{video.postedAt}</span>
            </div>
            <p className="text-sm whitespace-pre-line text-white">
                {video.description || "No description available."}
                <br /><br />
                <span className="text-blue-400">#Gemini #AI #Video</span>
            </p>
        </div>

        {/* Comments */}
        <div className="mt-6">
            <div className="flex items-center gap-8 mb-6">
                <h3 className="text-xl font-bold">{comments.length} Comments</h3>
                <div className="text-sm font-medium text-[#aaa] cursor-pointer">Sort by</div>
            </div>
            
            <div className="flex gap-4 mb-8">
               <div className="w-10 h-10 rounded-full bg-purple-600 flex items-center justify-center text-white">G</div>
               <input 
                  type="text" 
                  placeholder="Add a comment..." 
                  className="bg-transparent border-b border-[#3f3f3f] flex-1 focus:outline-none focus:border-white transition-colors pb-1 text-sm"
                />
            </div>

            {loadingComments ? (
                 <div className="space-y-4">
                     {[...Array(3)].map((_, i) => (
                         <div key={i} className="flex gap-4 animate-pulse">
                             <div className="w-10 h-10 bg-[#272727] rounded-full"></div>
                             <div className="flex-1 space-y-2">
                                 <div className="w-32 h-4 bg-[#272727] rounded"></div>
                                 <div className="w-full h-4 bg-[#272727] rounded"></div>
                             </div>
                         </div>
                     ))}
                 </div>
            ) : (
                <div className="space-y-6">
                    {comments.map((comment, idx) => (
                        <div key={idx} className="flex gap-4">
                            <img src={comment.avatarUrl} className="w-10 h-10 rounded-full" />
                            <div>
                                <div className="flex items-center gap-2 mb-1">
                                    <span className="font-semibold text-xs">{comment.author}</span>
                                    <span className="text-[#aaa] text-xs">{comment.timeAgo}</span>
                                </div>
                                <p className="text-sm text-white mb-2">{comment.content}</p>
                                <div className="flex items-center gap-4 text-[#aaa]">
                                    <div className="flex items-center gap-1">
                                        <ThumbsUp size={14} />
                                        <span className="text-xs">{comment.likes}</span>
                                    </div>
                                    <ThumbsDown size={14} />
                                    <span className="text-xs font-medium hover:text-white cursor-pointer">Reply</span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
      </div>

      {/* Secondary Column (Related) */}
      <div className="lg:w-[400px] flex-shrink-0">
         <h3 className="lg:hidden text-lg font-bold mb-4">Up Next</h3>
         <div className="flex flex-col gap-2">
             {related.map((v) => (
                 <div key={v.id} className="flex gap-2 cursor-pointer group">
                     <div className="relative w-[168px] h-[94px] flex-shrink-0 rounded-lg overflow-hidden bg-[#1f1f1f]">
                        <img 
                          src={v.thumbnailUrl} 
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform" 
                        />
                        <div className="absolute bottom-1 right-1 bg-black/80 text-xs px-1 rounded text-white">{v.duration}</div>
                     </div>
                     <div className="flex-1 min-w-0">
                         <h4 className="font-semibold text-sm line-clamp-2 leading-tight mb-1">{v.title}</h4>
                         <div className="text-[#aaa] text-xs">{v.channelName}</div>
                         <div className="text-[#aaa] text-xs">{v.views} views • {v.postedAt}</div>
                     </div>
                 </div>
             ))}
         </div>
      </div>
    </div>
  );
};

export default Watch;