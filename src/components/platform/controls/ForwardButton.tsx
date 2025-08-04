import { MediaSeekForwardButton } from "media-chrome/react";
import { SeekForwardIcon } from "../Icon";

export default function ForwardButton() {
    return (

    <MediaSeekForwardButton
    seekOffset={10}
    slot="icon"
    className="
      px-4 py-6 
      transition-all duration-150 ease-out
      hover:scale-110
      active:scale-95
    "
  >
    <div slot="icon">
        <SeekForwardIcon className="w-[3.3em] h-[3.3em]" />
        </div>
  </MediaSeekForwardButton>
  )
}