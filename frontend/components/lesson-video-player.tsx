"use client";

import { useEffect, useState } from "react";
import { API_URL, getToken } from "../lib/api";

type LessonVideoPlayerProps = {
  videoUrl: string;
  title: string;
};

function isProtectedUpload(videoUrl: string) {
  try {
    const url = new URL(videoUrl);
    return (
      url.origin === new URL(API_URL).origin &&
      url.pathname.startsWith("/uploads/")
    );
  } catch {
    return false;
  }
}

function ProtectedUploadedVideo({ videoUrl, title }: LessonVideoPlayerProps) {
  const [sourceUrl, setSourceUrl] = useState<string | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    let objectUrl: string | null = null;

    const loadVideo = async () => {
      try {
        const token = getToken();
        if (!token) throw new Error("Sign in to watch this uploaded video.");
        const response = await fetch(videoUrl, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!response.ok) {
          throw new Error(`Unable to load video (${response.status}).`);
        }
        objectUrl = URL.createObjectURL(await response.blob());
        if (active) setSourceUrl(objectUrl);
        else URL.revokeObjectURL(objectUrl);
      } catch (cause) {
        if (active) {
          setError(
            cause instanceof Error ? cause.message : "Unable to load video.",
          );
        }
      }
    };

    void loadVideo();
    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [videoUrl]);

  if (error) return <p className="form-error">{error}</p>;
  if (!sourceUrl) return <p className="field-hint">Loading video...</p>;
  return (
    <video
      className="lesson-video-frame"
      controls
      preload="metadata"
      src={sourceUrl}
      title={title}
    />
  );
}

export default function LessonVideoPlayer({
  videoUrl,
  title,
}: LessonVideoPlayerProps) {
  if (isProtectedUpload(videoUrl)) {
    return <ProtectedUploadedVideo videoUrl={videoUrl} title={title} />;
  }

  return (
    <video
      className="lesson-video-frame"
      controls
      preload="metadata"
      src={videoUrl}
      title={title}
    />
  );
}
