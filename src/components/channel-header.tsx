"use client";

import Image from "next/image";
import { ChannelData } from "@/lib/types";
import { formatNumber, formatDate } from "@/lib/formatters";
import { Calendar, Users, Eye, Video, ExternalLink } from "lucide-react";

interface ChannelHeaderProps {
  channel: ChannelData;
}

export function ChannelHeader({ channel }: ChannelHeaderProps) {
  const youtubeUrl = channel.customUrl
    ? `https://youtube.com/${channel.customUrl}`
    : `https://youtube.com/channel/${channel.id}`;

  return (
    <div className="relative p-6 sm:p-8 rounded-2xl border border-border bg-card overflow-hidden">
      {/* Gradient background */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/[0.04] via-transparent to-primary/[0.02]" />
      <div className="absolute -top-24 -right-24 w-48 h-48 bg-primary/5 rounded-full blur-3xl" />

      <div className="relative flex flex-col sm:flex-row items-start gap-5 sm:gap-6">
        {channel.thumbnailUrl && (
          <div className="relative shrink-0">
            <div className="absolute -inset-1.5 bg-gradient-to-br from-primary/25 to-primary/5 rounded-full blur-md" />
            <Image
              src={channel.thumbnailUrl}
              alt={channel.title}
              width={88}
              height={88}
              className="relative rounded-full border-[3px] border-background shadow-xl"
            />
          </div>
        )}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground truncate tracking-tight">
                {channel.title}
              </h1>
              {channel.customUrl && (
                <a
                  href={youtubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-primary transition-colors mt-1"
                >
                  {channel.customUrl}
                  <ExternalLink className="h-3 w-3" />
                </a>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 mt-4">
            {!channel.hiddenSubscriberCount && (
              <div className="flex items-center gap-1.5 text-sm">
                <Users className="h-4 w-4 text-muted-foreground/60" />
                <span className="font-semibold text-foreground">{formatNumber(channel.subscriberCount)}</span>
                <span className="text-muted-foreground">subscribers</span>
              </div>
            )}
            <div className="flex items-center gap-1.5 text-sm">
              <Eye className="h-4 w-4 text-muted-foreground/60" />
              <span className="font-semibold text-foreground">{formatNumber(channel.viewCount)}</span>
              <span className="text-muted-foreground">views</span>
            </div>
            <div className="flex items-center gap-1.5 text-sm">
              <Video className="h-4 w-4 text-muted-foreground/60" />
              <span className="font-semibold text-foreground">{formatNumber(channel.videoCount)}</span>
              <span className="text-muted-foreground">videos</span>
            </div>
            <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <Calendar className="h-4 w-4 text-muted-foreground/60" />
              <span>Joined {formatDate(channel.publishedAt)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
