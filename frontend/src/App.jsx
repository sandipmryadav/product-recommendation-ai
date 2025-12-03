import { useState } from "react";
import axios from "axios";

function App() {
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState("");
  const [error, setError] = useState("");

  const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setResult("");

    if (!prompt.trim()) {
      setError("Please enter a prompt.");
      return;
    }

    try {
      setLoading(true);

      const response = await axios.post(
        `${API_BASE_URL}/api/recommend`,
        { prompt },
        {
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      if (response.data?.success) {
        setResult(response.data.output || "No response content.");
      } else {
        setError(
          response.data?.error || "Something went wrong. Try again later."
        );
      }
    } catch (err) {
      console.error(err);

      // Handle common OpenAI / backend errors more clearly
      if (err.response?.status === 429) {
        setError(
          "API quota exceeded. Your backend has no free credits / balance."
        );
      } else if (err.response?.data?.details) {
        setError(err.response.data.details);
      } else {
        setError("Failed to fetch recommendations. Check backend & console.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app">
      <div className="card">
        <h1>Product AI Recommender</h1>
        <p className="subtitle">
          Describe what you want, and the AI will recommend products.
        </p>

        <form onSubmit={handleSubmit} className="form">
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Example: Suggest 3 budget smartphones under 15000 INR with pros and cons."
            rows={4}
          />

          <button type="submit" disabled={loading}>
            {loading ? "Thinking..." : "Get Recommendations"}
          </button>
        </form>

        {error && <div className="error">⚠ {error}</div>}

        {result && (
          <div className="result">
            <h2>Recommendations</h2>
            <pre>{result}</pre>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
