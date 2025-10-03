import express from "express";
import fetch from "node-fetch";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(express.json());

const OPENAI_KEY = process.env.OPENAI_API_KEY;
const TELEGRAM_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const TELEGRAM_API = `https://api.telegram.org/bot${TELEGRAM_TOKEN}`;

// مسیر وبهوک
app.post("/webhook", async (req, res) => {
  try {
    const update = req.body;
    if (!update?.message?.text) return res.sendStatus(200);

    const chatId = update.message.chat.id;
    const userText = update.message.text;

    // درخواست به OpenAI
    const aiResp = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${OPENAI_KEY}`
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [{ role: "user", content: userText }],
        max_tokens: 500
      })
    });

    const data = await aiResp.json();
    const reply = data?.choices?.[0]?.message?.content ?? "پاسخی دریافت نشد.";

    // ارسال جواب به تلگرام
    await fetch(`${TELEGRAM_API}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, text: reply })
    });

    res.sendStatus(200);
  } catch (err) {
    console.error("Error:", err);
    res.sendStatus(500);
  }
});

// Railway پورت را تعیین می‌کند
const port = process.env.PORT || 3000;
app.listen(port, () => console.log("Bot server running on port", port));
