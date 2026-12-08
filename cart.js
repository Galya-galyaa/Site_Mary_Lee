let pendingAction = null;

const itemKey = (id, size) => String(id) + '_' + (size || '');

function updateFavCounter() {
    const el = document.getElementById('favCounter');
    if (el) el.textContent = getFavorites().length;
}

function heartSvg(filled) {
    const src = filled ? 'img/for_catalog/fav_filled.svg' : 'img/for_catalog/fav_for_all.svg';
    return `<img src="${src}" alt="В избранное">`;
}

function renderCart() {
    const list = document.getElementById('cartList');
    const empty = document.getElementById('cartEmpty');
    const clearWrap = document.getElementById('clearCartWrapper');
    const checkoutWrap = document.getElementById('checkoutWrapper');
    if (!list) return;

    const cart = getCart();
    if (empty) empty.style.display = cart.length ? 'none' : 'block';
    if (clearWrap) clearWrap.style.display = cart.length ? 'flex' : 'none';
    if (checkoutWrap) checkoutWrap.style.display = cart.length ? 'flex' : 'none';

    const favs = getFavorites();

    list.innerHTML = cart.map(item => {
        const key = itemKey(item.id, item.size);
        const inFav = favs.some(f => String(f.id) === String(item.id));

        return `
            <div class="cart-item" data-key="${key}">
                <div class="cart-image-box">
                    <button class="cart-heart" type="button" aria-label="В избранное">${heartSvg(inFav)}</button>
                    <img src="${item.image}" alt="${item.name}">
                    <div class="cart-brand">${item.brand || ''}</div>
                </div>
                <div class="cart-info">
                    <div class="cart-name">${item.name}${item.size ? `<span class="cart-size">Размер: ${item.size}</span>` : ''}</div>
                    <div class="cart-price">${Number(item.price || 0).toLocaleString('ru-RU')} ₽</div>
                    <div class="qty-box">
                        <button class="qty-minus" type="button">-</button>
                        <span class="qty-value">${item.qty || 1}</span>
                        <button class="qty-plus" type="button">+</button>
                    </div>
                    <div class="cart-total">${((Number(item.price) || 0) * (item.qty || 1)).toLocaleString('ru-RU')} ₽</div>
                    <button class="cart-remove" type="button">Удалить</button>
                </div>
            </div>
        `;
    }).join('');

    updateCartCounter();
}

function askConfirm(text, action) {
    const modal = document.getElementById('confirmModal');
    if (!modal) return;
    const textEl = modal.querySelector('p');
    if (textEl) textEl.textContent = text;
    pendingAction = action;
    modal.classList.add('active');
}

document.addEventListener('click', (e) => {
    const modal = document.getElementById('confirmModal');
    if (modal && modal.classList.contains('active') && e.target === modal) {
        modal.classList.remove('active');
        pendingAction = null;
        return;
    }

    const itemEl = e.target.closest('.cart-item');
    if (!itemEl) return;

    if (e.target.closest('.cart-heart')) {
        const cart = getCart();
        const item = cart.find(i => itemKey(i.id, i.size || '') === itemEl.dataset.key);
        if (!item) return;

        const favs = getFavorites();
        const idx = favs.findIndex(f => String(f.id) === String(item.id));
        if (idx >= 0) {
            askConfirm('Убрать из избранного?', { type: 'unfav', id: item.id });
        } else {
            favs.push({
                id: item.id,
                brand: item.brand,
                name: item.name,
                price: Number(item.price) || 0,
                oldPrice: item.oldPrice ? Number(item.oldPrice) : null,
                image: item.image || 'img/section1/img1.svg',
                qty: 1
            });
            localStorage.setItem('favorites', JSON.stringify(favs));
            renderCart();
            updateFavCounter();
        }
        return;
    }

    if (e.target.closest('.cart-image-box')) {
        const item = getCart().find(i => itemKey(i.id, i.size || '') === itemEl.dataset.key);
        if (item) {
            localStorage.setItem('currentProduct', JSON.stringify({
                id: item.id, brand: item.brand, name: item.name,
                price: item.price, oldPrice: item.oldPrice || null, image: item.image
            }));
            window.location.href = 'product.html';
        }
        return;
    }

    const cart = getCart();
    const item = cart.find(i => itemKey(i.id, i.size || '') === itemEl.dataset.key);
    if (!item) return;

    if (e.target.closest('.qty-plus')) {
        item.qty = (item.qty || 1) + 1;
        localStorage.setItem('cart', JSON.stringify(cart));
        renderCart();
        return;
    }

    if (e.target.closest('.qty-minus')) {
        item.qty = Math.max(1, (item.qty || 1) - 1);
        localStorage.setItem('cart', JSON.stringify(cart));
        renderCart();
        return;
    }

    if (e.target.closest('.cart-remove')) {
        askConfirm('Удалить товар из корзины?', { type: 'remove', key: itemEl.dataset.key });
    }
});

document.getElementById('confirmYes').addEventListener('click', () => {
    if (pendingAction) {
        if (pendingAction.type === 'remove') {
            localStorage.setItem('cart', JSON.stringify(
                getCart().filter(i => itemKey(i.id, i.size || '') !== pendingAction.key)
            ));
        } else if (pendingAction.type === 'clear') {
            localStorage.setItem('cart', JSON.stringify([]));
        } else if (pendingAction.type === 'unfav') {
            localStorage.setItem('favorites', JSON.stringify(
                getFavorites().filter(f => String(f.id) !== String(pendingAction.id))
            ));
        }
        pendingAction = null;
    }
    document.getElementById('confirmModal').classList.remove('active');
    renderCart();
    updateFavCounter();
});

document.getElementById('confirmNo').addEventListener('click', () => {
    pendingAction = null;
    document.getElementById('confirmModal').classList.remove('active');
});

document.getElementById('clearCartBtn').addEventListener('click', () => {
    askConfirm('Очистить всю корзину?', { type: 'clear' });
});

document.addEventListener('DOMContentLoaded', () => {
    renderCart();
    updateFavCounter();
    updateCartCounter();
});
