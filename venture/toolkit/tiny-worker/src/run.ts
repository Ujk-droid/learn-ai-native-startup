// The one real run: calls Gemini, writes trace.json, and saves the model's answers for the tests.
import { writeFileSync } from "node:fs";
import { MODEL, runWorker, type ModelResponse } from "./loop.ts";

process.loadEnvFile(".env"); // the key stays in this git-ignored file
const key = process.env.GEMINI_API_KEY;
if (!key) throw new Error("GEMINI_API_KEY is missing from .env");

const task =
  "You are a bookkeeping assistant for the business 'sunrise-bakery'. " +
  "Suggest a category for the bank line 'METRO FLOUR SUPPLY 4,250.00 DR' and say why. " +
  "Use only a category that the business has.";

const recorded: ModelResponse[] = [];
const result = await runWorker(task, async (request) => {
  const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
    method: "POST",
    headers: { "content-type": "application/json", "x-goog-api-key": key },
    body: JSON.stringify(request),
    signal: AbortSignal.timeout(60_000),
  });
  if (!response.ok) throw new Error(`Gemini ${response.status}: ${await response.text()}`);
  const data = (await response.json()) as ModelResponse;
  recorded.push(data);
  return data;
});

writeFileSync("trace.json", JSON.stringify({ model: MODEL, task, ...result }, null, 2));
// Only a successful run replaces the fixture.
if (result.stopReason === "answered") {
  writeFileSync("test/fixtures/recorded.json", JSON.stringify(recorded, null, 2));
}
console.log(result);
