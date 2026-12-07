document.addEventListener('DOMContentLoaded', function() {
    let favorites = JSON.parse(localStorage.getItem('favorites')) || [];
    const favoritesList = document.getElementById('favoritesList');
    const clearAllWrapper = document.getElementById('clearAllWrapper');
    const confirmModal = document.getElementById('confirmModal');
    const confirmText = document.getElementById('confirmText');
    const confirmYes = document.getElementById('confirmYes');
    const confirmNo = document.getElementById('confirmNo');
    const favCounter = document.getElementById('favCounter');

    let actionToConfirm = null;

    function updateCounter() {
        if (favCounter) {
            favCounter.textContent = favorites.length;
            favCounter.style.display = favorites.length > 0 ? 'flex' : 'none';
        }
    }

    function renderFavorites() {
        if (!favoritesList) return;
        
        favoritesList.innerHTML = '';
        
        if (favorites.length === 0) {
            favoritesList.innerHTML = '<p style="font-family: Inter; font-size: 20px; font-weight: 300; color: #3b3b3b">В избранном пока пусто...</p>';
            if (clearAllWrapper) clearAllWrapper.style.display = 'none';
            return;
        }

        if (clearAllWrapper) clearAllWrapper.style.display = 'flex';

        favorites.forEach(item => {
            const itemHTML = `
                <div class="fav-item" data-id="${item.id}">
                    <div class="fav-image-box" onclick="goToProduct('${item.id}')">
                        <button class="fav-heart" onclick="event.stopPropagation(); confirmRemove('${item.id}')">
                            <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>
                        </button>
                        <img src="${item.image}" alt="${item.name}">
                        <div class="fav-brand">${item.brand || ''}</div>
                    </div>
                    <div class="fav-info">
                        <div class="fav-name">${item.name}</div>
                        <div class="fav-price">${item.price ? Number(item.price).toLocaleString('ru-RU') : 0} ₽</div>

                        <div class="fav-counter">
                            <button onclick="changeQty('${item.id}', -1)">-</button>
                            <span id="qty-${item.id}">${item.qty || 1}</span>
                            <button onclick="changeQty('${item.id}', 1)">+</button>
                        </div>

                        <div class="fav-total" id="total-${item.id}">${((Number(item.price) || 0) * (item.qty || 1)).toLocaleString('ru-RU')} ₽</div>

                        <button class="fav-add-cart">В КОРЗИНУ</button>
                    </div>
                </div>
            `;
            favoritesList.insertAdjacentHTML('beforeend', itemHTML);
        });
    }

    window.changeQty = function(id, delta) {
        const item = favorites.find(i => String(i.id) === String(id));
        if (item) {
            item.qty = (item.qty || 1) + delta;
            if (item.qty < 1) item.qty = 1;
            localStorage.setItem('favorites', JSON.stringify(favorites));
            renderFavorites();
        }
    };

    window.goToProduct = function(id) {
        const item = favorites.find(i => String(i.id) === String(id));
        if (item) {
            localStorage.setItem('currentProduct', JSON.stringify(item));
            window.location.href = 'product.html';
        }
    };

    window.confirmRemove = function(id) {
        if (!confirmModal) return;
        confirmModal.classList.add('active');
        confirmText.textContent = 'Вы хотите удалить товар из избранного?';
        
        actionToConfirm = () => {
            favorites = favorites.filter(item => String(item.id) !== String(id));
            localStorage.setItem('favorites', JSON.stringify(favorites));
            renderFavorites();
            updateCounter();
        };
    };

    if (confirmYes) {
        confirmYes.addEventListener('click', () => {
            if (actionToConfirm) actionToConfirm();
            confirmModal.classList.remove('active');
        });
    }

    if (confirmNo) {
        confirmNo.addEventListener('click', () => {
            confirmModal.classList.remove('active');
        });
    }

    const clearAllBtn = document.getElementById('clearAllBtn');
    if (clearAllBtn) {
        clearAllBtn.addEventListener('click', () => {
            if (!confirmModal) return;
            confirmModal.classList.add('active');
            confirmText.textContent = 'Вы уверены, что хотите очистить всё избранное?';
            
            actionToConfirm = () => {
                favorites = [];
                localStorage.setItem('favorites', JSON.stringify(favorites));
                renderFavorites();
                updateCounter();
            };
        });
    }

    const favBtns = document.querySelectorAll('.favorite-btn[data-id]');
    
    favBtns.forEach(btn => {
        const itemId = btn.getAttribute('data-id');
        if (!itemId) return;
        const img = btn.querySelector('img');
        
        if (favorites.some(item => String(item.id) === String(itemId))) {
            btn.classList.add('active');
            if (img) img.src = 'img/for_catalog/fav_filled.svg'; 
        }

        btn.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();

            let currentFavs = JSON.parse(localStorage.getItem('favorites')) || [];
            const index = currentFavs.findIndex(item => String(item.id) === String(itemId));
            const img = this.querySelector('img');

            if (index > -1) {
                currentFavs.splice(index, 1);
                this.classList.remove('active');
                if (img) img.src = 'img/for_catalog/fav_for_all.svg';
            } else {
                currentFavs.push({
                    id: itemId,
                    brand: this.getAttribute('data-brand'),
                    name: this.getAttribute('data-name'),
                    price: Number(this.getAttribute('data-price')) || 0,
                    oldPrice: this.getAttribute('data-old-price') ? Number(this.getAttribute('data-old-price')) : null,
                    image: this.getAttribute('data-image'),
                    qty: 1
                });
                this.classList.add('active');
                if (img) img.src = 'img/for_catalog/fav_filled.svg';
            }

            favorites = currentFavs;
            localStorage.setItem('favorites', JSON.stringify(favorites));
            updateCounter();
        });
    });

    renderFavorites();
    updateCounter();
});