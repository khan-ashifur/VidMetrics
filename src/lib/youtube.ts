import { ChannelData, VideoData, ChannelInsights } from "./types";
import { getDaysOld, parseDuration } from "./formatters";

const API_BASE = "https://www.googleapis.com/youtube/v3";

// Simple in-memory cache with TTL
const cache = new Map<string, { data: unknown; timestamp: number }>();
const CACHE_TTL = 15 * 60 * 1000; // 15 minutes

function getCached<T>(key: string): T | null {
  const entry = cache.get(key);
  if (!entry) return null;
  if (Date.now() - entry.timestamp > CACHE_TTL) {
    cache.delete(key);
    return null;
  }
  return entry.data as T;
}

function setCache(key: string, data: unknown): void {
  cache.set(key, { data, timestamp: Date.now() });
}

function getApiKey(): string {
  const key = process.env.YOUTUBE_API_KEY;
  if (!key) throw new Error("YOUTUBE_API_KEY environment variable is not set");
  return key;
}

async function ytFetch(endpoint: string, params: Record<string, string>) {
  const url = new URL(`${API_BASE}/${endpoint}`);
  url.searchParams.set("key", getApiKey());
  for (const [k, v] of Object.entries(params)) {
    url.searchParams.set(k, v);
  }

  const res = await fetch(url.toString());
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    const message =
      errorData?.error?.message || `YouTube API error: ${res.status}`;
    throw new Error(message);
  }
  return res.json();
}

export async function resolveChannelId(
  type: "id" | "handle" | "username" | "custom",
  value: string
): Promise<string | null> {
  if (type === "id") return value;

  const cacheKey = `resolve:${type}:${value}`;
  const cached = getCached<string>(cacheKey);
  if (cached) return cached;

  let data;

  if (type === "handle") {
    data = await ytFetch("channels", {
      part: "id",
      forHandle: value.replace("@", ""),
    });
  } else if (type === "username") {
    data = await ytFetch("channels", {
      part: "id",
      forUsername: value,
    });
  } else {
    // custom URL - try handle first
    data = await ytFetch("channels", {
      part: "id",
      forHandle: value,
    });
  }

  const channelId = data?.items?.[0]?.id;
  if (channelId) {
    setCache(cacheKey, channelId);
  }
  return channelId || null;
}

export async function fetchChannelData(
  channelId: string
): Promise<ChannelData> {
  const cacheKey = `channel:${channelId}`;
  const cached = getCached<ChannelData>(cacheKey);
  if (cached) return cached;

  const data = await ytFetch("channels", {
    part: "snippet,statistics,brandingSettings",
    id: channelId,
  });

  const item = data?.items?.[0];
  if (!item) throw new Error("Channel not found");

  const channel: ChannelData = {
    id: item.id,
    title: item.snippet.title,
    description: item.snippet.description,
    customUrl: item.snippet.customUrl || "",
    publishedAt: item.snippet.publishedAt,
    thumbnailUrl:
      item.snippet.thumbnails?.high?.url ||
      item.snippet.thumbnails?.default?.url ||
      "",
    bannerUrl:
      item.brandingSettings?.image?.bannerExternalUrl || "",
    subscriberCount: parseInt(item.statistics.subscriberCount || "0"),
    viewCount: parseInt(item.statistics.viewCount || "0"),
    videoCount: parseInt(item.statistics.videoCount || "0"),
    hiddenSubscriberCount: item.statistics.hiddenSubscriberCount || false,
  };

  setCache(cacheKey, channel);
  return channel;
}

export async function fetchChannelVideos(
  channelId: string,
  maxVideos: number = 50
): Promise<VideoData[]> {
  const cacheKey = `videos:${channelId}:${maxVideos}`;
  const cached = getCached<VideoData[]>(cacheKey);
  if (cached) return cached;

  // Get uploads playlist ID (UC -> UU)
  const uploadsPlaylistId = "UU" + channelId.substring(2);

  // Fetch playlist items
  const playlistData = await ytFetch("playlistItems", {
    part: "snippet,contentDetails",
    playlistId: uploadsPlaylistId,
    maxResults: String(Math.min(maxVideos, 50)),
  });

  const videoIds = playlistData.items
    ?.map((item: { contentDetails?: { videoId?: string } }) => item.contentDetails?.videoId)
    .filter(Boolean)
    .join(",");

  if (!videoIds) return [];

  // Fetch video statistics
  const videosData = await ytFetch("videos", {
    part: "statistics,contentDetails,snippet",
    id: videoIds,
  });

  // Get channel subscriber count for reach ratio
  const channelData = await fetchChannelData(channelId);
  const subscriberCount = channelData.subscriberCount || 1;

  const videos: VideoData[] = videosData.items?.map(
    (item: {
      id: string;
      snippet: {
        title: string;
        description: string;
        publishedAt: string;
        thumbnails: { high?: { url: string }; medium?: { url: string }; default?: { url: string } };
      };
      contentDetails: { duration: string };
      statistics: {
        viewCount?: string;
        likeCount?: string;
        commentCount?: string;
      };
    }) => {
      const viewCount = parseInt(item.statistics.viewCount || "0");
      const likeCount = parseInt(item.statistics.likeCount || "0");
      const commentCount = parseInt(item.statistics.commentCount || "0");
      const daysOld = getDaysOld(item.snippet.publishedAt);
      const { totalSeconds } = parseDuration(item.contentDetails.duration);

      const viewsPerDay = viewCount / daysOld;
      const engagementRate =
        viewCount > 0 ? ((likeCount + commentCount) / viewCount) * 100 : 0;
      const reachRatio = viewCount / subscriberCount;

      return {
        id: item.id,
        title: item.snippet.title,
        description: item.snippet.description,
        publishedAt: item.snippet.publishedAt,
        thumbnailUrl:
          item.snippet.thumbnails?.high?.url ||
          item.snippet.thumbnails?.medium?.url ||
          item.snippet.thumbnails?.default?.url ||
          "",
        duration: item.contentDetails.duration,
        viewCount,
        likeCount,
        commentCount,
        viewsPerDay,
        engagementRate,
        reachRatio,
        daysOld,
        isShort: totalSeconds > 0 && totalSeconds <= 60,
        performanceBadge: "normal" as const, // Will be computed below
      };
    }
  ) || [];

  // Compute performance badges based on median
  if (videos.length > 0) {
    const sortedViews = [...videos]
      .map((v) => v.viewsPerDay)
      .sort((a, b) => a - b);
    const medianViewsPerDay =
      sortedViews[Math.floor(sortedViews.length / 2)];

    for (const video of videos) {
      const ratio =
        medianViewsPerDay > 0 ? video.viewsPerDay / medianViewsPerDay : 1;
      if (ratio >= 10) video.performanceBadge = "viral";
      else if (ratio >= 3) video.performanceBadge = "trending";
      else if (ratio >= 1.5) video.performanceBadge = "above-average";
      else if (ratio >= 0.5) video.performanceBadge = "normal";
      else video.performanceBadge = "below-average";
    }
  }

  setCache(cacheKey, videos);
  return videos;
}

export function computeInsights(
  videos: VideoData[],
): ChannelInsights {
  if (videos.length === 0) {
    return {
      avgViewsPerVideo: 0,
      avgEngagementRate: 0,
      avgViewsPerDay: 0,
      uploadsPerWeek: 0,
      topVideo: null,
      totalVideosAnalyzed: 0,
      medianViews: 0,
    };
  }

  const totalViews = videos.reduce((sum, v) => sum + v.viewCount, 0);
  const avgViewsPerVideo = totalViews / videos.length;

  const avgEngagementRate =
    videos.reduce((sum, v) => sum + v.engagementRate, 0) / videos.length;

  const avgViewsPerDay =
    videos.reduce((sum, v) => sum + v.viewsPerDay, 0) / videos.length;

  // Upload frequency
  const sortedByDate = [...videos].sort(
    (a, b) =>
      new Date(a.publishedAt).getTime() - new Date(b.publishedAt).getTime()
  );
  const firstDate = new Date(sortedByDate[0].publishedAt);
  const lastDate = new Date(sortedByDate[sortedByDate.length - 1].publishedAt);
  const spanWeeks = Math.max(
    1,
    (lastDate.getTime() - firstDate.getTime()) / (1000 * 60 * 60 * 24 * 7)
  );
  const uploadsPerWeek = videos.length / spanWeeks;

  // Top video by views
  const topVideo = [...videos].sort(
    (a, b) => b.viewCount - a.viewCount
  )[0];

  // Median views
  const sortedViews = [...videos]
    .map((v) => v.viewCount)
    .sort((a, b) => a - b);
  const medianViews = sortedViews[Math.floor(sortedViews.length / 2)];

  return {
    avgViewsPerVideo,
    avgEngagementRate,
    avgViewsPerDay,
    uploadsPerWeek,
    topVideo,
    totalVideosAnalyzed: videos.length,
    medianViews,
  };
}
