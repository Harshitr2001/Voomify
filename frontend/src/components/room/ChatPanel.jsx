import { useSelector } from "react-redux";
import { sendGroupMessage } from "../../services/meetingSession";
import { selectChat } from "../../store/chatSlice";
import { selectMeeting } from "../../store/meetingSlice";
import MessageForm from "./MessageForm";
import MessageList from "./MessageList";
import SidePanel from "./SidePanel";

const ChatPanel = ({ isOpen, onClose }) => {
  const { groupMessages } = useSelector(selectChat);
  const { participants } = useSelector(selectMeeting);
  const isAlone = participants.length < 2;

  return (
    <SidePanel title="Chat" isOpen={isOpen} onClose={onClose}>
      <MessageList
        messages={groupMessages}
        label="Messages to everyone"
        emptyText={
          isAlone
            ? "You can chat here once somebody joins."
            : "No messages yet. Everyone in the meeting sees this chat."
        }
        showAuthors
      />
      <MessageForm
        label="Message to everyone"
        onSend={sendGroupMessage}
        disabled={isAlone}
      />
    </SidePanel>
  );
};

export default ChatPanel;
