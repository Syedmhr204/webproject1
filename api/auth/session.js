const { getSession, clearSessionCookie } = require('../../lib/server/session');
const { sendJson, methodNotAllowed, handleError } = require('../../lib/server/http');

module.exports = async function session(req, res) {
    if (req.method === 'DELETE') {
        clearSessionCookie(res);
        return sendJson(res, 200, { ok: true });
    }
    if (req.method !== 'GET') return methodNotAllowed(res, ['GET', 'DELETE']);

    try {
        const session = getSession(req);
        if (!session) return sendJson(res, 401, { error: 'Authentication required' });
        sendJson(res, 200, { user: { id: session.sub, email: session.email } });
    } catch (error) {
        handleError(res, error);
    }
};
