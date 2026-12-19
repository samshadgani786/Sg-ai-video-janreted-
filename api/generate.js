
export const config = {
  api: {
    bodyParser: {
      sizeLimit: "10mb"
    }
  }
};

export default async function handler(req, res) {
    res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }
  if (req.method !== "POST") {
    return res.status(405).json({
      error: "POST required"
    });
  }

  try {
    const server = process.env.KAGGLE_SERVER_URL;

    if (!server) {
      return res.status(500).json({
        error: "KAGGLE_SERVER_URL missing"
      });
    }

    const { imageBase64 } = req.body || {};

    if (!imageBase64) {
      return res.status(400).json({
        error: "Photo missing"
      });
    }

    const cleanImage = imageBase64.replace(
      /^data:image\/\w+;base64,/,
      ""
    );

    const buffer = Buffer.from(cleanImage, "base64");

    const form = new FormData();

    form.append(
      "image",
      new Blob([buffer], { type: "image/jpeg" }),
      "photo.jpg"
    );

    const response = await fetch(
      server.replace(/\/+$/, "") + "/generate",
      {
        method: "POST",
        body: form
      }
    );

    const type = response.headers.get("content-type") || "";

    if (!response.ok) {
      return res.status(response.status).json({
        error: await response.text()
      });
    }

    const video = Buffer.from(
      await response.arrayBuffer()
    );

    res.setHeader("Content-Type", type || "video/mp4");
    res.setHeader(
      "Content-Disposition",
      'attachment; filename="SGROX_video.mp4"'
    );

    return res.status(200).send(video);

  } catch (error) {
    return res.status(500).json({
      error: error.message
    });
  }
}
