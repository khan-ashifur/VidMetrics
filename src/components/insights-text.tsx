"use client";

import { ChannelData, ChannelInsights } from "@/lib/types";
import { formatNumber } from "@/lib/formatters";
import { Sparkles } from "lucide-react";

interface InsightsTextProps {
  channel: ChannelData;
  insights: ChannelInsights;
}

function getFrequencyLabel(perWeek: number): string {
  if (perWeek >= 7) return "daily";
  if (perWeek >= 3) return "high frequency";
  if (perWeek >= 1) return "consistent";
  if (perWeek >= 0.5) return "moderate";
  return "infrequent";
}

export function InsightsText({ channel, insights }: InsightsTextProps) {
  if (insights.totalVideosAnalyzed === 0) return null;

  const insightLines: string[] = [];

  // Avg views — sharp
  insightLines.push(
    `Averages ${formatNumber(Math.round(insights.avgViewsPerVideo))} views/video across the last ${insights.totalVideosAnalyzed} uploads.`
  );

  // Upload frequency — product-level
  if (insights.uploadsPerWeek >= 1) {
    insightLines.push(
      `Posts ~${Math.round(insights.uploadsPerWeek)} videos/week (${getFrequencyLabel(insights.uploadsPerWeek)}).`
    );
  } else {
    const perMonth = insights.uploadsPerWeek * 4.33;
    insightLines.push(
      `Posts ~${Math.round(perMonth)} videos/month (${getFrequencyLabel(insights.uploadsPerWeek)}).`
    );
  }

  // Top video — standout
  if (insights.topVideo && insights.avgViewsPerVideo > 0) {
    const multiplier = insights.topVideo.viewCount / insights.avgViewsPerVideo;
    if (multiplier > 2) {
      insightLines.push(
        `Top performer hit ${formatNumber(insights.topVideo.viewCount)} views — ${multiplier.toFixed(1)}x the channel average.`
      );
    }
  }

  // Engagement — contextual
  if (insights.avgEngagementRate > 5) {
    insightLines.push(
      `${insights.avgEngagementRate.toFixed(1)}% engagement rate — well above the 2-4% YouTube benchmark.`
    );
  } else if (insights.avgEngagementRate >= 2) {
    insightLines.push(
      `${insights.avgEngagementRate.toFixed(1)}% engagement rate — on par with YouTube benchmarks (2-4%).`
    );
  } else {
    insightLines.push(
      `${insights.avgEngagementRate.toFixed(1)}% engagement rate — below the 2-4% YouTube benchmark.`
    );
  }

  return (
    <div className="relative overflow-hidden rounded-2xl border border-primary/15 bg-gradient-to-br from-primary/[0.04] via-card to-primary/[0.02] p-5 sm:p-6">
      {/* Decorative corner glow */}
      <div className="absolute -top-12 -right-12 w-32 h-32 bg-primary/10 rounded-full blur-2xl" />

      <div className="relative">
        <div className="flex items-center gap-2.5 mb-4">
          <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
            <Sparkles className="h-4 w-4 text-primary" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-foreground">Quick Insights</h3>
            <p className="text-[11px] text-muted-foreground">{channel.title} at a glance</p>
          </div>
        </div>
        <div className="space-y-2.5">
          {insightLines.map((line, i) => (
            <p key={i} className="text-sm text-muted-foreground leading-relaxed flex items-start gap-2.5">
              <span className="w-1.5 h-1.5 rounded-full bg-primary/40 mt-1.5 shrink-0" />
              {line}
            </p>
          ))}
        </div>
      </div>
    </div>
  );
}
