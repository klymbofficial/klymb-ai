"use client";

import { useRef, useState } from "react";
import { Icon } from "../icons";
import { VideoWatermark } from "../lesson/VideoWatermark";
import { toggleFullscreen, useFullscreen } from "../screens/PlayerControls";

/**
 * An Advanced lesson's video. The browser's own controls play it; full screen
 * is our button, so the whole box goes full screen and the viewer's email stays
 * on top. Hinglish captions are part of the picture.
 */
export function AdvancedVideo({ src, email }: { src: string; email: string }) {
  const box = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [failed, setFailed] = useState(false);
  const full = useFullscreen(box);
  // The signed link behind `src` runs out after a few hours: loading again fetches a new one and carries on.
  const retry = () => {
    const v = video.current;
    if (!v) return;
    const at = v.currentTime;
    v.addEventListener("loadedmetadata", () => { v.currentTime = at; }, { once: true });
    setFailed(false);
    v.load();
  };
  return (
    <div className="flex flex-col gap-2">
      <div ref={box} className="@container relative flex items-center justify-center overflow-hidden rounded-xl bg-black">
        <video ref={video} src={src} controls playsInline preload="metadata" controlsList="nodownload nofullscreen noremoteplayback" disablePictureInPicture onContextMenu={(e) => e.preventDefault()} onError={() => setFailed(true)} className={full ? "h-full w-full object-contain" : "block aspect-video w-full"} />
        {!failed && <VideoWatermark text={email} />}
        {failed && (
          <div role="alert" className="absolute inset-0 z-[3] flex flex-col items-center justify-center gap-3 bg-black/85 px-5 text-center text-white">
            <p className="m-0 text-base font-bold">The video could not play. Check your internet and try again.</p>
            <button type="button" onClick={retry} className="sd-btn h-11 bg-white px-5 text-sd-ink">Try again</button>
          </div>
        )}
      </div>
      <button type="button" onClick={() => toggleFullscreen(box.current)} className="sd-btn sd-btn-ghost h-10 gap-1.5 self-end px-0"><Icon name="fullscreen" size={16} />Full screen</button>
    </div>
  );
}
