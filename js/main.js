/**
 * Storeify Watches - Main JavaScript Module
 * Handles all user-side functionality
 */

// ==================== STATE MANAGEMENT ====================
const state = {
    products: [],
    categories: [],
    currentCategory: 'all',
    searchQuery: '',
    selectedProduct: null,
    selectedColor: null,
    isLoading: false
};

// ==================== INITIALIZATION ====================
document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
});

async function initializeApp() {
    // Initialize Supabase
    initSupabase();
    
    // Setup navigation
    setupNavigation();
    
    // Setup mobile menu
    setupMobileMenu();
    
    // Load initial data based on page
    const currentPage = getCurrentPage();
    
    switch(currentPage) {
        case 'home':
            await loadHomePage();
            break;
        case 'products':
            await loadProductsPage();
            break;
        case 'product':
            await loadProductDetailPage();
            break;
    }
}

function getCurrentPage() {
    const path = window.location.pathname;
    if (path.includes('product.html')) return 'product';
    if (path.includes('products.html')) return 'products';
    return 'home';
}

// ==================== NAVIGATION ====================
function setupNavigation() {
    const navbar = document.querySelector('.navbar');
    if (!navbar) return;
    
    // Add scroll effect
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });
}

function setupMobileMenu() {
    const menuBtn = document.querySelector('.mobile-menu-btn');
    const navLinks = document.querySelector('.nav-links');
    
    if (!menuBtn || !navLinks) return;
    
    menuBtn.addEventListener('click', () => {
        navLinks.classList.toggle('active');
        
        // Animate hamburger
        const spans = menuBtn.querySelectorAll('span');
        if (navLinks.classList.contains('active')) {
            spans[0].style.transform = 'rotate(45deg) translate(5px, 5px)';
            spans[1].style.opacity = '0';
            spans[2].style.transform = 'rotate(-45deg) translate(5px, -5px)';
        } else {
            spans[0].style.transform = 'none';
            spans[1].style.opacity = '1';
            spans[2].style.transform = 'none';
        }
    });
    
    // Close menu when clicking a link
    navLinks.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
            navLinks.classList.remove('active');
            const spans = menuBtn.querySelectorAll('span');
            spans[0].style.transform = 'none';
            spans[1].style.opacity = '1';
            spans[2].style.transform = 'none';
        });
    });
}

// ==================== HOME PAGE ====================
async function loadHomePage() {
    // Load categories
    renderCategories();
    
    // Load featured products
    await loadFeaturedProducts();
    
    // Animate elements on scroll
    setupScrollAnimations();
}

function renderCategories() {
    const container = document.getElementById('categories-grid');
    if (!container) return;
    
    const categories = CONFIG.categories.filter(cat => cat.id !== 'all');
    
    container.innerHTML = categories.map(category => `
        <div class="category-card" onclick="navigateToCategory('${category.id}')">
            <div class="category-icon">${category.icon}</div>
            <h3 class="category-name">${category.name}</h3>
            <p class="category-count">View Products</p>
        </div>
    `).join('');
}

function navigateToCategory(categoryId) {
    window.location.href = `products.html?category=${categoryId}`;
}

async function loadFeaturedProducts() {
    const container = document.getElementById('featured-products');
    if (!container) return;
    
    showLoading(container);
    
    const { data: products, error } = await fetchFeaturedProducts(4);
    
    if (error) {
        console.error('Error loading featured products:', error);
    }
    
    state.products = products;
    renderProducts(products, container);
}

// ==================== PRODUCTS PAGE ====================
async function loadProductsPage() {
    // Get URL parameters
    const urlParams = new URLSearchParams(window.location.search);
    const categoryParam = urlParams.get('category');
    const searchParam = urlParams.get('search');
    
    if (categoryParam) {
        state.currentCategory = categoryParam;
    }
    if (searchParam) {
        state.searchQuery = searchParam;
        const searchInput = document.getElementById('search-input');
        if (searchInput) searchInput.value = searchParam;
    }
    
    // Setup filters
    setupCategoryFilters();
    setupSearch();
    
    // Load products
    await loadAllProducts();
}

function setupCategoryFilters() {
    const container = document.getElementById('category-filters');
    if (!container) return;
    
    container.innerHTML = CONFIG.categories.map(cat => `
        <button 
            class="category-filter-btn ${state.currentCategory === cat.id ? 'active' : ''}"
            onclick="filterByCategory('${cat.id}')"
        >
            ${cat.icon} ${cat.name}
        </button>
    `).join('');
}

function setupSearch() {
    const searchInput = document.getElementById('search-input');
    if (!searchInput) return;
    
    let debounceTimer;
    searchInput.addEventListener('input', (e) => {
        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(() => {
            state.searchQuery = e.target.value;
            loadAllProducts();
        }, 300);
    });
}

async function loadAllProducts() {
    const container = document.getElementById('products-grid');
    const countElement = document.getElementById('products-count');
    
    if (!container) return;
    
    showLoading(container);
    
    const options = {};
    if (state.currentCategory !== 'all') {
        options.category = state.currentCategory;
    }
    if (state.searchQuery) {
        options.search = state.searchQuery;
    }
    
    const { data: products, error } = await fetchProducts(options);
    
    if (error) {
        console.error('Error loading products:', error);
    }
    
    state.products = products;
    
    if (countElement) {
        countElement.textContent = `Showing ${products.length} product${products.length !== 1 ? 's' : ''}`;
    }
    
    renderProducts(products, container);
}

function filterByCategory(categoryId) {
    state.currentCategory = categoryId;
    
    // Update active button
    document.querySelectorAll('.category-filter-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.textContent.toLowerCase().includes(categoryId.replace('-', ' '))) {
            btn.classList.add('active');
        }
    });
    
    // Update URL
    const url = new URL(window.location);
    if (categoryId === 'all') {
        url.searchParams.delete('category');
    } else {
        url.searchParams.set('category', categoryId);
    }
    window.history.pushState({}, '', url);
    
    loadAllProducts();
}

// ==================== PRODUCT DETAIL PAGE ====================
async function loadProductDetailPage() {
    // Get product ID from URL
    const urlParams = new URLSearchParams(window.location.search);
    const productId = urlParams.get('id');
    
    if (!productId) {
        window.location.href = 'products.html';
        return;
    }
    
    const { data: product, error } = await fetchProductById(productId);
    
    if (error || !product) {
        console.error('Error loading product:', error);
        window.location.href = 'products.html';
        return;
    }
    
    state.selectedProduct = product;
    renderProductDetails(product);
}

function renderProductDetails(product) {
    // Update page title
    document.title = `${product.name} - ${CONFIG.store.name}`;
    
    // Render main image
    const mainImage = document.getElementById('product-main-image');
    if (mainImage) {
        mainImage.src = product.image_url || 'assets/images/placeholder.jpg';
        mainImage.alt = product.name;
    }
    
    // Render category
    const categoryEl = document.getElementById('product-category');
    if (categoryEl) {
        const category = CONFIG.categories.find(c => c.id === product.category);
        categoryEl.textContent = category ? category.name : product.category;
    }
    
    // Render name
    const nameEl = document.getElementById('product-name');
    if (nameEl) {
        nameEl.textContent = product.name;
    }
    
    // Render price
    const priceContainer = document.getElementById('product-price-container');
    if (priceContainer) {
        let priceHTML = `<span class="product-details-price">${formatPrice(product.discount_price || product.price)}</span>`;
        
        if (product.discount_price) {
            const discount = calculateDiscount(product.price, product.discount_price);
            priceHTML += `
                <span class="product-details-original-price">${formatPrice(product.price)}</span>
                <span class="product-details-discount">${discount}% OFF</span>
            `;
        }
        
        priceContainer.innerHTML = priceHTML;
    }
    
    // Render description
    const descriptionEl = document.getElementById('product-description');
    if (descriptionEl) {
        descriptionEl.textContent = product.description || 'No description available.';
    }
    
    // Render color options
    renderColorOptions(product.colours || []);
    
    // Render stock status
    const stockEl = document.getElementById('product-stock');
    if (stockEl) {
        let stockClass = 'stock-in';
        let stockText = `In Stock (${product.stock_quantity} units)`;
        
        if (product.stock_quantity === 0) {
            stockClass = 'stock-out';
            stockText = 'Out of Stock';
        } else if (product.stock_quantity <= 5) {
            stockClass = 'stock-low';
            stockText = `Low Stock (${product.stock_quantity} units left)`;
        }
        
        stockEl.className = `stock-status ${stockClass}`;
        stockEl.innerHTML = `
            <span>${stockText}</span>
        `;
    }
    
    // Render tags
    const tagsContainer = document.getElementById('product-tags');
    if (tagsContainer && product.tags && product.tags.length > 0) {
        tagsContainer.innerHTML = product.tags.map(tag => `
            <span class="product-tag">#${tag}</span>
        `).join('');
    }
    
    // Setup order button
    setupOrderButton(product);
}

function renderColorOptions(colors) {
    const container = document.getElementById('color-options');
    if (!container) return;
    
    if (!colors || colors.length === 0) {
        container.innerHTML = '<p class="text-secondary">No color options available</p>';
        return;
    }
    
    container.innerHTML = colors.map((color, index) => {
        const colorData = CONFIG.colorOptions.find(c => c.name === color) || { hex: '#ccc' };
        return `
            <div class="color-option ${index === 0 ? 'selected' : ''}" 
                 onclick="selectColor('${color}', this)">
                <span class="color-option-dot" style="background-color: ${colorData.hex}"></span>
                <span class="color-option-name">${color}</span>
            </div>
        `;
    }).join('');
    
    // Set default selected color
    if (colors.length > 0) {
        state.selectedColor = colors[0];
    }
}

function selectColor(color, element) {
    state.selectedColor = color;
    
    // Update UI
    document.querySelectorAll('.color-option').forEach(el => {
        el.classList.remove('selected');
    });
    element.classList.add('selected');
}

function setupOrderButton(product) {
    const orderBtn = document.getElementById('order-btn');
    if (!orderBtn) return;
    
    if (product.stock_quantity === 0) {
        orderBtn.disabled = true;
        orderBtn.textContent = 'Out of Stock';
        orderBtn.classList.add('disabled');
        return;
    }
    
    orderBtn.addEventListener('click', () => {
        const whatsappLink = generateWhatsAppLink(product, state.selectedColor);
        window.open(whatsappLink, '_blank');
    });
}

// ==================== PRODUCT RENDERING ====================
function renderProducts(products, container) {
    if (!container) return;
    
    if (products.length === 0) {
        container.innerHTML = `
            <div class="no-products" style="grid-column: 1 / -1;">
                <div class="no-products-icon">📦</div>
                <h3>No products found</h3>
                <p>Try adjusting your filters or search query</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = products.map((product, index) => {
        const discount = product.discount_price ? 
            calculateDiscount(product.price, product.discount_price) : 0;
        
        const category = CONFIG.categories.find(c => c.id === product.category);
        const categoryName = category ? category.name : product.category;
        
        return `
            <div class="product-card fade-in" style="animation-delay: ${index * 0.1}s">
                <div class="product-image">
                    <img src="${product.image_url || 'assets/images/placeholder.jpg'}" 
                         alt="${product.name}" 
                         loading="lazy">
                    <div class="product-badges">
                        ${product.featured ? '<span class="badge badge-featured">Featured</span>' : ''}
                        ${discount > 0 ? `<span class="badge badge-discount">-${discount}%</span>` : ''}
                        ${product.stock_quantity === 0 ? '<span class="badge badge-outofstock">Out of Stock</span>' : ''}
                    </div>
                </div>
                <div class="product-info">
                    <p class="product-category">${categoryName}</p>
                    <h3 class="product-name">${product.name}</h3>
                    <p class="product-description">${product.description || ''}</p>
                    
                    ${product.colours && product.colours.length > 0 ? `
                        <div class="product-colors">
                            ${product.colours.slice(0, 4).map(color => {
                                const colorData = CONFIG.colorOptions.find(c => c.name === color) || { hex: '#ccc' };
                                return `<span class="color-dot" style="background-color: ${colorData.hex}" title="${color}"></span>`;
                            }).join('')}
                            ${product.colours.length > 4 ? `<span class="color-dot" style="background-color: #eee">+${product.colours.length - 4}</span>` : ''}
                        </div>
                    ` : ''}
                    
                    <div class="product-price-row">
                        <span class="product-price">${formatPrice(product.discount_price || product.price)}</span>
                        ${product.discount_price ? `<span class="product-original-price">${formatPrice(product.price)}</span>` : ''}
                    </div>
                    
                    <div class="product-actions">
                        <a href="product.html?id=${product.id}" class="btn btn-outline btn-sm">View Details</a>
                        ${product.stock_quantity > 0 ? `
                            <a href="${generateWhatsAppLink(product, product.colours?.[0])}" 
                               target="_blank" 
                               class="btn btn-whatsapp btn-sm">
                                Book Now
                            </a>
                        ` : '<button class="btn btn-sm" disabled>Out of Stock</button>'}
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

// ==================== UTILITY FUNCTIONS ====================
function showLoading(element) {
    if (!element) return;
    element.innerHTML = `
        <div class="loading" style="grid-column: 1 / -1; padding: 3rem;">
            <p style="text-align: center; color: var(--text-secondary);">Loading products...</p>
        </div>
    `;
}

function setupScrollAnimations() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('fade-in');
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);
    
    document.querySelectorAll('.category-card, .product-card').forEach(el => {
        observer.observe(el);
    });
}

// ==================== ERROR HANDLING ====================
window.onerror = function(message, source, lineno, colno, error) {
    console.error('Global error:', { message, source, lineno, colno, error });
    return false;
};

// Handle unhandled promise rejections
window.addEventListener('unhandledrejection', (event) => {
    console.error('Unhandled promise rejection:', event.reason);
});
