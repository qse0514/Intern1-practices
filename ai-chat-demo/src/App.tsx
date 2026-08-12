import { useState } from "react";
import { Button, Input, Typography, Spin, Alert } from "antd";

const { Title, Text } = Typography;

type Message = {
  role: "user" | "assistant";
  content: string;
};

function fakeAIReply(message: string): Promise<string> {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(`You said: ${message}`);
    }, 800);
  });
}

function App() {
  const [input, setInput] = useState("");

  const [messages, setMessages] = useState<Message[]>([
    { role: "assistant", content: "Hi, how can I help?" },
  ]);

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");

  const sendMessage = async () => {
    const userInput = input.trim();

    if (!userInput || loading) return;

    setError("");
    setInput("");

    setMessages((prev) => [
      ...prev,
      { role: "user", content: userInput },
    ]);

    try {
      setLoading(true);

      const reply = await fakeAIReply(userInput);

      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: reply },
      ]);
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: 720, margin: "40px auto", padding: 24 }}>
      <Title level={2}>AI Assistant</Title>

      {error && (
        <Alert
          type="error"
          message={error}
          style={{ marginBottom: 16 }}
        />
      )}

      <div style={{ marginBottom: 24 }}>
        {messages.map((message, index) => (
          <div key={index} style={{ marginBottom: 16 }}>
            <Text strong>
              {message.role === "user" ? "User" : "Assistant"}:
            </Text>
            <p>{message.content}</p>
          </div>
        ))}

        {loading && <Spin />}
      </div>

      <div style={{ display: "flex", gap: 8 }}>
        <Input
          value={input}
          placeholder="Enter text"
          disabled={loading}
          onChange={(e) => setInput(e.target.value)}
          onPressEnter={sendMessage}
        />

        <Button
          type="primary"
          loading={loading}
          onClick={sendMessage}
        >
          Send
        </Button>
      </div>
    </div>
  );
}

export default App;