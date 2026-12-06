// 新着情報の表示部品（index.html と news.html で共通）
window.KitamachiNews = (() => {
    function makeNewsItem(date, category, content, link) {
        const item = document.createElement('article');
        item.className = "px-5 py-4 md:px-6 hover:bg-[#fafbf7] transition flex flex-col md:flex-row md:items-center gap-2 md:gap-6";

        const meta = document.createElement('div');
        meta.className = "flex items-center gap-3 md:min-w-[180px]";

        const dateElement = document.createElement('time');
        dateElement.className = "text-xs font-bold text-[var(--muted)] tabular-nums";
        dateElement.textContent = date;
        if (/^\d{4}[.-]\d{2}[.-]\d{2}$/.test(date)) {
            dateElement.dateTime = date.replace(/[.]/g, '-');
        }

        const categoryElement = document.createElement('span');
        categoryElement.className = "text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[var(--green-soft)] text-[var(--green-dark)] whitespace-nowrap";
        categoryElement.textContent = category;

        meta.append(dateElement, categoryElement);

        const body = document.createElement('div');
        body.className = "text-sm md:text-base font-medium leading-relaxed";

        if (link) {
            const anchor = document.createElement('a');
            anchor.href = link;
            anchor.target = '_blank';
            anchor.rel = 'noopener noreferrer';
            anchor.className = "hover:text-[var(--green)] underline-offset-4 hover:underline";
            anchor.textContent = content;
            body.appendChild(anchor);
        } else {
            body.textContent = content;
        }

        item.append(meta, body);
        return item;
    }

    // 新しい日付順に並べた一覧を返す
    function sorted() {
        return (window.KITAMACHI_NEWS || []).filter(n => n.date && n.content)
            .sort((a, b) => b.date.replace(/[.-]/g, '').localeCompare(a.date.replace(/[.-]/g, '')));
    }

    function item(n) {
        return makeNewsItem(n.date, n.category || 'お知らせ', n.content, n.link || '');
    }

    // container に最新 limit 件を表示（limit 省略で全件）
    function render(container, limit) {
        const rows = sorted();
        container.replaceChildren();
        if (rows.length === 0) {
            const empty = document.createElement('p');
            empty.className = 'p-10 text-center text-[var(--muted)]';
            empty.textContent = '現在、新しいお知らせはありません。';
            container.appendChild(empty);
            return rows;
        }
        rows.slice(0, limit || rows.length).forEach(n => container.appendChild(item(n)));
        return rows;
    }

    return { sorted, item, render };
})();
