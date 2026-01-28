"use client";

import type { ToolUIPart } from "ai";
import {
  Reasoning,
  ReasoningTrigger,
  ReasoningContent,
} from "@/components/ai-elements/reasoning";
import {
  Sources,
  SourcesTrigger,
  SourcesContent,
  Source,
} from "@/components/ai-elements/sources";
import {
  CodeBlock,
  CodeBlockCopyButton,
} from "@/components/ai-elements/code-block";
import {
  Tool,
  ToolHeader,
  ToolContent,
  ToolInput,
  ToolOutput,
} from "@/components/ai-elements/tool";
import { MessageResponse } from "@/components/ai-elements/message";
import { Suggestion, Suggestions } from "@/components/ai-elements/suggestion";

export type MessagePart = {
  type: string;
  text?: string;
  data?: unknown;
  sourceId?: string;
  url?: string;
  title?: string;
  state?: string;
  // Tool parts (dynamic-tool from MCP or tool-${name} for static tools)
  toolCallId?: string;
  toolName?: string;
  input?: unknown;
  output?: unknown;
  errorText?: string;
};

interface RenderOptions {
  onSuggestionClick?: (suggestion: string) => void;
}

function isSuggestOutput(value: unknown): value is { suggestions: string[] } {
  return (
    typeof value === "object" &&
    value !== null &&
    "suggestions" in value &&
    Array.isArray((value as { suggestions: unknown }).suggestions) &&
    (value as { suggestions: unknown[] }).suggestions.every(
      (s) => typeof s === "string",
    )
  );
}

function renderPart(part: MessagePart, index: number, options?: RenderOptions) {
  switch (part.type) {
    case "text":
      return <MessageResponse key={index}>{part.text}</MessageResponse>;

    case "reasoning":
      return (
        <Reasoning key={index} isStreaming={part.state === "streaming"}>
          <ReasoningTrigger />
          <ReasoningContent>{part.text ?? ""}</ReasoningContent>
        </Reasoning>
      );

    case "dynamic-tool": {
      const { toolName, toolCallId, input, output, state, errorText } = part;
      const toolState =
        state ??
        (output !== undefined ? "output-available" : "input-available");

      return (
        <Tool key={`tool-${toolCallId ?? index}`}>
          <ToolHeader
            title={toolName}
            type="tool-call"
            state={toolState as ToolUIPart["state"]}
          />
          <ToolContent>
            <ToolInput input={input} />
            {(output !== undefined || errorText) && (
              <ToolOutput output={output} errorText={errorText} />
            )}
          </ToolContent>
        </Tool>
      );
    }

    default:
      // Handle data-* parts
      if (part.type.startsWith("data-")) {
        const jsonCode = JSON.stringify(part.data, null, 2);
        return (
          <CodeBlock key={index} code={jsonCode} language="json">
            <CodeBlockCopyButton />
          </CodeBlock>
        );
      }
      // Handle suggest tool specially - render as clickable suggestions
      if (
        part.type === "tool-suggest" ||
        (part.type.startsWith("tool-") && part.toolName === "suggest")
      ) {
        if (isSuggestOutput(part.output)) {
          return (
            <Suggestions key={`suggestions-${index}`}>
              {part.output.suggestions.map((suggestion, idx) => (
                <Suggestion
                  key={`${idx}-${suggestion}`}
                  suggestion={suggestion}
                  onClick={options?.onSuggestionClick}
                />
              ))}
            </Suggestions>
          );
        }
        return null; // Don't render if no suggestions yet
      }
      // Handle other static tools (tool-${toolName})
      if (part.type.startsWith("tool-")) {
        const { toolName, toolCallId, input, output, state, errorText } = part;
        const toolState =
          state ??
          (output !== undefined ? "output-available" : "input-available");

        return (
          <Tool key={`tool-${toolCallId ?? index}`}>
            <ToolHeader
              title={toolName ?? part.type.replace("tool-", "")}
              type="tool-call"
              state={toolState as ToolUIPart["state"]}
            />
            <ToolContent>
              <ToolInput input={input} />
              {(output !== undefined || errorText) && (
                <ToolOutput output={output} errorText={errorText} />
              )}
            </ToolContent>
          </Tool>
        );
      }
      return null;
  }
}

export function renderParts(parts: MessagePart[], options?: RenderOptions) {
  // Collect sources to group at the end
  const sourceParts = parts.filter((p) => p.type === "source-url");

  // Render parts in their original order (preserves stream order)
  const rendered = parts
    .filter((p) => p.type !== "source-url")
    .map((part, index) => renderPart(part, index, options));

  // Add grouped sources at the end
  if (sourceParts.length > 0) {
    rendered.push(
      <Sources key="sources">
        <SourcesTrigger count={sourceParts.length} />
        <SourcesContent>
          {sourceParts.map((source, i) => (
            <Source key={i} href={source.url} title={source.title} />
          ))}
        </SourcesContent>
      </Sources>,
    );
  }

  return rendered;
}
