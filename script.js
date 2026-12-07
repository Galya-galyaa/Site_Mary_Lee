document.addEventListener('DOMContentLoaded', () => {
    let currentPage = window.location.pathname.split("/").pop();
    if (currentPage === "") currentPage = "index.html"; 
    const navLinks = document.querySelectorAll('.headerNav a');
    navLinks.forEach(link => {
        if (link.getAttribute('href') === currentPage) link.classList.add('active');
    });

    const enableDragScroll = (element) => {
        if (!element) return;
        let isDown = false;
        let startX;
        let scrollLeft;

        element.addEventListener('mousedown', (e) => {
            isDown = true;
            element.style.cursor = 'grabbing';
            startX = e.pageX - element.offsetLeft;
            scrollLeft = element.scrollLeft;
        });

        element.addEventListener('mouseleave', () => {
            isDown = false;
            element.style.cursor = 'grab';
        });

        element.addEventListener('mouseup', () => {
            isDown = false;
            element.style.cursor = 'grab';
        });

        element.addEventListener('mousemove', (e) => {
            if (!isDown) return;
            e.preventDefault();
            const x = e.pageX - element.offsetLeft;
            const walk = (x - startX) * 1.5;
            element.scrollLeft = scrollLeft - walk;
        });

        element.style.cursor = 'grab';
    };

    const popularTrack = document.getElementById('popularTrack');
    const newGrid = document.querySelector('.new-grid');
    const looksGrid = document.querySelector('.looks-grid');

    enableDragScroll(popularTrack);
    enableDragScroll(newGrid);
    enableDragScroll(looksGrid);

    const viewAllPopularBtn = document.getElementById('viewAllPopularBtn');
    if (viewAllPopularBtn) {
        viewAllPopularBtn.addEventListener('click', () => {
            window.location.href = 'popular.html'; 
        });
    }

    const viewAllBtn = document.getElementById('viewAllBtn');
    if (viewAllBtn) {
        viewAllBtn.addEventListener('click', () => {
            window.location.href = 'new-collection.html'; 
        });
    }

    const viewAllLooksBtn = document.getElementById('viewAllLooksBtn');
    if (viewAllLooksBtn) {
        viewAllLooksBtn.addEventListener('click', () => {
            window.location.href = 'Looks.html'; 
        });
    }
});

document.addEventListener('DOMContentLoaded', () => {
    const cards = document.querySelectorAll('.product-card');

    cards.forEach(card => {
        card.addEventListener('click', function(e) {
            if (e.target.closest('.favorite-btn') || e.target.closest('.add-to-cart-btn')) {
                return;
            }

            const favBtn = card.querySelector('.favorite-btn');
            if (favBtn) {
                const productData = {
                    id: favBtn.getAttribute('data-id'),
                    brand: favBtn.getAttribute('data-brand'),
                    name: favBtn.getAttribute('data-name'),
                    price: parseInt(favBtn.getAttribute('data-price')),
                    oldPrice: favBtn.getAttribute('data-old-price') ? parseInt(favBtn.getAttribute('data-old-price')) : null,
                    image: favBtn.getAttribute('data-image')
                };

                console.log('Открываю товар:', productData.id, productData.name, productData.image);

                if (!productData.id) {
                    console.warn('У карточки нет data-id — миниатюры для такого товара не найдутся');
                }

                localStorage.setItem('currentProduct', JSON.stringify(productData));
                window.location.href = 'product.html';
            }
        });
    });
});

document.addEventListener('DOMContentLoaded', () => {
    const cards = document.querySelectorAll('.product-card');

    cards.forEach(card => {
        card.addEventListener('click', function(e) {
            if (e.target.closest('.favorite-btn') || e.target.closest('.add-to-cart-btn')) {
                return; 
            }

            const favBtn = card.querySelector('.favorite-btn');
            if (favBtn) {
                const productData = {
                    id: favBtn.getAttribute('data-id'),
                    brand: favBtn.getAttribute('data-brand'),
                    name: favBtn.getAttribute('data-name'),
                    price: parseInt(favBtn.getAttribute('data-price')),
                    oldPrice: favBtn.getAttribute('data-old-price') ? parseInt(favBtn.getAttribute('data-old-price')) : null,
                    image: favBtn.getAttribute('data-image')
                };

                localStorage.setItem('currentProduct', JSON.stringify(productData));
                window.location.href = 'product.html';
            }
        });
    });
});