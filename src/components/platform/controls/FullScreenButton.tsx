import { MediaFullscreenButton } from "media-chrome/react";
import { FullscreenEnterIcon, FullscreenExitIcon } from "../Icon";

export default function FullScreenButton() {
    return (
        <MediaFullscreenButton
        className="
      mr-5
        transition-all duration-150 ease-out
        hover:scale-110
        active:scale-95
      "
      >
        <div slot="enter">
          <FullscreenEnterIcon className="w-[3.3em] h-[3.3em]" />
        </div>
        <div slot="exit">
          <FullscreenExitIcon className="w-[3.3em] h-[3.3em]" />
        </div>
      </MediaFullscreenButton>
    )
}