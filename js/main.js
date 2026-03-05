document.addEventListener('DOMContentLoaded', () => {
    // --- State ---
    let currentLang = 'en';
    let cart = JSON.parse(localStorage.getItem('surgical_cart')) || [];

    // --- DOM Elements ---
    const header = document.querySelector('.header');
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const mobileCloseBtn = document.getElementById('mobile-close-btn');
    const mobileNav = document.getElementById('mobile-nav');
    const overlay = document.getElementById('overlay');
    const langBtn = document.getElementById('lang-btn');
    const langDropdown = document.getElementById('lang-dropdown');
    const currentLangText = document.getElementById('current-lang');
    const categoryBtns = document.querySelectorAll('.filter-btn');
    const productGrid = document.getElementById('product-grid');
    const toast = document.getElementById('toast');
    const toastMsg = document.getElementById('toast-msg');
    const contactForm = document.getElementById('contact-form');

    // --- Header Scroll Effect ---
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });

    // --- Mobile Menu Toggle ---
    function toggleMobileMenu() {
        mobileNav.classList.toggle('open');
        overlay.classList.toggle('show');
    }

    mobileMenuBtn.addEventListener('click', toggleMobileMenu);
    mobileCloseBtn.addEventListener('click', toggleMobileMenu);
    overlay.addEventListener('click', () => {
        mobileNav.classList.remove('open');
        overlay.classList.remove('show');
        langDropdown.classList.remove('show');
    });

    // Close mobile menu on link click
    document.querySelectorAll('.mobile-link').forEach(link => {
        link.addEventListener('click', toggleMobileMenu);
    });

    // --- Language Switcher ---
    langBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        langDropdown.classList.toggle('show');
    });

    document.addEventListener('click', (e) => {
        if (!langBtn.contains(e.target) && !langDropdown.contains(e.target)) {
            langDropdown.classList.remove('show');
        }
    });

    langDropdown.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const lang = e.target.getAttribute('data-lang');
            setLanguage(lang);
            langDropdown.classList.remove('show');
        });
    });

    function setLanguage(lang) {
        currentLang = lang;

        // Update button text
        const langNames = { 'en': 'English', 'ur': 'اردو (Urdu)', 'ar': 'العربية (Arabic)', 'fr': 'Français (French)' };
        currentLangText.textContent = langNames[lang];

        // Handle RTL
        if (lang === 'ur' || lang === 'ar') {
            document.body.classList.add('rtl');
        } else {
            document.body.classList.remove('rtl');
        }

        // Translate texts
        document.querySelectorAll('[data-i18n]').forEach(el => {
            const key = el.getAttribute('data-i18n');
            if (translations[lang] && translations[lang][key]) {
                if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
                    el.placeholder = translations[lang][key];
                } else {
                    el.textContent = translations[lang][key];
                }
            }
        });

        // Re-render products to update translated names
        renderProducts('all');
    }

    // --- Product Gallery ---
    function renderProducts(filter) {
        if (!productGrid) return;

        productGrid.innerHTML = '';
        const filteredProducts = filter === 'all' ? products : products.filter(p => p.category === filter);

        filteredProducts.forEach(product => {
            // Get translated name if available, else fallback to english
            let displayName = product.name;
            if (currentLang === 'ar' && product.name_ar) displayName = product.name_ar;
            if (currentLang === 'ur' && product.name_ur) displayName = product.name_ur;

            // Get translated labels
            const matLabel = translations[currentLang]?.spec_material || translations['en'].spec_material;
            const finLabel = translations[currentLang]?.spec_finish || translations['en'].spec_finish;
            const btnLabel = translations[currentLang]?.btn_add_cart || translations['en'].btn_add_cart;

            const card = document.createElement('div');
            card.className = 'product-card';
            card.innerHTML = `
                <div class="product-img">
                    <img src="${product.image}" alt="${displayName}" loading="lazy">
                </div>
                <div class="product-info">
                    <h3>${displayName}</h3>
                    <div class="product-specs">
                        <p><strong>${matLabel}:</strong> ${product.material}</p>
                        <p><strong>${finLabel}:</strong> ${product.finish}</p>
                    </div>
                    <div class="product-footer">
                        <span class="product-price">${product.price}</span>
                        <button class="btn-primary add-to-cart" data-id="${product.id}">
                            <i class="fa-solid fa-cart-shopping"></i> <span class="btn-text">${btnLabel}</span>
                        </button>
                    </div>
                </div>
            `;
            productGrid.appendChild(card);
        });

        // Re-attach Add to Cart events
        document.querySelectorAll('.add-to-cart').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const btnEl = e.currentTarget;
                const id = btnEl.getAttribute('data-id');
                addToCart(id);

                // Visual feedback
                const icon = btnEl.querySelector('i');
                const text = btnEl.querySelector('.btn-text');
                const origIcon = icon.className;

                icon.className = 'fa-solid fa-check';
                btnEl.classList.add('added');

                setTimeout(() => {
                    icon.className = origIcon;
                    btnEl.classList.remove('added');
                }, 2000);
            });
        });
    }

    // Category Filtering
    categoryBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            categoryBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            renderProducts(btn.getAttribute('data-filter'));
        });
    });

    // --- Mock Add to Cart ---
    function addToCart(productId) {
        cart.push(productId);
        localStorage.setItem('surgical_cart', JSON.stringify(cart));
        showToast();
    }

    function showToast() {
        let msg = "Item added to cart!";
        if (currentLang === 'ar') msg = "تمت إضافة العنصر إلى السلة!";
        if (currentLang === 'ur') msg = "آئٹم کارٹ میں شامل کر دیا گیا!";
        if (currentLang === 'fr') msg = "Article ajouté au panier!";

        toastMsg.textContent = msg;
        toast.classList.add('show');
        setTimeout(() => toast.classList.remove('show'), 3000);
    }

    // --- Active Link highlighting on Scroll ---
    const sections = document.querySelectorAll('section[id]');

    window.addEventListener('scroll', () => {
        let scrollY = window.pageYOffset;

        sections.forEach(current => {
            const sectionHeight = current.offsetHeight;
            const sectionTop = current.offsetTop - 100;
            const sectionId = current.getAttribute('id');

            if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
                document.querySelector('.nav-links a[href*=' + sectionId + ']').classList.add('active');
            } else {
                const link = document.querySelector('.nav-links a[href*=' + sectionId + ']');
                if (link) link.classList.remove('active');
            }
        });
    });

    // --- Contact Form Mock Submit ---
    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const btn = contactForm.querySelector('button[type="submit"]');
            const origText = btn.textContent;

            btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i>';
            btn.disabled = true;

            setTimeout(() => {
                btn.innerHTML = '<i class="fa-solid fa-check"></i> Sent Successfully';
                btn.style.backgroundColor = '#10B981';
                contactForm.reset();

                setTimeout(() => {
                    btn.textContent = origText;
                    btn.style.backgroundColor = '';
                    btn.disabled = false;
                }, 3000);
            }, 1500);
        });
    }

    // --- Initialize ---
    setLanguage(currentLang);
});
