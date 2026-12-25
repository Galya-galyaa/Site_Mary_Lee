document.addEventListener('DOMContentLoaded', () => {
    const productData = JSON.parse(localStorage.getItem('currentProduct')) || {
        id: '1', brand: 'LOUBOUTIN', name: 'Кожаные туфли Love85', price: 84500, oldPrice: 96500, image: 'img/section1/img1.svg'
    };

    document.title = `${productData.name} | Mary Lee`;

    document.getElementById('productName').textContent = productData.name;
    document.getElementById('productBrand').textContent = productData.brand;
    document.getElementById('productPrice').textContent = Number(productData.price).toLocaleString('ru-RU') + ' ₽';

    const oldPriceEl = document.getElementById('productOldPrice');
    if (productData.oldPrice) {
        oldPriceEl.textContent = Number(productData.oldPrice).toLocaleString('ru-RU') + ' ₽';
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

    const mainFavBtn = document.getElementById('mainFavBtn');
    if (mainFavBtn) {
        const img = mainFavBtn.querySelector('img');

        let favorites = JSON.parse(localStorage.getItem('favorites')) || [];
        if (favorites.some(item => String(item.id) === String(productData.id))) {
            mainFavBtn.classList.add('active');
            if (img) img.src = 'img/for_catalog/fav_filled.svg';
        }

        mainFavBtn.addEventListener('click', (e) => {
            e.preventDefault();
            let currentFavs = JSON.parse(localStorage.getItem('favorites')) || [];
            const index = currentFavs.findIndex(item => String(item.id) === String(productData.id));
            
            if (index > -1) {
                currentFavs.splice(index, 1);
                mainFavBtn.classList.remove('active');
                if (img) img.src = 'img/for_catalog/fav_for_all.svg';
            } else {
                currentFavs.push({
                    id: productData.id,
                    brand: productData.brand,
                    name: productData.name,
                    price: Number(productData.price) || 0,
                    oldPrice: productData.oldPrice ? Number(productData.oldPrice) : null,
                    image: productData.image || 'img/section1/img1.svg',
                    qty: 1
                });
                mainFavBtn.classList.add('active');
                if (img) img.src = 'img/for_catalog/fav_filled.svg';
            }

            localStorage.setItem('favorites', JSON.stringify(currentFavs));
            
            const counter = document.getElementById('favCounter');
            if (counter) {
                counter.textContent = currentFavs.length;
                counter.style.display = currentFavs.length > 0 ? 'flex' : 'none';
            }
        });
    }

    const readMoreBtn = document.getElementById('readMoreBtn');
    const fullDesc = document.getElementById('fullDesc');

    if (readMoreBtn && fullDesc) {
        readMoreBtn.addEventListener('click', () => {
            if (fullDesc.style.display === 'none' || fullDesc.style.display === '') {
                fullDesc.style.display = 'block';
                readMoreBtn.textContent = 'Скрыть';
            } else {
                fullDesc.style.display = 'none';
                readMoreBtn.textContent = 'Читать продолжение';
            }
        });
    }

    const nameLower = productData.name.toLowerCase();
    const isShoes = nameLower.includes('туфли') || nameLower.includes('босоножки') || nameLower.includes('мюли');
    const isClothes = nameLower.includes('платье');
    const isBags = nameLower.includes('сумка') || nameLower.includes('клатч');
    const isAccessories = nameLower.includes('кольцо') || nameLower.includes('серьги') || nameLower.includes('платок') || nameLower.includes('шарф') || nameLower.includes('колье') || nameLower.includes('перчатки');
    const needsSize = isShoes || isClothes || isAccessories;


    const shortDesc = document.getElementById('shortDesc');
    const fullDescText = document.getElementById('fullDesc');

    if (isShoes) {
        shortDesc.textContent = 'Элегантная модель на высоком каблуке, созданная для особых случаев. Изящный силуэт и премиальные материалы подчеркивают статус и безупречный вкус своей обладательницы.';
        fullDescText.textContent = 'Внутренняя отделка выполнена из натуральной кожи, что обеспечивает комфорт при длительной носке. Устойчивый каблук и продуманная колодка делают эту модель идеальной парой как для торжественных мероприятий, так и для деловых встреч.';
    } else if (isClothes) {
        shortDesc.textContent = 'Роскошное платье, воплощающее современные тенденции высокой моды. Идеально подчеркивает фигуру и приковывает восхищенные взгляды.';
        fullDescText.textContent = 'Модель выполнена из высококачественных материалов с добавлением деликатных деталей. Продуманный крой обеспечивает свободу движений и визуально вытягивает силуэт. Рекомендуется ручная стирка или деликатная химчистка.';
    } else if (isBags) {
        shortDesc.textContent = 'Стильный аксессуар, который станет ярким акцентом любого образа. Вместительный и практичный, он сочетает в себе эстетику и функциональность.';
        fullDescText.textContent = 'Изделие изготовлено из прочных материалов, устойчивых к износу. Внутреннее пространство грамотно организовано для хранения мелочей. Фурнитура премиального качества гарантирует долгий срок службы.';
    } else {
        shortDesc.textContent = 'Эксклюзивный аксессуар от ведущего мирового бренда. Высокое качество исполнения и внимание к деталям делают этот предмет незаменимым в вашем гардеробе.';
        fullDescText.textContent = 'Для создания этого изделия использовались только лучшие материалы, прошедшие строгий контроль качества. Продукт сочетает в себе практичность и утонченный дизайн, подчеркивая индивидуальность своего владельца.';
    }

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
        if (nameLower.includes('кольцо')) {
            sizesContainer.innerHTML = `
                <div class="size-box"><span>16</span><small>16 мм</small></div>
                <div class="size-box"><span>17</span><small>17 мм</small></div>
                <div class="size-box"><span>18</span><small>18 мм</small></div>
            `;
            modalContent.innerHTML = `<table class="size-table"><thead><tr><th>RU</th><th>Диаметр</th><th>Обхват</th></tr></thead><tbody><tr><td>16</td><td>16 мм</td><td>50 мм</td></tr><tr><td>17</td><td>17 мм</td><td>53 мм</td></tr><tr><td>18</td><td>18 мм</td><td>56 мм</td></tr></tbody></table>`;

        } else if (nameLower.includes('серьг')) {
            sizesContainer.innerHTML = `
                <div class="size-box"><span>3-5 мм</span><small>тонкие</small></div>
                <div class="size-box"><span>6-8 мм</span><small>средние</small></div>
                <div class="size-box"><span>9-12 мм</span><small>большие</small></div>
            `;
            modalContent.innerHTML = `
                <p style="text-align:center; font-family:Inter; font-size: 16px; margin-bottom: 12px;">Таблица размеров ушей для женщин</p>
                <table class="size-table">
                    <thead><tr><th>Размер</th><th>Великолепный выбор</th><th>Хороший выбор</th></tr></thead>
                    <tbody>
                        <tr><td>3-5 мм</td><td>тонкие серьги-кольца</td><td>маленькие серёжки</td></tr>
                        <tr><td>6-8 мм</td><td>средние серьги-кольца</td><td>средние серёжки</td></tr>
                        <tr><td>9-12 мм</td><td>большие серьги-кольца</td><td>большие серёжки</td></tr>
                    </tbody>
                </table>`;

        } else if (nameLower.includes('колье')) {
            sizesContainer.innerHTML = `
                <div class="size-box"><span>40 см</span><small>чокер</small></div>
                <div class="size-box"><span>50 см</span><small>принцесса</small></div>
                <div class="size-box"><span>60 см</span><small>матинее</small></div>
            `;
            modalContent.innerHTML = `
                <table class="size-table">
                    <thead><tr><th>Длина</th><th>Тип колье</th><th>Как лежит</th></tr></thead>
                    <tbody>
                        <tr><td>35-40 см</td><td>Чокер</td><td>плотно у основания шеи</td></tr>
                        <tr><td>45-50 см</td><td>Принцесса</td><td>на уровне ключиц</td></tr>
                        <tr><td>55-65 см</td><td>Матинее</td><td>чуть ниже декольте</td></tr>
                        <tr><td>70-90 см</td><td>Опера</td><td>ниже линии груди</td></tr>
                    </tbody>
                </table>`;

        } else if (nameLower.includes('платок') || nameLower.includes('шарф')) {
            sizesContainer.innerHTML = `
                <div class="size-box"><span>45×45</span><small>шейный</small></div>
                <div class="size-box"><span>50×50</span><small>шейный</small></div>
                <div class="size-box"><span>70×70</span><small>шейный</small></div>
            `;
            modalContent.innerHTML = `
                <table class="size-table">
                    <thead><tr><th>Тип</th><th>Размер, см</th></tr></thead>
                    <tbody>
                        <tr><td>Шейный</td><td>45×45</td></tr>
                        <tr><td>Шейный</td><td>50×50</td></tr>
                        <tr><td>Шейный</td><td>70×70</td></tr>
                    </tbody>
                </table>`;

        } else if (nameLower.includes('перчатки')) {
            sizesContainer.innerHTML = `
                <div class="size-box"><span>6</span><small>15,2 см</small></div>
                <div class="size-box"><span>6,5</span><small>16,5 см</small></div>
                <div class="size-box"><span>7</span><small>17,8 см</small></div>
                <div class="size-box"><span>7,5</span><small>19,1 см</small></div>
                <div class="size-box"><span>8</span><small>20,3 см</small></div>
            `;
            modalContent.innerHTML = `
                <table class="size-table">
                    <thead><tr><th>Обхват (см)</th><th>Размер</th></tr></thead>
                    <tbody>
                        <tr><td>15,2</td><td>6</td></tr>
                        <tr><td>16,5</td><td>6,5</td></tr>
                        <tr><td>17,8</td><td>7</td></tr>
                        <tr><td>19,1</td><td>7,5</td></tr>
                        <tr><td>20,3</td><td>8</td></tr>
                    </tbody>
                </table>`;
        }

    } else {
        sizesContainer.innerHTML = `<div class="size-box" style="width: 100%;"><span>Уточняйте размер</span></div>`;
        modalContent.innerHTML = `<p style="text-align:center;">Информация о размерах уточняется.</p>`;
    }


    sizesContainer.addEventListener('click', (e) => {
        const box = e.target.closest('.size-box');
        if (!box) return;
        if (!needsSize) return;

        document.querySelectorAll('#sizeGrid .size-box').forEach(b => b.classList.remove('active'));
        box.classList.add('active');
        const err = document.getElementById('sizeError');
        if (err) err.classList.remove('visible');
    });

    const sizeTableBtn = document.getElementById('sizeTableBtn');
    const sizeModal = document.getElementById('sizeModal');
    const closeModal = document.getElementById('closeModal');

    if (sizeTableBtn && sizeModal && closeModal) {
        sizeTableBtn.addEventListener('click', () => sizeModal.classList.add('active'));
        closeModal.addEventListener('click', () => sizeModal.classList.remove('active'));
        sizeModal.addEventListener('click', (e) => {
            if (e.target === sizeModal) sizeModal.classList.remove('active');
        });
    }

    const addToCartBtn = document.querySelector('.add-to-cart-btn-page');
    const cartNotification = document.getElementById('cartNotification');

    if (addToCartBtn && cartNotification) {
        const cartCounterEl = document.getElementById('cartCounter');
        const getSize = () => {
            const box = document.querySelector('#sizeGrid .size-box.active');
            return box ? box.querySelector('span').textContent.trim() : null;
        };

        if (getCart().some(i => String(i.id) === String(productData.id))) {
            addToCartBtn.textContent = 'В КОРЗИНЕ';
        }

        addToCartBtn.addEventListener('click', () => {
            const size = getSize();
            if (needsSize && !size) {
                const err = document.getElementById('sizeError');
                if (err) {
                    err.classList.add('visible');
                    err.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    clearTimeout(err._t);
                    err._t = setTimeout(() => err.classList.remove('visible'), 2500);
                }
                return;
            }


            let cart = getCart();
            const existingItem = cart.find(item =>
                String(item.id) === String(productData.id) && (item.size || '') === size
            );

            if (existingItem) {
                existingItem.qty = (existingItem.qty || 1) + 1;
            } else {
                cart.push({
                    id: productData.id,
                    brand: productData.brand,
                    name: productData.name,
                    price: Number(productData.price) || 0,
                    oldPrice: productData.oldPrice ? Number(productData.oldPrice) : null,
                    image: productData.image || 'img/section1/img1.svg',
                    size: needsSize ? size : null,
                    qty: 1
                });
            }

            localStorage.setItem('cart', JSON.stringify(cart));
            if (cartCounterEl) cartCounterEl.textContent = cart.reduce((s, i) => s + (i.qty || 1), 0);

            addToCartBtn.textContent = 'В КОРЗИНЕ';
            cartNotification.classList.add('show');
            clearTimeout(cartNotification._t);
            cartNotification._t = setTimeout(() => {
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

    const brandsDB = {
        'LOUBOUTIN': {
            desc: 'Кристиан Лубутен — французский дизайнер, основавший свой бренд в 1991 году. Он начал карьеру в знаменитом доме Charles Jourdan, а позже стал личным помощником Роже Вивье. В 1992 году Лубутен открыл собственный салон в Париже. Его туфли с красной подошвой стали настоящим символом роскоши и элегантности, покорив мировые подиумы и красные дорожки.',
            color: 'Насыщенный бордовый', params: 'Верх: 100% кожа; Подкладка: 100% кожа; Подошва: кожа с фирменным красным лаком.'
        },
        'AIDINI': {
            desc: 'AIDINI — итальянский бренд, специализирующийся на производстве женской обуви. Основной акцент делается на высокое качество материалов и классические силуэты, которые подходят для повседневной носки и деловых встреч. Модели бренда отличаются комфортной колодкой и износостойкостью.',
            color: 'Пудровый беж', params: 'Верх: натуральная замша; Подкладка: текстиль; Подошва: резина.'
        },
        'BADEN': {
            desc: 'BADEN — бренд, создающий сумки и аксессуары для активных и современных людей. Философия марки заключается в сочетании функциональности и стиля. В коллекциях представлены как вместительные шопперы, так и компактные модели для вечерних выходов.',
            color: 'Глубокий черный', params: 'Материал: экокожа премиум-класса; Фурнитура: матовое золочение; Внутренний карман на молнии.'
        },
        'MVST': {
            desc: 'Коллекции бренда MVST создаются на ведущих фабриках Италии. Все начинается с подбора материалов от местных мануфактур. Кашемир, отборный шелк Mulberry, шерсть мериноса, викуньи и альпака поставляют Loro Piana, Cariaggi, Colombo и Vitale Barberis Canonico, костюмные ткани — Reda 1865, деним — Candiani, водоотталкивающий хлопок, лен — Olmetex. Для верхней одежды используют испанскую овчину, мех, высокотехнологичный нейлон, гусиный пух и утеплитель Thermore. Гладкая кожа комбинируется с замшей и каракульчой, струящийся атлас — с разными видами трикотажа.',
            color: 'Слоновая кость', params: 'Материал: 100% шерсть мериноса; Производство: Италия; Уход: только сухая чистка.'
        },
        'LE SILLA': {
            desc: 'Супруги Энио Силла и Моника Чиаббатини основали бренд обуви Le Silla в 1994 году. Роль креативного директора взял на себя Энио, а Моника начала заниматься позиционированием бренда — и это сработало: эффектная, комфортная и утонченная женская обувь на каблуках, вручную изготовленная в главном «обувном» регионе Италии — Марке, немедленно нашла поклонниц не только на родине, но и по всему миру. Знаковыми моделями Le Silla считаются туфли Vivienne, Les Nuances, Morgana и Vittoria на тонких высоких каблуках-шпильках.',
            color: 'Жемчужина', params: 'Верх: патентованная кожа; Каблук: 12 см; Стелька: кожаная с логотипом.'
        },

        'LESILLA': {
            desc: 'Супруги Энио Силла и Моника Чиаббатини основали бренд обуви Le Silla в 1994 году. Роль креативного директора взял на себя Энио, а Моника начала заниматься позиционированием бренда — и это сработало: эффектная, комфортная и утонченная женская обувь на каблуках, вручную изготовленная в главном «обувном» регионе Италии — Марке, немедленно нашла поклонниц не только на родине, но и по всему миру. Знаковыми моделями Le Silla считаются туфли Vivienne, Les Nuances, Morgana и Vittoria на тонких высоких каблуках-шпильках.',
            color: 'Жемчужина', params: 'Верх: патентованная кожа; Каблук: 12 см; Стелька: кожаная с логотипом.'
        },

        'JIMMY CHOO': {
            desc: 'Творческий талант Джимми Чу получил признание задолго до основания бренда с его именем. В 1980-х малазийский дизайнер, работавший в маленькой мастерской на востоке Лондона, уже создавал туфли для британской элиты, в том числе принцессы Дианы. Сегодня Jimmy Choo — это синоним гламура и роскоши, а его обувь носят звезды первой величины.',
            color: 'Пыльная роза', params: 'Верх: атлас; Декор: кристаллы Swarovski; Каблук: 10 см.'
        },
        'PARIS TEXAS': {
            desc: '«Мы работаем на контрастах: парижская элегантность встречается с техасским колоритом, шпильки соседствуют с ковбойскими каблуками», — так формулирует философию Paris Texas креативный директор бренда Аннамария Бривио, основавшая его в 2015 году вместе с сестрой Маргеритой. Известность марке принесли высокие сапоги со змеиным узором, о которых заговорили в 2018-м после яркого выхода Эмили Ратаковски на миланской Неделе моды.',
            color: 'Змеиный принт', params: 'Верх: кожа с принтом; Высота голенища: 45 см; Каблук: 9 см.'
        },
        'GIANVITO ROSSI': {
            desc: 'До 2006 года дизайнер Джанвито Росси работал в компании своего отца — Sergio Rossi, пока не создал собственный бренд женской обуви. Первым делом он запустил ограниченную серию босоножек Portofino, изготовленных опытными ремесленниками из лучшей итальянской кожи. Модель принесла бренду первую популярность и до сих пор остается бестселлером.',
            color: 'Классический нюд', params: 'Верх: телячья кожа; Каблук: 105 мм; Подошва: кожа.'
        },
        'AMINA MUADDI': {
            desc: 'Обувь, созданную Аминой Муадди, легко узнать по одной детали — каблукам, похожим на бокал для мартини. В них сочетаются устойчивость и изящество, винтажное очарование и современность. Добавить к этому ослепительно яркую палитру и изобилие сияющего декора — и получится ДНК бренда, история которого началась в 2018 году.',
            color: 'Металлик', params: 'Верх: лаковая кожа; Каблук: скульптурный мартини-стакан; Декор: стразы.'
        },
        'SAINT LAURENT': {
            desc: 'Оказавшись в 21 год креативным директором Christian Dior, Ив Сен-Лоран отказался тихо охранять наследие Диора и начал воплощать собственные, довольно радикальные для 1950-х идеи. Узнав, что руководство бренда собирается его уволить, дизайнер открыл собственный бренд, где смог развернуться на полную мощность: ввести в моду понятие «унисекс» и прет-а-порте, одеть женщин в «мужской» смокинг.',
            color: 'Черный глянец', params: 'Материал: телячья кожа; Фурнитура: серебристый металл; Логотип: YSL.'
        },
        'MOSCHINO': {
            desc: 'В 1983 году итальянец Франко Москино пошел наперекор элитарной итальянской моде и создал ироничный бренд, каждая из коллекций которого была своеобразной шпилькой в сторону «серьезных» марок. Когда у Moschino появилась вторая, более демократичная линия, дизайнер назвал ее просто — Cheap and Chic. Дело Москино до 2023 года продолжал дизайнер Джереми Скотт, при котором в коллекции появились культовые вещи.',
            color: 'Красный с принтом', params: 'Материал: нейлон; Подкладка: текстиль; Особенность: ироничный принт.'
        },
        'PRADA': {
            desc: 'Марио Прада начал производство кожаных аксессуаров для аристократии в Милане в 1913 году. Первые чемоданы и дорожные сумки его авторства продавались в престижной торговой галерее Виктора-Эммануила II, а всего через шесть лет после основания бренд стал официальным поставщиком итальянского королевского двора.',
            color: 'Глубокий изумруд', params: 'Материал: сафьяновая кожа; Фурнитура: золото; Производство: Италия.'
        },
        'BALMAIN': {
            desc: 'Современному успеху Balmain под руководством креативного директора Оливье Рустена, который занимал пост с 2011 года, предшествовали больше 60 лет ежедневной работы парижского ателье, основанного кутюрье Пьером Бальманом. Свое первое шоу модельер провел в 1945 году в самом центре французской столицы.',
            color: 'Золотая фурнитура', params: 'Материал: ламбская кожа; Особенность: архитектурный крой; Декор: массивные пуговицы.'
        },
        'VALENTINO': {
            desc: 'Имя Valentino итальянскому бренду подарил один из его основателей — Валентино Гаравани, который вместе с партнером Джанкарло Джаметти в 1960 году запустил линию женской одежды, которую уже через несколько лет носил весь цвет европейской и американской культуры.',
            color: 'Классический красный', params: 'Материал: атлас; Декор: бант; Подкладка: шелк.'
        },
        'TOTEME': {
            desc: 'Концепция бренда TOTEME появилась у Элин Клинг в ситуации, когда требовались быстрые решения: обрушившийся на Нью-Йорк ураган «Сэнди» заставил ее экстренно собирать чемодан почти в полной темноте. Именно тогда fashion-блогер поняла, что в гардеробе должны быть простые вещи, которые идеально сочетаются друг с другом.',
            color: 'Теплый песочный', params: 'Материал: 100% хлопок; Крой: оверсайз; Уход: машинная стирка при 30°.'
        },
        'BRUNELLO CUCINELLI': {
            desc: 'В 1978 году бизнесмен и филантроп Брунелло Кучинелли, с юности питавший интерес к моде и мастерству итальянских ремесленников, основал именной бренд одежды из кашемира. Переломный момент в истории компании настал спустя семь лет, когда Кучинелли перенес штаб-квартиру в Соломео — небольшую средневековую деревню недалеко от Перуджи.',
            color: 'Серый меланж', params: 'Материал: 100% кашемир; Производство: Италия; Крой: свободный.'
        },
        'ALAIA': {
            desc: '«Основа всей моды — тело», — это высказывание Аззедина Алайи, признанного King of Cling, как нельзя лучше отражает его подход к созданию одежды. Кутюрье творил платья, словно скульптор, прямо на фигурах моделей. Так получалось подчеркнуть женственные формы, придав им изящество статуэтки.',
            color: 'Глубокий черный', params: 'Материал: вискоза с эластаном; Особенность: облегающий силуэт; Уход: деликатная стирка.'
        },
        'BLUMARINE': {
            desc: 'Один из самых ярких итальянских брендов 2000-х, Blumarine, создан в 1977 году супругами Анной Молинари и Джанпаоло Тарабини. Первый масштабный успех им обеспечили рекламные кампании 1990-х, снятые Хельмутом Ньютоном и Эллен фон Унверт.',
            color: 'Нежно-розовый', params: 'Материал: кружево; Подкладка: шелк; Длина: макси.'
        },
        'SELF-PORTRAIT': {
            desc: 'Восхождение Хана Чонга на модный олимп началось еще в Малайзии — с посещения художественных курсов и организации показов. В 22 года он прилетел в Лондон, где закончил колледж искусств Central Saint Martins. Собрав весь полученный опыт, в 2013 году Чонг основал собственную марку Self-Portrait, воспевающую современную женственность.',
            color: 'Белый с кружевом', params: 'Материал: гипюр; Крой: приталенный; Длина: миди.'
        },
        'ALESSANDRA RICH': {
            desc: 'Предмет творческого исследования Алессандры Рич, основавшей именной бренд в 2010 году, — все многообразие и яркость современной женственности. Дизайнер объединяет романтичную невинность и бунтарскую смелость, почти консервативную элегантность и иронию.',
            color: 'Изумрудный с принтом', params: 'Материал: твид; Декор: стразы; Крой: жакет с баской.'
        },
        'GUCCI': {
            desc: 'Более чем столетняя история Gucci началась в 1921 году во Флоренции, где Гуччио Гуччи открыл мастерскую по изготовлению чемоданов, седел и сапог для верховой езды. Высокое мастерство и бескомпромиссное качество изделий принесли компании известность, а ее ассортимент постепенно начал расширяться.',
            color: 'Фирменный зеленый', params: 'Материал: канвас с монограммой; Фурнитура: золото; Производство: Италия.'
        },
        'ELIE SAAB': {
            desc: 'Эли Сааб начал свой путь в мире высокой моды в 1982 году с открытия в Бейруте небольшого свадебного ателье. Скоро слава о творениях 18-летнего ливанца вышла за пределы его родины — роскошными нарядами заинтересовались критики. Сегодня редкая красная дорожка обходится без образов от Elie Saab.',
            color: 'Пудровый персик', params: 'Материал: шифон; Декор: вышивка бисером; Длина: в пол.'
        },
        'GIUSEPPE DI MORABITO': {
            desc: 'В 2015 году молодой итальянский дизайнер Джузеппе ди Морабито основал одноименный бренд женской одежды. Портновские навыки он перенял еще в детстве у своей матери в городке Молоккьо, но для своего бренда решил применить их в неожиданном ключе, показав молодой женской аудитории яркую и жизнерадостную моду 1980-х.',
            color: 'Ярко-фуксия', params: 'Материал: атлас; Крой: корсет; Длина: мини.'
        },
        'JIL SANDER': {
            desc: 'Немецкий дизайнер Жиль Сандер основала одноименный бренд в 1968 году. Первую коллекцию отличали чистота линий, иллюзорная простота кроя и высокая функциональность, эти слагаемые стали характерными чертами Jil Sander. До 2025 года наследие Жиль Сандер бережно хранили Люси и Люк Мейер.',
            color: 'Холодный серый', params: 'Материал: шерсть; Крой: минималистичный; Уход: химчистка.'
        },
        'DOLCE & GABBANA': {
            desc: 'Дизайнеры Доменико Дольче и Стефано Габбана основали одноименный бренд в 1984 году. Их первая коллекция Real Women отличалась смелым дизайном, чувственностью, подчеркнутой женственностью и театральностью. Именно эти черты впоследствии станут узнаваемым почерком дизайнерского дуэта.',
            color: 'Красный с цветочным принтом', params: 'Материал: шелк; Декор: кружево; Особенность: корсетный верх.'
        },
        'CHLOÉ': {
            desc: 'В 1952 году Габриэль Агьен, переехавшая в Париж из Египта, бросает вызов формальностям высокой моды и создает бренд Chloé, воплощая витавшую в воздухе концепцию prêt-à-porter de luxe. Дебютный показ в богемном кафе Café de Flore определяет стилистику марки — мягкие линии, естественность и французский шик.',
            color: 'Теплый карамельный', params: 'Материал: кожа; Фурнитура: латунь; Особенность: мягкая структура.'
        }
    };

    const brandKey = productData.brand.toUpperCase();
    const brandInfo = brandsDB[brandKey] || {
        desc: 'Информация о бренде уточняется.',
        color: 'Уточняется',
        params: 'Информация о параметрах уточняется.'
    };

    document.querySelector('.about-brand p').textContent = brandInfo.desc;
    document.getElementById('paramBrand').textContent = productData.brand;
    document.querySelector('.params-table tr:nth-child(2) td:nth-child(2)').textContent = brandInfo.color;
    document.querySelector('.params-table tr:nth-child(3) td:nth-child(2)').textContent = brandInfo.params;
    document.querySelector('.params-table tr:nth-child(5) td:nth-child(2)').textContent = 7000000 + Math.floor(Math.random() * 900000);

    if (isShoes) {
        const sizeCell = document.querySelector('.params-table tr:nth-child(7) td:nth-child(2)');
        if (sizeCell) sizeCell.textContent = 'Размер 38. Рост: 175 см.';

    } else if (isClothes) {
        document.querySelector('.params-table tr:nth-child(7) td:nth-child(2)').textContent = 'Размер S. Рост: 175 см.';
    } else {
        document.querySelector('.params-table tr:nth-child(7)').style.display = 'none';
    }
});
