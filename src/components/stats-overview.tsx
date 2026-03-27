"use client";

import { ChannelData, ChannelInsights } from "@/lib/types";
import { formatNumber, formatPercentage } from "@/lib/formatters";
import { Users, Eye, TrendingUp, BarChart3 } from "lucide-react";
import { type LucideIcon } from "lucide-react";

interface StatsOverviewProps {
  channel: ChannelData;
  insights: ChannelInsights;
}

interface StatConfig {
  label: string;
  icon: LucideIcon;
  getValue: (channel: ChannelData, insights: ChannelInsights) => string;
  color: string;
  bgColor: string;
}

const stats: StatConfig[] = [
  {
    label: "Subscribers",
    icon: Users,
    getValue: (ch) =>
      ch.hiddenSubscriberCount ? "Hidden" : formatNumber(ch.subscriberCount),
    color: "text-violet-600",
    bgColor: "bg-violet-500/10",
  },
  {
    label: "Total Views",
    icon: Eye,
    getValue: (ch) => formatNumber(ch.viewCount),
    color: "text-blue-600",
    bgColor: "bg-blue-500/10",
  },
  {
    label: "Avg Views / Video",
    icon: BarChart3,
    getValue: (_, ins) => formatNumber(Math.round(ins.avgViewsPerVideo)),
    color: "text-emerald-600",
    bgColor: "bg-emerald-500/10",
  },
  {
    label: "Avg Engagement",
    icon: TrendingUp,
    getValue: (_, ins) => formatPercentage(ins.avgEngagementRate),
    color: "text-amber-600",
    bgColor: "bg-amber-500/10",
  },
];

export function StatsOverview({ channel, insights }: StatsOverviewProps) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
      {stats.map((stat) => {
        const Icon = stat.icon;
        const value = stat.getValue(channel, insights);

        return (
          <div
            key={stat.label}
            className="group relative p-4 sm:p-5 rounded-2xl border border-border bg-card hover:shadow-lg hover:border-primary/20 transition-all duration-300"
          >
            {/* Subtle gradient overlay on hover */}
            <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-primary/[0.02] to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

            <div className="relative">
              <div className={`w-9 h-9 rounded-xl ${stat.bgColor} flex items-center justify-center mb-3`}>
                <Icon className={`h-[18px] w-[18px] ${stat.color}`} />
              </div>
              <p className="text-xs text-muted-foreground font-medium mb-1">
                {stat.label}
              </p>
              <p className="text-3xl sm:text-4xl font-extrabold font-mono text-foreground tracking-tighter leading-none">
                {value}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
