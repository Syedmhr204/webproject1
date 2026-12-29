function parseBody(req) {
    if (req.body && typeof req.body === 'object') return req.body;
    if (typeof req.body === 'string') {
        try {
            return JSON.parse(req.body);
        } catch {
            return null;
        }
    }
    return null;
}

function sendJson(res, status, body) {
    res.status(status).json(body);
}

function methodNotAllowed(res, allowed) {
    res.setHeader('Allow', allowed.join(', '));
    sendJson(res, 405, { error: 'Method not allowed' });
}

function handleError(res, error) {
    const status = Number.isInteger(error?.status) ? error.status : 500;
    if (status >= 500) console.error('API request failed:', error?.message || 'Unknown error');
    sendJson(res, status, {
        error: status === 503
            ? error.message
            : status >= 500 ? 'The request could not be completed' : error.message
    });
}

module.exports = { parseBody, sendJson, methodNotAllowed, handleError };
