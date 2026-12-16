
const API_URL = 'http://localhost:8080/api/public/restaurants/marchello/menu';

// =========================
// HTML ESCAPE
// =========================

function escapeHTML(value) {
    return String(value ?? '').replace(/[&<>"']/g, function (character) {
        const entities = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;'
        };

        return entities[character];
    });
}

// =========================
// CREATE CATEGORY ID
// =========================

function createCategoryId(name, index) {
    const slug = String(name)
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');

    return slug || `category-${index}`;
}

// =========================
// LOAD PUBLIC MENU
// =========================

async function loadMenu() {
    const categoryNav = document.querySelector('.category-nav');
    const menuContainer = document.querySelector('.menu-container');

    try {
        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error('Menito momentalno ne e dostapno.');
        }

        const data = await response.json();

        displayRestaurantInfo(data.restaurant);
        displayCategories(data.categories, categoryNav, menuContainer, data.menu.currency);

    } catch (error) {
        console.error('Menu loading error:', error);

        menuContainer.innerHTML = `
            <p style="text-align:center; color:#aaa; padding:40px 15px;">
                Menito momentalno ne e dostapno. Obidete se podocna.
            </p>
        `;
    }
}

// =========================
// RESTAURANT INFORMATION
// =========================

function displayRestaurantInfo(restaurant) {
    document.querySelector('.restaurant-info h1').textContent =
        restaurant.name.toUpperCase();

    document.querySelector('.footer h2').textContent =
        restaurant.name.toUpperCase();

    document.querySelector('.footer small').textContent =
        `© ${new Date().getFullYear()} ${restaurant.name}. All rights reserved.`;

    if (restaurant.logoUrl) {
        document.querySelector('.logo').src = restaurant.logoUrl;
    }
}

// =========================
// DISPLAY CATEGORIES
// =========================

function displayCategories(categories, categoryNav, menuContainer, currency) {
    categoryNav.innerHTML = '';
    menuContainer.innerHTML = '';

    if (!categories || categories.length === 0) {
        menuContainer.innerHTML = `
            <p style="text-align:center; color:#aaa; padding:40px;">
                Nema aktivni kategorii vo menito.
            </p>
        `;
        return;
    }

    categories.forEach((category, index) => {
        const categoryId = createCategoryId(category.name, index);

        // Category navigation
        const link = document.createElement('a');
        link.href = `#${categoryId}`;
        link.textContent = category.name;

        categoryNav.appendChild(link);

        // Category section
        const section = document.createElement('section');
        section.className = 'menu-section';
        section.id = categoryId;

        section.innerHTML = `
            <div class="section-heading">
                <span>${String(index + 1).padStart(2, '0')}</span>
                <h2>${escapeHTML(category.name.toUpperCase())}</h2>
            </div>

            <div class="menu-grid">
                ${createProductsHTML(category.products, currency)}
            </div>
        `;

        menuContainer.appendChild(section);
    });
}

// =========================
// CREATE PRODUCTS HTML
// =========================

function createProductsHTML(products, currency) {
    if (!products || products.length === 0) {
        return `
            <p style="color:#aaa;">
                Nema dostupni proizvodi vo ovaa kategorija.
            </p>
        `;
    }

    return products.map(product => {
        const imageButton = product.imageUrl
            ? `
                <button
                    class="photo-button"
                    type="button"
                    data-image="${escapeHTML(product.imageUrl)}">
                    <span>Pogledni fotografija</span>
                    <span>↗</span>
                </button>
            `
            : '';

        const price = new Intl.NumberFormat('mk-MK', {
            minimumFractionDigits: 0,
            maximumFractionDigits: 2
        }).format(Number(product.price));

        return `
            <article class="menu-card">
                <div class="product-info">
                    <h3>${escapeHTML(product.name.toUpperCase())}</h3>
                    <p>${escapeHTML(product.description || '')}</p>
                </div>

                <div class="product-bottom">
                    <strong>${price} ${escapeHTML(currency)}</strong>
                    ${imageButton}
                </div>
            </article>
        `;
    }).join('');
}

// =========================
// OPEN IMAGE
// =========================

function openImage(imagePath) {
    const modal = document.getElementById('imageModal');
    const modalImage = document.getElementById('modalImage');

    modalImage.src = imagePath;
    modal.classList.add('active');

    document.body.style.overflow = 'hidden';
}

// =========================
// CLOSE IMAGE
// =========================

function closeImage(event) {
    if (event && event.target.tagName !== 'BUTTON') {
        return;
    }

    const modal = document.getElementById('imageModal');
    const modalImage = document.getElementById('modalImage');

    modal.classList.remove('active');

    document.body.style.overflow = '';

    setTimeout(() => {
        modalImage.src = '';
    }, 300);
}

// =========================
// IMAGE BUTTON CLICK
// =========================

document.addEventListener('click', function(event) {
    const button = event.target.closest('.photo-button');

    if (button) {
        openImage(button.dataset.image);
    }
});

// =========================
// CLOSE WITH ESCAPE
// =========================

document.addEventListener('keydown', function(event) {
    if (event.key === 'Escape') {
        const modal = document.getElementById('imageModal');

        if (modal.classList.contains('active')) {
            closeImage();
        }
    }
});

// =========================
// LOAD MENU ON PAGE LOAD
// =========================

document.addEventListener('DOMContentLoaded', loadMenu);
