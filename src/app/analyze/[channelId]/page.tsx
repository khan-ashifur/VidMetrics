"use client";

import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { ChannelData, VideoData, ChannelInsights } from "@/lib/types";
import { ChannelSearch } from "@/components/channel-search";
import { ChannelHeader } from "@/components/channel-header";
import { StatsOverview } from "@/components/stats-overview";
import { PerformanceChart } from "@/components/performance-chart";
import { VideoList } from "@/components/video-list";
import { InsightsText } from "@/components/insights-text";
import { Skeleton } from "@/components/ui/skeleton";
import { BarChart3, AlertCircle, ArrowLeft } from "lucide-react";
import Link from "next/link";

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      {/* Header skeleton */}
      <div className="flex items-start gap-5 animate-fade-in">
        <Skeleton className="h-20 w-20 rounded-full shrink-0" />
        <div className="flex-1 space-y-3">
          <Skeleton className="h-8 w-56" />
          <Skeleton className="h-4 w-36" />
          <div className="flex gap-4">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-4 w-28" />
          </div>
        </div>
      </div>

      {/* Stats skeleton */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className={`animate-fade-in-up stagger-${i + 1} opacity-0`}>
            <Skeleton className="h-[100px] rounded-2xl" />
          </div>
        ))}
      </div>

      {/* Insights skeleton */}
      <Skeleton className="h-[100px] rounded-2xl animate-fade-in-up stagger-5 opacity-0" />

      {/* Chart skeleton */}
      <Skeleton className="h-[380px] rounded-2xl animate-fade-in-up stagger-5 opacity-0" />

      {/* Video list skeleton */}
      <div className="space-y-3">
        {[...Array(5)].map((_, i) => (
          <Skeleton key={i} className={`h-[120px] rounded-2xl animate-fade-in-up opacity-0`} style={{ animationDelay: `${0.3 + i * 0.05}s` }} />
        ))}
      </div>
    </div>
  );
}

function ErrorState({ message }: { message: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-24 text-center animate-fade-in-up">
      <div className="w-16 h-16 rounded-2xl bg-destructive/10 flex items-center justify-center mb-5">
        <AlertCircle className="h-8 w-8 text-destructive" />
      </div>
      <h2 className="text-xl font-bold text-foreground mb-2">
        Something went wrong
      </h2>
      <p className="text-sm text-muted-foreground mb-8 max-w-md">{message}</p>
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:text-primary/80 transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Try another channel
      </Link>
    </div>
  );
}

export default function AnalyzePage() {
  const params = useParams();
  const channelId = params.channelId as string;

  const {
    data: channel,
    isLoading: channelLoading,
    error: channelError,
  } = useQuery<ChannelData>({
    queryKey: ["channel", channelId],
    queryFn: async () => {
      const res = await fetch(`/api/channel?id=${channelId}`);
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to load channel");
      }
      return res.json();
    },
  });

  const {
    data: videosData,
    isLoading: videosLoading,
    error: videosError,
  } = useQuery<{ videos: VideoData[]; insights: ChannelInsights }>({
    queryKey: ["videos", channelId],
    queryFn: async () => {
      const res = await fetch(`/api/videos?channelId=${channelId}`);
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to load videos");
      }
      return res.json();
    },
    enabled: !!channelId,
  });

  const isLoading = channelLoading || videosLoading;
  const error = channelError || videosError;

  return (
    <div className="min-h-full flex flex-col">
      {/* Top bar */}
      <header className="sticky top-0 z-50 border-b border-border glass">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex items-center gap-4">
          <Link href="/" className="flex items-center gap-2 shrink-0 group">
            <div className="bg-primary text-primary-foreground p-1.5 rounded-lg group-hover:shadow-md transition-shadow">
              <BarChart3 className="h-4 w-4" />
            </div>
            <span className="font-bold text-foreground hidden sm:inline text-sm">
              VidMetrics
            </span>
          </Link>
          <ChannelSearch size="compact" className="flex-1 max-w-xl" />
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 max-w-6xl mx-auto w-full px-4 sm:px-6 py-8 sm:py-10">
        {error ? (
          <ErrorState
            message={
              error instanceof Error
                ? error.message
                : "An unexpected error occurred"
            }
          />
        ) : isLoading ? (
          <DashboardSkeleton />
        ) : channel && videosData ? (
          <div className="space-y-8">
            <div className="animate-fade-in-up opacity-0 stagger-1">
              <ChannelHeader channel={channel} />
            </div>
            <div className="animate-fade-in-up opacity-0 stagger-2">
              <StatsOverview channel={channel} insights={videosData.insights} />
            </div>
            <div className="animate-fade-in-up opacity-0 stagger-3">
              <InsightsText channel={channel} insights={videosData.insights} />
            </div>
            <div className="animate-fade-in-up opacity-0 stagger-4">
              <PerformanceChart videos={videosData.videos} />
            </div>
            <div className="animate-fade-in-up opacity-0 stagger-5">
              <VideoList videos={videosData.videos} />
            </div>
          </div>
        ) : null}
      </main>

      {/* Footer */}
      <footer className="border-t border-border py-6 mt-4">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-muted-foreground">
          <div className="flex items-center gap-1.5">
            <BarChart3 className="h-3.5 w-3.5 text-primary" />
            <span className="font-medium">VidMetrics</span>
            <span>&middot; YouTube Competitor Analysis</span>
          </div>
          <p>Data from YouTube Data API v3. Updated in real-time.</p>
        </div>
      </footer>
    </div>
  );
}
