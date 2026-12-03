document.addEventListener('DOMContentLoaded', () => {
    const productData = JSON.parse(localStorage.getItem('currentProduct')) || {
        id: '1', brand: 'JIMMY CHOO', name: 'Кожаные босоножки', price: 84500, oldPrice: 96500, image: 'img/section1/img1.svg'
    };

    document.getElementById('productName').textContent = productData.name;
    document.getElementById('productBrand').textContent = productData.brand;
    document.getElementById('productPrice').textContent = productData.price.toLocaleString('ru-RU') + ' ₽';

    const oldPriceEl = document.getElementById('productOldPrice');
    if (productData.oldPrice) {
        oldPriceEl.textContent = productData.oldPrice.toLocaleString('ru-RU') + ' ₽';
        oldPriceEl.style.display = 'inline';
    } else {
        oldPriceEl.style.display = 'none';
    }

    const mainImagePath = productData.image;
    const baseImgPath = `img/products/${productData.id}`;
    const extraImages = [`${baseImgPath}-2.svg`, `${baseImgPath}-3.svg`];

    const mainImg = document.getElementById('mainImg');
    const thumbContainer = document.getElementById('thumbnailContainer');

    thumbContainer.innerHTML = '';
    mainImg.src = mainImagePath;

    function checkImageExists(url) {
        return new Promise(resolve => {
            const img = new Image();
            img.onload = () => resolve(true);
            img.onerror = () => resolve(false);
            img.src = url;
        });
    }

    async function buildGallery() {
        const existingExtras = [];
        for (const src of extraImages) {
            if (await checkImageExists(src)) {
                existingExtras.push(src);
            }
        }

        const gallery = [...new Set([mainImagePath, ...existingExtras])].slice(0, 3);
        const thumbs = gallery.slice(1);

        thumbContainer.innerHTML = '';
        let currentIndex = 0;

        thumbs.forEach(src => {
            const img = document.createElement('img');
            img.src = src;
            img.classList.add('thumb');

            img.addEventListener('click', () => {
                currentIndex = gallery.indexOf(src);
                mainImg.src = src;
                document.querySelectorAll('.thumb').forEach(t => t.classList.remove('active'));
                img.classList.add('active');
            });

            img.addEventListener('error', () => {
                const idx = gallery.indexOf(src);
                if (idx > -1) gallery.splice(idx, 1);
                img.remove();
            });

            thumbContainer.appendChild(img);
        });

        const prevBtn = document.getElementById('prevImg');
        const nextBtn = document.getElementById('nextImg');

        const newPrevBtn = prevBtn.cloneNode(true);
        const newNextBtn = nextBtn.cloneNode(true);
        prevBtn.parentNode.replaceChild(newPrevBtn, prevBtn);
        nextBtn.parentNode.replaceChild(newNextBtn, nextBtn);

        newPrevBtn.addEventListener('click', () => {
            if (gallery.length <= 1) return;
            currentIndex = (currentIndex - 1 + gallery.length) % gallery.length;
            mainImg.src = gallery[currentIndex];
            highlightThumb(currentIndex);
        });

        newNextBtn.addEventListener('click', () => {
            if (gallery.length <= 1) return;
            currentIndex = (currentIndex + 1) % gallery.length;
            mainImg.src = gallery[currentIndex];
            highlightThumb(currentIndex);
        });

        function highlightThumb(index) {
            document.querySelectorAll('.thumb').forEach((t, i) => {
                t.classList.toggle('active', i === index - 1);
            });
        }
    }

    buildGallery();

    const readMoreBtn = document.getElementById('readMoreBtn');
    const fullDesc = document.getElementById('fullDesc');

    readMoreBtn.addEventListener('click', () => {
        if (fullDesc.style.display === 'none') {
            fullDesc.style.display = 'block';
            readMoreBtn.textContent = 'Скрыть';
        } else {
            fullDesc.style.display = 'none';
            readMoreBtn.textContent = 'Читать продолжение';
        }
    });

    const nameLower = productData.name.toLowerCase();
    const isShoes = nameLower.includes('туфли') || nameLower.includes('босоножки') || nameLower.includes('мюли');
    const isClothes = nameLower.includes('платье');
    const isBags = nameLower.includes('сумка') || nameLower.includes('клатч');
    const isAccessories = nameLower.includes('кольцо') || nameLower.includes('серьги') || nameLower.includes('платок') || nameLower.includes('шарф') || nameLower.includes('колье') || nameLower.includes('перчатки');

    const sizesContainer = document.getElementById('sizeGrid');
    const modalContent = document.getElementById('modalTableContent');

    if (isShoes) {
        sizesContainer.innerHTML = `
            <div class="size-box"><span>37</span><small>23,7 см</small></div>
            <div class="size-box"><span>38</span><small>24,3 см</small></div>
            <div class="size-box"><span>39</span><small>24,9 см</small></div>
            <div class="size-box"><span>40</span><small>25,5 см</small></div>
        `;
        modalContent.innerHTML = `<table class="size-table"><thead><tr><th>RU</th><th>EU</th><th>UK</th><th>US</th></tr></thead><tbody><tr><td>37</td><td>37</td><td>4</td><td>6.5</td></tr><tr><td>38</td><td>38</td><td>5</td><td>7.5</td></tr><tr><td>39</td><td>39</td><td>6</td><td>8.5</td></tr><tr><td>40</td><td>40</td><td>7</td><td>9.5</td></tr></tbody></table>`;
    } else if (isClothes) {
        sizesContainer.innerHTML = `
            <div class="size-box"><span>S</span><small>40-42</small></div>
            <div class="size-box"><span>M</span><small>44-46</small></div>
            <div class="size-box"><span>L</span><small>48-50</small></div>
        `;
        modalContent.innerHTML = `<table class="size-table"><thead><tr><th>RU</th><th>EU</th><th>UK</th><th>US</th></tr></thead><tbody><tr><td>40</td><td>34</td><td>6</td><td>2</td></tr><tr><td>42</td><td>36</td><td>8</td><td>4</td></tr><tr><td>44</td><td>38</td><td>10</td><td>6</td></tr></tbody></table>`;
    } else if (isBags) {
        sizesContainer.innerHTML = `<div class="size-box" style="width: 100%;"><span>Единый размер</span></div>`;
        modalContent.innerHTML = `<p style="text-align:center; font-family:Inter; font-size: 16px;">Сумки и клатчи не имеют размерной сетки. Уточняйте габариты в описании товара.</p>`;
    } else if (isAccessories) {
        sizesContainer.innerHTML = `
            <div class="size-box"><span>16</span><small>16 мм</small></div>
            <div class="size-box"><span>17</span><small>17 мм</small></div>
            <div class="size-box"><span>18</span><small>18 мм</small></div>
        `;
        modalContent.innerHTML = `<table class="size-table"><thead><tr><th>RU</th><th>Диаметр</th><th>Обхват</th></tr></thead><tbody><tr><td>16</td><td>16 мм</td><td>50 мм</td></tr><tr><td>17</td><td>17 мм</td><td>53 мм</td></tr><tr><td>18</td><td>18 мм</td><td>56 мм</td></tr></tbody></table>`;
    } else {
        sizesContainer.innerHTML = `<div class="size-box" style="width: 100%;"><span>Уточняйте размер</span></div>`;
        modalContent.innerHTML = `<p style="text-align:center;">Информация о размерах уточняется.</p>`;
    }

    const sizeTableBtn = document.getElementById('sizeTableBtn');
    const sizeModal = document.getElementById('sizeModal');
    const closeModal = document.getElementById('closeModal');

    sizeTableBtn.addEventListener('click', () => sizeModal.classList.add('active'));
    closeModal.addEventListener('click', () => sizeModal.classList.remove('active'));
    sizeModal.addEventListener('click', (e) => {
        if (e.target === sizeModal) sizeModal.classList.remove('active');
    });

    const addToCartBtn = document.querySelector('.add-to-cart-btn-page');
    const cartNotification = document.getElementById('cartNotification');

    if (addToCartBtn) {
        addToCartBtn.addEventListener('click', () => {
            let cart = JSON.parse(localStorage.getItem('cart')) || [];
            const existingItem = cart.find(item => item.id === productData.id);

            if (existingItem) {
                existingItem.qty = (existingItem.qty || 1) + 1;
            } else {
                cart.push({ ...productData, qty: 1 });
            }

            localStorage.setItem('cart', JSON.stringify(cart));
            cartNotification.classList.add('show');
            setTimeout(() => {
                cartNotification.classList.remove('show');
            }, 3000);
        });
    }

    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');

    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            tabBtns.forEach(b => b.classList.remove('active'));
            tabContents.forEach(c => c.classList.remove('active'));

            btn.classList.add('active');
            const targetId = btn.getAttribute('data-tab');
            document.getElementById(targetId).classList.add('active');
        });
    });
});