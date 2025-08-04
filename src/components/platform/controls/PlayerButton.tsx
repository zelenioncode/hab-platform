import { MediaPlayButton } from "media-chrome/react";
import { PlayIcon, PauseIcon } from "../Icon";

export default function PlayerButton() {
  return (
    <div>

    <MediaPlayButton
      className="
    px-4 py-6 
    transition-all duration-150 ease-out
    hover:scale-110
    active:scale-95
  "
  
    >
      <PlayIcon className="w-8 h-8" />
      <PauseIcon  className="w-8 h-8" />
    </MediaPlayButton>
    </div>
  );
}
