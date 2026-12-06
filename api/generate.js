export default async function handler(req, res) {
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

  try {
    const {
      prompt,
      imageBase64,
      duration,
      video_id
    } = req.body || {};

    const model = "agnes-video-2.5-flash";

    // Check video status
    if (video_id) {
      const url =
        "https://apihub.agnes-ai.com/agnesapi?video_id=" +
        encodeURIComponent(video_id) +
        "&model_name=" +
        encodeURIComponent(model);

      const result = await fetch(url, {
        headers: {
          Authorization: `Bearer ${apiKey}`
        }
      });

      const data = await result.json();
      return res.status(result.status).json(data);
    }

    // Start a new video
    if (!prompt || !prompt.trim()) {
      return res.status(400).json({
        error: "Video prompt likhiye."
      });
    }

    const seconds = Math.min(
      12,
      Math.max(4, Number(duration) || 5)
    );

    const body = {
      model,
      prompt: prompt.trim(),
      mode: imageBase64 ? "img2video" : "text",
      seconds,
      size: "720P",
      aspect_ratio: "9:16"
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
