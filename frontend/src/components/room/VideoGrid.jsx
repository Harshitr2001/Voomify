import { useState } from "react";
import { useSelector } from "react-redux";
import { useMediaStreams } from "../../services/mediaStreams";
import { selectMeeting } from "../../store/meetingSlice";
import VideoTile from "./VideoTile";

const CONNECTION_LABELS = {
  connecting: "Connecting…",
  failed: "Connection failed",
};

const VideoGrid = () => {
  const { participants, selfId, onlyAudio, isCameraOn, isSharingScreen } =
    useSelector(selectMeeting);
  const { local, screen, remote } = useMediaStreams();
  const [enlargedId, setEnlargedId] = useState(null);

  const toggleEnlarged = (socketId) =>
    setEnlargedId((current) => (current === socketId ? null : socketId));

  const tiles = participants.map(({ socketId, identity, ...participant }) => {
    if (socketId === selfId) {
      return {
        socketId,
        name: isSharingScreen ? "You, sharing your screen" : "You",
        initial: identity[0],
        stream: screen ?? local,
        hasVideo: isSharingScreen || (!onlyAudio && isCameraOn),
        status: onlyAudio ? "Audio only" : null,
        isLocal: true,
        isMirrored: !isSharingScreen,
      };
    }
    return {
      socketId,
      name: identity,
      initial: identity[0],
      stream: remote[socketId],
      hasVideo: !participant.onlyAudio && Boolean(remote[socketId]),
      status:
        CONNECTION_LABELS[participant.connection] ??
        (participant.onlyAudio ? "Audio only" : null),
    };
  });

  const enlarged = tiles.find(({ socketId }) => socketId === enlargedId);

  return (
    <div
      className={`video-grid ${enlarged ? "video-grid--enlarged" : ""}`}
      data-count={tiles.length}
    >
      {tiles.map(({ socketId, ...tile }) => (
        <VideoTile
          key={socketId}
          {...tile}
          isEnlarged={socketId === enlarged?.socketId}
          onToggleEnlarged={() => toggleEnlarged(socketId)}
        />
      ))}
    </div>
  );
};

export default VideoGrid;
