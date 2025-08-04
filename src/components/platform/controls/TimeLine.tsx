import { MediaTimeDisplay, MediaTimeRange } from "media-chrome/react";

export default function TimeLine() {
  return (
    <div
      className="
        h-2 
        flex 
        items-center 
        w-full
        pl-3 
        pr-5 
        box-border
      "
    >
      
      <MediaTimeRange className="relative w-full h-full" />
      <MediaTimeDisplay className="text-netflix-white text-base tracking-wider  min-w-[60px]  text-center" />
    </div>
  );
}
