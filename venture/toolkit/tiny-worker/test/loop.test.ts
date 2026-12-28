import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { runWorker, type CallModel, type ModelResponse } from "../src/loop.ts";

const load = (name: string) => JSON.parse(readFileSync(new URL(`./fixtures/${name}`, import.meta.url), "utf8"));

// Replays saved answers in order. No key, no network.
const replay = (responses: ModelResponse[]): CallModel => {
  let next = 0;
  return async () => {
    const response = responses[next++];
    if (!response) throw new Error("no more recorded answers");
    return response;
  };
};
const keepsAsking: CallModel = async () => load("keeps-asking.json");

describe("tiny worker", () => {
  it("calls the tool once with the right input, then stops on the answer", async () => {
    const result = await runWorker("task", replay(load("recorded.json")));

    expect(result.calls.flatMap((c) => c.toolCalls)).toEqual([
      { name: "lookupCategories", args: { businessId: "sunrise-bakery" } },
    ]);
    expect(result.stopReason).toBe("answered");
    expect(result.answer).not.toBe("");
  });

  it("stops at five turns when the model keeps asking", async () => {
    const result = await runWorker("task", keepsAsking);

    expect(result.stopReason).toBe("turn_cap");
    expect(result.calls).toHaveLength(5);
  });

  it("stops before the dollar cap is passed", async () => {
    const result = await runWorker("task", keepsAsking, { maxTurns: 100, maxUsd: 0.004 });

    expect(result.stopReason).toBe("dollar_cap");
    expect(result.totalCostUsd).toBeLessThanOrEqual(0.004);
  });
});
