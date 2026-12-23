async function updateStudentData(studentId, dataToUpdate) {
    const db = firebase.firestore();
    if (!studentId) {
        throw new Error('ID do aluno invalido ou nao encontrado.');
    }

    const studentRef = db.collection('students').doc(studentId);
    try {
        await studentRef.update(dataToUpdate);
        return true;
    } catch (error) {
        console.error('Erro ao atualizar dados do aluno:', error);
        throw error;
    }
}

function getModuleLandingPage(moduleId) {
    const landingPages = {
        'a1-v3': 'a1-v3.html',
        'a2-v2': 'a2.html',
        'a2-v3': 'a2-v3.html',
        'b1-v3': 'b1-v3.html',
        'b2-v3': 'b2-v3.html',
        'c1-v3': 'c1-v3.html'
    };

    return landingPages[moduleId] || `${moduleId}.html`;
}

async function resolveProgressViewerContext() {
    const context = await window.StudentContextReady;
    if (!context) throw new Error('Recarregue a página para validar o aluno.');
    return context.resolve(firebase.firestore(), firebase.auth().currentUser);
}

function reportLessonProgressError(message, title) {
    const feedback = document.getElementById?.('lesson-finish-feedback');
    if (feedback) feedback.textContent = message;
    else if (typeof showToast === 'function') showToast(message, 'error', title);
}

async function markLessonAsComplete(moduleId, lessonId) {
    if (!moduleId || !lessonId) {
        reportLessonProgressError('Não foi possível identificar a lição. Reabra a aula pelo painel.', 'Progresso indisponível');
        console.error('markLessonAsComplete foi chamada sem moduleId ou lessonId.');
        return false;
    }

    let viewerContext;
    try {
        viewerContext = await resolveProgressViewerContext();
    } catch (error) {
        console.error('Erro ao validar contexto do progresso:', error);
        reportLessonProgressError(error.name === 'StudentContextError' ? error.message :
            'Não foi possível validar o acesso. Confira a conexão e recarregue a página.', 'Acesso negado');
        return false;
    }

    const studentId = viewerContext.studentId;
    if (!studentId) {
        reportLessonProgressError('Entre novamente ou selecione um aluno antes de salvar.', 'Usuário não identificado');
        return false;
    }

    const progressUpdate = {};
    const curriculumLesson = window.V3Curriculum?.getLesson(moduleId, lessonId);
    if (curriculumLesson) {
        progressUpdate[`progress.${moduleId}.version`] = curriculumLesson.version || window.V3Curriculum.version;
        progressUpdate[`progress.${moduleId}.byId.${curriculumLesson.id}`] = true;
    } else {
        progressUpdate[`progress.${moduleId}.lesson_${lessonId}`] = true;
    }

    try {
        await updateStudentData(studentId, progressUpdate);
        if (typeof showToast === 'function') {
            showToast(`A ${String(lessonId).padStart(2, '0')} foi concluida com sucesso.`, 'success', 'Progresso salvo');
        }

        const path = window.location.pathname;
        const lastSlashIndex = path.lastIndexOf('/');
        const basePath = path.substring(0, lastSlashIndex + 1);
        window.location.href = window.StudentContext.link(basePath + getModuleLandingPage(moduleId), viewerContext);
        return true;
    } catch (error) {
        console.error('Erro ao salvar progresso:', error);
        reportLessonProgressError('Não foi possível salvar o progresso. Tente finalizar a lição novamente.', 'Falha ao salvar');
        return false;
    }
}

/**
 * Resolve o progresso curricular V3 sem apagar o formato antigo.
 * A leitura de lesson_N permanece durante a transição; novas conclusões são
 * gravadas exclusivamente por ID estável e versão curricular.
 */
function resolveV3ModuleProgress(progress, moduleId) {
    if (!window.V3Curriculum?.getModule(moduleId).length) {
        return { version: null, byId: {}, completedNumbers: [] };
    }

    const migrated = window.V3Curriculum.migrateModuleProgress(progress || {}, moduleId);
    const completedNumbers = window.V3Curriculum.getModule(moduleId)
        .filter(lesson => migrated.byId[lesson.id] === true)
        .map(lesson => lesson.number);

    return {
        ...migrated,
        completedNumbers
    };
}

function isV3LessonComplete(progress, moduleId, lessonId) {
    return Boolean(window.V3Curriculum?.isLessonComplete(progress || {}, moduleId, lessonId));
}

window.resolveV3ModuleProgress = resolveV3ModuleProgress;
window.isV3LessonComplete = isV3LessonComplete;

function getLessonContextFromPath() {
    const path = window.location.pathname.replace(/\\/g, '/');
    if (/\/conversation\/licao-especial-[a-z-]+\.html$/i.test(path)) {
        return { moduleId: 'conversation', lessonNumber: Number(document.body.dataset.lesson) };
    }
    const match = path.match(/\/([a-z0-9-]+)\/licao-(\d+)\.html$/i);
    if (!match) return null;

    return {
        moduleId: match[1].toLowerCase(),
        lessonNumber: parseInt(match[2], 10)
    };
}

function wireStandardLessonFinish() {
    const context = getLessonContextFromPath();
    if (!context) return;

    const isLastSlideActive = () => {
        const slides = Array.from(document.querySelectorAll('.slide'));
        if (!slides.length) return false;

        const activeIndex = slides.findIndex((slide) => slide.classList.contains('active'));
        return activeIndex >= 0 && activeIndex === slides.length - 1;
    };

    const isFinishTrigger = (button) => {
        if (!button) return false;

        if (button.matches('#finish-lesson-btn, #finish-lesson-btn-main')) {
            return true;
        }

        if (button.matches('#next-btn, #next-btn-main') && isLastSlideActive()) {
            return true;
        }

        return false;
    };

    document.addEventListener('click', async (event) => {
        const button = event.target.closest('#finish-lesson-btn, #finish-lesson-btn-main, #next-btn, #next-btn-main');
        if (!isFinishTrigger(button)) return;

        event.preventDefault();
        event.stopImmediatePropagation();

        if (button.disabled) return;
        const feedback = document.getElementById('lesson-finish-feedback');
        if (feedback) feedback.textContent = '';
        button.disabled = true;
        const originalContent = button.innerHTML;
        button.innerHTML = 'Salvando... <i class="fas fa-spinner fa-spin ml-2"></i>';

        if (typeof markLessonAsComplete === 'function') {
            const saved = await markLessonAsComplete(context.moduleId, context.lessonNumber);
            if (!saved) {
                button.disabled = false;
                button.innerHTML = originalContent;
            }
            return;
        }

        console.error('Funcao markLessonAsComplete nao encontrada.');
        localStorage.setItem(`lesson_${context.moduleId}_${context.lessonNumber}_completed`, 'true');
        const path = window.location.pathname;
        const lastSlashIndex = path.lastIndexOf('/');
        const basePath = path.substring(0, lastSlashIndex + 1);
        window.location.href = basePath + getModuleLandingPage(context.moduleId);
    }, true);
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', wireStandardLessonFinish);
} else {
    wireStandardLessonFinish();
}
