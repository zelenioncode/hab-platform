/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useEffect, useRef, forwardRef, useMemo } from "react";
import Hls from "hls.js";

interface VideoProps {
  src: string;
  poster?: string;
  slot?: string;
  playsInline?: boolean;
  crossOrigin?: string;
  chaptersVttUrl?: string;
  [key: string]: any;
}

const Video = forwardRef<HTMLVideoElement, VideoProps>(
  ({ src, chaptersVttUrl, ...props }, ref) => {
    console.log("chaptersVttUrl", chaptersVttUrl);
    const videoRef = useRef<HTMLVideoElement>(null);
    const finalRef = (ref as React.RefObject<HTMLVideoElement>) || videoRef;

    // Extraire le playbackId de l'URL Mux
    const playbackId = useMemo(() => {
      if (!src) return null;

      const muxStreamMatch = src.match(/stream\.mux\.com\/([^/.]+)/);
      if (muxStreamMatch) {
        return muxStreamMatch[1];
      }

      return null;
    }, [src]);

    // Générer l'URL du storyboard Mux
    const storyboardUrl = useMemo(() => {
      if (playbackId) {
        return `https://image.mux.com/${playbackId}/storyboard.vtt`;
      }
      return "";
    }, [playbackId]);

    useEffect(() => {
      // Si pas de src, ne rien faire
      if (!src) {
        return;
      }

      let hls: Hls | null = null;

      if (finalRef.current) {
        const video = finalRef.current;
        console.log("video", video);
        if (video.canPlayType("application/vnd.apple.mpegurl")) {
          // This will run in safari, where HLS is supported natively
          video.src = src;
          console.log("video.src", video.src);
        } else if (Hls.isSupported()) {
          // This will run in all other modern browsers
          hls = new Hls();
          hls.loadSource(src);
          hls.attachMedia(video);
        }
      }

      return () => {
        if (hls) {
          hls.destroy();
        }
      };
    }, [src, finalRef]);

    // Si pas de src, afficher une div noire avec message
    if (!src) {
      return (
        <div
          style={{
            backgroundColor: "black",
            color: "white",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: "100%",
            height: "100%",
            fontSize: "16px",
            fontFamily: "Arial, sans-serif",
          }}
        >
          Aucune vidéo
        </div>
      );
    }

    return (
      <video ref={finalRef} {...props} className="w-full h-full object-cover">
   
          <track kind="chapters" src={chaptersVttUrl} default />
  
   
          <track kind="metadata" src={storyboardUrl} label="thumbnails" default />

      </video>
    );
  }
);

Video.displayName = "Video";

export default Video;