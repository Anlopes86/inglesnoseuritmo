const fs = require('fs');
const path = require('path');

const directory = __dirname;
global.window = {};
require('./conversation-lessons-49-64-data.js');

for (let lesson = 49; lesson <= 64; lesson += 1) {
    const gameNight = window.CONVERSATION_LESSONS_49_64[lesson].gameNight;
    const previous = lesson === 49 ? 'licao-48.html' : `licao-${lesson - 1}.html`;
    const next = lesson === 64 ? 'conversation.html' : `licao-${lesson + 1}.html`;
    const html = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Conversation Class - Lesson ${lesson}</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <link href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.2/css/all.min.css" rel="stylesheet">
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="conversation-lessons-49-64.css">
    <link rel="stylesheet" href="conversation-lesson-theme.css">${gameNight ? '\n    <link rel="stylesheet" href="conversation-game-night.css">' : ''}
</head>
<body class="bg-gray-900 text-white" data-lesson="${lesson}">
    <header class="bg-gray-800 shadow-lg sticky top-0 z-10 border-b border-gray-700">
        <div class="container mx-auto px-6 py-3 flex justify-between items-center gap-4">
            <a href="conversation.html" class="text-lg font-bold text-green-500 hover:text-green-400 flex items-center gap-2"><i class="fas fa-comments"></i> Conversation</a>
            <h1 id="lesson-heading" class="text-lg md:text-2xl font-bold text-center truncate">Lesson ${lesson}</h1>
            <div class="w-20 md:w-32 text-right text-sm text-gray-400" id="slide-counter">1 / 14</div>
        </div>
        <div class="w-full bg-gray-700 h-1.5"><div id="progress-bar" class="bg-green-500 h-1.5 transition-all duration-300" style="width:7.14%"></div></div>
    </header>
    <main id="lesson-main" class="container mx-auto px-4 md:px-6 py-8"></main>
    <footer class="fixed bottom-0 left-0 right-0 bg-gray-800/95 backdrop-blur border-t border-gray-700 z-20">
        <div class="container mx-auto px-4 py-3 flex items-center justify-between">
            <a href="${previous}" class="text-gray-400 hover:text-white" aria-label="Previous lesson"><i class="fas fa-angles-left"></i></a>
            <button id="prev-btn" class="bg-gray-700 hover:bg-gray-600 disabled:opacity-40 text-white font-bold py-2 px-5 rounded-lg transition inline-flex items-center"><i class="fas fa-arrow-left mr-2"></i> Previous</button>
            <button id="next-btn" class="bg-green-600 hover:bg-green-500 text-white font-bold py-2 px-5 rounded-lg transition inline-flex items-center">Next <i class="fas fa-arrow-right ml-2"></i></button>
            <a href="${next}" class="text-gray-400 hover:text-white" aria-label="Next lesson"><i class="fas fa-angles-right"></i></a>
        </div>
    </footer>
    <script src="https://www.gstatic.com/firebasejs/9.22.2/firebase-app-compat.js"></script>
    <script src="https://www.gstatic.com/firebasejs/9.22.2/firebase-firestore-compat.js"></script>
    <script src="https://www.gstatic.com/firebasejs/9.22.2/firebase-auth-compat.js"></script>
    <script src="../js/firebase-config.js"></script>
    <script src="../js/progress-manager.js"></script>
    <script src="../js/lyrics-service-v3.js"></script>
    <script src="conversation-lessons-49-64-data.js"></script>
    <script src="conversation-music-catalog-49-64.js"></script>
    <script src="conversation-music-cloze.js"></script>${gameNight ? '\n    <script src="conversation-game-night.js"></script>' : ''}
    <script src="conversation-lessons-runtime.js"></script>
    <script src="../js/flashcard-pronunciation.js"></script>
    <script src="../js/lesson-flashcard-save.js"></script>
    <script src="conversation-lesson-theme.js"></script>
</body>
</html>
`;
    fs.writeFileSync(path.join(directory, `licao-${lesson}.html`), html, 'utf8');
}

console.log('Generated Conversation lessons 49-64.');
