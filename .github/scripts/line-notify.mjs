// 新着（data/news.js）の最新日付のお知らせを1通にまとめ、公式LINEの友だち全員に送る。
// MODE=preview なら文面を表示するだけで送らない。MODE=test なら LINE_TEST_USER_ID の人だけに送る。
import fs from 'node:fs';
import vm from 'node:vm';
import crypto from 'node:crypto';

const mode = ['send', 'test'].includes(process.env.MODE) ? process.env.MODE : 'preview';
const custom = (process.env.CUSTOM_MESSAGE || '').trim();

const ctx = { window: {} };
vm.runInNewContext(fs.readFileSync('data/news.js', 'utf8'), ctx);
const news = (ctx.window.KITAMACHI_NEWS || []).filter(n => n.date && n.content);
if (!news.length) throw new Error('data/news.js にお知らせがありません');

const site = fs.existsSync('CNAME')
    ? `https://${fs.readFileSync('CNAME', 'utf8').trim()}/`
    : 'https://nemotokatsumi.github.io/kitacho-hp/';

const latest = news.map(n => n.date).sort().at(-1);
const items = news.filter(n => n.date === latest);
const body = custom || items.map(n => `・${n.content}`).join('\n');
const text = `【西川口 北町町会】お知らせ（${latest}）\n\n${body}\n\n▼詳しくはホームページへ\n${site}#news`;

const summary = process.env.GITHUB_STEP_SUMMARY;
const report = (s) => { console.log(s); if (summary) fs.appendFileSync(summary, s + '\n'); };
const title = { send: '友だち全員に送信する文面', test: '自分だけにテスト送信する文面', preview: '確認だけ（送信していません）' }[mode];
report(`### ${title}\n\n\`\`\`\n${text}\n\`\`\``);

if (mode === 'preview') process.exit(0);

const token = process.env.LINE_CHANNEL_ACCESS_TOKEN;
if (!token) throw new Error('GitHub Secrets に LINE_CHANNEL_ACCESS_TOKEN が登録されていません');
const testUser = (process.env.LINE_TEST_USER_ID || '').trim();
if (mode === 'test' && !testUser) throw new Error('GitHub Secrets に LINE_TEST_USER_ID が登録されていません');
const endpoint = mode === 'test' ? 'push' : 'broadcast';
const payload = { messages: [{ type: 'text', text: mode === 'test' ? `［テスト送信］\n${text}` : text }] };
if (mode === 'test') payload.to = testUser;
const res = await fetch(`https://api.line.me/v2/bot/message/${endpoint}`, {
    method: 'POST',
    headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
        'X-Line-Retry-Key': crypto.randomUUID()
    },
    body: JSON.stringify(payload)
});
if (!res.ok) throw new Error(`LINEへの送信に失敗しました（${res.status}）：${await res.text()}`);
report(mode === 'test' ? '\n自分だけにテスト送信しました。' : '\nLINEの友だち全員に送信しました。');
