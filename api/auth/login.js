const { scrypt: scryptCallback, timingSafeEqual } = require('node:crypto');
const { promisify } = require('node:util');
const { databaseRequest } = require('../../lib/server/supabase');
const { parseBody, sendJson, methodNotAllowed, handleError } = require('../../lib/server/http');
const { setSessionCookie, ensureSessionConfiguration } = require('../../lib/server/session');

const scrypt = promisify(scryptCallback);

module.exports = async function login(req, res) {
    if (req.method !== 'POST') return methodNotAllowed(res, ['POST']);

    try {
        ensureSessionConfiguration();
        const body = parseBody(req);
        const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
        const password = typeof body?.password === 'string' ? body.password : '';
        if (!email || !password || password.length > 200) {
            return sendJson(res, 400, { error: 'Enter a valid email and password' });
        }

        const query = new URLSearchParams({
            select: 'id,email,password_hash',
            email: `eq.${email}`,
            limit: '1'
        });
        const users = await databaseRequest('users', query);
        const user = users[0];
        const [saltText, hashText] = user?.password_hash?.split('.') || [];
        if (!saltText || !hashText) return sendJson(res, 401, { error: 'Invalid email or password' });

        const salt = Buffer.from(saltText, 'base64url');
        const savedHash = Buffer.from(hashText, 'base64url');
        const candidateHash = await scrypt(password, salt, savedHash.length);
        if (candidateHash.length !== savedHash.length || !timingSafeEqual(candidateHash, savedHash)) {
            return sendJson(res, 401, { error: 'Invalid email or password' });
        }

        setSessionCookie(res, user);
        sendJson(res, 200, { user: { id: user.id, email: user.email } });
    } catch (error) {
        handleError(res, error);
    }
};
