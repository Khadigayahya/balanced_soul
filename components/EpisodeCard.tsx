"use client";
import { useState } from "react";
import { useReveal } from "./useReveal";
import type { Episode } from "@/data/audio";

type YouTubeTarget = { kind: "video"; id: string } | { kind: "playlist"; id: string };

function parseYouTube(url: string): YouTubeTarget | null {
  try {
    const u = new URL(url);
    const host = u.hostname.replace(/^(www\.|m\.)/, "");
    const list = u.searchParams.get("list");
    if (host === "youtu.be") {
      const id = u.pathname.slice(1).split("/")[0];
      return id ? { kind: "video", id } : null;
    }
    if (host === "youtube.com") {
      if (u.pathname === "/playlist" && list) return { kind: "playlist", id: list };
      const v = u.searchParams.get("v");
      if (v) return { kind: "video", id: v };
      if (list) return { kind: "playlist", id: list };
    }
  } catch {}
  return null;
}

function embedSrc(t: YouTubeTarget) {
  const base = "https://www.youtube-nocookie.com/embed";
  return t.kind === "video"
    ? `${base}/${t.id}?autoplay=1&rel=0`
    : `${base}/videoseries?list=${t.id}&autoplay=1&rel=0`;
}

function YouTubeEmbed({ target, title }: { target: YouTubeTarget; title: string }) {
  const [playing, setPlaying] = useState(false);

  if (playing) {
    return (
      <div className="episode-video">
        <iframe
          src={embedSrc(target)}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
        />
      </div>
    );
  }

  return (
    <button
      type="button"
      className={`episode-video episode-video-facade ${target.kind === "playlist" ? "is-playlist" : ""}`}
      onClick={() => setPlaying(true)}
      aria-label={`تشغيل: ${title}`}
      style={target.kind === "video" ? { backgroundImage: `url(https://i.ytimg.com/vi/${target.id}/hqdefault.jpg)` } : undefined}
    >
      <span className="episode-play" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="28" height="28"><path d="M8 5v14l11-7z" fill="currentColor" /></svg>
      </span>
      {target.kind === "playlist" && <span className="episode-video-label">سلسلة كاملة</span>}
    </button>
  );
}

function SoundCloudEmbed({ trackId, title }: { trackId: string; title: string }) {
  const [playing, setPlaying] = useState(false);

  if (playing) {
    const params = new URLSearchParams({
      url: `https://api.soundcloud.com/tracks/${trackId}`,
      color: "#1ea7e0",
      auto_play: "true",
      hide_related: "true",
      show_comments: "false",
      show_user: "true",
      show_reposts: "false",
      show_teaser: "false",
      visual: "false",
    });
    return (
      <div className="episode-audio">
        <iframe src={`https://w.soundcloud.com/player/?${params}`} title={title} allow="autoplay" loading="lazy" />
      </div>
    );
  }

  return (
    <button type="button" className="episode-audio episode-audio-facade" onClick={() => setPlaying(true)} aria-label={`استماع: ${title}`}>
      <span className="episode-play episode-play-sm" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="22" height="22"><path d="M8 5v14l11-7z" fill="currentColor" /></svg>
      </span>
      <span className="episode-wave" aria-hidden="true">
        {Array.from({ length: 28 }, (_, i) => (
          <span key={i} style={{ height: `${30 + ((i * 37) % 60)}%` }} />
        ))}
      </span>
      <span className="episode-audio-label">استمع هنا</span>
    </button>
  );
}

export default function EpisodeCard({ icon, badge, num, title, desc, url, cta, soundcloudId, delay = 0, anchorId }: Episode & { delay?: number; anchorId?: string }) {
  const { ref, className } = useReveal<HTMLDivElement>();
  const yt = parseYouTube(url);
  return (
    <div id={anchorId} ref={ref} className={`episode-card ${className}`} style={{ transitionDelay: `${delay}ms` }}>
      {yt && <YouTubeEmbed target={yt} title={title} />}
      {!yt && soundcloudId && <SoundCloudEmbed trackId={soundcloudId} title={title} />}
      <div className="episode-top">
        <span className="episode-icon">{icon}</span>
        {badge && <span className="episode-badge">{badge}</span>}
        {num && <span className="episode-num">{num}</span>}
      </div>
      <h3 className="episode-title">{title}</h3>
      <p className="episode-desc">{desc}</p>
      {yt ? (
        <a href={url} target="_blank" rel="noopener noreferrer" className="episode-link">فتح على يوتيوب ↗</a>
      ) : soundcloudId ? (
        <a href={url} target="_blank" rel="noopener noreferrer" className="episode-link">فتح على ساوند كلاود ↗</a>
      ) : (
        <a href={url} target="_blank" rel="noopener noreferrer" className="episode-btn">{cta}</a>
      )}
    </div>
  );
}
