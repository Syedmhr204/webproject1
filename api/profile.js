const { databaseRequest } = require('../lib/server/supabase');
const { parseBody, sendJson, methodNotAllowed, handleError } = require('../lib/server/http');
const { getSession } = require('../lib/server/session');

const PROFILE_FIELDS = [
    'full_name', 'phone_number', 'address', 'age', 'gender', 'height_cm',
    'weight_kg', 'activity_level', 'fitness_goal', 'neck_cm', 'waist_cm', 'hip_cm'
];

module.exports = async function profile(req, res) {
    if (req.method !== 'GET' && req.method !== 'PATCH') {
        return methodNotAllowed(res, ['GET', 'PATCH']);
    }

    try {
        const session = getSession(req);
        if (!session) return sendJson(res, 401, { error: 'Authentication required' });
        const query = new URLSearchParams({
            select: `id,email,${PROFILE_FIELDS.join(',')}`,
            id: `eq.${session.sub}`,
            limit: '1'
        });

        if (req.method === 'GET') {
            const users = await databaseRequest('users', query);
            if (!users[0]) return sendJson(res, 404, { error: 'Profile not found' });
            return sendJson(res, 200, { profile: users[0] });
        }

        const body = parseBody(req);
        if (!body || typeof body !== 'object' || Array.isArray(body)) {
            return sendJson(res, 400, { error: 'A profile object is required' });
        }
        const update = {};
        for (const field of PROFILE_FIELDS) {
            if (body[field] === undefined) continue;
            const value = body[field];
            if (value === null || value === '') {
                update[field] = null;
            } else if (['age', 'height_cm', 'weight_kg', 'activity_level', 'neck_cm', 'waist_cm', 'hip_cm'].includes(field)) {
                const number = Number(value);
                if (!Number.isFinite(number) || number <= 0 || number > 10000 ||
                    (field === 'age' && (!Number.isInteger(number) || number > 120))) {
                    return sendJson(res, 400, { error: `Invalid value for ${field}` });
                }
                update[field] = number;
            } else if (typeof value === 'string' && value.trim().length <= 500) {
                update[field] = value.trim();
            } else {
                return sendJson(res, 400, { error: `Invalid value for ${field}` });
            }
        }
        if (Object.keys(update).length === 0) {
            return sendJson(res, 400, { error: 'No profile fields were provided' });
        }

        const users = await databaseRequest('users', query, {
            method: 'PATCH',
            returnRepresentation: true,
            body: update
        });
        if (!users[0]) return sendJson(res, 404, { error: 'Profile not found' });
        sendJson(res, 200, { profile: users[0] });
    } catch (error) {
        handleError(res, error);
    }
};
