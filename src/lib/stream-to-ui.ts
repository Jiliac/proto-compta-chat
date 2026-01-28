import type { StreamTextResult } from "ai";
import { isTavilyOutput, extractSourcesFromTavily } from "@/lib/tools/tavily";

/**
 * Manual implementation of stream-to-UI conversion.
 * Based on the Vercel AI SDK's toUIMessageStream implementation.
 * See: packages/ai/src/generate-text/stream-text.ts
 *
 * Maps fullStream events to UI message chunks:
 * - text-delta → text-delta (delta: part.text)
 * - tool-call → tool-input-available
 * - tool-result → tool-output-available
 */
export async function streamToUI(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  result: StreamTextResult<any, any>,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  writer: any,
) {
  for await (const part of result.fullStream) {
    switch (part.type) {
      // Text events - pass through with renamed property
      case "text-start":
        writer.write({ type: "text-start", id: part.id });
        break;

      case "text-delta":
        writer.write({ type: "text-delta", id: part.id, delta: part.text });
        break;

      case "text-end":
        writer.write({ type: "text-end", id: part.id });
        break;

      // Reasoning events - pass through with renamed property
      case "reasoning-start":
        writer.write({ type: "reasoning-start", id: part.id });
        break;

      case "reasoning-delta":
        writer.write({
          type: "reasoning-delta",
          id: part.id,
          delta: part.text,
        });
        break;

      case "reasoning-end":
        writer.write({ type: "reasoning-end", id: part.id });
        break;

      // Tool input streaming
      case "tool-input-start":
        writer.write({
          type: "tool-input-start",
          toolCallId: part.id,
          toolName: part.toolName,
          dynamic: part.dynamic,
        });
        break;

      case "tool-input-delta":
        writer.write({
          type: "tool-input-delta",
          toolCallId: part.id,
          inputTextDelta: part.delta,
        });
        break;

      case "tool-input-end":
        // Ignored in UI stream
        break;

      // Tool call complete → tool-input-available
      case "tool-call":
        writer.write({
          type: "tool-input-available",
          toolCallId: part.toolCallId,
          toolName: part.toolName,
          input: part.input,
          dynamic: part.dynamic,
        });
        break;

      // Tool result → tool-output-available
      case "tool-result": {
        writer.write({
          type: "tool-output-available",
          toolCallId: part.toolCallId,
          output: part.output,
          dynamic: part.dynamic,
        });

        // Extract sources from Tavily search results
        if (part.toolName === "tavilySearch" && isTavilyOutput(part.output)) {
          const sources = extractSourcesFromTavily(
            part.output,
            part.toolCallId,
          );
          for (const source of sources) {
            writer.write({
              type: "source-url",
              sourceId: source.id,
              url: source.url,
              title: source.title,
            });
          }
        }
        break;
      }

      // Tool error → tool-output-error
      case "tool-error":
        writer.write({
          type: "tool-output-error",
          toolCallId: part.toolCallId,
          errorText: String(part.error),
          dynamic: part.dynamic,
        });
        break;

      // Step boundaries
      case "start-step":
        writer.write({ type: "start-step" });
        break;

      case "finish-step":
        writer.write({ type: "finish-step" });
        break;

      // Stream lifecycle
      case "start":
        writer.write({ type: "start" });
        break;

      case "finish":
        writer.write({ type: "finish", finishReason: part.finishReason });
        break;

      case "error":
        writer.write({ type: "error", errorText: String(part.error) });
        break;

      case "abort":
        writer.write(part);
        break;

      // Source events - forward URL sources to UI
      case "source":
        if ("sourceType" in part && part.sourceType === "url") {
          writer.write({
            type: "source-url",
            sourceId: part.id,
            url: part.url,
            title: part.title,
          });
        }
        break;

      // Ignored events
      case "file":
      case "raw":
        break;

      default:
        console.log("[streamToUI] Unhandled:", (part as { type: string }).type);
    }
  }
}
