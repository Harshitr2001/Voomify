import { useEffect, useRef } from "react";

const MessageList = ({ messages, label, emptyText, showAuthors = false }) => {
  const listRef = useRef(null);

  useEffect(() => {
    listRef.current.scrollTop = listRef.current.scrollHeight;
  }, [messages]);

  return (
    <div className="messages" role="log" aria-label={label} ref={listRef}>
      {messages.length === 0 && <p className="messages__empty">{emptyText}</p>}
      {messages.map(({ id, author, content, isMine }, index) => {
        const previous = messages[index - 1];
        const isNewAuthor =
          !previous || previous.author !== author || previous.isMine !== isMine;

        return (
          <div key={id} className={`message ${isMine ? "message--mine" : ""}`}>
            {showAuthors && isNewAuthor && (
              <p className="message__author">{isMine ? "You" : author}</p>
            )}
            <p className="message__content">{content}</p>
          </div>
        );
      })}
    </div>
  );
};

export default MessageList;
