const assert = require('node:assert/strict');
const path = require('node:path');
const { chromium } = require('playwright');

const origin = 'http://course.test';
const hub = origin + '/conversation/conversation.html';
const lesson = origin + '/conversation/licao-50.html';
const root = path.resolve(__dirname, '..');

// Serve the real local pages with an isolated, in-memory account and database.
async function testPage(browser, uid, viewport) {
    const page = await browser.newPage({ viewport });
    page.setDefaultTimeout(3500);
    const writes = [];
    const profiles = {
        teacher: { role: 'professor' },
        a: { role: 'aluno', teacherId: 'teacher', lessonCount: 64 },
        b: { role: 'aluno', teacherId: 'teacher' },
        other: { role: 'aluno', teacherId: 'another' }
    };
    await page.exposeFunction('readProfile', id => profiles[id]);
    await page.exposeFunction('recordProgress', (id, data) => {
        writes.push({ id, data });
        profiles[id].progress = { conversation: { lesson_50: data['progress.conversation.lesson_50'] } };
    });
    await page.addInitScript(user => {
        const auth = {
            currentUser: user ? { uid: user } : null,
            setPersistence: async () => {},
            onAuthStateChanged(callback) { queueMicrotask(() => callback(this.currentUser)); }
        };
        const db = {
            collection(name) {
                if (name !== 'students') throw Error('Unexpected collection');
                return { doc: id => ({
                    async get() {
                        const data = await window.readProfile(id);
                        return { exists: !!data, data: () => data };
                    },
                    async update(data) {
                        if (window.failSave) throw Error('Write unavailable');
                        await window.recordProgress(id, data);
                    }
                }) };
            }
        };
        window.firebase = { apps: [{}], app() {}, auth: () => auth, firestore: () => db };
        window.firebase.auth.Auth = { Persistence: { LOCAL: 'local' } };
    }, uid);
    await page.route('**/*', route => {
        const url = new URL(route.request().url());
        if (url.origin !== origin) return route.fulfill({ status: 200, body: '' });
        const file = path.resolve(root, '.' + url.pathname);
        if (!file.startsWith(root + path.sep) || !/\.(html|css|js)$/.test(file)) return route.abort();
        return route.fulfill({ path: file });
    });
    return { page, writes };
}

async function finishSlide(page) {
    await page.evaluate(() => {
        for (let i = 1; i < document.querySelectorAll('.slide').length; i++) document.querySelector('#next-btn').click();
    });
    await page.locator('.slide.active #finish-lesson-btn-main').waitFor();
}

async function test() {
    const browser = await chromium.launch();
    try {
        for (const uid of ['teacher', 'a']) {
            const { page, writes } = await testPage(browser, uid, uid === 'teacher' ? { width: 1280, height: 800 } : { width: 390, height: 844 });
            const suffix = uid === 'teacher' ? '?studentId=a' : '';
            await page.goto(hub + (uid === 'teacher' ? suffix : '?studentId=b'));
            const card = page.locator('a[data-lesson="50"]');
            await page.waitForFunction(() => document.querySelector('a[data-lesson="50"]') || document.querySelector('#loading').textContent.includes('Erro'));
            assert.equal(await card.count(), 1, 'Lesson 50 must open from the portal link without a stored selection');
            assert.equal(await card.evaluate(a => a.href), lesson + suffix);
            await page.evaluate(() => localStorage.setItem('selectedStudentId', 'b'));
            await card.click();
            await page.waitForURL(lesson + suffix);
            await finishSlide(page);
            await page.waitForFunction(expected => document.querySelector('a[href*="licao-51"]').href.endsWith('licao-51.html' + expected), suffix);
            const button = page.locator('#finish-lesson-btn-main');
            await page.evaluate(() => { window.failSave = true; });
            await button.click();
            await page.locator('#lesson-finish-feedback:not(:empty)').waitFor();
            assert.equal(await button.isEnabled(), true);
            assert.equal(writes.length, 0);
            await page.evaluate(() => { window.failSave = false; });
            await button.click();
            await page.waitForURL(hub + suffix);
            await page.locator('a.completed[data-lesson="50"]').waitFor();
            assert.deepEqual(writes, [{ id: 'a', data: { 'progress.conversation.lesson_50': true } }]);
            await page.close();
        }
        for (const [uid, query] of [[null, ''], ['teacher', ''], ['teacher', '?studentId=other']]) {
            const { page, writes } = await testPage(browser, uid);
            await page.goto(lesson + query);
            await finishSlide(page);
            await page.locator('#finish-lesson-btn-main').click();
            await page.locator('#lesson-finish-feedback:not(:empty)').waitFor();
            assert.equal(writes.length, 0);
            assert.equal(page.url(), lesson + query);
            await page.close();
        }
        console.log('PASS: Conversation finish, teacher and student, retry, correct owner, completed card, missing session and denied access.');
    } finally { await browser.close(); }
}
test().catch(error => { console.error(error); process.exitCode = 1; });
