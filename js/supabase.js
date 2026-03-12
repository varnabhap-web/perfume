/**
 * Storeify Watches - Supabase Integration Module
 * 
 * This module handles all database operations using Supabase.
 * Includes functions for fetching, inserting, updating, and deleting products.
 */

// Initialize Supabase client
let supabase = null;

// Initialize Supabase connection
function initSupabase() {
    if (!CONFIG || !CONFIG.supabase) {
        console.error('CONFIG not loaded. Please include config.js first.');
        return null;
    }
    
    const { url, anonKey } = CONFIG.supabase;
    
    if (!url || url.includes('your-project')) {
        console.warn('Supabase URL not configured. Please update config.js with your Supabase credentials.');
        return null;
    }
    
    if (typeof supabaseJs !== 'undefined') {
        supabase = supabaseJs.createClient(url, anonKey);
    } else if (window.supabase) {
        supabase = window.supabase.createClient(url, anonKey);
    } else {
        console.error('Supabase library not loaded. Please include the Supabase CDN script.');
        return null;
    }
    
    return supabase;
}

// ==================== PRODUCT CRUD OPERATIONS ====================

/**
 * Fetch all products from the database
 * @param {Object} options - Filter options
 * @param {string} options.category - Filter by category
 * @param {boolean} options.featured - Filter featured products only
 * @param {string} options.search - Search by product name
 * @returns {Promise<Array>} Array of products
 */
async function fetchProducts(options = {}) {
    try {
        if (!supabase) initSupabase();
        if (!supabase) return { data: getSampleProducts(), error: null };
        
        let query = supabase
            .from('products')
            .select('*')
            .eq('active', true)
            .order('created_at', { ascending: false });
        
        // Apply category filter
        if (options.category && options.category !== 'all') {
            query = query.eq('category', options.category);
        }
        
        // Apply featured filter
        if (options.featured) {
            query = query.eq('featured', true);
        }
        
        // Apply search filter
        if (options.search) {
            query = query.ilike('name', `%${options.search}%`);
        }
        
        const { data, error } = await query;
        
        if (error) throw error;
        
        return { data: data || [], error: null };
    } catch (error) {
        console.error('Error fetching products:', error);
        return { data: getSampleProducts(), error: error.message };
    }
}

/**
 * Fetch a single product by ID
 * @param {string} productId - Product UUID
 * @returns {Promise<Object>} Product object
 */
async function fetchProductById(productId) {
    try {
        if (!supabase) initSupabase();
        if (!supabase) return { data: getSampleProducts().find(p => p.id === productId) || null, error: null };
        
        const { data, error } = await supabase
            .from('products')
            .select('*')
            .eq('id', productId)
            .eq('active', true)
            .single();
        
        if (error) throw error;
        
        return { data, error: null };
    } catch (error) {
        console.error('Error fetching product:', error);
        return { data: null, error: error.message };
    }
}

/**
 * Fetch products by category
 * @param {string} category - Category name
 * @returns {Promise<Array>} Array of products
 */
async function fetchProductsByCategory(category) {
    return fetchProducts({ category });
}

/**
 * Fetch featured products
 * @param {number} limit - Number of products to fetch
 * @returns {Promise<Array>} Array of featured products
 */
async function fetchFeaturedProducts(limit = 4) {
    try {
        if (!supabase) initSupabase();
        if (!supabase) {
            return { 
                data: getSampleProducts().filter(p => p.featured).slice(0, limit), 
                error: null 
            };
        }
        
        const { data, error } = await supabase
            .from('products')
            .select('*')
            .eq('featured', true)
            .eq('active', true)
            .limit(limit)
            .order('created_at', { ascending: false });
        
        if (error) throw error;
        
        return { data: data || [], error: null };
    } catch (error) {
        console.error('Error fetching featured products:', error);
        return { data: [], error: error.message };
    }
}

// ==================== ADMIN OPERATIONS ====================

/**
 * Add a new product (Admin only)
 * @param {Object} product - Product data
 * @returns {Promise<Object>} Created product
 */
async function addProduct(product) {
    try {
        if (!supabase) initSupabase();
        if (!supabase) throw new Error('Supabase not initialized');
        
        const { data, error } = await supabase
            .from('products')
            .insert([product])
            .select()
            .single();
        
        if (error) throw error;
        
        return { data, error: null };
    } catch (error) {
        console.error('Error adding product:', error);
        return { data: null, error: error.message };
    }
}

/**
 * Update an existing product (Admin only)
 * @param {string} productId - Product UUID
 * @param {Object} updates - Product updates
 * @returns {Promise<Object>} Updated product
 */
async function updateProduct(productId, updates) {
    try {
        if (!supabase) initSupabase();
        if (!supabase) throw new Error('Supabase not initialized');
        
        const { data, error } = await supabase
            .from('products')
            .update(updates)
            .eq('id', productId)
            .select()
            .single();
        
        if (error) throw error;
        
        return { data, error: null };
    } catch (error) {
        console.error('Error updating product:', error);
        return { data: null, error: error.message };
    }
}

/**
 * Delete a product (Admin only)
 * @param {string} productId - Product UUID
 * @returns {Promise<Object>} Deletion result
 */
async function deleteProduct(productId) {
    try {
        if (!supabase) initSupabase();
        if (!supabase) throw new Error('Supabase not initialized');
        
        const { error } = await supabase
            .from('products')
            .delete()
            .eq('id', productId);
        
        if (error) throw error;
        
        return { success: true, error: null };
    } catch (error) {
        console.error('Error deleting product:', error);
        return { success: false, error: error.message };
    }
}

/**
 * Soft delete a product (set active to false)
 * @param {string} productId - Product UUID
 * @returns {Promise<Object>} Update result
 */
async function softDeleteProduct(productId) {
    return updateProduct(productId, { active: false });
}

// ==================== IMAGE UPLOAD ====================

/**
 * Upload product image to Supabase Storage
 * @param {File} file - Image file
 * @param {string} productName - Product name for file naming
 * @returns {Promise<Object>} Upload result with URL
 */
async function uploadProductImage(file, productName) {
    try {
        if (!supabase) initSupabase();
        if (!supabase) throw new Error('Supabase not initialized');
        
        // Create a unique filename
        const timestamp = Date.now();
        const safeName = productName.toLowerCase().replace(/[^a-z0-9]/g, '-');
        const fileExt = file.name.split('.').pop();
        const fileName = `${safeName}-${timestamp}.${fileExt}`;
        const filePath = `products/${fileName}`;
        
        // Upload to Supabase Storage
        const { data, error } = await supabase
            .storage
            .from('product-images')
            .upload(filePath, file, {
                cacheControl: '3600',
                upsert: false
            });
        
        if (error) throw error;
        
        // Get public URL
        const { data: { publicUrl } } = supabase
            .storage
            .from('product-images')
            .getPublicUrl(filePath);
        
        return { url: publicUrl, error: null };
    } catch (error) {
        console.error('Error uploading image:', error);
        return { url: null, error: error.message };
    }
}

/**
 * Delete product image from Supabase Storage
 * @param {string} imageUrl - Full image URL
 * @returns {Promise<Object>} Deletion result
 */
async function deleteProductImage(imageUrl) {
    try {
        if (!supabase) initSupabase();
        if (!supabase) throw new Error('Supabase not initialized');
        
        // Extract file path from URL
        const urlParts = imageUrl.split('/');
        const filePath = urlParts.slice(urlParts.indexOf('product-images') + 1).join('/');
        
        const { error } = await supabase
            .storage
            .from('product-images')
            .remove([filePath]);
        
        if (error) throw error;
        
        return { success: true, error: null };
    } catch (error) {
        console.error('Error deleting image:', error);
        return { success: false, error: error.message };
    }
}

// ==================== AUTHENTICATION ====================

/**
 * Admin login with email and password
 * @param {string} email - Admin email
 * @param {string} password - Admin password
 * @returns {Promise<Object>} Login result
 */
async function adminLogin(email, password) {
    try {
        if (!supabase) initSupabase();
        if (!supabase) throw new Error('Supabase not initialized');
        
        const { data, error } = await supabase.auth.signInWithPassword({
            email,
            password
        });
        
        if (error) throw error;
        
        // Store session
        if (data.session) {
            localStorage.setItem('adminSession', JSON.stringify(data.session));
        }
        
        return { data, error: null };
    } catch (error) {
        console.error('Login error:', error);
        return { data: null, error: error.message };
    }
}

/**
 * Check if admin is logged in
 * @returns {boolean} Login status
 */
function isAdminLoggedIn() {
    const session = localStorage.getItem('adminSession');
    if (!session) return false;
    
    try {
        const parsed = JSON.parse(session);
        // Check if session is expired
        if (parsed.expires_at && new Date(parsed.expires_at * 1000) < new Date()) {
            localStorage.removeItem('adminSession');
            return false;
        }
        return true;
    } catch {
        return false;
    }
}

/**
 * Admin logout
 */
async function adminLogout() {
    try {
        if (!supabase) initSupabase();
        if (supabase) {
            await supabase.auth.signOut();
        }
        localStorage.removeItem('adminSession');
        return { success: true };
    } catch (error) {
        console.error('Logout error:', error);
        return { success: false, error: error.message };
    }
}

// ==================== UTILITY FUNCTIONS ====================

/**
 * Format price with currency
 * @param {number} price - Price value
 * @returns {string} Formatted price
 */
function formatPrice(price) {
    if (!price) return `${CONFIG.ui.currency}0`;
    return `${CONFIG.ui.currency}${parseFloat(price).toLocaleString('en-IN')}`;
}

/**
 * Calculate discount percentage
 * @param {number} originalPrice - Original price
 * @param {number} discountPrice - Discounted price
 * @returns {number} Discount percentage
 */
function calculateDiscount(originalPrice, discountPrice) {
    if (!discountPrice || discountPrice >= originalPrice) return 0;
    return Math.round(((originalPrice - discountPrice) / originalPrice) * 100);
}

/**
 * Generate WhatsApp order link
 * @param {Object} product - Product object
 * @param {string} selectedColour - Selected colour
 * @returns {string} WhatsApp URL
 */
function generateWhatsAppLink(product, selectedColour) {
    const { number, messageTemplate } = CONFIG.whatsapp;
    const finalPrice = product.discount_price || product.price;
    
    const message = messageTemplate
        .replace('{productName}', product.name)
        .replace('{colour}', selectedColour || 'Default')
        .replace('{price}', finalPrice);
    
    return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

// ==================== SAMPLE DATA (Fallback) ====================

function getSampleProducts() {
    return [
        {
            id: '1',
            name: 'Classic Leather Watch',
            category: 'watches',
            image_url: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500',
            colours: ['Brown', 'Black'],
            price: 2999.00,
            discount_price: 2499.00,
            description: 'Elegant classic watch with genuine leather strap. Perfect for formal occasions. Water-resistant up to 30 meters.',
            stock_quantity: 15,
            tags: ['classic', 'leather', 'formal'],
            featured: true,
            active: true
        },
        {
            id: '2',
            name: 'Premium Aviator Sunglasses',
            category: 'sunglasses',
            image_url: 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=500',
            colours: ['Black', 'Gold', 'Silver'],
            price: 1999.00,
            discount_price: 1499.00,
            description: 'UV400 protection premium sunglasses with polarized lenses. Classic aviator design suitable for all face shapes.',
            stock_quantity: 20,
            tags: ['uv-protection', 'polarized', 'premium'],
            featured: true,
            active: true
        },
        {
            id: '3',
            name: 'Luxury Eau de Parfum',
            category: 'perfumes',
            image_url: 'https://images.unsplash.com/photo-1541643600914-78b084683601?w=500',
            colours: ['Gold'],
            price: 4999.00,
            discount_price: null,
            description: 'Long-lasting luxury fragrance with notes of jasmine, vanilla, and sandalwood. Perfect for special occasions.',
            stock_quantity: 10,
            tags: ['luxury', 'long-lasting', 'fragrance'],
            featured: true,
            active: true
        },
        {
            id: '4',
            name: 'Magnetic Couple Bracelets',
            category: 'couple-accessories',
            image_url: 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=500',
            colours: ['Silver', 'Rose Gold', 'Black'],
            price: 1599.00,
            discount_price: 1299.00,
            description: 'Matching couple bracelets with magnetic heart charms that attract when brought close together.',
            stock_quantity: 25,
            tags: ['couple', 'magnetic', 'romantic'],
            featured: true,
            active: true
        },
        {
            id: '5',
            name: 'Smart Digital Watch',
            category: 'watches',
            image_url: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500',
            colours: ['Black', 'Blue', 'Red'],
            price: 3999.00,
            discount_price: 3499.00,
            description: 'Feature-packed smartwatch with heart rate monitor, step counter, and notification alerts.',
            stock_quantity: 12,
            tags: ['smart', 'digital', 'fitness'],
            featured: false,
            active: true
        },
        {
            id: '6',
            name: 'Cat Eye Sunglasses',
            category: 'sunglasses',
            image_url: 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=500',
            colours: ['Black', 'Pink', 'Purple'],
            price: 1499.00,
            discount_price: 1199.00,
            description: 'Stylish cat-eye sunglasses for a bold, fashionable look. UV protection included.',
            stock_quantity: 18,
            tags: ['fashion', 'women', 'trendy'],
            featured: false,
            active: true
        }
    ];
}

// Initialize on load
document.addEventListener('DOMContentLoaded', () => {
    initSupabase();
});
