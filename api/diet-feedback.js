const { parseBody, sendJson, methodNotAllowed } = require('../lib/server/http');
const { getSession } = require('../lib/server/session');

module.exports = async function dietFeedback(req, res) {
    if (req.method !== 'POST') return methodNotAllowed(res, ['POST']);
    try {
        if (!getSession(req)) return sendJson(res, 401, { error: 'Authentication required' });
    } catch (error) {
        console.error('Diet feedback authentication failed:', error.message);
        return sendJson(res, 500, { error: 'The request could not be completed' });
    }

    const apiKey = process.env.OPENROUTER_API_KEY;
    if (!apiKey) return sendJson(res, 503, { error: 'Diet feedback is not configured' });

    const body = parseBody(req);
    const summary = typeof body?.summary === 'string' ? body.summary.trim() : '';
    if (!summary || summary.length > 2000) {
        return sendJson(res, 400, { error: 'Provide a summary of 1 to 2000 characters' });
    }

    try {
        const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${apiKey}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                model: 'openai/gpt-3.5-turbo',
                messages: [{ role: 'user', content: summary }]
            })
        });
        if (!response.ok) {
            console.error('Diet feedback provider returned status', response.status);
            return sendJson(res, 502, { error: 'Diet feedback is temporarily unavailable' });
        }
        const result = await response.json();
        const feedback = result.choices?.[0]?.message?.content;
        if (typeof feedback !== 'string' || !feedback.trim()) {
            return sendJson(res, 502, { error: 'Diet feedback returned an invalid response' });
        }
        sendJson(res, 200, { feedback });
    } catch (error) {
        console.error('Diet feedback request failed:', error.message);
        sendJson(res, 502, { error: 'Diet feedback is temporarily unavailable' });
    }
};
