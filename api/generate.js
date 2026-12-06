export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "POST method required" });
  }

  return res.status(501).json({
    error: "AI video API abhi connect nahi hui hai. Pehle free provider connect karna hoga."
  });
}
