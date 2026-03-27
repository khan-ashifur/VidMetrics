"use client";

import { useEffect, useState, useMemo } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceDot,
} from "recharts";
import { VideoData } from "@/lib/types";
import { formatNumber } from "@/lib/formatters";
import { BarChart3, TrendingUp } from "lucide-react";

interface PerformanceChartProps {
  videos: VideoData[];
}

export function PerformanceChart({ videos }: PerformanceChartProps) {
  const [gridColor, setGridColor] = useState("#e2e8f0");
  const [tickColor, setTickColor] = useState("#94a3b8");

  useEffect(() => {
    const root = document.documentElement;
    const isDark = root.classList.contains("dark");
    setGridColor(isDark ? "#334155" : "#e2e8f0");
    setTickColor(isDark ? "#64748b" : "#94a3b8");
  }, []);

  const chartData = useMemo(() => [...videos]
    .sort(
      (a, b) =>
        new Date(a.publishedAt).getTime() - new Date(b.publishedAt).getTime()
    )
    .map((video, index) => ({
      index: index + 1,
      name:
        video.title.length > 30
          ? video.title.substring(0, 30) + "..."
          : video.title,
      views: video.viewCount,
      engagement: parseFloat(video.engagementRate.toFixed(2)),
      viewsPerDay: Math.round(video.viewsPerDay),
      fullTitle: video.title,
    })), [videos]);

  const peak = useMemo(() => {
    if (chartData.length === 0) return null;
    return chartData.reduce((max, d) => d.views > max.views ? d : max, chartData[0]);
  }, [chartData]);

  const avgViews = useMemo(() => {
    if (chartData.length === 0) return 0;
    return Math.round(chartData.reduce((sum, d) => sum + d.views, 0) / chartData.length);
  }, [chartData]);

  if (chartData.length === 0) return null;

  return (
    <div className="relative rounded-2xl border border-border bg-card overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-primary/[0.02] to-transparent pointer-events-none" />

      <div className="relative p-5 sm:p-6">
        {/* Header with peak callout */}
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 mb-5">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-blue-500/10 flex items-center justify-center">
              <BarChart3 className="h-4 w-4 text-blue-600" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-foreground">Views Per Video</h3>
              <p className="text-xs text-muted-foreground">Views trend across the last {chartData.length} uploads</p>
            </div>
          </div>

          {/* Peak + Avg callout */}
          <div className="flex items-center gap-4 text-xs">
            {peak && (
              <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-amber-500/10 border border-amber-200/50">
                <TrendingUp className="h-3 w-3 text-amber-600" />
                <span className="text-amber-700 font-semibold">Peak: {formatNumber(peak.views)}</span>
              </div>
            )}
            <div className="hidden sm:flex items-center gap-1.5 text-muted-foreground">
              <span>Avg: <span className="font-mono font-medium text-foreground">{formatNumber(avgViews)}</span></span>
            </div>
          </div>
        </div>

        <div className="h-[280px] sm:h-[320px]">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="viewsGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#6366f1" stopOpacity={0.25} />
                  <stop offset="50%" stopColor="#6366f1" stopOpacity={0.08} />
                  <stop offset="100%" stopColor="#6366f1" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke={gridColor}
                vertical={false}
              />
              <XAxis
                dataKey="index"
                tick={{ fontSize: 11, fill: tickColor }}
                axisLine={{ stroke: gridColor }}
                tickLine={false}
              />
              <YAxis
                tickFormatter={(val) => formatNumber(val)}
                tick={{ fontSize: 11, fill: tickColor }}
                axisLine={false}
                tickLine={false}
                width={55}
              />
              <Tooltip
                content={({ active, payload }) => {
                  if (!active || !payload?.length) return null;
                  const data = payload[0].payload;
                  const isPeak = peak && data.index === peak.index;
                  return (
                    <div className="bg-foreground text-background rounded-xl p-3 shadow-2xl border-0 max-w-[220px]">
                      {isPeak && (
                        <p className="text-[10px] font-bold text-amber-400 uppercase tracking-wider mb-1">Peak Video</p>
                      )}
                      <p className="text-xs font-medium mb-1.5 opacity-80 truncate">
                        {data.fullTitle}
                      </p>
                      <p className="text-lg font-bold font-mono">
                        {formatNumber(data.views)}
                      </p>
                      <p className="text-xs opacity-60 mt-0.5">
                        {formatNumber(data.viewsPerDay)} views/day &middot; {data.engagement}% engagement
                      </p>
                    </div>
                  );
                }}
              />
              <Area
                type="monotone"
                dataKey="views"
                stroke="#6366f1"
                strokeWidth={2.5}
                fill="url(#viewsGradient)"
                dot={false}
                activeDot={{
                  r: 5,
                  fill: "#6366f1",
                  stroke: "#fff",
                  strokeWidth: 2,
                }}
              />
              {/* Peak marker */}
              {peak && (
                <ReferenceDot
                  x={peak.index}
                  y={peak.views}
                  r={6}
                  fill="#f59e0b"
                  stroke="#fff"
                  strokeWidth={2}
                />
              )}
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
