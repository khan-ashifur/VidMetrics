export interface ChannelData {
  id: string;
  title: string;
  description: string;
  customUrl: string;
  publishedAt: string;
  thumbnailUrl: string;
  bannerUrl: string;
  subscriberCount: number;
  viewCount: number;
  videoCount: number;
  hiddenSubscriberCount: boolean;
}

export interface VideoData {
  id: string;
  title: string;
  description: string;
  publishedAt: string;
  thumbnailUrl: string;
  duration: string;
  viewCount: number;
  likeCount: number;
  commentCount: number;
  // Computed fields
  viewsPerDay: number;
  engagementRate: number;
  reachRatio: number;
  performanceBadge: "viral" | "trending" | "above-average" | "normal" | "below-average";
  daysOld: number;
  isShort: boolean;
}

export interface ChannelAnalysis {
  channel: ChannelData;
  videos: VideoData[];
  insights: ChannelInsights;
}

export interface ChannelInsights {
  avgViewsPerVideo: number;
  avgEngagementRate: number;
  avgViewsPerDay: number;
  uploadsPerWeek: number;
  topVideo: VideoData | null;
  totalVideosAnalyzed: number;
  medianViews: number;
}

export interface ApiError {
  error: string;
  status: number;
}
