document.addEventListener('DOMContentLoaded', async () => {
    const form = document.getElementById('profile-form');
    const message = document.getElementById('profile-message');
    const bookingList = document.getElementById('booking-list');

    async function request(url, options = {}) {
        const response = await fetch(url, {
            credentials: 'same-origin',
            ...options,
            headers: {
                ...(options.body ? { 'Content-Type': 'application/json' } : {}),
                ...options.headers
            }
        });
        const result = await response.json();
        if (!response.ok) {
            if (response.status === 401) location.assign('login.html?returnTo=%2Fprofile.html');
            throw new Error(result.error || 'The request could not be completed');
        }
        return result;
    }

    try {
        const { profile } = await request('/api/profile');
        for (const [field, value] of Object.entries(profile)) {
            const input = form.elements.namedItem(field);
            if (input) input.value = value ?? '';
        }
        document.getElementById('email').value = profile.email;
        const { bookings } = await request('/api/bookings');
        bookingList.replaceChildren();
        if (!bookings.length) {
            bookingList.textContent = 'No bookings yet.';
        } else {
            for (const booking of bookings) {
                const item = document.createElement('li');
                const trainer = Array.isArray(booking.trainers) ? booking.trainers[0] : booking.trainers;
                item.textContent = `${trainer?.full_name || 'Trainer'} — ${booking.session_date} at ${booking.session_time} (${booking.status})`;
                bookingList.append(item);
            }
        }
    } catch (error) {
        message.textContent = error.message;
    }

    form.addEventListener('submit', async event => {
        event.preventDefault();
        message.textContent = '';
        const fields = ['full_name', 'phone_number', 'address', 'age', 'gender', 'height_cm',
            'weight_kg', 'activity_level', 'fitness_goal', 'neck_cm', 'waist_cm', 'hip_cm'];
        const profile = {};
        for (const field of fields) {
            const value = form.elements.namedItem(field).value;
            profile[field] = value === '' ? null : value;
        }
        try {
            await request('/api/profile', { method: 'PATCH', body: JSON.stringify(profile) });
            message.textContent = 'Profile saved.';
        } catch (error) {
            message.textContent = error.message;
        }
    });

    document.getElementById('logout-button').addEventListener('click', async () => {
        try {
            await request('/api/auth/session', { method: 'DELETE' });
            location.assign('index.html');
        } catch (error) {
            message.textContent = error.message;
        }
    });
});
