import { GoogleGenAI, Type } from "@google/genai";
import { Video, Comment } from "../types";

// Initialize with default key, but will be re-initialized for Veo calls
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const SYSTEM_INSTRUCTION_DATA = `
You are a backend API for a video sharing platform. 
Always return strictly valid JSON. 
Do not include markdown code blocks.
Generate realistic, catchy, YouTube-style content.
`;

export const fetchTrendingVideos = async (): Promise<Video[]> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: "Generate a list of 12 trending video metadata objects. Include diverse topics (Tech, Gaming, Cooking, Vlog, Music).",
      config: {
        systemInstruction: SYSTEM_INSTRUCTION_DATA,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              title: { type: Type.STRING },
              channelName: { type: Type.STRING },
              views: { type: Type.STRING },
              postedAt: { type: Type.STRING },
              duration: { type: Type.STRING },
              description: { type: Type.STRING },
            },
            required: ["id", "title", "channelName", "views", "postedAt", "duration", "description"],
          },
        },
      },
    });

    const data = JSON.parse(response.text || "[]");
    return data.map((item: any, index: number) => ({
      ...item,
      thumbnailUrl: `https://picsum.photos/seed/${item.id}/640/360`,
      avatarUrl: `https://picsum.photos/seed/${item.channelName}/64/64`,
      isGenerated: false,
    }));
  } catch (error) {
    console.error("Failed to fetch trending:", error);
    return [];
  }
};

export const searchVideos = async (query: string): Promise<Video[]> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Generate 8 video search results for the query: "${query}". Make them relevant.`,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION_DATA,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              title: { type: Type.STRING },
              channelName: { type: Type.STRING },
              views: { type: Type.STRING },
              postedAt: { type: Type.STRING },
              duration: { type: Type.STRING },
              description: { type: Type.STRING },
            },
            required: ["id", "title", "channelName", "views", "postedAt", "duration", "description"],
          },
        },
      },
    });

    const data = JSON.parse(response.text || "[]");
    return data.map((item: any) => ({
      ...item,
      thumbnailUrl: `https://picsum.photos/seed/${item.id}/640/360`,
      avatarUrl: `https://picsum.photos/seed/${item.channelName}/64/64`,
      isGenerated: false,
    }));
  } catch (error) {
    console.error("Search failed:", error);
    return [];
  }
};

export const generateComments = async (videoId: string, videoTitle: string): Promise<Comment[]> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Generate 10 realistic user comments for a video titled "${videoTitle}". Mix of praise, questions, and short reactions.`,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION_DATA,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              author: { type: Type.STRING },
              content: { type: Type.STRING },
              likes: { type: Type.INTEGER },
              timeAgo: { type: Type.STRING },
            },
            required: ["id", "author", "content", "likes", "timeAgo"],
          },
        },
      },
    });

    const data = JSON.parse(response.text || "[]");
    return data.map((item: any) => ({
      ...item,
      avatarUrl: `https://picsum.photos/seed/${item.author}/64/64`,
    }));
  } catch (error) {
    console.error("Comments failed:", error);
    return [];
  }
};

// VEO VIDEO GENERATION
export const generateVeoVideo = async (
  prompt: string, 
  onStatus: (status: string) => void
): Promise<string | null> => {
  
  // Create fresh instance to pick up potentially newly selected API key
  const veoAi = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  try {
    onStatus("Initializing Veo model...");
    let operation = await veoAi.models.generateVideos({
      model: 'veo-3.1-fast-generate-preview',
      prompt: prompt,
      config: {
        numberOfVideos: 1,
        resolution: '720p',
        aspectRatio: '16:9'
      }
    });

    onStatus("Dreaming up your video (this may take a minute)...");

    while (!operation.done) {
      await new Promise(resolve => setTimeout(resolve, 5000)); // Poll every 5s
      onStatus("Rendering frames...");
      operation = await veoAi.operations.getVideosOperation({operation: operation});
    }

    if (operation.error) {
      throw new Error(operation.error.message || "Video generation failed");
    }

    const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
    
    if (!downloadLink) {
      throw new Error("No video URI returned");
    }

    onStatus("Finalizing...");
    
    // Fetch the actual bytes to create a local blob URL for playback
    const response = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
    const blob = await response.blob();
    return URL.createObjectURL(blob);

  } catch (error: any) {
    console.error("Veo Error:", error);
    throw error;
  }
};
