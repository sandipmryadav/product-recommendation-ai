// backend/src/controllers/recommendController.js

export const getRecommendations = async (req, res) => {
  try {
    const { prompt } = req.body || {};

    if (!prompt) {
      return res
        .status(400)
        .json({ success: false, error: "Prompt is required" });
    }

    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return res.status(500).json({
        success: false,
        error: "GEMINI_API_KEY is missing in backend .env",
      });
    }

    const url =
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=" +
      apiKey;

    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [{ text: prompt }],
          },
        ],
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      console.error("Gemini API error:", data);
      return res.status(response.status).json({
        success: false,
        error:
          data.error?.message ||
          "Gemini API error. Check model name / key / quota.",
      });
    }

    const text =
      data.candidates?.[0]?.content?.parts
        ?.map((p) => p.text || "")
        .join("") || "";

    return res.status(200).json({
      success: true,
      output: text || "No response text from Gemini.",
    });
  } catch (error) {
    console.error("Gemini controller error:", error);
    return res.status(500).json({
      success: false,
      error: "Failed to generate recommendations",
      details: error.message,
    });
  }
};
