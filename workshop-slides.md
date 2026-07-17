# building a research agent w/ exa

*or: let's build a knock-off exa websets*

**How to make a research agent before the end of 1h30m** — Netflix, September 12

- slides: http://bit.ly/4tB6u9k
- repo: `<insert link here>`

---

## building a [websets] research agent w/ exa

- This is a **demo-driven** workshop, **most of the code is in github**.
- **If you want to run alongside, read the README.md**
  - BYOK: `OPENAI_API_KEY` and `EXA_API_KEY`
  - https://dashboard.exa.ai/ to sign up and redeem
  - `EXA_AI_ENGINEER_WORKSHOP` for $100 in Exa credits :P
- slides: http://bit.ly/4tB6u9k
- repo: `<insert link here>`

---

## ~whoami

- **Exa is building perfect search for AI** — what does that mean?
  - In a few years, the **main users for search will be LLMs**.
  - Coding agents need reliable search over Github.
  - Finance agents need reliable search over SEC filings, etc.
- Agents in the future will need a **reliable search primitive**, and we think Exa is the best.

- I'm **Conrad**, I mostly hack on **Exa Websets** at **Exa**.
  - Make a search, get LLMs to grade the results.
  - If you peek under the hood, it's **all agents running around**.
  - From SG 🇸🇬, currently based in SF but back home for AI Engineer :P
  - conrad@exa.ai / conradsoon@gmail.com

---

## demo + what to expect?

- https://websets.exa.ai/websets/01krkhc4h4mk3j6m7rnv59932q
- Research agent, obviously. But **probably not in the form factor you're expecting!**
- Some thoughts about how we architect our agents.
- **checkpoint-01** — baby's first web search agent
- **checkpoint-02** — can we think of better UX for agents?
- **checkpoint-03** — what does a toy agent-driven product look like?

---

## ai engineer's hello world

- **Chatbot**
  - Do you know how to call the OpenAI compatible API + vibecode out a frontend?
- **RAG Agent**
  - Do you know how to use toolcalls to search over a corpus?
- 🌟 **Research Agent** (or really just a RAG agent)
  - Do you know how to **use toolcalls and structured outputs?**
- 🌟 **Multi-agent (Webset)**
  - Do you know how to **reliably persist state** and coordinate agents?

---

## what is an agent, actually?

- **prompt + tools + schemas**
- **structure of our prompts**
- **SYSTEM PROMPT**
  - **ROLE**: what is the agent trying to do? guidelines?
  - **TOOLS AVAILABLE**: what can it use?
  - **EXAMPLES**: guiding examples to align behavior.
  - **OUTPUT FORMAT**: `answer_tool({ rows })`
- **HUMAN MESSAGE**
  - **SPECIFIC USER INPUT**: the things that change from agent run to agent run

### example system prompt

```
## GUIDANCE

You are a company research agent that writes a compact prospectus.

Given one company or product, search the web with Exa and produce a sourced company prospectus.

Rules:
- Search before answering.
- Do not grade the company.
- Do not prospect for multiple companies.
- Return exactly one prospectus object.
- Use highlights as evidence.
- Every product, core technology, user/customer segment, and news article must include citations.
- Use null when a field is not supported by evidence.
- Do not invent facts.
- Keep thinking_tool notes concise, public, and user-facing.

## TOOLS AVAILABLE

- thinking_tool({ thought }): emit a short public progress note for the UI trace.
- search_tool({ query, reason }): search Exa and return compact highlighted web evidence.
- answer_tool({ prospectus }): commit the final structured company prospectus.

## EXAMPLES

Good cited item:
{
  "name": "Example API",
  "description": "A developer API for searching and retrieving web content.",
  "url": "https://example.com/docs",
  "citations": [
    {
      "url": "https://example.com/docs",
      "title": "Example API Docs",
      "quote": "Short quote or highlight fragment supporting the claim."
    }
  ]
}

Good citation behavior:
- Cite the source that supports the exact claim.
- Prefer short quotes copied from returned highlights.
- Use null for unsupported optional fields.
- Do not cite a URL that did not appear in the observed search results.

## OUTPUT CONTRACT

Finish only by calling answer_tool({ prospectus }).
The app validates this object with Zod, then renders the prospectus and citations.
```

---

## checkpoint-01: live demo, building an agent

`<insert video here>`

---

## checkpoint-02: better UX for a research agent

`<insert video here>`

---

## checkpoint-03: mini-websets

`<insert video here>`

---

## in summary + requisite hiring slide

- Exa is a **good agent primitive for web search**.
  - Use our **highlights** for token-efficient contents!
- Strive to think of a **better UI than chat/blob-of-text!**

- Exa is **hiring** in Singapore, SF and Zurich!
  - This workshop is mainly directed towards the product engineers, but Exa has lots of fun systems problems as well.
  - We build our own crawlers, vector databases, embedding models, and more!

---

## any questions?

- feel free to reach out: conrad@exa.ai / conradsoon@gmail.com
- https://www.linkedin.com/in/conradsoon/
- Exa has a booth — come by to chat with us tomorrow (and get some merch)

slides: http://bit.ly/4tB6u9k