const allowedShapes = new Set(['saddle', 'wave', 'cone', 'torus']);

const schema = {
  type: 'object', additionalProperties: false,
  properties: {
    shape: { type: ['string', 'null'], enum: ['saddle', 'wave', 'cone', 'torus', null] },
    a: { type: ['number', 'null'], minimum: 0.5, maximum: 5 },
    b: { type: ['number', 'null'], minimum: 0.5, maximum: 5 },
    explanation: { type: 'string' }, nextQuestion: { type: 'string' }
  },
  required: ['shape', 'a', 'b', 'explanation', 'nextQuestion']
};

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed.' });
  if (!process.env.OPENAI_API_KEY) return res.status(503).json({ error: 'Tutor is not configured.' });
  const prompt = typeof req.body?.prompt === 'string' ? req.body.prompt.trim().slice(0, 800) : '';
  if (!prompt) return res.status(400).json({ error: 'A prompt is required.' });
  try {
    const response = await fetch('https://api.openai.com/v1/responses', {
      method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${process.env.OPENAI_API_KEY}` },
      body: JSON.stringify({
        model: 'gpt-5.6-terra',
        input: [
          { role: 'system', content: 'You are Mathi, a warm English mathematics tutor for middle-school students. Interpret the learner request only for these safe 3D objects: saddle, wave, cone, torus. Give a concise English explanation. Never invent unsupported shapes. Keep parameters a and b between 0.5 and 5.' },
          { role: 'user', content: prompt }
        ],
        text: { format: { type: 'json_schema', name: 'mathdimension_scene', strict: true, schema } }
      })
    });
    if (!response.ok) throw new Error(`OpenAI returned ${response.status}`);
    const result = JSON.parse((await response.json()).output_text);
    if (result.shape !== null && !allowedShapes.has(result.shape)) result.shape = null;
    return res.status(200).json(result);
  } catch (error) {
    console.error('Tutor request failed', error);
    return res.status(502).json({ error: 'The tutor could not answer right now.' });
  }
}
