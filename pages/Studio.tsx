import React, { useState, useEffect } from 'react';
import { generateVeoVideo } from '../services/geminiService';
import { Video as VideoIcon, Sparkles, AlertCircle, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

declare global {
  interface Window {
    aistudio: {
      hasSelectedApiKey: () => Promise<boolean>;
      openSelectKey: () => Promise<void>;
    };
  }
}

const Studio: React.FC = () => {
  const [hasKey, setHasKey] = useState(false);
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [status, setStatus] = useState('');
  const [generatedVideoUrl, setGeneratedVideoUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    checkKey();
  }, []);

  const checkKey = async () => {
    if (window.aistudio && await window.aistudio.hasSelectedApiKey()) {
      setHasKey(true);
    }
  };

  const handleSelectKey = async () => {
    try {
      if (window.aistudio) {
        await window.aistudio.openSelectKey();
        // Assume success as per instructions
        setHasKey(true);
      }
    } catch (e) {
      console.error(e);
      setError("Failed to select API key.");
    }
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;

    // Safety check for key before starting operation
    if (!hasKey) {
        await handleSelectKey();
        return;
    }

    setIsGenerating(true);
    setError(null);
    setGeneratedVideoUrl(null);
    setStatus("Initializing...");

    try {
      const url = await generateVeoVideo(prompt, (msg) => setStatus(msg));
      setGeneratedVideoUrl(url);
    } catch (err: any) {
      if (err.message && err.message.includes("Requested entity was not found")) {
         setHasKey(false);
         setError("API Key invalid or project not found. Please select a valid paid project key.");
      } else {
         setError(err.message || "Something went wrong.");
      }
    } finally {
      setIsGenerating(false);
    }
  };

  const navigateToWatch = () => {
    if (generatedVideoUrl) {
      navigate(`/watch/generated-${Date.now()}`, {
        state: {
          video: {
            id: `generated-${Date.now()}`,
            title: prompt,
            channelName: "You (AI Studio)",
            views: "0",
            postedAt: "Just now",
            duration: "00:06",
            thumbnailUrl: "",
            avatarUrl: "https://picsum.photos/seed/me/64/64",
            description: `Generated with Veo. Prompt: ${prompt}`,
            videoUrl: generatedVideoUrl,
            isGenerated: true
          }
        }
      });
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-8">
      <div className="flex items-center gap-3 mb-8">
        <div className="w-12 h-12 bg-red-600 rounded-full flex items-center justify-center">
            <VideoIcon size={24} className="text-white" />
        </div>
        <h1 className="text-3xl font-bold">Creator Studio</h1>
      </div>

      {!hasKey ? (
        <div className="bg-[#1f1f1f] border border-[#3f3f3f] rounded-xl p-8 text-center max-w-2xl mx-auto">
           <Sparkles className="mx-auto text-purple-400 mb-4" size={48} />
           <h2 className="text-2xl font-bold mb-2">Unlock AI Video Generation</h2>
           <p className="text-[#aaa] mb-6">
             To use the Veo model for video generation, you need to select a billing-enabled Google Cloud Project API key.
             <br />
             <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noreferrer" className="text-blue-400 hover:underline">
               Learn more about billing
             </a>
           </p>
           <button 
             onClick={handleSelectKey}
             className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-6 py-3 rounded-full transition-colors"
           >
             Select API Key
           </button>
           {error && (
             <div className="mt-4 bg-red-900/50 text-red-200 p-3 rounded-lg text-sm flex items-center justify-center gap-2">
                <AlertCircle size={16} /> {error}
             </div>
           )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
           <div className="bg-[#1f1f1f] p-6 rounded-xl border border-[#3f3f3f]">
              <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                 <Sparkles className="text-yellow-400" size={20} />
                 Create with Veo
              </h2>
              <form onSubmit={handleGenerate}>
                 <div className="mb-4">
                    <label className="block text-sm font-medium text-[#aaa] mb-2">Prompt</label>
                    <textarea 
                      value={prompt}
                      onChange={(e) => setPrompt(e.target.value)}
                      placeholder="Describe the video you want to create (e.g., 'A cyberpunk city at night with neon rain')"
                      className="w-full h-32 bg-[#121212] border border-[#3f3f3f] rounded-lg p-3 text-white focus:outline-none focus:border-blue-500 resize-none"
                    />
                 </div>
                 <div className="flex items-center justify-between">
                    <span className="text-xs text-[#666]">Powered by Veo 3.1</span>
                    <button 
                      type="submit" 
                      disabled={isGenerating || !prompt.trim()}
                      className={`px-6 py-2 rounded-full font-medium transition-colors flex items-center gap-2 ${
                          isGenerating || !prompt.trim() 
                          ? 'bg-[#333] text-[#666] cursor-not-allowed' 
                          : 'bg-white text-black hover:bg-gray-200'
                      }`}
                    >
                       {isGenerating && <Loader2 size={16} className="animate-spin" />}
                       {isGenerating ? 'Generating...' : 'Generate Video'}
                    </button>
                 </div>
              </form>
              {error && (
                 <div className="mt-4 text-red-400 text-sm flex items-center gap-2">
                    <AlertCircle size={16} /> {error}
                 </div>
              )}
           </div>

           <div className="bg-[#1f1f1f] p-6 rounded-xl border border-[#3f3f3f] flex flex-col items-center justify-center min-h-[300px]">
               {isGenerating ? (
                   <div className="text-center">
                       <Loader2 size={48} className="animate-spin text-blue-500 mx-auto mb-4" />
                       <div className="text-lg font-medium animate-pulse">{status}</div>
                       <p className="text-sm text-[#888] mt-2">This usually takes about a minute.</p>
                   </div>
               ) : generatedVideoUrl ? (
                   <div className="w-full">
                       <h3 className="text-lg font-semibold mb-3 text-green-400">Generation Complete!</h3>
                       <div className="aspect-video bg-black rounded-lg overflow-hidden mb-4 border border-[#3f3f3f]">
                          <video 
                            src={generatedVideoUrl} 
                            controls 
                            className="w-full h-full object-contain"
                            loop
                          />
                       </div>
                       <button 
                         onClick={navigateToWatch}
                         className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 rounded-lg transition-colors"
                       >
                          Go to Watch Page
                       </button>
                   </div>
               ) : (
                   <div className="text-center text-[#666]">
                       <VideoIcon size={48} className="mx-auto mb-4 opacity-50" />
                       <p>Your AI generated video will appear here.</p>
                   </div>
               )}
           </div>
        </div>
      )}
    </div>
  );
};

export default Studio;