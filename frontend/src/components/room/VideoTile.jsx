import { useEffect, useRef } from "react";

const VideoTile = ({
  name,
  initial,
  stream,
  hasVideo,
  status,
  isLocal = false,
  isMirrored = false,
  isEnlarged,
  onToggleEnlarged,
}) => {
  const videoRef = useRef(null);

  useEffect(() => {
    videoRef.current.srcObject = stream ?? null;
  }, [stream]);

  return (
    <figure className={`video-tile ${isEnlarged ? "video-tile--enlarged" : ""}`}>
      {/* Stays mounted without a picture because it also plays the sound. */}
      <video
        ref={videoRef}
        className={`video-tile__video ${isMirrored ? "video-tile__video--mirrored" : ""}`}
        hidden={!hasVideo}
        muted={isLocal}
        autoPlay
        playsInline
      />
      {!hasVideo && (
        <span className="video-tile__avatar" aria-hidden="true">
          {initial}
        </span>
      )}
      <figcaption className="video-tile__caption">
        {name}
        {status && <span className="video-tile__status">{status}</span>}
      </figcaption>
      {hasVideo && (
        <button
          className="video-tile__enlarge"
          type="button"
          onClick={onToggleEnlarged}
          aria-label={`${isEnlarged ? "Shrink" : "Enlarge"} video: ${name}`}
        />
      )}
    </figure>
  );
};

export default VideoTile;
