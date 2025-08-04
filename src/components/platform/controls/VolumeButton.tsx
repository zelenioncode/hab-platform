import {
  VolumeHighIcon,
  VolumeLowIcon,
  VolumeMediumIcon,
  VolumeOffIcon,
} from "../Icon";
import { MediaMuteButton, MediaVolumeRange } from "media-chrome/react";

export default function VolumeButton() {
  return (
    <div className="relative group">
      {/* Bouton principal de volume/mute */}
      <MediaMuteButton
        className="
          px-4 py-6 
          transition-all duration-150 ease-out
          hover:scale-110
          active:scale-95
        "
      >
        <div slot="high">
          <VolumeHighIcon className="w-[3.3em] h-[3.3em]" />
        </div>
        <div slot="medium">
          <VolumeMediumIcon className="w-[3.3em] h-[3.3em]" />
        </div>
        <div slot="low">
          <VolumeLowIcon className="w-[3.3em] h-[3.3em]" />
        </div>
        <div slot="off">
          <VolumeOffIcon className="w-[3.3em] h-[3.3em]" />
        </div>
      </MediaMuteButton>

      {/* Container du slider de volume qui apparaît au survol */}
      <div
        className="
          overflow-hidden 
          opacity-0 
          invisible 
          transition-all duration-100 
          transform rotate-[-90deg] -translate-y-full
          absolute 
          bottom-full
          left-1/2
          -translate-x-1/2
          group-hover:opacity-100 
          group-hover:visible 
          group-hover:transition-all 
          group-hover:duration-100 
          group-hover:delay-200
          group-focus-within:opacity-100 
          group-focus-within:visible
        "
      >
        {/* Slider de volume rotaté verticalement */}
        <MediaVolumeRange
          className="
            w-32 
            h-8 
            rounded-sm
          "
        />
      </div>
    </div>
  );
}
