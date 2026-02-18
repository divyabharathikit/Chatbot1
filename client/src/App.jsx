import { useRef, useState, useEffect } from "react";
import ChatbotIcon from "./components/ChatbotIcon";
import ChatForm from "./components/ChatForm";
import ChatMessage from "./components/ChatMessage";
import { companyInfo } from "./companyInfo";
const App = () => {
  const [chatHistory, setChatHistory] = useState([
    {
    hideInChat: true,
    role: "model",
    text: companyInfo
  },
]);
  const [showChatbot, setShowChatbot] = useState(false);
  const chatBodyRef = useRef();

  const generateBotResponse = async (history) => {
    //To Update chat history after receiving bot response
    const updateHistory = (text, isError = false) => {
        setChatHistory(prev => [...prev.filter((msg) => msg.text !== "Thinking..."), { role: "model", text, isError }]);
    };
    //console.log(history);
    //Format chat history for API request
    history = history.map(({role, text}) => ({role, parts: [{text}] }));
    //send request to backend
    const requestOptions = {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contents: history }),
    };

        try{
            //Make API call to backend
            const response = await fetch(import.meta.env.VITE_API_URL, requestOptions);
            //const data = await response.json();
            const text = await response.text();
            const data = text ? JSON.parse(text) : {};
            if (!response.ok)
                throw new Error(data.error || "Something went wrong");

            //Clean and Update chat history with bot response
            const apiResponseText = data.candidates[0].content.parts[0].text.replace(/\*\*(.*?)\*\*/g, "$1").trim();
            updateHistory(apiResponseText);
    } catch (error) {
        //console.log(error);
        updateHistory(error.message, true);
    }
  };

  // Auto-scroll whenever history updates
  useEffect(() => {
    //if (!chatBodyRef.current) return;

    chatBodyRef.current.scrollTo({
      top: chatBodyRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [chatHistory]);

  return (
    <div className={`container ${showChatbot ? 'show-chatbot' : ""}`}>
      <button onClick={() => setShowChatbot(prev => !prev)} id="chatbot-toggler">
        <span className="material-symbols-rounded">mode_comment</span>
        <span className="material-symbols-rounded">close</span>
      </button>
      <div className="chatbot-popup">
        
        {/* ChatBot Header */}
        <div className="chat-header">
          <div className="header-info">
            <ChatbotIcon />
            <h2 className="logo-text">Chatbot</h2>
          </div>
          <button onClick={() => setShowChatbot(prev => !prev)} className="material-symbols-rounded">
            keyboard_arrow_down
          </button>
        </div>

        {/* ChatBot Body */}
        <div ref={chatBodyRef} className="chat-body">
          <div className="message bot-message">
            <ChatbotIcon />
            <p className="message-text">
              Hey there <br />
              How can I help you today?
            </p>
          </div>

          {/* Render chat messages from history */}
          {chatHistory.map((chat, index) => (
            <ChatMessage key={index} chat={chat} />
          ))}
        </div>

        {/* ChatBot Footer */}
        <div className="chat-footer">
          <ChatForm
            chatHistory={chatHistory}
            setChatHistory={setChatHistory}
            generateBotResponse={generateBotResponse}
          />
        </div>

      </div>
    </div>
  );
};

export default App;
