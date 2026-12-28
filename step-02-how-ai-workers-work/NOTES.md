
# Step 2 Notes: How AI Workers Work

**Done when** my worker suggests a category for one made-up bank line in a real run, `trace.json` shows each call's tokens and cost, the tests pass with no key (including the turn cap), and I can explain what it will and won't do on its own.

## What I did

* Built a tiny worker in `venture/toolkit/tiny-worker/` for Ledger Desk: one tool (`lookupCategories`), a loop with a five-turn cap and a five-cent cap, and a trace file. Claude wrote the code; I ran it with OpenCode (model: Big Pickle).
* Used the Gemini free tier (`gemini-3.5-flash-lite`) instead of the Anthropic API, because I had no API credits.
* One real run on `'METRO FLOUR SUPPLY 4,250.00 DR'`: 2 calls, the tool was asked for once, stop reason `answered`, suggestion `"Ingredients (flour, sugar, dairy)"`, cost `$0.00036` at list price.
* Tests: 3 of 3 pass with no key (tool call and answer, turn cap, dollar cap).
* Broke the turn cap (5 to 6): the turn-cap test failed (6 calls, expected 5). Restored it: all 3 passed.

## What my worker will and won't do

* **Will:** read a business's categories and suggest one for a bank line, with a reason.
* **Won't:** change, add or delete anything in the books. It has no tool for that.
* A person should check each suggestion. A qualified bookkeeper confirms any rule a customer relies on.

## The six words (in my own words)

* **Model:** it reads and writes text, including code. It does not run anything itself.
* **Token:** a small piece of text. Tokens are used when the model reads and when it writes, and we pay for them.
* **Tool:** a function that gives the model access to my project, for example to create, read, update or delete data. The model asks for it and my code runs it. My worker's tool only reads.
* **Agent loop:** the model asks for a tool, my code runs it and sends the result back, and this repeats until the model answers or a limit is reached.
* **MCP server:** a tool box that offers tools in a standard way, so different AI apps can use them.
* **AI Worker:** an agent we give a task to, with tools, limits and a person who checks its work.

## Gilsdorf grades and evidence

Graded by OpenCode (Big Pickle), before the six words and reflection were added.

| Round | Clear | Specific | Honest | Evidence |
| --- | ---: | ---: | ---: | --- |
| 1 | 6.0/10 | 3.0/10 | 6.5/10 | Notes had only the "Done when" line: no trace numbers, test results or reflection. |
| 2 | 8.0/10 | 7.5/10 | 8.5/10 | Added files, commands, 3/3 tests, the real trace (2 calls, \$0.00036) and the broken-cap test (6 calls, expected 5). |
| 3 | 8.8/10 | 8.8/10 | 9.4/10 | Kept only observed evidence and labelled what was still missing: six words, practice score, reflection, decision log. |

## Practice questions

## Practice questions

- Practice: 9 of 11
- Missed: 2 (Domain 4, 4.2, re-read Key concepts), 3 (Domain 4, 4.2, re-read Why this technology for a startup: an agent loop)

## What I would do differently

I would check which API key and credits I have before starting, and put the project folder in the right place the first time.

## Reflection

1. **What I learned:** how tools work.
2. **What was hard and how I got past it:** I had a problem with the API key, so I used Gemini.
3. **What I will learn next on my own:** I will read and learn Step 3, "Code You Can Direct".