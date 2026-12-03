"use client";

import { useEffect, useRef, useState } from "react";

const DESKTOP_VIDEO =
  "/videos/jaivik-destop.mp4";
const MOBILE_VIDEO =
  "/videos/jaivik-mobile.mp4";
const POSTER_IMAGE =
  "/jaivik-thumnail.webp";

const shouldSkipAutoplay = () => {
  const nav = navigator as Navigator & {
    connection?: { saveData?: boolean; effectiveType?: string };
  };
  const connection = nav.connection as
    | { saveData?: boolean; effectiveType?: string }
    | undefined;

  return (
    window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
    connection?.saveData ||
    connection?.effectiveType === "2g" ||
    connection?.effectiveType === "slow-2g"
  );
};

const HeroVideo = () => {
  const [canLoadVideo, setCanLoadVideo] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [videoAspectRatio, setVideoAspectRatio] = useState("867 / 522");

  useEffect(() => {
    if (shouldSkipAutoplay()) return;
    // Start fetching as soon as the hero mounts. Waiting for a pointer event
    // made desktop playback feel delayed and prevented mobile autoplay entirely.
    setCanLoadVideo(true);
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    let isVisible = true;
    const updatePlayback = () => {
      if (isVisible && !document.hidden) {
        void video.play().catch(() => {});
      } else {
        video.pause();
      }
    };
    const observer = new IntersectionObserver(([entry]) => {
      isVisible = entry.isIntersecting;
      updatePlayback();
    });
    observer.observe(video);
    document.addEventListener("visibilitychange", updatePlayback);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", updatePlayback);
    };
  }, [canLoadVideo]);

  return (
    <div
      className="relative w-full overflow-hidden bg-black lg:rounded-lg lg:shadow-lg"
      style={{ aspectRatio: videoAspectRatio }}
    >
      <div className="absolute inset-0 grid place-items-center bg-black">
        <img
          src={POSTER_IMAGE}
          alt="Jaivik Technology"
          width={867}
          height={522}
          className="h-full w-full object-contain"
          decoding="async"
          fetchPriority="high"
        />
      </div>

      {!canLoadVideo && (
        <button
          type="button"
          aria-label="Play hero video"
          onClick={() => setCanLoadVideo(true)}
          className="absolute inset-0 cursor-pointer bg-transparent"
        />
      )}

      {canLoadVideo && (
        <video
          ref={videoRef}
          onLoadedMetadata={(event) => {
            const { videoWidth, videoHeight } = event.currentTarget;
            if (videoWidth && videoHeight) {
              setVideoAspectRatio(`${videoWidth} / ${videoHeight}`);
            }
          }}
          autoPlay
          muted
          playsInline
          loop
          preload="metadata"
          poster={POSTER_IMAGE}
          className="absolute inset-0 h-full w-full cursor-pointer object-contain"
        >
          <source src={MOBILE_VIDEO} type="video/mp4" media="(max-width: 768px)" />
          <source src={DESKTOP_VIDEO} type="video/mp4" media="(min-width: 769px)" />
        </video>
      )}
    </div>
  );
};

export default HeroVideo;
