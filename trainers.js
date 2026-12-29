document.addEventListener('DOMContentLoaded', async () => {
    const grid = document.getElementById('trainers-grid');
    const form = document.getElementById('booking-form');
    const message = document.getElementById('booking-message');
    const modal = document.getElementById('booking-modal');

    try {
        const response = await fetch('/api/trainers');
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || 'Could not load trainers');
        if (!result.trainers.length) {
            grid.textContent = 'No trainers have been added yet.';
        } else {
            grid.innerHTML = result.trainers.map(trainer => `
                <article class="trainer-card">
                    ${trainer.image_url ? `<img src="${escapeHtml(trainer.image_url)}" alt="" class="trainer-photo">` : ''}
                    <div class="trainer-info">
                        <h2>${escapeHtml(trainer.full_name)}</h2>
                        <p>${escapeHtml(trainer.specializations || '')}</p>
                        <p>${escapeHtml(trainer.bio || '')}</p>
                        <p>${escapeHtml(trainer.location || '')}</p>
                        <button class="book-btn" type="button" data-trainer-id="${escapeHtml(trainer.id)}">Book a session</button>
                    </div>
                </article>
            `).join('');
        }
    } catch (error) {
        grid.textContent = error.message;
    }

    grid.addEventListener('click', event => {
        const button = event.target.closest('[data-trainer-id]');
        if (!button) return;
        form.elements.trainer_id.value = button.dataset.trainerId;
        message.textContent = '';
        modal.hidden = false;
        modal.style.display = 'block';
    });

    modal.querySelector('.close-btn').addEventListener('click', () => {
        modal.hidden = true;
        modal.style.display = 'none';
    });

    form.addEventListener('submit', async event => {
        event.preventDefault();
        message.textContent = '';
        const submit = form.querySelector('button[type="submit"]');
        submit.disabled = true;
        try {
            const response = await fetch('/api/bookings', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    trainer_id: form.elements.trainer_id.value,
                    session_date: form.elements.session_date.value,
                    session_time: form.elements.session_time.value
                })
            });
            const result = await response.json();
            if (response.status === 401) {
                location.assign('login.html?returnTo=%2Ftrainer.html');
                return;
            }
            if (!response.ok) throw new Error(result.error || 'Booking could not be saved');
            message.textContent = 'Booking requested. See your profile for its status.';
            form.reset();
            modal.hidden = true;
            modal.style.display = 'none';
        } catch (error) {
            message.textContent = error.message;
        } finally {
            submit.disabled = false;
        }
    });
});

function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[character]);
}
