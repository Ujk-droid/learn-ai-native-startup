// The agent loop: call the model, run the tool it asks for, send the result back, repeat.
import { lookupCategories, lookupCategoriesDeclaration } from "./tool.ts";

export const MODEL = "gemini-3.5-flash-lite";

// Paid list price in US dollars per 1M tokens (checked December 2026). The free tier
// bills nothing, but we count the list price so the dollar cap means something.
const INPUT_USD_PER_M = 0.3;
const OUTPUT_USD_PER_M = 2.5;

const MAX_TURNS = 5;
const MAX_USD = 0.05;
const MAX_OUTPUT_TOKENS = 1000; // limits what one call can cost

// Money set aside for the next call, so the run does not pass the cap before we notice.
// Assumes a call reads at most 4,000 tokens, far more than this small task needs.
const RESERVE_USD = (4000 * INPUT_USD_PER_M + MAX_OUTPUT_TOKENS * OUTPUT_USD_PER_M) / 1e6;

export type Part = {
  text?: string;
  thought?: boolean;
  thoughtSignature?: string;
  functionCall?: { id?: string; name: string; args?: Record<string, unknown> };
  functionResponse?: { id?: string; name: string; response: Record<string, unknown> };
};
export type Content = { role: string; parts: Part[] };
export type ModelResponse = {
  candidates?: { content?: Content; finishReason?: string }[];
  usageMetadata?: { promptTokenCount?: number; candidatesTokenCount?: number; thoughtsTokenCount?: number };
};
// The model is passed in, so tests can replay saved answers with no key and no network.
export type CallModel = (request: object) => Promise<ModelResponse>;

export type StopReason = "answered" | "turn_cap" | "dollar_cap" | "bad_response" | "api_error";

export type TraceCall = {
  turn: number;
  inputTokens: number;
  outputTokens: number;
  costUsd: number;
  ms: number;
  finishReason: string;
  toolCalls: { name: string; args: Record<string, unknown> }[];
};

export type Result = {
  stopReason: StopReason;
  answer: string;
  totalCostUsd: number;
  calls: TraceCall[];
};

export async function runWorker(
  task: string,
  callModel: CallModel,
  limits: { maxTurns?: number; maxUsd?: number } = {},
): Promise<Result> {
  const { maxTurns = MAX_TURNS, maxUsd = MAX_USD } = limits;
  // The model remembers nothing between calls, so we send the whole history each time.
  const contents: Content[] = [{ role: "user", parts: [{ text: task }] }];
  const calls: TraceCall[] = [];
  let spent = 0;
  const stop = (stopReason: StopReason, answer = ""): Result => ({ stopReason, answer, totalCostUsd: spent, calls });

  for (let turn = 1; turn <= maxTurns; turn++) {
    // Dollar cap: checked before paying, not after.
    if (spent + RESERVE_USD > maxUsd) return stop("dollar_cap");

    const started = Date.now();
    let response: ModelResponse;
    try {
      response = await callModel({
        contents,
        tools: [{ functionDeclarations: [lookupCategoriesDeclaration] }],
        generationConfig: { maxOutputTokens: MAX_OUTPUT_TOKENS },
      });
    } catch (error) {
      return stop("api_error", String(error));
    }

    const candidate = response.candidates?.[0];
    const parts = candidate?.content?.parts ?? [];
    const toolRequests = parts.flatMap((part) => (part.functionCall ? [part.functionCall] : []));

    // Trace: what this call used, cost and asked for.
    const usage = response.usageMetadata ?? {};
    const inputTokens = usage.promptTokenCount ?? 0;
    const outputTokens = (usage.candidatesTokenCount ?? 0) + (usage.thoughtsTokenCount ?? 0); // thinking is billed too
    const costUsd = (inputTokens * INPUT_USD_PER_M + outputTokens * OUTPUT_USD_PER_M) / 1e6;
    spent += costUsd;
    calls.push({
      turn,
      inputTokens,
      outputTokens,
      costUsd,
      ms: Date.now() - started,
      finishReason: candidate?.finishReason ?? "NONE",
      toolCalls: toolRequests.map(({ name, args = {} }) => ({ name, args })),
    });

    // A cut-off or blocked reply is not an answer.
    if (!candidate?.content || candidate.finishReason !== "STOP") return stop("bad_response");

    // No tool request means the model is done. Text beside a tool request is not the answer.
    if (toolRequests.length === 0) {
      const answer = parts.filter((p) => !p.thought).map((p) => p.text ?? "").join("");
      return answer ? stop("answered", answer) : stop("bad_response");
    }

    // Send the model's own turn back unchanged (Gemini checks its thoughtSignature), then the results.
    contents.push(candidate.content);
    contents.push({
      role: "user",
      parts: toolRequests.map(({ id, name, args = {} }) => ({
        functionResponse: {
          id,
          name,
          response: name === "lookupCategories" ? lookupCategories(args) : { error: `Unknown tool "${name}"` },
        },
      })),
    });
  }
  return stop("turn_cap");
}
