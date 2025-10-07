import { useEffect, useRef } from "react";

interface VideoPlayerProps {
  stream: MediaStream;
  isLocal?: boolean;
  onClick?: () => void;
}

export default function VideoPlayer({ stream, isLocal = false, onClick }: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (!videoRef.current || !stream) return;

    videoRef.current.srcObject = stream;
    videoRef.current.muted = isLocal;

    // Force play after short delay to ensure stream is ready
    const playTimeout = setTimeout(() => {
      videoRef.current?.play().catch((err) => {
        console.warn("Autoplay failed:", err);
      });
    }, 100);

    return () => clearTimeout(playTimeout);
  }, [stream, isLocal]);

  return (
    <video
      ref={videoRef}
      className="rounded-lg bg-black object-cover w-full h-full"
      playsInline
      onClick={onClick}
    />
  );
}
