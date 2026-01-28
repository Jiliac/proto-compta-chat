"use client";

import { useChat, DefaultChatTransport } from "@ai-sdk/react";
import {
  Conversation,
  ConversationContent,
  ConversationEmptyState,
} from "@/components/ai-elements/conversation";
import { Message, MessageContent } from "@/components/ai-elements/message";
import {
  PromptInput,
  PromptInputTextarea,
  PromptInputSubmit,
} from "@/components/ai-elements/prompt-input";
import { renderParts } from "@/components/render-parts";

export default function ChatPage() {
  const { messages, sendMessage, isLoading, input, setInput } = useChat({
    transport: new DefaultChatTransport({ body: {} }),
  });

  const handleSubmit = () => {
    if (input.trim()) {
      sendMessage({ role: "user", parts: [{ type: "text", text: input }] });
      setInput("");
    }
  };

  return (
    <div className="flex h-screen flex-col">
      <Conversation className="flex-1">
        <ConversationContent>
          {messages.length === 0 ? (
            <ConversationEmptyState
              title="Assistant Juridique"
              description="Je vous aide à choisir la forme juridique adaptée à votre projet d'entreprise."
            />
          ) : (
            messages.map((message) => (
              <Message key={message.id} role={message.role}>
                <MessageContent role={message.role}>
                  {renderParts(message.parts)}
                </MessageContent>
              </Message>
            ))
          )}
        </ConversationContent>
      </Conversation>

      <div className="border-t p-4">
        <PromptInput
          value={input}
          onValueChange={setInput}
          onSubmit={handleSubmit}
          isLoading={isLoading}
          className="mx-auto max-w-3xl"
        >
          <PromptInputTextarea placeholder="Posez votre question..." />
          <PromptInputSubmit />
        </PromptInput>
      </div>
    </div>
  );
}
