const { randomBytes, scrypt: scryptCallback } = require('node:crypto');
const { promisify } = require('node:util');
const { databaseRequest } = require('../../lib/server/supabase');
const { parseBody, sendJson, methodNotAllowed, handleError } = require('../../lib/server/http');
const { setSessionCookie, ensureSessionConfiguration } = require('../../lib/server/session');

const scrypt = promisify(scryptCallback);

module.exports = async function register(req, res) {
    if (req.method !== 'POST') return methodNotAllowed(res, ['POST']);

    try {
        ensureSessionConfiguration();
        const body = parseBody(req);
        const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
        const password = typeof body?.password === 'string' ? body.password : '';
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 8 || password.length > 200) {
            return sendJson(res, 400, { error: 'Enter a valid email and a password of at least 8 characters' });
        }

        const salt = randomBytes(16);
        const passwordHash = await scrypt(password, salt, 64);
        const users = await databaseRequest('users', 'select=id,email', {
            method: 'POST',
            returnRepresentation: true,
            body: [{
                email,
                password_hash: `${salt.toString('base64url')}.${passwordHash.toString('base64url')}`,
                role: 'customer'
            }]
        });
        const user = users[0];
        setSessionCookie(res, user);
        sendJson(res, 201, { user: { id: user.id, email: user.email } });
    } catch (error) {
        if (error.status === 409) {
            return sendJson(res, 409, { error: 'An account with that email already exists' });
        }
        handleError(res, error);
    }
};
