const {
    createHmac,
    timingSafeEqual
} = require('node:crypto');

const COOKIE_NAME = 'fitlife_session';
const SESSION_SECONDS = 60 * 60 * 24 * 7;

function sessionSecret() {
    const secret = process.env.SESSION_SECRET;
    if (!secret || secret.length < 32) {
        const error = new Error('Authentication is not configured. Set SESSION_SECRET in Vercel.');
        error.status = 503;
        throw error;
    }
    return secret;
}

function ensureSessionConfiguration() {
    sessionSecret();
}

function signature(value) {
    return createHmac('sha256', sessionSecret()).update(value).digest('base64url');
}

function createSessionToken(user) {
    const payload = Buffer.from(JSON.stringify({
        sub: user.id,
        email: user.email,
        exp: Math.floor(Date.now() / 1000) + SESSION_SECONDS
    })).toString('base64url');
    return `${payload}.${signature(payload)}`;
}

function getSession(req) {
    const cookieHeader = req.headers.cookie || '';
    const token = cookieHeader.split(';').map(value => value.trim())
        .find(value => value.startsWith(`${COOKIE_NAME}=`))
        ?.slice(COOKIE_NAME.length + 1);
    if (!token) return null;

    const [payload, suppliedSignature] = token.split('.');
    if (!payload || !suppliedSignature) return null;
    let expectedSignature;
    try {
        expectedSignature = signature(payload);
    } catch (error) {
        throw error;
    }
    const supplied = Buffer.from(suppliedSignature);
    const expected = Buffer.from(expectedSignature);
    if (supplied.length !== expected.length || !timingSafeEqual(supplied, expected)) return null;

    try {
        const session = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
        if (!session.sub || !session.email || session.exp <= Date.now() / 1000) return null;
        return session;
    } catch {
        return null;
    }
}

function setSessionCookie(res, user) {
    const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
    res.setHeader('Set-Cookie',
        `${COOKIE_NAME}=${createSessionToken(user)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${SESSION_SECONDS}${secure}`);
}

function clearSessionCookie(res) {
    const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
    res.setHeader('Set-Cookie',
        `${COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${secure}`);
}

module.exports = { getSession, setSessionCookie, clearSessionCookie, ensureSessionConfiguration };
