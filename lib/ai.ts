export async function generateWithAI(prompt: string, model = "gpt-5.4-nano") {
  const puter = (window as any).puter;

  if (!puter) {
    throw new Error("Puter not loaded");
  }

  const res = await puter.ai.chat(prompt, { model });

  return (
    res?.message?.content ||
    res?.content ||
    res?.text ||
    JSON.stringify(res)
  );
}