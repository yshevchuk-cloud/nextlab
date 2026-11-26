'use strict';

// Логіка 4 фільтрів меню та масив страв у js/app.js залишаються без змін.

const orderForm = document.getElementById('orderForm');
const selectedDishInput = document.getElementById('selectedDish');
const orderPrice = document.getElementById('orderPrice');
const orderSummary = document.getElementById('orderSummary');

let selectedDish = null;

function isValidQuantity(value) {
    if (value === null || value === undefined || typeof value === 'boolean') {
        return false;
    }

    const trimmed = String(value).trim();
    if (trimmed === '') {
        return false;
    }

    const qty = Number(trimmed);
    return Number.isInteger(qty) && qty >= 1 && qty <= 5;
}

function selectDishById(dishId, dishesList = typeof dishes !== 'undefined' ? dishes : []) {
    const numericId = Number(dishId);
    const dish = dishesList.find(item => Number(item.id) === numericId) || null;
    selectDish(dish);
}

function selectDish(dish) {
    if (!dish) {
        selectedDish = null;
        if (selectedDishInput) selectedDishInput.value = '';
        if (orderPrice) orderPrice.textContent = '';
        if (orderSummary) orderSummary.hidden = true;
        return;
    }

    selectedDish = dish;
    if (selectedDishInput) {
        selectedDishInput.value = String(dish.name ?? '').trim();
    }
    if (orderPrice) {
        orderPrice.textContent = `Ціна за порцію: ${dish.price} грн`;
    }
    setFieldError('selectedDish', '');
    if (orderSummary) {
        orderSummary.hidden = true;
    }

    const orderSection = document.getElementById('order');
    if (orderSection) {
        orderSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
}

function setFieldError(fieldId, message) {
    const input = document.getElementById(fieldId);
    const error = document.getElementById(({
        studentName: 'nameError',
        studentClass: 'classError',
        selectedDish: 'dishError',
        quantity: 'quantityError'
    })[fieldId]);

    if (input) {
        input.setAttribute('aria-invalid', String(Boolean(message)));
    }
    if (error) {
        error.textContent = message;
    }
}

function validateOrder() {
    let isValid = true;

    const nameInput = document.getElementById('studentName');
    const trimmedName = nameInput ? nameInput.value.trim() : '';
    if (trimmedName.length < 2) {
        setFieldError('studentName', 'Введіть ім’я (мінімум 2 символи після пробілів).');
        isValid = false;
    } else {
        setFieldError('studentName', '');
    }

    const classInput = document.getElementById('studentClass');
    const trimmedClass = classInput ? classInput.value.trim() : '';
    if (!trimmedClass) {
        setFieldError('studentClass', 'Оберіть клас зі списку.');
        isValid = false;
    } else {
        setFieldError('studentClass', '');
    }

    const trimmedDish = selectedDishInput ? selectedDishInput.value.trim() : '';
    if (!selectedDish || !trimmedDish || typeof selectedDish.price !== 'number') {
        setFieldError('selectedDish', 'Оберіть страву кнопкою «Замовити».');
        isValid = false;
    } else {
        setFieldError('selectedDish', '');
    }

    const quantityInput = document.getElementById('quantity');
    const rawQuantity = quantityInput ? quantityInput.value : '';
    if (!isValidQuantity(rawQuantity)) {
        setFieldError('quantity', 'Вкажіть цілу кількість порцій від 1 до 5.');
        isValid = false;
    } else {
        setFieldError('quantity', '');
    }

    return isValid;
}

function calculateTotal() {
    const quantityInput = document.getElementById('quantity');
    if (!selectedDish || typeof selectedDish.price !== 'number' || !quantityInput) {
        return null;
    }

    if (!isValidQuantity(quantityInput.value)) {
        return null;
    }

    const qty = Number(String(quantityInput.value).trim());
    return selectedDish.price * qty;
}

function resetConfirmation() {
    if (orderSummary) {
        orderSummary.hidden = true;
    }
}

document.addEventListener('click', event => {
    const orderBtn = event.target.closest('[data-order-dish-id], .order-btn[data-id]');
    if (!orderBtn) return;

    const dishId = orderBtn.dataset.orderDishId ?? orderBtn.dataset.id;
    selectDishById(dishId);
});

if (orderForm) {
    orderForm.addEventListener('input', resetConfirmation);
    orderForm.addEventListener('change', resetConfirmation);

    orderForm.addEventListener('submit', event => {
        event.preventDefault();
        resetConfirmation();

        if (!validateOrder()) {
            return;
        }

        const studentName = document.getElementById('studentName').value.trim();
        const studentClass = document.getElementById('studentClass').value.trim();
        const qty = Number(String(document.getElementById('quantity').value).trim());
        const total = calculateTotal();

        if (orderSummary) {
            orderSummary.textContent =
                `Успіх · ${total} грн. ` +
                `Дані перевірено. Навчальне замовлення сформовано. Замовлення не надіслано. ` +
                `Учень: ${studentName}, клас: ${studentClass}, страва: ${selectedDish.name}, кількість: ${qty}.`;
            orderSummary.hidden = false;
        }
    });
}

window.CanteenOrder = { selectDish, selectDishById, isValidQuantity };