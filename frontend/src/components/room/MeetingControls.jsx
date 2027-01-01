import { useSelector } from "react-redux";
import cameraOffIcon from "../../assets/camera-off.svg";
import cameraIcon from "../../assets/camera.svg";
import chatIcon from "../../assets/chat.svg";
import micOffIcon from "../../assets/mic-off.svg";
import micIcon from "../../assets/mic.svg";
import peopleIcon from "../../assets/people.svg";
import screenShareIcon from "../../assets/screen-share.svg";
import {
  toggleCamera,
  toggleMic,
  toggleScreenShare,
} from "../../services/meetingSession";
import { selectHasUnread } from "../../store/chatSlice";
import { selectMeeting } from "../../store/meetingSlice";

// Phone browsers cannot share their screen.
const canShareScreen = Boolean(navigator.mediaDevices?.getDisplayMedia);

const ControlButton = ({ icon, label, className = "", hasNews, ...props }) => (
  <button
    className={`control ${className}`}
    type="button"
    aria-label={label}
    title={label}
    {...props}
  >
    <img src={icon} alt="" width="22" height="22" />
    {hasNews && <span className="control__dot" />}
  </button>
);

const MeetingControls = ({ openPanel, onTogglePanel, onLeave }) => {
  const { onlyAudio, isMicOn, isCameraOn, isSharingScreen } =
    useSelector(selectMeeting);
  const hasUnread = useSelector(selectHasUnread);

  return (
    <div className="controls" role="toolbar" aria-label="Meeting controls">
      <ControlButton
        className="control--panel"
        icon={peopleIcon}
        label={hasUnread ? "Participants, new private message" : "Participants"}
        hasNews={hasUnread}
        aria-expanded={openPanel === "participants"}
        onClick={() => onTogglePanel("participants")}
      />
      <ControlButton
        className={isMicOn ? "" : "control--off"}
        icon={isMicOn ? micIcon : micOffIcon}
        label={isMicOn ? "Mute microphone" : "Unmute microphone"}
        onClick={toggleMic}
      />
      {!onlyAudio && (
        <ControlButton
          className={isCameraOn ? "" : "control--off"}
          icon={isCameraOn ? cameraIcon : cameraOffIcon}
          label={isCameraOn ? "Turn camera off" : "Turn camera on"}
          onClick={toggleCamera}
        />
      )}
      {!onlyAudio && canShareScreen && (
        <ControlButton
          className={isSharingScreen ? "control--active" : ""}
          icon={screenShareIcon}
          label={isSharingScreen ? "Stop sharing screen" : "Share screen"}
          onClick={toggleScreenShare}
        />
      )}
      <button className="button button--danger" type="button" onClick={onLeave}>
        Leave
      </button>
      <ControlButton
        className="control--panel"
        icon={chatIcon}
        label="Chat"
        aria-expanded={openPanel === "chat"}
        onClick={() => onTogglePanel("chat")}
      />
    </div>
  );
};

export default MeetingControls;
