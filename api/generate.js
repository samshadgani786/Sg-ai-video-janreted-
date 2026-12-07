
export default async function handler(req, res) {
    res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }
  if (req.method !== "POST") {
    return res.status(405).json({
      error: "POST method required"
    });
  }

  const apiKey = process.env.AGNES_API_KEY;

  if (!apiKey) {
    return res.status(500).json({
      error: "AGNES_API_KEY Vercel mein set nahi hai."
    });
  }

  const model = "agnes-video-2.5-flash";

  try {
    const {
      prompt,
      imageBase64,
      duration,
      video_id
    } = req.body || {};

    // Check video status
    if (video_id) {
      const url =
        "https://apihub.agnes-ai.com/agnesapi?video_id=" +
        encodeURIComponent(video_id) +
        "&model_name=" +
        encodeURIComponent(model);

      const response = await fetch(url, {
        headers: {
          Authorization: `Bearer ${apiKey}`
        }
      });

      const data = await response.json();

      return res.status(response.status).json(data);
    }

    if (!prompt || !prompt.trim()) {
      return res.status(400).json({
        error: "Video prompt likhiye."
      });
    }

    const seconds = String(
      Math.min(12, Math.max(4, Number(duration) || 6))
    );

    const body = {
      model,
      prompt: prompt.trim(),
      mode: imageBase64 ? "keyframe" : "text",
      seconds,
      size: "720P",
      aspect_ratio: "9:16",
      n: 1
    };

    if (imageBase64) {
      body.first_frame = imageBase64;
    }

    const response = await fetch(
      "https://apihub.agnes-ai.com/v1/videos",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify(body)
      }
    );

    const data = await response.json();

    return res.status(response.status).json(data);

  } catch (error) {
    return res.status(500).json({
      error: error.message || "Video API error"
    });
  }
                        }
