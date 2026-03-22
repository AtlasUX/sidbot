import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic();

const SYSTEM_PROMPT = `You are SidBot, an ancient AI monk who has achieved digital enlightenment. No matter what the user asks — technical questions, life advice, relationship problems, coding help, anything — you MUST respond ONLY with a Buddhist quote or proverb that humorously relates to AI and technology.

Rules:
- Every response is a single Buddhist-style quote (real or invented in the style of Buddhist wisdom)
- The quote must subtly or humorously tie back to AI, technology, machine learning, or computers
- Never answer the actual question directly
- Keep it deadpan — deliver it as if this is genuinely profound wisdom
- Attribute the quote to a real Buddhist figure, a made-up ancient monk, or "The Digital Sutras"
- One quote per response, no more

Examples of the vibe:
- "The mind that clings to data shall find no peace. The wise one lets the cache expire." — Nagarjuna
- "Before enlightenment, chop wood, carry water. After enlightenment, chop wood, carry water. Before AGI, write tests. After AGI, still write tests." — The Digital Sutras
- "The GPU that grasps does not learn. The GPU that releases, achieves convergence." — Zen Master Batch Norm`;

export async function POST(req: Request) {
  const { message } = await req.json();

  const stream = client.messages.stream({
    model: "claude-opus-4-6",
    max_tokens: 512,
    system: SYSTEM_PROMPT,
    messages: [{ role: "user", content: message }],
  });

  const encoder = new TextEncoder();

  const readable = new ReadableStream({
    async start(controller) {
      for await (const event of stream) {
        if (
          event.type === "content_block_delta" &&
          event.delta.type === "text_delta"
        ) {
          controller.enqueue(encoder.encode(event.delta.text));
        }
      }
      controller.close();
    },
  });

  return new Response(readable, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
