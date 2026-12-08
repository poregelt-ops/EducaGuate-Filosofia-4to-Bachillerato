const guide = document.querySelector('[data-week]');
if (guide) {
    const fields = [...guide.querySelectorAll('textarea, input')];
    const draftKey = 'egv-filosofia-2027-s' + guide.dataset.week;
    const status = document.querySelector('#storage');
    const feedback = document.querySelector('#practica-feedback');
    const progress = document.querySelector('#progress');
    const quiz = document.querySelector('#ejercicio');

    function updateProgress() {
        const completed = fields.filter(field =>
            field.type === 'checkbox' || field.type === 'radio' ? field.checked : field.value.trim()
        ).length;
        progress.value = completed;
        document.querySelector('#progress-text').textContent = completed + ' de ' + progress.max + ' acciones registradas';
        fields.filter(field => field.tagName === 'TEXTAREA').forEach(field => {
            document.getElementById(field.id + '-print').textContent = field.value;
        });
    }

    function saveDraft() {
        updateProgress();
        try {
            localStorage.setItem(draftKey, JSON.stringify(Object.fromEntries(
                fields.map(field => [field.id, field.type === 'radio' || field.type === 'checkbox' ? field.checked : field.value])
            )));
            status.textContent = 'Borrador guardado en este navegador.';
        } catch {
            status.textContent = 'Este navegador no permite guardar el borrador local.';
        }
    }

    try {
        const draft = JSON.parse(localStorage.getItem(draftKey) || '{}');
        fields.forEach(field => {
            const saved = draft[field.id];
            if (typeof saved === 'boolean') field.checked = saved;
            if (typeof saved === 'string') field.value = saved;
        });
    } catch {
        status.textContent = 'El borrador anterior no se pudo recuperar.';
    }
    updateProgress();
    guide.addEventListener('input', saveDraft);

    document.querySelector('#verificar').addEventListener('click', () => {
        const choice = quiz.querySelector('input:checked');
        if (!choice) {
            feedback.textContent = 'Selecciona una opción antes de verificar.';
            return;
        }
        feedback.textContent = choice.value === quiz.dataset.correct
            ? 'Correcto. ' + quiz.dataset.feedback
            : 'Revisa la lectura e intenta de nuevo. ' + quiz.dataset.feedback;
    });

    document.querySelector('#guardar-pdf').addEventListener('click', () => window.print());
    document.querySelector('#borrar-borrador').addEventListener('click', () => {
        if (!window.confirm('¿Borrar las respuestas de esta guía en este navegador?')) return;
        fields.forEach(field => {
            if (field.type === 'radio' || field.type === 'checkbox') field.checked = false;
            else field.value = '';
        });
        feedback.textContent = '';
        saveDraft();
    });
}
