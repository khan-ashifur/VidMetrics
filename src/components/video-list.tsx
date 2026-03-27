"use client";

import { useState, useMemo } from "react";
import { VideoData } from "@/lib/types";
import { VideoCard } from "./video-card";
import { Button } from "@/components/ui/button";
import { Download, ListVideo } from "lucide-react";

interface VideoListProps {
  videos: VideoData[];
}

type SortOption = "viewsPerDay" | "viewCount" | "publishedAt" | "engagementRate";
type FilterOption = "all" | "7" | "30" | "90";

const sortTabs: { value: SortOption; label: string }[] = [
  { value: "viewsPerDay", label: "Trending" },
  { value: "viewCount", label: "Most Viewed" },
  { value: "publishedAt", label: "Recent" },
  { value: "engagementRate", label: "Engaging" },
];

const filterTabs: { value: FilterOption; label: string }[] = [
  { value: "all", label: "All" },
  { value: "7", label: "7d" },
  { value: "30", label: "30d" },
  { value: "90", label: "90d" },
];

export function VideoList({ videos }: VideoListProps) {
  const [sort, setSort] = useState<SortOption>("viewsPerDay");
  const [filter, setFilter] = useState<FilterOption>("all");

  const filteredAndSorted = useMemo(() => {
    let filtered = [...videos];

    if (filter !== "all") {
      const days = parseInt(filter);
      const cutoff = new Date();
      cutoff.setDate(cutoff.getDate() - days);
      filtered = filtered.filter(
        (v) => new Date(v.publishedAt) >= cutoff
      );
    }

    filtered.sort((a, b) => {
      switch (sort) {
        case "viewsPerDay":
          return b.viewsPerDay - a.viewsPerDay;
        case "viewCount":
          return b.viewCount - a.viewCount;
        case "publishedAt":
          return (
            new Date(b.publishedAt).getTime() -
            new Date(a.publishedAt).getTime()
          );
        case "engagementRate":
          return b.engagementRate - a.engagementRate;
        default:
          return 0;
      }
    });

    return filtered;
  }, [videos, sort, filter]);

  function exportCSV() {
    const headers = [
      "Title", "Views", "Likes", "Comments", "Views/Day",
      "Engagement Rate", "Published", "Duration", "Performance",
    ];

    const rows = filteredAndSorted.map((v) => [
      `"${v.title.replace(/"/g, '""')}"`,
      v.viewCount, v.likeCount, v.commentCount,
      Math.round(v.viewsPerDay),
      `${v.engagementRate.toFixed(2)}%`,
      v.publishedAt, v.duration, v.performanceBadge,
    ]);

    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "vidmetrics-export.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-violet-500/10 flex items-center justify-center">
            <ListVideo className="h-4 w-4 text-violet-600" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-foreground">Videos</h3>
            <p className="text-xs text-muted-foreground">{filteredAndSorted.length} results</p>
          </div>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={exportCSV}
          className="h-8 text-xs gap-1.5 rounded-lg hover:bg-primary/5 hover:text-primary hover:border-primary/30 transition-colors"
        >
          <Download className="h-3 w-3" />
          Export
        </Button>
      </div>

      {/* Combined tab bar */}
      <div className="flex flex-wrap items-center gap-2 mb-4 p-1.5 rounded-xl bg-muted/50 border border-border">
        {/* Sort tabs */}
        <div className="flex items-center gap-1">
          {sortTabs.map((tab) => (
            <button
              key={tab.value}
              onClick={() => setSort(tab.value)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 cursor-pointer ${
                sort === tab.value
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground hover:bg-background/80"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Divider */}
        <div className="w-px h-5 bg-border" />

        {/* Filter tabs */}
        <div className="flex items-center gap-1">
          {filterTabs.map((tab) => (
            <button
              key={tab.value}
              onClick={() => setFilter(tab.value)}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 cursor-pointer ${
                filter === tab.value
                  ? "bg-foreground/10 text-foreground"
                  : "text-muted-foreground hover:text-foreground hover:bg-background/80"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Video list */}
      {filteredAndSorted.length === 0 ? (
        <div className="text-center py-16">
          <div className="w-12 h-12 rounded-2xl bg-muted flex items-center justify-center mx-auto mb-3">
            <ListVideo className="h-6 w-6 text-muted-foreground" />
          </div>
          <p className="text-sm font-medium text-foreground mb-1">No videos found</p>
          <p className="text-xs text-muted-foreground">Try a different time period.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {filteredAndSorted.map((video, index) => (
            <VideoCard key={video.id} video={video} isTopPerformer={index === 0} />
          ))}
        </div>
      )}
    </div>
  );
}
