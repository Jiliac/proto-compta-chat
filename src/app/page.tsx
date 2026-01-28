"use client";

import { useState } from "react";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import {
  Conversation,
  ConversationContent,
  ConversationEmptyState,
} from "@/components/ai-elements/conversation";
import { Message, MessageContent } from "@/components/ai-elements/message";
import {
  PromptInput,
  PromptInputTextarea,
  PromptInputFooter,
  PromptInputSubmit,
} from "@/components/ai-elements/prompt-input";
import { renderParts, type MessagePart } from "@/components/render-parts";

export default function ChatPage() {
  const [input, setInput] = useState("");
  const { messages, sendMessage, status } = useChat({
    transport: new DefaultChatTransport({
      api: "/api/chat",
    }),
  });

  return (
    <div className="mx-auto flex h-screen max-w-2xl flex-col">
      <Conversation className="flex-1">
        <ConversationContent>
          {messages.length === 0 ? (
            <ConversationEmptyState
              title="Assistant Juridique"
              description="Je vous aide à choisir la forme juridique adaptée à votre projet d'entreprise."
            />
          ) : (
            messages.map((message) => (
              <Message key={message.id} from={message.role}>
                <MessageContent>
                  {message.role === "user" ? (
                    renderParts(message.parts as MessagePart[])
                  ) : (
                    <div className="flex flex-col gap-2">
                      {renderParts(message.parts as MessagePart[], {
                        onSuggestionClick: (suggestion) => {
                          // Validate suggestion is a reasonable string
                          if (
                            typeof suggestion !== "string" ||
                            suggestion.length > 500
                          ) {
                            return;
                          }
                          const text = suggestion.trim();
                          if (!text) return;
                          sendMessage({
                            role: "user",
                            parts: [{ type: "text", text }],
                          });
                        },
                      })}
                    </div>
                  )}
                </MessageContent>
              </Message>
            ))
          )}
        </ConversationContent>
      </Conversation>

      <div className="border-t p-4">
        <PromptInput
          onSubmit={({ text }) => {
            if (text.trim()) {
              sendMessage({
                role: "user",
                parts: [{ type: "text", text }],
              });
              setInput("");
            }
          }}
        >
          <PromptInputTextarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Posez votre question..."
          />
          <PromptInputFooter>
            <div />
            <PromptInputSubmit status={status} />
          </PromptInputFooter>
        </PromptInput>
      </div>
    </div>
  );
}
