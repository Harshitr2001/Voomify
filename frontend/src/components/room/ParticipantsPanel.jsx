import { useDispatch, useSelector } from "react-redux";
import { chatActions, selectChat } from "../../store/chatSlice";
import { selectMeeting } from "../../store/meetingSlice";
import DirectChat from "./DirectChat";
import SidePanel from "./SidePanel";

const ParticipantsPanel = ({ isOpen, onClose }) => {
  const { participants, selfId } = useSelector(selectMeeting);
  const { conversations, activeConversation } = useSelector(selectChat);
  const dispatch = useDispatch();

  return (
    <SidePanel
      title={`Participants (${participants.length})`}
      isOpen={isOpen}
      onClose={onClose}
    >
      <ul className="participants">
        {participants.map(({ socketId, identity }) => {
          if (socketId === selfId) {
            return (
              <li key={socketId} className="participant">
                {identity} (you)
              </li>
            );
          }
          const unread = conversations[socketId]?.unread ?? 0;
          return (
            <li key={socketId}>
              <button
                className="participant participant--button"
                type="button"
                aria-pressed={activeConversation?.socketId === socketId}
                title={`Message ${identity} privately`}
                onClick={() =>
                  dispatch(chatActions.conversationOpened({ socketId, identity }))
                }
              >
                <span className="participant__name">{identity}</span>
                {unread > 0 && (
                  <span className="badge" aria-label={`${unread} unread`}>
                    {unread}
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ul>
      <DirectChat />
    </SidePanel>
  );
};

export default ParticipantsPanel;
