import fetch from "node-fetch";

export default async function handler(req, res) {
  try {
    const { claimData, imageBase64 } = req.body;

    const prompt = `
You are an insurance claim evaluation AI.
Analyze the following claim:

Policy Status: ${claimData.policyStatus}
Incident Type: ${claimData.incidentType}
Provider: ${claimData.provider}
Incident Date: ${claimData.incidentDate}
Location: ${claimData.location}

Analyze the uploaded image for damage. Decide:
Accepted / Not Eligible / High Rejection Risk.

Return JSON ONLY in this format:
{
  "status": "Accepted | Not Eligible | High Rejection Risk",
  "reason": "Short explanation",
  "confidence": "Low | Medium | High",
  "nextSteps": ["step1", "step2"]
}
`;

    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${process.env.OPENAI_KEY}`
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [{ role: "user", content: prompt }],
        max_tokens: 800
      })
    });

    const data = await response.json();

    let result;
    try {
      result = JSON.parse(data.choices[0].message.content);
    } catch {
      result = {
        status: "Error",
        reason: "AI failed to parse response",
        confidence: "Low",
        nextSteps: []
      };
    }

    res.status(200).json(result);

  } catch (error) {
    console.error(error);
    res.status(500).json({
      status: "Error",
      reason: "AI evaluation failed",
      confidence: "Low",
      nextSteps: []
    });
  }
}