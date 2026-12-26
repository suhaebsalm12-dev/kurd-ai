export async function onRequestPost(context) {
  try {
    const { request, env } = context;
    const body = await request.json();
    const message = body?.message || body?.prompt || "";

    if (!message) {
      return Response.json({ error: "پەیام بەتاڵە" }, { status: 400 });
    }

    if (!env.GEMINI_API_KEY) {
      return Response.json(
        { error: "GEMINI_API_KEY لە Cloudflare دانەنراوە" },
        { status: 500 }
      );
    }

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${env.GEMINI_API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: message }] }]
        })
      }
    );

    const data = await res.json();
    const reply =
      data?.candidates?.[0]?.content?.parts?.[0]?.text ||
      "وەڵام نەهاتەوە.";

    return Response.json({ reply });
  } catch (err) {
    return Response.json(
      { error: "هەڵە لە سێرڤەر ڕوویدا", details: String(err) },
      { status: 500 }
    );
  }
}
