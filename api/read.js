export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).end();
  const { code, prompt, image } = req.body || {};
  if (!process.env.APP_PASSCODE || code !== process.env.APP_PASSCODE) return res.status(401).end();
  const r = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "x-api-key": process.env.ANTHROPIC_API_KEY,
      "anthropic-version": "2023-06-01",
      "content-type": "application/json",
    },
    body: JSON.stringify({
      model: process.env.MODEL || "claude-sonnet-5-6",
      max_tokens: 2000,
      messages: [{ role: "user", content: [
        { type: "image", source: { type: "base64", media_type: "image/jpeg", data: image } },
        { type: "text", text: prompt },
      ] }],
    }),
  });
  if (!r.ok) return res.status(502).end();
  const out = await r.json();
  const text = (out.content || []).filter((c) => c.type === "text").map((c) => c.text).join("");
  try {
    res.status(200).json({ data: JSON.parse(text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1)) });
  } catch {
    res.status(502).end();
  }
}
