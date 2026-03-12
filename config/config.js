/**
 * Storeify Watches - Configuration File
 * 
 * This file contains all configurable settings for the website.
 * Edit these values to customize your store.
 */

const CONFIG = {
    // Store Information
    store: {
        name: "Storeify Watches",
        tagline: "Premium Lifestyle Accessories",
        description: "Discover our curated collection of premium watches, perfumes, sunglasses, and couple accessories.",
        email: "support@storeifywatches.com",
        phone: "+91 98765 43210",
        address: "123 Fashion Street, Mumbai, India",
        instagram: "@storeifywatches",
        facebook: "StoreifyWatches"
    },

    // WhatsApp Configuration - UPDATE THIS WITH YOUR NUMBER
    whatsapp: {
        // Replace with your WhatsApp number (with country code, no + or spaces)
        // Example: "919876543210" for +91 98765 43210
        number: "919876543210",
        
        // Default message template
        messageTemplate: "I want to order this product:\n\nProduct: {productName}\nColour: {colour}\nPrice: ₹{price}\n\nPlease confirm availability."
    },

    // Supabase Configuration - UPDATE THESE WITH YOUR CREDENTIALS
    supabase: {
        // Replace with your Supabase project URL
        url: "https://your-project.supabase.co",
        
        // Replace with your Supabase anon key
        anonKey: "your-anon-key-here"
    },

    // Admin Configuration
    admin: {
        // Default admin credentials (change after first login)
        defaultEmail: "admin@storeifywatches.com",
        defaultPassword: "admin123"
    },

    // Product Categories
    categories: [
        { id: "all", name: "All Products", icon: "🛍️" },
        { id: "watches", name: "Watches", icon: "⌚" },
        { id: "perfumes", name: "Perfumes", icon: "🌸" },
        { id: "sunglasses", name: "Sunglasses", icon: "🕶️" },
        { id: "couple-accessories", name: "Couple Accessories", icon: "💑" },
        { id: "lifestyle", name: "Lifestyle", icon: "✨" }
    ],

    // Color Options Available
    colorOptions: [
        { name: "Black", hex: "#000000" },
        { name: "White", hex: "#FFFFFF" },
        { name: "Silver", hex: "#C0C0C0" },
        { name: "Gold", hex: "#FFD700" },
        { name: "Rose Gold", hex: "#B76E79" },
        { name: "Blue", hex: "#0000FF" },
        { name: "Brown", hex: "#8B4513" },
        { name: "Red", hex: "#FF0000" },
        { name: "Green", hex: "#008000" },
        { name: "Pink", hex: "#FFC0CB" },
        { name: "Purple", hex: "#800080" },
        { name: "Grey", hex: "#808080" }
    ],

    // UI Configuration
    ui: {
        productsPerPage: 12,
        currency: "₹",
        currencyCode: "INR",
        showOutOfStock: true,
        enableDiscounts: true
    }
};

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = CONFIG;
}
