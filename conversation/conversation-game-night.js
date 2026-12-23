(function () {
    'use strict';

    function mount(lesson, escape) {
        const slide = (kind, index = 0) => document.querySelectorAll(`[data-slide-kind="${kind}"]`)[index];
        const support = (phrases) => `<div class="gn-support">${phrases.map((text) => `<span>“${escape(text)}”</span>`).join('')}</div>`;
        const questions = (items, tag = 'div') => `<details class="gn-more"><summary>More to talk about</summary>
            <div class="gn-grid">${items.map((q) => `<${tag} class="debate-card">${escape(q)}</${tag}>`).join('')}</div></details>`;

        function panel(root, icon, title, intro, extra) {
            root.innerHTML = `<div class="gn">
                <h2><i class="fas ${escape(icon)}" aria-hidden="true"></i> ${escape(title)}</h2>
                <p class="gn-intro">${escape(intro)}</p>
                <div class="gn-board"></div>${extra}
            </div>`;
            return root.querySelector('.gn-board');
        }

        function paint(board, html) {
            const refocus = board.contains(document.activeElement);
            board.innerHTML = html;
            if (refocus) board.querySelector('h3')?.focus({ preventScroll: true });
        }

        function heading(label, text) {
            return `<div class="gn-label">${escape(label)}</div><h3 tabindex="-1">${escape(text)}</h3>`;
        }

        function choices(board, options, select, selected = -1) {
            const grid = document.createElement('div');
            grid.className = 'gn-grid';
            options.forEach((text, i) => {
                const button = document.createElement('button');
                button.type = 'button';
                button.className = 'gn-choice';
                button.innerHTML = `<b>${'ABCD'[i]}</b><span>${escape(text)}</span>`;
                if (selected >= 0) button.setAttribute('aria-pressed', String(i === selected));
                button.addEventListener('click', () => select(i));
                grid.append(button);
            });
            board.append(grid);
        }

        function action(board, label, run, secondary = false) {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = secondary ? 'gn-back' : 'gn-action';
            button.textContent = label;
            button.addEventListener('click', run);
            board.append(button);
        }

        function quiz() {
            const board = panel(slide('warmup'), lesson.icon, lesson.warmupTitle, lesson.warmupIntro, questions(lesson.warmups, 'p'));
            const { rounds, profiles } = lesson.quiz;
            const answers = [];
            function render() {
                const step = answers.length;
                if (step === rounds.length) {
                    // A three-way tie goes to the answer to the final question.
                    const winner = answers.find((value, i) => answers.indexOf(value) !== i) ?? answers.at(-1);
                    const [name, text] = profiles[winner];
                    paint(board, heading('Your player profile', name) + `<div class="gn-result">${escape(text)}</div>
                        <strong>Does that sound like you?</strong><br>`);
                    action(board, 'Play again', () => { answers.length = 0; render(); });
                } else {
                    const [question, options] = rounds[step];
                    paint(board, heading(`Question ${step + 1} of ${rounds.length}`, question));
                    choices(board, options, (i) => { answers.push(i); render(); });
                }
                if (step) action(board, 'Go back', () => { answers.pop(); render(); }, true);
            }
            render();
        }

        function bluff() {
            const { claims, lie, support: phrases } = lesson.bluff;
            const board = panel(slide('debate'), 'fa-masks-theater', 'Two Truths and a Lie',
                'Your teacher is bluffing about one of these stories. Ask two questions, pick the lie and explain your guess.',
                support(phrases) + questions(lesson.songs[0].questions));
            function render(guess = -1, revealed = false) {
                paint(board, heading('Poker Face · Your teacher’s stories', revealed
                    ? (guess === lie ? 'You caught the bluff!' : 'Your teacher fooled you!') : 'Which story sounds suspicious?'));
                choices(board, claims, (i) => render(i), guess);
                if (guess === -1) return;
                if (!revealed) {
                    action(board, 'Reveal the lie', () => render(guess, true));
                    return;
                }
                board.querySelectorAll('.gn-choice').forEach((button, i) => {
                    button.disabled = true;
                    button.querySelector('b').textContent = i === lie ? 'Lie' : 'True';
                    button.dataset.truth = String(i !== lie);
                });
                board.insertAdjacentHTML('beforeend', '<div class="gn-result">Which true story would you like to hear more about?</div>');
                action(board, 'Start over', () => render(), true);
            }
            render();
        }

        function suitcase() {
            const block = lesson.contexts[0];
            const { prizes, code, explanation } = block.suitcase;
            const board = panel(slide('context'), block.icon, block.title, block.intro, '');
            paint(board, heading(block.kicker, block.prompt) + `
                <div class="gn-clues">${block.cards.map((card) => `<details><summary>${escape(card.title)}</summary>${escape(card.text)}</details>`).join('')}</div>
                <form class="gn-lock">
                    <label for="gn-code">Three digits from 1 to 6. No repeats.</label>
                    <input id="gn-code" type="text" inputmode="numeric" maxlength="3" autocomplete="off" placeholder="•••" aria-describedby="gn-feedback">
                    <button type="submit" class="gn-action"><i class="fas fa-lock" aria-hidden="true"></i> Open suitcase</button>
                </form>
                <div id="gn-feedback" role="status"></div>
                <details class="gn-more"><summary>Need the solution?</summary>${escape(code)}. ${escape(explanation)}</details>`);
            const form = board.querySelector('form');
            const feedback = board.querySelector('#gn-feedback');
            const input = form.querySelector('input');
            function open() {
                const others = [...prizes];
                const [name, followUp] = others.splice(Math.floor(Math.random() * others.length), 1)[0];
                form.hidden = true;
                feedback.innerHTML = `<div class="gn-prize"><i class="fas fa-suitcase" aria-hidden="true"></i>
                    ${heading('You cracked the code! You won…', name)}${escape(followUp)}</div>
                    <details class="gn-more">
                        <summary>See the other prizes</summary>
                        <ul class="gn-grid">${others.map(([title]) => `<li class="debate-card">${escape(title)}</li>`).join('')}</ul>
                        <p class="gn-result">Would you keep your prize or trade it for one of these?</p>
                    </details>`;
                action(feedback, 'Lock again', () => {
                    form.hidden = false;
                    form.reset();
                    feedback.replaceChildren();
                    board.querySelectorAll('details').forEach((item) => { item.open = false; });
                    input.focus();
                }, true);
                feedback.querySelector('h3').focus();
            }
            form.addEventListener('submit', (event) => {
                event.preventDefault();
                if (input.value === code) return open();
                feedback.textContent = !/^[1-6]{3}$/.test(input.value) || new Set(input.value).size !== 3
                    ? 'Use three different digits from 1 to 6.' : 'Still locked. Which clue can you check again?';
                input.select();
            });
        }

        function voting() {
            const { situations, support: phrases } = lesson.vote;
            const song = lesson.songs[2];
            const board = panel(slide('debate', 2), 'fa-flag', song.discussionTitle,
                'Give your verdict, then ask your teacher. Would it make a difference if a close friend did it?',
                support(phrases) + questions(song.questions));
            const votes = [];
            function render() {
                const step = votes.length;
                if (step === situations.length) {
                    const flags = votes.filter((value) => value === 0).length;
                    paint(board, heading('Your verdict', `${flags} red ${flags === 1 ? 'flag' : 'flags'} out of ${step}`) +
                        '<strong>Which vote would your teacher challenge?</strong>' +
                        situations.map((text, i) => `<div class="gn-verdict"><b>${votes[i] ? 'No big deal' : 'Red flag'}</b> ${escape(text)}</div>`).join(''));
                    action(board, 'Vote again', () => { votes.length = 0; render(); });
                } else {
                    paint(board, heading(`The Game of Love · ${step + 1} of ${situations.length}`, situations[step]));
                    choices(board, ['Red flag', 'No big deal'], (i) => { votes.push(i); render(); });
                    if (step) board.insertAdjacentHTML('beforeend', `<div class="gn-last">Last vote · ${votes.at(-1) ? 'No big deal' : 'Red flag'}</div>`);
                }
                if (step) action(board, 'Undo last vote', () => { votes.pop(); render(); }, true);
            }
            render();
        }

        function dilemmas() {
            const { title, icon, instruction, rounds, prompts, support: phrases } = lesson.speaking;
            const board = panel(slide('speaking'), icon, title, instruction, support(phrases) + questions(prompts));
            let index = 0;
            const picks = [];
            const revealed = new Set();
            function render() {
                const [topic, a, b, twist] = rounds[index];
                paint(board, heading(`Round ${index + 1} of ${rounds.length}`, topic));
                choices(board, [a, b], (i) => { picks[index] = i; render(); }, picks[index]);
                if (revealed.has(index)) {
                    board.insertAdjacentHTML('beforeend', `<div class="gn-result"><b>Plot twist!</b> ${escape(twist)}</div>`);
                    if (index + 1 < rounds.length) action(board, 'Next round', () => { index++; render(); });
                    else action(board, 'Play again', () => { index = 0; picks.length = 0; revealed.clear(); render(); });
                } else if (picks[index] !== undefined) {
                    action(board, 'Reveal the twist', () => { revealed.add(index); render(); });
                }
                if (index) action(board, 'Previous round', () => { index--; render(); }, true);
            }
            render();
        }

        quiz();
        bluff();
        suitcase();
        const nostalgia = slide('debate', 1);
        nostalgia.querySelector('h2').textContent = lesson.songs[1].discussionTitle;
        nostalgia.querySelector('p').textContent = 'Video Games · Pick the question that brings back a memory.';
        const labels = ['Then and now', 'Pocket money', 'Friday nights', 'A free Saturday'];
        nostalgia.querySelectorAll('.debate-label').forEach((label, i) => { label.textContent = labels[i]; });
        voting();
        dilemmas();
        const ranking = slide('context', 1).querySelector('[data-blind-ranking]');
        ranking.insertAdjacentHTML('afterend', support(lesson.contexts[1].support));
    }

    function shuffle(cards) {
        const deck = [...cards];
        return cards.map(() => deck.splice(Math.floor(Math.random() * deck.length), 1)[0]);
    }

    window.ConversationGameNight = { mount, shuffle };
}());
