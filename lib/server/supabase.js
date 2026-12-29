function databaseConfig() {
    const url = process.env.SUPABASE_URL?.replace(/\/+$/, '');
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !key) {
        const error = new Error('Database is not configured. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in Vercel.');
        error.status = 503;
        throw error;
    }
    return { url, key };
}

async function databaseRequest(table, query, options = {}) {
    const { url, key } = databaseConfig();
    const response = await fetch(`${url}/rest/v1/${table}?${query}`, {
        method: options.method || 'GET',
        headers: {
            apikey: key,
            Authorization: `Bearer ${key}`,
            'Content-Type': 'application/json',
            ...(options.returnRepresentation ? { Prefer: 'return=representation' } : {})
        },
        ...(options.body === undefined ? {} : { body: JSON.stringify(options.body) })
    });

    if (!response.ok) {
        const error = new Error('Database request failed');
        error.status = response.status === 409 ? 409 : 500;
        throw error;
    }
    if (response.status === 204) return [];
    return response.json();
}

module.exports = { databaseRequest };
