import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { SseStreamParser } from "./sseParser.js";

describe("SseStreamParser", () => {
  it("parses events split across arbitrary network chunks", () => {
    const parser = new SseStreamParser();
    assert.deepEqual(parser.push("event: me"), []);
    assert.deepEqual(parser.push('ta\ndata: {"conversationId":"c1"}\n'), []);
    const first = parser.push("\n: ping\n\nevent: del");
    assert.deepEqual(first, [{ event: "meta", data: { conversationId: "c1" } }]);

    const second = parser.push('ta\ndata: {"text":"Hello "}\n\n');
    assert.deepEqual(second, [{ event: "delta", data: { text: "Hello " } }]);
  });

  it("ignores malformed JSON lines without throwing", () => {
    const parser = new SseStreamParser();
    const events = parser.push(
      'event: delta\ndata: {broken-json\n\nevent: done\ndata: {"ok":true}\n\n',
    );
    assert.deepEqual(events, [{ event: "done", data: { ok: true } }]);
  });

  it("flushes trailing event without ending double newline", () => {
    const parser = new SseStreamParser();
    assert.deepEqual(parser.push('event: done\ndata: {"unanswered":false}'), []);
    assert.deepEqual(parser.flush(), [{ event: "done", data: { unanswered: false } }]);
  });
});
