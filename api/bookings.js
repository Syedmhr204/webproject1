const { databaseRequest } = require('../lib/server/supabase');
const { parseBody, sendJson, methodNotAllowed, handleError } = require('../lib/server/http');
const { getSession } = require('../lib/server/session');

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

module.exports = async function bookings(req, res) {
    if (req.method !== 'GET' && req.method !== 'POST') {
        return methodNotAllowed(res, ['GET', 'POST']);
    }

    try {
        const session = getSession(req);
        if (!session) return sendJson(res, 401, { error: 'Authentication required' });

        if (req.method === 'GET') {
            const query = new URLSearchParams({
                select: 'id,session_date,session_time,status,trainers(full_name,session_price)',
                user_id: `eq.${session.sub}`,
                order: 'session_date.desc'
            });
            const results = await databaseRequest('bookings', query);
            return sendJson(res, 200, { bookings: results });
        }

        const body = parseBody(req);
        const trainerId = typeof body?.trainer_id === 'string' ? body.trainer_id : '';
        const sessionDate = typeof body?.session_date === 'string' ? body.session_date : '';
        const sessionTime = typeof body?.session_time === 'string' ? body.session_time : '';
        const date = new Date(`${sessionDate}T00:00:00.000Z`);
        const today = new Date().toISOString().slice(0, 10);
        if (!UUID_PATTERN.test(trainerId) || !/^\d{4}-\d{2}-\d{2}$/.test(sessionDate) ||
            Number.isNaN(date.valueOf()) || date.toISOString().slice(0, 10) !== sessionDate ||
            sessionDate < today || !/^([01]\d|2[0-3]):[0-5]\d$/.test(sessionTime)) {
            return sendJson(res, 400, { error: 'Choose a valid trainer, future date, and session time' });
        }

        const query = new URLSearchParams({
            select: 'id',
            trainer_id: `eq.${trainerId}`,
            active: 'eq.true',
            limit: '1'
        });
        const trainers = await databaseRequest('trainers', query);
        if (!trainers[0]) return sendJson(res, 404, { error: 'Trainer is not available' });

        const inserted = await databaseRequest('bookings', 'select=id,session_date,session_time,status', {
            method: 'POST',
            returnRepresentation: true,
            body: [{
                user_id: session.sub,
                trainer_id: trainerId,
                session_date: sessionDate,
                session_time: sessionTime,
                status: 'pending'
            }]
        });
        sendJson(res, 201, { booking: inserted[0] });
    } catch (error) {
        handleError(res, error);
    }
};
