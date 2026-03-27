"use client";

import Image from "next/image";
import { VideoData } from "@/lib/types";
import { formatNumber, timeAgo, parseDuration } from "@/lib/formatters";
import { Badge } from "@/components/ui/badge";
import { Eye, ThumbsUp, MessageSquare, TrendingUp, Flame } from "lucide-react";

interface VideoCardProps {
  video: VideoData;
  isTopPerformer?: boolean;
}

const badgeConfig: Record<string, { label: string; className: string; icon?: boolean }> = {
  viral: {
    label: "Viral",
    className: "bg-red-500/10 text-red-600 border-red-200/50 font-semibold",
    icon: true,
  },
  trending: {
    label: "Trending",
    className: "bg-orange-500/10 text-orange-600 border-orange-200/50 font-semibold",
    icon: true,
  },
  "above-average": {
    label: "Above Avg",
    className: "bg-emerald-500/10 text-emerald-600 border-emerald-200/50",
  },
  normal: { label: "", className: "" },
  "below-average": { label: "", className: "" },
};

export function VideoCard({ video, isTopPerformer = false }: VideoCardProps) {
  const { formatted: duration } = parseDuration(video.duration);
  const badge = badgeConfig[video.performanceBadge];

  return (
    <a
      href={`https://www.youtube.com/watch?v=${video.id}`}
      target="_blank"
      rel="noopener noreferrer"
      className={`group relative flex gap-3 sm:gap-4 p-3 sm:p-4 rounded-2xl border transition-all duration-300 no-underline ${
        isTopPerformer
          ? "border-amber-300/60 bg-gradient-to-r from-amber-50/80 via-card to-card shadow-sm hover:shadow-md hover:border-amber-400/70"
          : "border-border bg-card hover:border-primary/20 hover:shadow-md"
      }`}
    >
      {/* Hover gradient */}
      <div className={`absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none ${
        isTopPerformer
          ? "bg-gradient-to-r from-amber-500/[0.03] to-transparent"
          : "bg-gradient-to-r from-primary/[0.02] to-transparent"
      }`} />

      {/* Top Performer ribbon */}
      {isTopPerformer && (
        <div className="absolute -top-px -left-px">
          <div className="flex items-center gap-1 bg-gradient-to-r from-amber-500 to-orange-500 text-white text-[10px] font-bold px-2.5 py-1 rounded-tl-2xl rounded-br-xl shadow-sm">
            <Flame className="h-3 w-3" />
            Top Performer
          </div>
        </div>
      )}

      {/* Thumbnail */}
      <div className={`relative shrink-0 w-[150px] sm:w-[200px] aspect-video rounded-xl overflow-hidden bg-muted ${isTopPerformer ? "mt-4 sm:mt-3" : ""}`}>
        <Image
          src={video.thumbnailUrl}
          alt={video.title}
          fill
          className="object-cover group-hover:scale-105 transition-transform duration-500"
          sizes="200px"
        />
        <span className="absolute bottom-1.5 right-1.5 bg-black/80 text-white text-[10px] font-mono font-medium px-1.5 py-0.5 rounded-md backdrop-blur-sm">
          {duration}
        </span>
        {video.isShort && (
          <span className="absolute top-1.5 left-1.5 bg-red-500 text-white text-[9px] font-bold px-1.5 py-0.5 rounded-md uppercase tracking-wider">
            Short
          </span>
        )}
      </div>

      {/* Info */}
      <div className={`relative flex-1 min-w-0 flex flex-col ${isTopPerformer ? "mt-4 sm:mt-3" : ""}`}>
        <div className="flex items-start justify-between gap-2">
          <h4 className={`text-sm font-medium line-clamp-2 leading-snug transition-colors ${
            isTopPerformer
              ? "text-foreground group-hover:text-amber-700"
              : "text-foreground group-hover:text-primary/90"
          }`}>
            {video.title}
          </h4>
          {badge.label && (
            <Badge
              variant="outline"
              className={`shrink-0 text-[10px] gap-1 ${badge.className}`}
            >
              {badge.icon && <TrendingUp className="h-2.5 w-2.5" />}
              {badge.label}
            </Badge>
          )}
        </div>

        <p className="text-xs text-muted-foreground mt-1">
          {timeAgo(video.publishedAt)}
        </p>

        {/* Metrics row */}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-auto pt-2.5 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <Eye className="h-3 w-3 text-muted-foreground/60" />
            <span className="font-medium text-foreground/80">{formatNumber(video.viewCount)}</span>
          </span>
          <span className="inline-flex items-center gap-1">
            <ThumbsUp className="h-3 w-3 text-muted-foreground/60" />
            <span>{formatNumber(video.likeCount)}</span>
          </span>
          <span className="inline-flex items-center gap-1">
            <MessageSquare className="h-3 w-3 text-muted-foreground/60" />
            <span>{formatNumber(video.commentCount)}</span>
          </span>
          <span className="hidden sm:inline-flex items-center gap-1 font-mono text-[11px]">
            <TrendingUp className="h-3 w-3 text-muted-foreground/60" />
            <span>{formatNumber(Math.round(video.viewsPerDay))}/day</span>
          </span>
          <span className="hidden sm:inline text-[11px] font-mono text-primary/70 font-medium">
            {video.engagementRate.toFixed(1)}% eng
          </span>
        </div>
      </div>
    </a>
  );
}
