"use client";

import { useEffect, useRef } from "react";

interface ProjectVideoProps {
  src: string;
  /** Smaller copy for phones. */
  srcSmall: string;
  poster: string;
  width: number;
  height: number;
  /** Says what the video shows, for people who can't see it. */
  label: string;
}

/**
 * A silent, looping video. Only the poster loads with the page. The video starts loading when it
 * scrolls into view, or when someone presses play if they have reduced motion turned on.
 */
const ProjectVideo = ({ src, srcSmall, poster, width, height, label }: ProjectVideoProps) => {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    // React leaves `muted` out of the server's HTML, and browsers only autoplay muted video.
    video.muted = true;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    // Set while we pause the video for being off screen, so a pause by the viewer sticks.
    let pausedByUs = true;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          if (pausedByUs && !reducedMotion.matches) {
            pausedByUs = false;
            // Browsers can refuse, such as in low power mode. The poster and controls remain.
            video.play().catch(() => {});
          }
        } else if (!video.paused) {
          pausedByUs = true;
          video.pause();
        }
      },
      { threshold: 0.25 }
    );
    observer.observe(video);

    const onMotionChange = () => {
      if (reducedMotion.matches) video.pause();
    };
    reducedMotion.addEventListener("change", onMotionChange);

    return () => {
      observer.disconnect();
      reducedMotion.removeEventListener("change", onMotionChange);
    };
  }, []);

  return (
    <video
      ref={ref}
      className="project-video"
      poster={poster}
      width={width}
      height={height}
      aria-label={label}
      preload="none"
      controls
      muted
      loop
      playsInline
    >
      <source src={srcSmall} type="video/mp4" media="(max-width: 720px)" />
      <source src={src} type="video/mp4" />
    </video>
  );
};

export default ProjectVideo;
