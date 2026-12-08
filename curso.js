const guide = document.querySelector('[data-week]');

if (guide) {
    const fields = [...guide.querySelectorAll('textarea, input')];
    const writing = fields.filter(field => field.matches('textarea'));
    const exercises = [...guide.querySelectorAll('.ejercicio')];
    const draftKey = 'egv-filosofia-2027-s' + guide.dataset.week;
    const status = document.querySelector('#storage');
    const evidenceFeedback = document.querySelector('#evidencia-feedback');
    const progress = document.querySelector('#progress');
    const progressText = document.querySelector('#progress-text');

    const isChoice = field => field.type === 'checkbox' || field.type === 'radio';

    function countWords(field) {
        return field.value.trim() ? field.value.trim().split(/\s+/u).length : 0;
    }

    function redrawText(field) {
        field.style.height = 'auto';
        field.style.height = field.scrollHeight + 4 + 'px';
        document.getElementById(field.id + '-count').textContent =
            countWords(field) + ' palabras · mínimo ' + field.dataset.min;
        document.getElementById(field.id + '-print').textContent = field.value;
    }

    function redrawExercise(exercise) {
        const selected = exercise.querySelector('input:checked');
        const feedback = exercise.querySelector('.feedback');
        if (!selected) {
            feedback.textContent = '';
            delete feedback.dataset.result;
            return;
        }
        const correct = selected.value === exercise.dataset.correct;
        feedback.dataset.result = correct ? 'correcto' : 'revisa';
        feedback.textContent = (correct ? 'Correcto. ' : 'Revisa. ') + exercise.dataset.feedback;
    }

    function update() {
        writing.forEach(redrawText);
        exercises.forEach(redrawExercise);
        progress.value = fields.filter(field => isChoice(field) ? field.checked : field.value.trim()).length;
        progressText.textContent = progress.value + ' de ' + progress.max + ' acciones registradas';
    }

    function saveDraft() {
        update();
        try {
            const values = Object.fromEntries(fields.map(field => [
                field.id,
                isChoice(field) ? field.checked : field.value,
            ]));
            localStorage.setItem(draftKey, JSON.stringify(values));
            status.textContent = 'Borrador guardado en este navegador.';
        } catch {
            status.textContent = 'Este navegador no permite guardar el borrador local.';
        }
    }

    try {
        const saved = JSON.parse(localStorage.getItem(draftKey) || '{}');
        for (const field of fields) {
            const value = saved[field.id];
            if (isChoice(field) && typeof value === 'boolean') field.checked = value;
            if (!isChoice(field) && typeof value === 'string') field.value = value;
        }
    } catch {
        status.textContent = 'El borrador anterior no se pudo recuperar.';
    }

    guide.addEventListener('input', event => {
        event.target.removeAttribute('aria-invalid');
        evidenceFeedback.textContent = '';
        saveDraft();
    });
    window.addEventListener('resize', () => writing.forEach(redrawText));
    update();

    for (const button of guide.querySelectorAll('.tarjeta')) {
        button.addEventListener('click', () => {
            const [front, back] = button.children;
            const revealed = button.getAttribute('aria-pressed') === 'false';
            front.hidden = revealed;
            back.hidden = !revealed;
            button.setAttribute('aria-pressed', String(revealed));
            button.setAttribute('aria-label', revealed ? back.textContent : 'Revelar tarjeta: ' + front.textContent);
        });
    }

    function validate() {
        const missing = [];
        for (const field of writing) {
            const tooShort = countWords(field) < Number(field.dataset.min);
            if (tooShort) missing.push(field);
            field.toggleAttribute('aria-invalid', tooShort);
            if (tooShort) field.setAttribute('aria-invalid', 'true');
        }
        for (const exercise of exercises) {
            if (!exercise.querySelector('input:checked')) missing.push(exercise.querySelector('input'));
        }
        if (missing.length) {
            evidenceFeedback.textContent = 'Completa los dos ejercicios y alcanza el mínimo de palabras en el desafío, el taller y la evidencia.';
            missing[0].focus();
            return false;
        }
        const score = exercises.filter(exercise => exercise.querySelector('input:checked').value === exercise.dataset.correct).length;
        const checked = fields.filter(field => field.type === 'checkbox' && field.checked).length;
        evidenceFeedback.textContent = 'Evidencia validada. Práctica formativa: ' + score + ' de ' + exercises.length + ' aciertos. Autoevaluación: ' + checked + ' de 3 logros marcados.';
        return true;
    }
    document.querySelector('#validar').addEventListener('click', validate);
    document.querySelector('#guardar-pdf').addEventListener('click', () => {
        if (validate()) window.print();
    });
    document.querySelector('#borrar-borrador').addEventListener('click', () => {
        if (!window.confirm('¿Borrar las respuestas de esta guía en este navegador?')) return;
        fields.forEach(field => {
            if (isChoice(field)) field.checked = false;
            else field.value = '';
            field.removeAttribute('aria-invalid');
        });
        evidenceFeedback.textContent = '';
        saveDraft();
    });
}
