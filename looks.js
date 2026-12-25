const LOOKS = [
    {
        id: 'look-1',
        brand: 'GIANVITO ROSSI', name: 'Платье + мюли', price: 120000,
        image: 'img/looks/look1.svg',
        items: [
            { id: 'look1item1', brand: 'GIANVITO ROSSI',   name: 'Платье',        price: 550000, image: 'img/looks/look1-1.svg' },
            { id: 'look1item2', brand: 'GIANVITO ROSSI', name: 'Лакированные мюли', price: 85950,  image: 'img/looks/look1-2.svg' }
        ]
    },
    {
        id: 'look-2',
        brand: 'ELIE SAAB', name: 'Платье + текстильные мюли', price: 95000,
        image: 'img/looks/look2.svg',
        items: [
            { id: 'look2item1', brand: 'ELIE SAAB', name: 'Платье', price: 120000, image: 'img/looks/look2-1.svg' },
            { id: 'look2item2', brand: 'ELIE SAAB',     name: 'Текстильные мюли Frankie 110',  price: 98000,  image: 'img/looks/look2-2.svg' }
        ]
    },
    {
        id: 'look-3',
        brand: 'CHLOÉ', name: 'Атласное платье + мюли', price: 150000,
        image: 'img/looks/look3.svg',
        items: [
            { id: 'look3item1', brand: 'CHLOÉ',       name: 'Атласное платье', price: 210000, image: 'img/looks/look3-1.svg' },
            { id: 'look3item2', brand: 'CHLOÉ', name: 'Замшевые мюли Zaira 70',   price: 95000,  image: 'img/looks/look3-2.svg' }
        ]
    },
    {
        id: 'look-4',
        brand: 'JIL SANDER', name: 'Атласное платье + боссоножки', price: 3341000,
        image: 'img/looks/look4.svg',
        items: [
            { id: 'look4item1', brand: 'JIL SANDER', name: 'Атласное платье', price: 64000,  image: 'img/looks/look4-1.svg' },
            { id: 'look4item2', brand: 'JIL SANDER', name: 'Кожаные босоножки Talk To Me 105', price: 175000, image: 'img/looks/look4-2.svg' }
        ]
    }
];

const FAV_EMPTY = 'img/for_catalog/fav_for_all.svg';
const FAV_FULL  = 'img/for_catalog/fav_filled.svg';
const LOOKS_PAGE_SIZE = 4;
function getFavs() {
    return JSON.parse(localStorage.getItem('favorites')) || [];
}
function setFavs(list) {
    localStorage.setItem('favorites', JSON.stringify(list));
    if (typeof updateFavCounter === 'function') updateFavCounter();
}
function isFav(id) {
    return getFavs().some(f => String(f.id) === String(id));
}
function toggleFav(product) {
    const favs = getFavs();
    const idx = favs.findIndex(f => String(f.id) === String(product.id));
    if (idx > -1) favs.splice(idx, 1);
    else favs.push({ ...product, qty: 1 });
    setFavs(favs);
}

function lookCardHTML(look, i) {
    const allFav = look.items.every(it => isFav(it.id));
    return `
        <div class="look-card" data-index="${i}">
            <div class="look-image-box">
                <button class="look-heart-btn look-fav-btn" type="button" data-index="${i}" aria-label="В избранное">
                    <img src="${allFav ? FAV_FULL : FAV_EMPTY}" alt="В избранное">
                </button>

                <img src="${look.image}" alt="${look.name}" class="look-main-image">
            </div>
            <div class="look-info-box">
                <div class="brand-name">${look.brand}</div>
                <div class="product-name">${look.name}</div>
                <div class="price-block">
                    <span class="new-label">ALL</span>
                    <span class="current-price">${Number(look.price).toLocaleString('ru-RU')} ₽</span>
                </div>
            </div>
        </div>
    `;
}

let looksIndex = 0;
let looksOffset = 0;

function lookStep() {
    const track = document.getElementById('looksTrack');
    if (!track) return 0;
    const card = track.querySelector('.look-card');
    if (!card) return 0;
    const gap = parseFloat(getComputedStyle(track).gap) || 0;
    return card.getBoundingClientRect().width + gap;
}
function looksMaxShift() {
    const track = document.getElementById('looksTrack');
    const viewport = track ? track.parentElement : null;
    if (!track || !viewport) return 0;
    return Math.max(0, track.scrollWidth - viewport.clientWidth);
}
function setLooksOffset(px, animate) {
    const track = document.getElementById('looksTrack');
    if (!track) return;
    looksOffset = Math.max(-looksMaxShift(), Math.min(0, px));
    track.style.transition = animate ? 'transform .45s ease' : 'none';
    track.style.transform = `translateX(${looksOffset}px)`;
}
function goLooksIndex(i) {
    const step = lookStep();
    looksIndex = Math.max(0, Math.min(i, Math.ceil(looksMaxShift() / (step || 1))));
    setLooksOffset(-looksIndex * step, true);
}
function renderLooksCarousel() {
    const track = document.getElementById('looksTrack');
    if (!track) return;
    track.innerHTML = LOOKS.map(lookCardHTML).join('');
    goLooksIndex(looksIndex);
}

let looksPage = 0;

function renderCatalogLooks() {
    const grid = document.getElementById('catalogGrid');
    if (!grid || grid.dataset.looks === undefined) return;

    const pages = Math.ceil(LOOKS.length / LOOKS_PAGE_SIZE);
    looksPage = Math.max(0, Math.min(looksPage, pages - 1));
    const start = looksPage * LOOKS_PAGE_SIZE;

    grid.innerHTML = LOOKS
        .slice(start, start + LOOKS_PAGE_SIZE)
        .map((look, i) => lookCardHTML(look, start + i))
        .join('');

    const list = document.querySelector('.pagination__list');
    if (list) {
        list.innerHTML = Array.from({ length: pages }, (_, p) =>
            `<li class="pagination__item ${p === looksPage ? 'active' : ''}" data-page="${p + 1}">${p + 1}</li>`
        ).join('');
    }
    const prev = document.getElementById('prevPage');
    const next = document.getElementById('nextPage');
    if (prev) prev.style.visibility = looksPage === 0 ? 'hidden' : 'visible';
    if (next) next.style.visibility = looksPage === pages - 1 ? 'hidden' : 'visible';
}

let currentLookIndex = 0;

function ensureLookToast() {
    const modal = document.getElementById('lookModal');
    if (!modal) return null;
    let t = modal.querySelector('.look-toast');
    if (!t) {
        t = document.createElement('div');
        t.className = 'look-toast';
        t.innerHTML = '<span>✓</span> Добавлено в корзину';
        modal.appendChild(t);
    }
    return t;
}
function showLookToast() {
    const t = ensureLookToast();
    if (!t) return;
    t.classList.add('show');
    clearTimeout(t._t);
    t._t = setTimeout(() => t.classList.remove('show'), 2200);
}

function renderLookModal() {
    const look = LOOKS[currentLookIndex];
    document.getElementById('lookModalImg').src = look.image;
    document.getElementById('lookModalImg').alt = look.name;
    document.getElementById('lookModalCaption').innerHTML = look.items
        .map(it => `${it.name} <strong>${it.brand}</strong>`)
        .join('. ') + '.';

    document.getElementById('lookModalItems').innerHTML = look.items.map(it => `
        <div class="look-item">
            <div class="look-item-photo">
                <img src="${it.image}" alt="${it.name}" data-product-id="${it.id}">
            </div>
            <div class="look-item-info">
                <div class="look-item-top">
                    <span class="look-item-brand">${it.brand}</span>
                    <button class="look-item-heart look-fav-btn" type="button"
                            data-product-id="${it.id}" aria-label="В избранное">
                        <img src="${isFav(it.id) ? FAV_FULL : FAV_EMPTY}" alt="">
                    </button>
                </div>
                <div class="look-item-name">${it.name}</div>
                <div class="look-item-row">
                    <button class="look-item-cart-btn" type="button" data-product-id="${it.id}">В корзину</button>
                    <span class="look-item-price">${Number(it.price).toLocaleString('ru-RU')} ₽</span>
                </div>
            </div>
        </div>
    `).join('');
}


function openLookModal(index) {
    currentLookIndex = index;
    renderLookModal();
    document.getElementById('lookModal').showModal();
    history.replaceState(null, '', '#look-' + (index + 1));
}

document.addEventListener('DOMContentLoaded', () => {
    renderLooksCarousel();
    renderCatalogLooks();

    const hashMatch = location.hash.match(/^#look-(\d+)$/);
    if (hashMatch) {
        const idx = Number(hashMatch[1]) - 1;
        if (idx >= 0 && idx < LOOKS.length) openLookModal(idx);
    }

    const viewport = document.getElementById('looksViewport');
    const track = document.getElementById('looksTrack');
    if (viewport && track) {
        let startX = 0, startOffset = 0, dragging = false, dragMoved = false;

        const onMove = (e) => {
            if (!dragging) return;
            const dx = e.clientX - startX;
            if (Math.abs(dx) > 5) dragMoved = true;
            setLooksOffset(startOffset + dx, false);
        };
        const onUp = () => {
            if (!dragging) return;
            dragging = false;
            const step = lookStep() || 1;
            goLooksIndex(Math.round(-looksOffset / step));
        };

        viewport.addEventListener('pointerdown', (e) => {
            dragging = true;
            dragMoved = false;
            startX = e.clientX;
            startOffset = looksOffset;
            track.style.transition = 'none';
        });
        window.addEventListener('pointermove', onMove);
        window.addEventListener('pointerup', onUp);
        window.addEventListener('pointercancel', onUp);

        viewport.addEventListener('click', (e) => {
            if (dragMoved) {
                e.stopPropagation();
                e.preventDefault();
                dragMoved = false;
            }
        }, true);

        window.addEventListener('resize', () => goLooksIndex(looksIndex));
    }


    document.addEventListener('click', (e) => {
        const heart = e.target.closest('.look-fav-btn');
        if (heart) {
            e.stopPropagation();
            if (heart.dataset.index !== undefined) {
                const look = LOOKS[Number(heart.dataset.index)];
                if (look) {
                    const allFav = look.items.every(it => isFav(it.id));
                    look.items.forEach(it => {
                        const inFav = isFav(it.id);
                        if (allFav && inFav) toggleFav(it);
                        if (!allFav && !inFav) toggleFav(it);
                    });
                }
            } else {
                const item = LOOKS.flatMap(x => x.items)
                    .find(it => String(it.id) === String(heart.dataset.productId));
                if (item) toggleFav(item);
            }
            renderLooksCarousel();
            renderCatalogLooks();
            renderLookModal();
            return;
        }

        const card = e.target.closest('.look-card');
        if (card) {
            openLookModal(Number(card.dataset.index));
            return;
        }

        if (e.target.closest('#prevPage')) { looksPage--; renderCatalogLooks(); return; }
        if (e.target.closest('#nextPage')) { looksPage++; renderCatalogLooks(); return; }
        const pageItem = e.target.closest('.pagination__item');
        if (pageItem && document.querySelector('[data-looks]')) {
            looksPage = Number(pageItem.dataset.page) - 1;
            renderCatalogLooks();
            return;
        }
        if (e.target.closest('#loadMoreBtn')) {
            const pages = Math.ceil(LOOKS.length / LOOKS_PAGE_SIZE);
            if (looksPage < pages - 1) { looksPage++; renderCatalogLooks(); }
            return;
        }

        if (e.target.closest('#lookNextBtn')) {
            currentLookIndex = (currentLookIndex + 1) % LOOKS.length;
            renderLookModal();
            return;
        }
        if (e.target.closest('#lookPrevBtn')) {
            currentLookIndex = (currentLookIndex - 1 + LOOKS.length) % LOOKS.length;
            renderLookModal();
            return;
        }

        const itemCart = e.target.closest('.look-item-cart-btn');
        if (itemCart) {
            const item = LOOKS.flatMap(x => x.items)
                .find(it => String(it.id) === String(itemCart.dataset.productId));
            if (item && typeof addToCart === 'function') {
                addToCart({ ...item });
                showLookToast();
            }
            return;
        }

        const itemPhoto = e.target.closest('.look-item-photo img');
        if (itemPhoto) {
            const item = LOOKS.flatMap(x => x.items)
                .find(it => String(it.id) === String(itemPhoto.dataset.productId));
            if (item) {
                localStorage.setItem('currentProduct', JSON.stringify(item));
                window.location.href = 'product.html';
            }
            return;
        }

        if (e.target.closest('#lookAddCartBtn')) {
            LOOKS[currentLookIndex].items.forEach(it => {
                if (typeof addToCart === 'function') addToCart({ ...it });
            });
            showLookToast();
        }
    });

    const modal = document.getElementById('lookModal');
    if (modal) {
        document.getElementById('lookModalClose').addEventListener('click', () => {
            modal.close();
            history.replaceState(null, '', location.pathname + location.search);
        });
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.close();
                history.replaceState(null, '', location.pathname + location.search);
            }
        });

        modal.addEventListener('close', () => {
            history.replaceState(null, '', location.pathname + location.search);
        });
    }

});

(function () {
    let startX = null;
    let startY = null;

    document.addEventListener('touchstart', function (e) {
        if (!e.target.closest('.look-modal-photo')) return;
        startX = e.touches[0].clientX;
        startY = e.touches[0].clientY;
    }, { passive: true });

    document.addEventListener('touchend', function (e) {
        if (startX === null) return;
        const dx = e.changedTouches[0].clientX - startX;
        const dy = e.changedTouches[0].clientY - startY;
        startX = null;
        startY = null;
        if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy)) return;
        const btn = document.querySelector(
            dx < 0 ? '.look-modal-arrow-right' : '.look-modal-arrow-left'
        );
        if (btn) btn.click();
    });
})();

