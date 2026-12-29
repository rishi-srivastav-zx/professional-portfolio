export interface ParsedSseEvent {
  event: string;
  data: unknown;
}

/**
 * Stateful, chunk-safe Server-Sent Events (SSE) parser.
 * Handles events split across arbitrary network chunk boundaries,
 * heartbeat comments (`: ping`), and malformed JSON payloads safely.
 */
export class SseStreamParser {
  private buffer = "";

  public push(chunk: string): ParsedSseEvent[] {
    this.buffer += chunk.replace(/\r\n/g, "\n");
    const events: ParsedSseEvent[] = [];

    let delimiterIdx = this.buffer.indexOf("\n\n");
    while (delimiterIdx !== -1) {
      const rawBlock = this.buffer.slice(0, delimiterIdx);
      this.buffer = this.buffer.slice(delimiterIdx + 2);
      delimiterIdx = this.buffer.indexOf("\n\n");

      const parsed = this.parseBlock(rawBlock);
      if (parsed) {
        events.push(parsed);
      }
    }

    return events;
  }

  public flush(): ParsedSseEvent[] {
    const remaining = this.buffer.trim();
    this.buffer = "";
    if (!remaining) return [];
    const parsed = this.parseBlock(remaining);
    return parsed ? [parsed] : [];
  }

  private parseBlock(block: string): ParsedSseEvent | null {
    const lines = block.split("\n");
    let eventName = "message";
    const dataLines: string[] = [];

    for (const rawLine of lines) {
      const line = rawLine.trimEnd();
      if (!line || line.startsWith(":")) {
        // Ignore empty lines and SSE comment/heartbeat lines (e.g. `: ping`)
        continue;
      }
      if (line.startsWith("event:")) {
        eventName = line.slice(6).trim() || "message";
      } else if (line.startsWith("data:")) {
        dataLines.push(line.slice(5).trimStart());
      }
    }

    if (dataLines.length === 0) {
      return null;
    }

    const rawData = dataLines.join("\n");
    try {
      return { event: eventName, data: JSON.parse(rawData) as unknown };
    } catch {
      // Malformed JSON event should never crash the chat UI
      return null;
    }
  }
}
