(function () {
    'use strict';
    const data = window.CONVERSATION_LESSONS_01_48[document.body.dataset.lesson];
    if (!data?.inventionsLab) return;

    const slide = (kind, i = 0) => document.querySelectorAll(`[data-slide-kind="${kind}"]`)[i];
    const esc = value => String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    const icon = name => `<i class="fas fa-${name}" aria-hidden="true"></i>`;
    const art = (n, product = false) => `<span aria-hidden="true" class="${product ? 'il-photo' : 'il-art'}" style="background-position:${n % 4 * 100 / 3}% ${Math.floor(n / 4) * 100 / (product ? 1 : 3)}%"></span>`;
    const button = (key, html, cls = '', selected, disabled = false) =>
        `<button type="button" class="${cls}" data-do="${key}"${selected === undefined ? '' : ` aria-pressed="${selected}"`}${disabled ? ' disabled' : ''}>${html}</button>`;
    const reset = () => button('reset', icon('rotate-left') + ' Start over', 'il-quiet');
    const talk = (title, lines, tag = 'div', cls = '') => `<details class="il-talk"><summary>${esc(title)}</summary>
        <div class="il-grid">${lines.map(line => `<${tag} class="${cls}">${esc(line)}</${tag}>`).join('')}</div></details>`;
    const discussion = n => talk(data.songs[n].discussionTitle, data.songs[n].questions, 'div', 'debate-card');
    const pick = list => list[Math.floor(Math.random() * list.length)];
    const money = n => '$' + n.toLocaleString('en-US');
    const note = text => `<div class="il-note">${esc(text)}</div>`;

    function panel(root, label, title, intro, extras, render, change) {
        root.innerHTML = `<div class="il">
            <div class="il-eyebrow">${esc(label)}</div>
            <h2>${esc(title)}</h2><p class="il-intro">${esc(intro)}</p>
            <div class="il-board" tabindex="-1"></div>${extras}</div>`;
        const board = root.querySelector('.il-board');
        board.innerHTML = render();
        board.addEventListener('click', event => {
            const target = event.target.closest('button[data-do]');
            if (!target || target.disabled) return;
            const [cmd, index] = target.dataset.do.split(':');
            change(cmd, Number(index));
            board.innerHTML = render();
            const same = board.querySelector(`[data-do="${target.dataset.do}"]:not(:disabled)`);
            (same || board).focus({ preventScroll: true });
            if (!same && board.getBoundingClientRect().top < 0) board.scrollIntoView({ block: 'start' });
        });
    }

    function choices(items, selected, limit, icons = []) {
        return `<div class="il-grid">${items.map((item,i) =>
            button('toggle:'+i, `<span class="il-badge">${selected.has(i) ? icon('check') : icons[i] ? icon(icons[i]) : i+1}</span> ${esc(item)}`,
                'il-option', selected.has(i), !selected.has(i) && selected.size === limit)).join('')}</div>`;
    }

    function warmup() {
        const selected = new Set();
        const icons = ['bell','utensils','people-arrows','battery-quarter','car','pizza-slice','shirt','microphone'];
        panel(slide('warmup'), 'Genius or completely ridiculous?', data.warmupTitle, data.warmupIntro,
            talk('Five questions to get you talking', data.warmups, 'p'), () => `
            <div class="il-split"><div class="il-feature">${art(14)}
                <div class="il-tag" role="status">${selected.size} / 3 selected</div>
                <h3>${selected.size === 3 ? 'Now invent a fix.' : 'Pick your three.'}</h3>
                ${selected.size === 3 ? 'Which of the three would you fix first? How would your invention work?' : 'Tap again to change your mind.'}
                ${reset()}</div>${choices(data.annoyances,selected,3,icons)}</div>`,
            (cmd,i) => {
                if (cmd === 'reset') selected.clear();
                else if (selected.has(i)) selected.delete(i);
                else if (selected.size < 3) selected.add(i);
            });
    }

    function quiz() {
        const picks = new Set();
        let result = false;
        let studentScore;
        const profile = n => data.profiles[n <= 2 ? 0 : n <= 4 ? 1 : n <= 6 ? 2 : 3];
        panel(slide('debate'), data.songs[0].title, 'How Lazy Are You?', 'Tick everything you’ve done. Compare your score with your teacher’s.',
            discussion(0), () => {
                const n = picks.size;
                if (result) return `<div class="il-feature">${art(8)}<div class="il-tag">${n} out of 8</div>
                    <h3>${studentScore === undefined ? '' : 'Teacher · '}${esc(profile(n))}</h3>
                    ${studentScore === undefined ? '' : note('Student · '+profile(studentScore)+' · '+studentScore+'/8')}
                    Which habit could inspire a new invention?</div>
                    <div class="il-row">${button('edit','Edit answers')}${studentScore === undefined ? button('teacher','Teacher’s turn','il-main') : ''}${reset()}</div>`;
                return (studentScore === undefined ? '' : '<h3>Teacher’s turn</h3>') + choices(data.habits,picks,8) + `<div class="il-row">${button('score','See my result · '+n+'/8','il-main')}${reset()}</div>`;
            }, (cmd,i) => {
                result = cmd === 'score';
                if (cmd === 'teacher') { studentScore = picks.size; picks.clear(); }
                if (cmd === 'reset') { studentScore = undefined; picks.clear(); }
                if (cmd === 'toggle') picks.has(i) ? picks.delete(i) : picks.add(i);
            });
    }

    function products() {
        const block = data.contexts[0];
        const ratings = ['Genius!', 'Maybe useful', 'Ridiculous!'];
        const order = [0,5,6,4,7,1,2,3];
        const guesses = [], votes = [];
        let n = 0;
        panel(slide('context'), block.kicker, block.title, block.intro, talk('Talk it over', block.cards.map(c => c.title)), () => {
            const hits = guesses.filter((g,i) => g === block.products[order[i]].real).length;
            if (n === order.length) return `<h3>You spotted ${hits} out of ${n}!</h3>
                <div class="il-grid">${order.map((id,i) => `<div class="il-summary">${esc(block.products[id].title)}<b>${ratings[votes[i]]}</b></div>`).join('')}</div>
                ${note(block.prompt)}${reset()}`;
            const p = block.products[order[n]];
            const known = guesses[n] !== undefined;
            const source = p.url ? ` <a href="${esc(p.url)}" target="_blank" rel="noopener noreferrer">${esc(p.source)} ↗</a>` : '';
            return `<div class="il-product"><div>${art(order[n],true)}<small>Concept illustration</small></div>
                <div><div class="il-tag">Product ${n+1} / ${order.length} · ${hits} correct</div>
                <h3>${esc(p.title)}</h3><div>${esc(p.text)}</div>
                ${known ? `<div class="il-note"><strong>${guesses[n] === p.real ? 'You got it!' : 'Surprise!'} ${p.real ? 'Real.' : 'Fake.'}</strong> ${esc(p.reveal)}${source}</div>
                    <div class="il-row">${ratings.map((r,i) => button('rate:'+i,r,'',votes[n]===i)).join('')}</div>
                    ${votes[n] === undefined ? 'Give it your verdict.' : `<div>${esc(block.cards[n%4].title)}</div>${button('next',n===7?'See results':'Next product →','il-main')}`}`
                  : `<div class="il-row">${button('real','Real','il-main')}${button('fake','Fake')}</div>`}
                </div></div><div class="il-row">${n ? button('back','← Previous product','il-quiet') : ''}${reset()}</div>`;
        }, (cmd,i) => {
            if (cmd === 'real' || cmd === 'fake') guesses[n] = cmd === 'real';
            if (cmd === 'rate') votes[n] = i;
            if (cmd === 'next') n++;
            if (cmd === 'back') n--;
            if (cmd === 'reset') { n = 0; guesses.length = votes.length = 0; }
        });
    }

    function store() {
        const basket = new Set();
        const items = data.upgrades;
        const balance = () => 1000 - [...basket].reduce((sum,i) => sum + items[i].price,0);
        let reveal = false;
        panel(slide('debate',1), 'Upgrade yourself · '+data.songs[1].title, 'The Human Upgrade Store',
            'You have $1,000. Pick your upgrades and tell your teacher why you chose them.',
            talk('Was it worth the money?',data.storeQuestions) + discussion(1), () => {
                const left = balance();
                const bar = `<div class="il-wallet">${art(15)}<span>Balance <b>${money(left)}</b></span>
                    <meter min="0" max="1000" value="${left}" aria-label="Balance"></meter>
                    <span role="status">${basket.size} selected</span></div>`;
                const list = items.map((item,i) => {
                    const active = basket.has(i);
                    if (reveal && !active) return '';
                    const label = `<span class="il-badge">${icon(item.icon)}</span><span>${esc(item.name)}</span><b>${money(item.price)}</b>`;
                    if (!reveal) return button('buy:'+i,label,'il-option',active,!active && left < item.price);
                    return `<div class="il-effect"><div class="il-option">${label}</div>${esc(item.effect)}
                        ${button('refund:'+i,'Refund '+money(item.price),'il-quiet')}</div>`;
                }).join('');
                return bar + (reveal ? '<h3>Every upgrade has a side effect!</h3>' : '') + `<div class="il-grid">${list}</div>
                    ${reveal ? note('What would you keep? Which side effect is a deal-breaker?') : ''}
                    <div class="il-row">${button('switch',reveal ? 'Back to the store' : 'Reveal side effects','il-main',undefined,!basket.size)}${reset()}</div>`;
            }, (cmd,i) => {
                if (cmd === 'buy' || cmd === 'refund') {
                    if (basket.has(i)) basket.delete(i);
                    else if (items[i].price <= balance()) basket.add(i);
                }
                if (cmd === 'switch') reveal = !reveal;
                if (cmd === 'reset') basket.clear();
                if (!basket.size) reveal = false;
            });
    }

    function rounds(ai) {
        const block = data.contexts[1];
        const items = ai ? block.tasks : data.dilemmas;
        const labels = ['Yes', 'Maybe', 'No way'];
        const votes = [];
        let n = 0;
        const label = (i,choice) => ai ? labels[choice] : items[i][choice+1];
        const review = () => {
            const summary = ai ? labels.map((v,i) => v + ' · ' + votes.filter(x => x===i).length).join(' / ') : 'Your seven choices';
            return `<h3>${summary}</h3><div class="il-grid">${votes.map((choice,i) =>
                button('edit:'+i,`<span>${esc(ai ? items[i] : items[i][0])}</span><b>${esc(label(i,choice))}</b>`,'il-summary')).join('')}</div>
                ${note(ai ? block.prompt : 'Which choice would your teacher disagree with?')}${reset()}`;
        };
        panel(ai ? slide('context',1) : slide('debate',2), ai ? block.kicker : data.songs[2].discussionTitle,
            ai ? block.title : 'Would You Rather?', ai ? block.intro : 'Pick one. Defend your choice. Then ask your teacher.',
            ai ? talk('About your AI habits',block.cards.map(c => c.title)) : discussion(2), () => {
                if (n === items.length) return review();
                const choice = votes[n];
                const options = ai ? labels : items[n].slice(1,3);
                return `<div class="il-tag">Round ${n+1} / ${items.length}</div>${ai ? art(4) : ''}
                    <h3>${esc(ai ? items[n]+'?' : items[n][0])}</h3>
                    <div class="${ai ? 'il-row' : 'il-grid'}">${options.map((v,i) =>
                        button('choose:'+i, (ai ? '' : art(2*n+i)) + esc(v),ai ? 'il-vote' : 'il-dilemma',choice===i)).join('')}</div>
                    ${choice === undefined ? '' : note(ai ? ['What would you do with the time you saved?', 'What would make you say yes?', 'What could go wrong?'][choice] : items[n][3])}
                    <div class="il-row">${n ? button('back','← Back','il-quiet') : ''}
                    ${button('next',n===items.length-1 || votes.length===items.length ? 'See results' : 'Next round →','il-main',undefined,choice===undefined)}</div>`;
            }, (cmd,i) => {
                if (cmd==='choose') votes[n] = i;
                if (cmd==='next') n = votes.length===items.length ? items.length : n+1;
                if (cmd==='back') n--;
                if (cmd==='edit') n = i;
                if (cmd==='reset') { n=0; votes.length=0; }
            });
    }

    function pitch() {
        const s = data.speaking;
        const root = slide('speaking');
        const verdicts = ['I’m in!', 'Let’s negotiate.', 'I’m out!'];
        const responses = ['It’s a deal! What’s the first thing you’ll spend the money on?',
            'Investor, make a counteroffer. Inventor, accept it or suggest a new deal.',
            'What would have to change for you to invest?'];
        let idea, problem, verdict, timer, deadline, seconds = 60;
        function stop() { clearInterval(timer); timer = null; }
        function tick() {
            seconds = Math.max(0,Math.ceil((deadline-Date.now())/1000));
            const clock = root.querySelector('[data-do="timer"]');
            if (clock) clock.textContent = timerLabel();
            if (!seconds) stop();
        }
        const timerLabel = () => !seconds ? 'Time’s up! Restart' : (timer ? 'Pause' : seconds===60 ? 'Start timer' : 'Resume') + ' · ' + seconds + 's';
        new MutationObserver(() => {
            if (!root.classList.contains('active') && timer) { stop(); tick(); }
        }).observe(root,{attributes:true,attributeFilter:['class']});
        panel(root,'Pitch challenge',s.title,s.instruction,
            talk('Phrases for your pitch',s.support) + note('“Hear me out…” means “Listen to my idea before you decide.”'), () => {
                if (!idea) return `<div class="il-feature">${art(14)}<h3>One object. One power. One customer.</h3>
                    <div>Try a talking toothbrush for university students, or draw your own combination.</div>
                    ${button('draw','Generate my invention','il-main')}${button('example','Try the toothbrush','il-quiet')}</div>`;
                return `<div class="il-slots">${idea.map((word,i) => `<div><div class="il-tag">${['Object','Power','Customer'][i]}</div>${esc(word)}</div>`).join('')}</div>
                    <div class="il-row">${button('draw',icon('shuffle')+' Draw again')}${button('timer',timerLabel())}</div>
                    <div class="il-grid">${s.prompts.map((p,i) => `<div>${i+1}. ${esc(p)}</div>`).join('')}</div>
                    <div class="il-note">“I’m asking for $50,000 for 10% of my company.”</div>
                    ${problem ? `<h3>${esc(problem)}</h3>How will you save the deal?
                        <div class="il-row">${button('problem','New problem','il-quiet')}</div>
                        <div class="il-tag">Investor’s decision</div>
                        <div class="il-row">${verdicts.map((v,i) => button('verdict:'+i,v,'',verdict===i)).join('')}</div>
                        ${verdict===undefined ? '' : note(responses[verdict])}
                        ${verdict===1 ? button('verdict:0','Accept deal') + button('verdict:2','Walk away') : ''}`
                    : button('problem','Reveal an unexpected problem','il-main')}${reset()}`;
            },(cmd,i) => {
                if (cmd === 'timer') {
                    if (timer) { stop(); tick(); }
                    else { seconds = seconds || 60; deadline=Date.now()+seconds*1000; timer=setInterval(tick,250); }
                } else if (cmd === 'verdict') verdict = i;
                else {
                    stop(); seconds = 60; verdict = undefined;
                    if (cmd==='problem') problem = pick(s.problems.filter(p=>p!==problem));
                    else {
                        problem = undefined;
                        if (cmd==='draw') idea=[pick(s.objects),pick(s.abilities),pick(s.audiences)];
                        if (cmd==='example') idea=[s.objects[0],s.abilities[0],s.audiences[1]];
                        if (cmd==='reset') idea = undefined;
                    }
                }
            });
    }

    warmup();
    quiz();
    products();
    store();
    rounds(true);
    rounds(false);
    pitch();
    // The conversation theme scrolls the document, including on compact screens.
    new MutationObserver(() => window.scrollTo(0,0)).observe(document.querySelector('#slide-counter'), {childList:true});
}());
