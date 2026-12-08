document.addEventListener('DOMContentLoaded', () => {
    const cart = getCart();
    const summaryList = document.getElementById('summaryList');
    const checkoutForm = document.getElementById('checkoutForm');
    const placeOrderBtn = document.getElementById('placeOrderBtn');

    if (!summaryList || !checkoutForm || !placeOrderBtn) return;

    if (!cart.length) {
        checkoutForm.innerHTML =
            '<h2 class="cart-title">ОФОРМЛЕНИЕ ЗАКАЗА</h2>' +
            '<p class="cart-empty">В корзине пока пусто</p>';
        return;
    }

    let profile = {};
    try { profile = JSON.parse(localStorage.getItem('userProfile')) || {}; } catch (e) {}

    const fioInput = document.getElementById('fioInput');
    const emailInput = document.getElementById('emailInput');
    const phoneInput = document.getElementById('phoneInput');
    const addressSelect = document.getElementById('addressSelect');
    const errorBox = document.getElementById('checkoutError');

    if (profile.fio) fioInput.value = profile.fio;
    if (profile.email) emailInput.value = profile.email;
    if (profile.phone) phoneInput.value = profile.phone;

    const total = cart.reduce((s, i) => s + (Number(i.price) || 0) * (i.qty || 1), 0);
    const count = cart.reduce((s, i) => s + (i.qty || 1), 0);

    summaryList.innerHTML = cart.map(item => {
        const itemSum = (Number(item.price) || 0) * (item.qty || 1);
        return '<div class="summary-item">' +
            '<span class="sum-name">' + (item.brand ? item.brand + ' — ' : '') + item.name +
            (item.size ? ', ' + item.size : '') + ' × ' + (item.qty || 1) + '</span>' +
            '<span class="sum-price">' + itemSum.toLocaleString('ru-RU') + ' ₽</span>' +
        '</div>';
    }).join('');

    document.getElementById('summaryItems').textContent = count + ' шт.';
    document.getElementById('summaryTotal').textContent = total.toLocaleString('ru-RU') + ' ₽';

    phoneInput.addEventListener('input', (e) => {
        let val = e.target.value.replace(/\D/g, '');
        if (val.length > 11) val = val.slice(0, 11);
        e.target.value = val ? '+' + val : '';
    });

    [fioInput, emailInput, phoneInput].forEach(inp => {
        inp.addEventListener('input', () => inp.classList.remove('error'));
    });
    addressSelect.addEventListener('change', () => addressSelect.classList.remove('error'));

    const showError = (message) => {
        errorBox.textContent = message;
        errorBox.classList.add('visible');
        errorBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
        clearTimeout(errorBox._t);
        errorBox._t = setTimeout(() => errorBox.classList.remove('visible'), 3000);
    };

    placeOrderBtn.addEventListener('click', () => {
        const fio = fioInput.value.trim();
        const email = emailInput.value.trim();
        const phone = phoneInput.value.trim();
        const address = addressSelect.value;

        [fioInput, emailInput, phoneInput, addressSelect].forEach(el => el.classList.remove('error'));

        if (!fio || !email || !phone || !address) {
            if (!fio) fioInput.classList.add('error');
            if (!email) emailInput.classList.add('error');
            if (!phone) phoneInput.classList.add('error');
            if (!address) addressSelect.classList.add('error');
            showError('Пожалуйста, заполните все поля');
            return;
        }

        const fioRegex = new RegExp('^[А-Яа-яЁё\\s]+$');
        if (!fioRegex.test(fio)) {
            showError('В поле ФИО можно вводить только русские буквы');
            return;
        }

        const emailRegex = new RegExp('^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$');
        if (!emailRegex.test(email)) {
            showError('Введите корректный email (например, ivanov@mail.ru)');
            return;
        }

        const phoneRegex = new RegExp('^\\+\\d{11}$');
        if (!phoneRegex.test(phone)) {
            showError('Введите корректный номер: 11 цифр, начиная с +');
            return;
        }

        const delivery = 'Самовывоз из магазина';
        const payment = document.querySelector('input[name="payment"]:checked').value;

        const orderNumber = 'ML' + Math.floor(100000000 + Math.random() * 900000000);
        const order = {
            number: orderNumber,
            date: new Date().toLocaleString('ru-RU'),
            items: cart,
            total: total,
            delivery: delivery,
            address: address,
            payment: payment,
            customer: { fio: fio, email: email, phone: phone }
        };
        localStorage.setItem('lastOrder', JSON.stringify(order));

        localStorage.setItem('cart', JSON.stringify([]));
        updateCartCounter();

        checkoutForm.style.display = 'none';
        document.getElementById('checkoutSuccess').style.display = 'block';
        document.getElementById('orderNumber').textContent = orderNumber;
        document.getElementById('orderSum').textContent = total.toLocaleString('ru-RU') + ' ₽';
        document.getElementById('orderEmail').textContent = email;
        document.getElementById('orderCity').textContent = address;
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    updateFavCounter();
    updateCartCounter();
});
