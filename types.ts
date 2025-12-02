export interface Video {
  id: string;
  title: string;
  channelName: string;
  views: string;
  postedAt: string;
  duration: string;
  thumbnailUrl: string;
  avatarUrl: string;
  description?: string;
  videoUrl?: string; // If it's a real generated video
  isGenerated?: boolean;
}

export interface Comment {
  id: string;
  author: string;
  content: string;
  likes: number;
  timeAgo: string;
  avatarUrl: string;
}

export interface GenerationStatus {
  isGenerating: boolean;
  progressMessage: string;
  error?: string;
  resultUrl?: string;
}
