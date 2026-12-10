(function () {
    const PAGES = ['index.html', 'bags.html', 'shoes.html', 'dresses.html', 'accessories.html'];

    const input = document.getElementById('searchInput');
    const box = document.getElementById('searchResults');
    if (!input || !box) return;

    console.log('ПОИСК: скрипт загружен ✓');

    const bad = /heart|like|fav|icon|logo/i;

    function pickImg(card) {
        for (const im of card.querySelectorAll('img')) {
            const src = im.getAttribute('src') || '';
            if (src && !bad.test(src)) return src;
        }
        return '';
    }

    function normalize(s) {
        return s.toLowerCase().replace(/[-–—]/g, ' ').replace(/\s+/g, ' ').trim();
    }

    async function getAllProducts() {
        const list = [];
        for (const page of PAGES) {
            try {
                const html = await (await fetch(page)).text();
                const doc = new DOMParser().parseFromString(html, 'text/html');
                let cards = [];
                for (const sel of ['.product-card', '.product', '.catalog-item', '.card', '.item-card']) {
                    cards = doc.querySelectorAll(sel);
                    if (cards.length) break;
                }
                cards.forEach(card => {
                    const fav = card.querySelector('.favorite-btn');
                    const id = fav && fav.dataset.id ? fav.dataset.id : '';
                    const nameEl = card.querySelector('.product-name, .product-title, h3, h2');
                    const name = nameEl ? nameEl.textContent.trim() : '';
                    if (!id) return;
                    list.push({
                        id: id,
                        name: name,
                        brand: fav.dataset.brand || '',
                        price: fav.dataset.price || '',
                        oldPrice: fav.dataset.oldPrice || '',
                        image: pickImg(card),
                        url: 'product.html?id=' + encodeURIComponent(id)
                    });

                });
            } catch (e) {
                console.warn('ПОИСК: не удалось загрузить ' + page);
            }
        }
        console.log('ПОИСК: товаров найдено: ' + list.length);
        return list;
    }

    let products = [];
    getAllProducts().then(list => products = list);

    function render(q) {
        q = normalize(q);
        box.innerHTML = '';
        if (!q) { box.style.display = 'none'; return; }
        const hits = products.filter(p => normalize(p.name).includes(q)).slice(0, 6);
        if (!hits.length) { box.style.display = 'none'; return; }
        hits.forEach(p => {
            const item = document.createElement('div');
            item.className = 'search-item';
            item.innerHTML = '<img src="' + (p.image || p.img || '') + '" alt="" style="width: 50px; height: 50px; object-fit: contain;"> <span>' + p.name + '</span>';
            item.addEventListener('click', function () {
                localStorage.setItem('currentProduct', JSON.stringify(p));
                location.href = p.url;
            });

            box.appendChild(item);
        });
        box.style.display = 'block';
    }

    input.addEventListener('input', function () { render(input.value); });
    document.addEventListener('click', function (e) {
        if (!box.contains(e.target) && e.target !== input) box.style.display = 'none';
    });
})();
