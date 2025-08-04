"use client";

import React, { useRef, useEffect, useMemo } from "react";
//LECTEUR MEDIA CHROME
import {
  MediaController,
  MediaControlBar,
  MediaLoadingIndicator,
  MediaErrorDialog,
} from "media-chrome/react";
import "media-chrome/react/menu";
//TYPES
import { FormationsUnifiedPlayerData, PlayerProps } from "@/types";

//COMPOSANTS DE CONTROLE
import PlayerButton from "./controls/PlayerButton";
import BackwardButton from "./controls/BackwardButton";
import ForwardButton from "./controls/ForwardButton";
import VolumeButton from "./controls/VolumeButton";
import FullScreenButton from "./controls/FullScreenButton";
import TimeSpeedButton from "./controls/TimeSpeedButton";
import TimeLine from "./controls/TimeLine";
  
//COMPOSANTS DE NAVIGATION ET DE PREVIEW
import NextEpisodeButton from "./controls/NextEpisodeButton";

import MenuSaisonChapterButtonEditable from "./editeur/MenuSaisonChapterButtonEditable";
import { useMainStore } from "@/store/mainStore";

import { usePathname } from "next/navigation";  
import DropdownButtonEditable from "./editeur/DropdownButtonEditable";
import Video from "./video";
import { VideoManagerButton } from "./editeur/EditableComponents";


export default function PlayerEditMode({
  data,
  className = "",
  hotkeys = true,
  defaultSubtitles = false,
}: PlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const store = useMainStore();
  const pathname = usePathname();

  useEffect(() => {
    const getCurrentEpisodeId = () => {
      const pathSegments = pathname
        .split("/")
        .filter((segment) => segment !== "");
      const currentEpisodeId = pathSegments[pathSegments.length - 1];
      store.setCurrentEpisodeId(currentEpisodeId);
      return currentEpisodeId;
    };
    getCurrentEpisodeId();
  }, [pathname]);

  const currentEpisodeId = store.currentEpisodeId;

  useEffect(() => {
    if (data) {
      store.setData(data as FormationsUnifiedPlayerData);
    }
  }, [data]);

  useEffect(() => {
    if (store.data && store.currentPlayback && !store.navigation.nextEpisode) {
      store.setCurrentPlayback(
        store.currentPlayback.seasonNumber,
        store.currentPlayback.episodeNumber,
        store.currentPlayback.currentTime
      );
    }
  }, [store.data, store.currentPlayback, store.navigation.nextEpisode, store]);

  useEffect(() => {
    if (data && currentEpisodeId) {
      let currentEpisode = null;
      let currentSeason = null;

      for (const season of data.seasons) {
        for (const episode of season.episodes) {
          if (episode.id === currentEpisodeId) {
            currentEpisode = episode;
            currentSeason = season;
            break;
          }
        }
        if (currentEpisode) break;
      }

      if (currentEpisode && currentSeason) {
        const isEpisodeDifferent =
          !store.currentPlayback ||
          store.currentPlayback.seasonNumber !== currentSeason.number ||
          store.currentPlayback.episodeNumber !== currentEpisode.number;

        if (isEpisodeDifferent) {
          const currentTime = isEpisodeDifferent
            ? 0
            : store.currentPlayback?.currentTime || 0;

          store.setCurrentPlayback(
            currentSeason.number,
            currentEpisode.number,
            currentTime,
            currentEpisode.id
          );
        }
      }
    }
  }, [data, currentEpisodeId, store]);

  useEffect(() => {
    if (!videoRef.current) return;
    const video = videoRef.current;

    let saveInterval: NodeJS.Timeout;

    const handlePlay = () => {
      saveInterval = setInterval(() => {
        store.updateCurrentTime(video.currentTime);
      }, 300);
    };

    const handlePause = () => {
      if (saveInterval) clearInterval(saveInterval);
      store.updateCurrentTime(video.currentTime);
    };

    const handleSeeked = () => {
      store.updateCurrentTime(video.currentTime);
    };

    video.addEventListener("play", handlePlay);
    video.addEventListener("pause", handlePause);
    video.addEventListener("seeked", handleSeeked);

    return () => {
      video.removeEventListener("play", handlePlay);
      video.removeEventListener("pause", handlePause);
      video.removeEventListener("seeked", handleSeeked);
      if (saveInterval) clearInterval(saveInterval);
    };
  }, [store]);

  const currentEpisode = useMemo(() => {
    if (!data || !currentEpisodeId) return null;
    for (const season of data.seasons) {
      for (const episode of season.episodes) {
        if (episode.id === currentEpisodeId) {
          return { episode, season };
        }
      }
    }
    return null;
  }, [data, currentEpisodeId]);

  if (!currentEpisode || !data) {
    return (
      <div className="flex items-center justify-center h-screen w-screen bg-netflix-black">
        <div className="text-white text-xl">Chargement du contenu...</div>
      </div>
    );
  }
  console.log("currentEpisode", videoRef.current);
  const { episode, season } = currentEpisode;
  const videoTitle = `${data.seasons[season.number-1].title}`;

  return (
    <div
      key={currentEpisodeId}
      className={`notflix-player-wrapper w-full relative ${className}`}
    >
      <div className="absolute right-6 top-2 z-50">
        <DropdownButtonEditable />
      </div>
      <MediaController
        defaultSubtitles={defaultSubtitles}
        gesturesDisabled={false}
        hotkeys={hotkeys ? "true" : "false"}
        noHotkeys={!hotkeys}
        defaultStreamType="on-demand"
        breakpoints="sm:384 md:576 lg:768 xl:1440"
        className="h-screen w-screen"
      >
        <Video
          ref={videoRef}
          slot="media"
          src={episode.videoUrl}
          poster={episode.thumbnail}
          playsInline
          crossOrigin="anonymous"
          chaptersVttUrl={episode.chapters_vtt}
        />

        <VideoManagerButton
          formationId={data.id}
          episodeId={episode.id}
          videoData={{
            id: episode.id,
            title: episode.title,
            videoUrl: episode.videoUrl,
            
            hasVideo: episode.videoUrl !== "",
          }}
        />

        <MediaLoadingIndicator
          slot="centered-chrome"
          noAutohide={false}
          className={"opacity-100"}
        />

        <MediaErrorDialog slot="dialog" />

        <div className="py-2 w-full space-y-1.5">
          <TimeLine />

          <MediaControlBar className="relative w-full flex items-center justify-between px-2">
            <div className="flex items-center justify-center">
              <PlayerButton />
              <BackwardButton />
              <ForwardButton />
              <VolumeButton />
            </div>

            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center">
              <span className="z-10 text-xl">
                <span className="text-netflix-white font-medium ml-2  w-full">
                  {videoTitle} :
                </span>
                <span className="text-white/70 font-normal ml-2  w-full ">
                  {episode.title}
                </span>
              </span>
            </div>

            <div className="flex items-center justify-center gap-x-12">
              <NextEpisodeButton />

              <MenuSaisonChapterButtonEditable />

              <TimeSpeedButton videoRef={videoRef} />
              <FullScreenButton />
            </div>
          </MediaControlBar>
        </div>
      </MediaController>
    </div>
  );
}
