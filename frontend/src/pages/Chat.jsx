import { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import { io } from "socket.io-client";
import axiosClient from "../api/axiosClient";
import { useAuth } from "../context/AuthContext";

export default function Chat() {
  const { interestRequestId } = useParams();
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const socketRef = useRef(null);
  const scrollRef = useRef(null);

  useEffect(() => {
    async function loadHistory() {
      try {
        const { data } = await axiosClient.get(`/chat/${interestRequestId}`);
        setMessages(data);
      } catch (err) {
        setError(err.response?.data?.message || "Unable to load chat history");
      }
    }
    loadHistory();
  }, [interestRequestId]);

  useEffect(() => {
    const token = localStorage.getItem("token");
    const socket = io(import.meta.env.VITE_SOCKET_URL, { auth: { token } });
    socketRef.current = socket;

    socket.emit("joinRoom", interestRequestId);

    socket.on("newMessage", (message) => {
      if (message.interestRequestId === interestRequestId) {
        setMessages((prev) => [...prev, message]);
      }
    });

    socket.on("chatError", (msg) => setError(msg));

    return () => socket.disconnect();
  }, [interestRequestId]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
  }, [messages]);

  function handleSend(e) {
    e.preventDefault();
    if (!text.trim()) return;
    socketRef.current.emit("sendMessage", { interestRequestId, text });
    setText("");
  }

  return (
    <div className="container">
      <h2>Chat</h2>
      {error && <p className="error-text">{error}</p>}
      <div className="chat-window">
        <div className="chat-messages" ref={scrollRef}>
          {messages.map((msg) => (
            <div
              key={msg._id}
              className={`chat-bubble ${msg.senderId === user.id ? "mine" : "theirs"}`}
            >
              {msg.text}
            </div>
          ))}
        </div>
        <form className="chat-input" onSubmit={handleSend}>
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Type a message…"
          />
          <button className="btn btn-primary" type="submit">
            Send
          </button>
        </form>
      </div>
    </div>
  );
}
