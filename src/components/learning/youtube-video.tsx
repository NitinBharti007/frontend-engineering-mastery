"use client";

import { useId, useState } from "react";
import { ExternalLink, PlayCircle } from "lucide-react";
import { youtubeVideoUrls } from "@/lib/youtube-video";

type YouTubeVideoProps = {
  videoId: string;
  title: string;
  channel: string;
  description: string;
};

export function YouTubeVideo({ videoId, title, channel, description }: YouTubeVideoProps) {
  const [loaded, setLoaded] = useState(false);
  const titleId = useId();
  const urls = youtubeVideoUrls(videoId);

  if (!urls) {
    return (
      <aside className="core-note mdx-note">
        This optional video is unavailable. You can continue with the written lesson.
      </aside>
    );
  }

  const status = loaded ? "Player loaded. Use its controls to play." : "Player is off.";
  return (
    <section className="core-panel mdx-interaction lesson-video" aria-labelledby={titleId}>
      <div className="core-row core-wrap">
        <span className="core-tag">Watch &amp; understand</span>
        <span className="core-small core-muted">Optional video</span>
      </div>
      <div className="lesson-video-heading">
        <strong id={titleId}>{title}</strong>
        <span className="core-small core-muted">By {channel} · YouTube</span>
      </div>
      <p>{description}</p>
      <div className="lesson-video-player">
        {loaded ? (
          <iframe
            title={title}
            src={urls.embed}
            referrerPolicy="strict-origin-when-cross-origin"
            allow="encrypted-media; fullscreen; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <div className="lesson-video-placeholder">
            <PlayCircle size={36} aria-hidden="true" />
            <strong>Video not loaded</strong>
            <span className="core-small">Load the player below to watch here.</span>
          </div>
        )}
      </div>
      <p className="core-small core-muted">
        Loading connects to YouTube in privacy-enhanced mode. YouTube may process data and show ads.
      </p>
      <div className="core-row core-wrap">
        <button
          type="button"
          className="fem-action fem-action-primary core-smallbtn"
          onClick={() => setLoaded((value) => !value)}
        >
          {loaded ? "Unload video" : "Load video"}
        </button>
        <a
          className="fem-action core-smallbtn"
          href={urls.watch}
          target="_blank"
          rel="noopener noreferrer"
        >
          Watch on YouTube
          <ExternalLink size={14} aria-hidden="true" />
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      </div>
      <p className="core-small core-muted" role="status">
        {status} If playback fails, use the YouTube link or continue reading.
      </p>
    </section>
  );
}
