document.addEventListener('DOMContentLoaded', () => {
    const button = document.getElementById('ai-diet-btn');
    const output = document.getElementById('ai-feedback');
    if (!button || !output) return;

    button.addEventListener('click', async () => {
        button.disabled = true;
        output.textContent = 'Getting diet feedback...';
        try {
            const profileResponse = await fetch('/api/profile');
            if (profileResponse.status === 401) {
                location.assign('login.html?returnTo=%2FFood%20Chart.html');
                return;
            }
            const profileResult = await profileResponse.json();
            if (!profileResponse.ok) throw new Error(profileResult.error || 'Could not load your profile');
            const profile = profileResult.profile;
            if (!profile.height_cm || !profile.weight_kg || !profile.age || !profile.gender) {
                throw new Error('Complete your age, gender, height, and weight in your profile first.');
            }

            const heightM = Number(profile.height_cm) / 100;
            const bmi = (Number(profile.weight_kg) / (heightM * heightM)).toFixed(1);
            const protein = Math.round(Number(profile.weight_kg) * 1.2);
            const summary = `BMI: ${bmi}; daily protein estimate: ${protein}g. User is ${profile.age} years old, ${profile.gender}, ${profile.height_cm}cm tall, and weighs ${profile.weight_kg}kg. Provide general diet tips and remind the user to consult a healthcare professional for individual medical advice.`;
            const response = await fetch('/api/diet-feedback', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ summary })
            });
            const result = await response.json();
            if (!response.ok) throw new Error(result.error || 'Could not get diet feedback');
            output.textContent = result.feedback;
        } catch (error) {
            output.textContent = error.message || 'Could not get diet feedback';
        } finally {
            button.disabled = false;
        }
    });
});
