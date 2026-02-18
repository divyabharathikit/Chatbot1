import { useRef } from "react";

const ChatForm = ({chatHistory, setChatHistory, generateBotResponse}) => {
    const inputRef = useRef();
    const handleFormSubmit = (e) => {
        e.preventDefault();
        // Handle form submission logic here
        const userMessage = inputRef.current.value.trim();
    if (!userMessage) return;
        inputRef.current.value = "";

        //Update chat history
      setChatHistory((history)=> [...history, { role: "user", text: userMessage }]);

      //Add a Thinking message from the model after a delay
      setTimeout(()=> { 
        setChatHistory((history)=> [...history, { role: "model", text: "Thinking..." }]);
    
        //Generate bot response
        generateBotResponse([...chatHistory, { role: "user", text: `Using the details provided above, please address this query: ${userMessage}` }]);
    },600);


    };
  return (
     <form action="#" className="chat-form" onSubmit={handleFormSubmit}>
                <input ref={inputRef} type="text" placeholder="Message..."
                className="message-input" required/>
                <button className="material-symbols-rounded">arrow_upward</button>
            </form>
  );
};

export default ChatForm