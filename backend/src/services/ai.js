const Anthropic = require('@anthropic-ai/sdk');

let client;
function getClient() {
  if (!client) {
    client = new Anthropic({ apiKey: process.env.LLM_API_KEY });
  }
  return client;
}

async function generateNoteInsights(title, content) {
  if (!content || content.trim().length < 10) {
    return {
      summary: 'Note is too short to summarize.',
      action_items: [],
      suggested_title: title || 'Untitled Note',
      tokens_used: 0
    };
  }

  const anthropic = getClient();
  const prompt = `Analyze the following note and respond ONLY with valid JSON (no markdown, no code blocks):

Title: ${title || 'Untitled'}
Content: ${content.substring(0, 3000)}

Return this exact JSON structure:
{
  "summary": "2-3 sentence summary of the note",
  "action_items": ["action 1", "action 2"],
  "suggested_title": "A concise, descriptive title"
}`;

  const response = await anthropic.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 600,
    messages: [{ role: 'user', content: prompt }]
  });

  const text = response.content[0].text.trim();
  const parsed = JSON.parse(text);
  return {
    summary: parsed.summary || '',
    action_items: Array.isArray(parsed.action_items) ? parsed.action_items : [],
    suggested_title: parsed.suggested_title || title || 'Untitled Note',
    tokens_used: response.usage?.input_tokens + response.usage?.output_tokens || 0
  };
}

module.exports = { generateNoteInsights };
