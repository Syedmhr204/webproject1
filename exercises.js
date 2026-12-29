const EXERCISES = [
    { name: 'Bodyweight Squat', category: 'Legs', difficulty: 'Beginner', equipment: 'None', instructions: 'Stand with feet shoulder-width apart. Push your hips back, bend your knees, and lower until your thighs are near parallel. Keep your chest lifted, then press through your feet to stand.' },
    { name: 'Reverse Lunge', category: 'Legs', difficulty: 'Beginner', equipment: 'None', instructions: 'Stand tall and step one foot back. Lower both knees with your front knee above your ankle. Push through the front foot to return to standing; repeat on the other side.' },
    { name: 'Glute Bridge', category: 'Legs', difficulty: 'Beginner', equipment: 'Mat', instructions: 'Lie on your back with knees bent and feet flat. Brace your midsection and squeeze your glutes to lift your hips. Pause briefly, then lower with control.' },
    { name: 'Push-up', category: 'Chest', difficulty: 'Intermediate', equipment: 'None', instructions: 'Start in a high plank with hands just wider than your shoulders. Keep your body in a straight line as you lower your chest, then press back up. Use an elevated surface to make it easier.' },
    { name: 'Dumbbell Row', category: 'Back', difficulty: 'Beginner', equipment: 'Dumbbells', instructions: 'Support one hand on a bench and hinge forward with a flat back. Pull the dumbbell toward your hip while keeping your elbow close, then lower slowly.' },
    { name: 'Plank', category: 'Core', difficulty: 'Beginner', equipment: 'Mat', instructions: 'Rest on your forearms and toes with elbows under your shoulders. Keep your body straight and brace your core; stop if your lower back begins to sag.' },
    { name: 'Dead Bug', category: 'Core', difficulty: 'Intermediate', equipment: 'Mat', instructions: 'Lie on your back with arms raised and knees bent. Keep your lower back gently against the floor as you slowly extend the opposite arm and leg, then switch sides.' },
    { name: 'Dumbbell Shoulder Press', category: 'Shoulders', difficulty: 'Intermediate', equipment: 'Dumbbells', instructions: 'Hold dumbbells at shoulder height with wrists stacked over elbows. Brace your core and press overhead without arching your back, then lower with control.' },
    { name: 'Jump Squat', category: 'Full body', difficulty: 'Advanced', equipment: 'None', instructions: 'Perform a controlled squat, then drive through your feet to jump. Land softly with knees aligned over your toes and move directly into the next repetition.' }
];

function loadExercises() {
    const grid = document.getElementById('exercises-grid');
    const categories = document.getElementById('exercise-categories');
    const difficulties = document.getElementById('exercise-difficulties');
    if (!grid || !categories || !difficulties || grid.dataset.initialized) return;
    grid.dataset.initialized = 'true';

    let activeCategory = 'All';
    let activeDifficulty = 'All';
    const categoryOptions = ['All', ...new Set(EXERCISES.map(exercise => exercise.category))];
    const difficultyOptions = ['All', 'Beginner', 'Intermediate', 'Advanced'];

    function renderFilters(container, options, selected, onSelect) {
        container.replaceChildren(...options.map(option => {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = `category-btn${option === selected ? ' active' : ''}`;
            button.textContent = option;
            button.setAttribute('aria-pressed', String(option === selected));
            button.addEventListener('click', () => onSelect(option));
            return button;
        }));
    }

    function render() {
        const filtered = EXERCISES.filter(exercise =>
            (activeCategory === 'All' || exercise.category === activeCategory) &&
            (activeDifficulty === 'All' || exercise.difficulty === activeDifficulty)
        );
        if (filtered.length === 0) {
            grid.textContent = 'No exercises match these filters.';
            return;
        }

        grid.replaceChildren(...filtered.map(exercise => {
            const card = document.createElement('article');
            card.className = 'exercise-card';
            const title = document.createElement('h3');
            title.textContent = exercise.name;
            const details = document.createElement('p');
            details.textContent = `${exercise.category} · ${exercise.difficulty} · Equipment: ${exercise.equipment}`;
            const instructions = document.createElement('p');
            instructions.textContent = exercise.instructions;
            card.append(title, details, instructions);
            return card;
        }));
    }

    function updateCategory(value) {
        activeCategory = value;
        renderFilters(categories, categoryOptions, activeCategory, updateCategory);
        render();
    }

    function updateDifficulty(value) {
        activeDifficulty = value;
        renderFilters(difficulties, difficultyOptions, activeDifficulty, updateDifficulty);
        render();
    }

    renderFilters(categories, categoryOptions, activeCategory, updateCategory);
    renderFilters(difficulties, difficultyOptions, activeDifficulty, updateDifficulty);
    render();
}

document.addEventListener('DOMContentLoaded', loadExercises);
