import { useSelector } from "react-redux";
import { sendDirectMessage } from "../../services/meetingSession";
import { selectChat } from "../../store/chatSlice";
import { selectMeeting } from "../../store/meetingSlice";
import MessageForm from "./MessageForm";
import MessageList from "./MessageList";

const DirectChat = () => {
  const { conversations, activeConversation } = useSelector(selectChat);
  const { participants } = useSelector(selectMeeting);

  if (!activeConversation) {
    return (
      <section className="direct-chat" aria-label="Private chat">
        <p className="messages__empty">
          Choose a participant to send a private message.
        </p>
      </section>
    );
  }

  const { socketId, identity } = activeConversation;
  const isPresent = participants.some(
    (participant) => participant.socketId === socketId
  );

  return (
    <section className="direct-chat" aria-label={`Private chat with ${identity}`}>
      <h3 className="direct-chat__header">
        {identity}
        {!isPresent && " (left the meeting)"}
      </h3>
      <MessageList
        messages={conversations[socketId].messages}
        label={`Private messages with ${identity}`}
        emptyText={`Only you and ${identity} can see these messages.`}
      />
      <MessageForm
        key={socketId}
        label={`Private message to ${identity}`}
        onSend={(content) => sendDirectMessage(socketId, content)}
        disabled={!isPresent}
      />
    </section>
  );
};

export default DirectChat;
