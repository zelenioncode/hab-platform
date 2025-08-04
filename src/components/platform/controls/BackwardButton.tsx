import { MediaSeekBackwardButton } from "media-chrome/react";
import { SeekBackwardIcon } from "../Icon";
export default function BackwardButton() {
  return (
    <MediaSeekBackwardButton
      seekOffset={10}
      className="
                      px-4 py-6 
                      transition-all duration-150 ease-out
                      hover:scale-110
                      active:scale-95
                    "
    >
      <div slot="icon">
        <SeekBackwardIcon className="w-[3.3em] h-[3.3em]"/>
      </div>
    </MediaSeekBackwardButton>
  );
}
