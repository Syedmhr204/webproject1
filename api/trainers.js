const { databaseRequest } = require('../lib/server/supabase');
const { sendJson, methodNotAllowed, handleError } = require('../lib/server/http');

module.exports = async function trainers(req, res) {
    if (req.method !== 'GET') return methodNotAllowed(res, ['GET']);
    try {
        const query = new URLSearchParams({
            select: 'id,full_name,specializations,location,bio,image_url,session_price',
            active: 'eq.true',
            order: 'full_name.asc'
        });
        const trainers = await databaseRequest('trainers', query);
        sendJson(res, 200, { trainers });
    } catch (error) {
        handleError(res, error);
    }
};
