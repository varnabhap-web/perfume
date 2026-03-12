# Storeify Watches

A complete e-commerce website for a premium lifestyle accessories brand, built with HTML, CSS, Vanilla JavaScript, and Supabase.

![Storeify Watches](assets/images/preview.png)

## Features

### User Side (Public Website)
- **Home Page** - Hero section, featured products, categories, and store highlights
- **Products Page** - Browse all products with category filtering and search
- **Product Detail Page** - View complete product information with WhatsApp ordering
- **Responsive Design** - Works seamlessly on desktop, tablet, and mobile devices

### Admin Panel
- **Secure Login** - Authentication system for admin access
- **Dashboard** - Overview with statistics and recent products
- **Product Management** - Add, edit, delete, and manage products
- **Image Upload** - Upload product images to Supabase Storage
- **Stock Management** - Track and update inventory

### Key Functionality
- **WhatsApp Ordering** - Customers can order directly through WhatsApp with pre-filled messages
- **Dynamic Product Loading** - All products load from Supabase database
- **Category Filtering** - Filter products by category
- **Color Options** - Products can have multiple color variants
- **Discount Pricing** - Support for discounted prices
- **Featured Products** - Highlight special products on the homepage

## Technology Stack

- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Backend**: Supabase (PostgreSQL + Storage)
- **Authentication**: Supabase Auth
- **Hosting**: Vercel (recommended)
- **Version Control**: GitHub

## Project Structure

```
storeify-watches/
├── index.html              # Home page
├── products.html           # Products listing page
├── product.html            # Single product detail page
├── css/
│   └── style.css           # Main stylesheet
├── js/
│   ├── main.js             # Main JavaScript for user side
│   └── supabase.js         # Supabase integration module
├── config/
│   ├── config.js           # Configuration settings
│   └── database-schema.sql # Database schema
├── admin/
│   ├── login.html          # Admin login page
│   ├── dashboard.html      # Admin dashboard
│   ├── products.html       # Product management
│   ├── add-product.html    # Add new product
│   ├── edit-product.html   # Edit existing product
│   └── css/
│       └── admin.css       # Admin stylesheet
└── assets/
    └── images/             # Image assets
```

## Setup Instructions

### 1. Clone the Repository

```bash
git clone https://github.com/yourusername/storeify-watches.git
cd storeify-watches
```

### 2. Set Up Supabase

1. Go to [Supabase](https://supabase.com) and create a new project
2. Once your project is ready, go to the SQL Editor
3. Run the SQL from `config/database-schema.sql` to create the products table
4. Go to Storage and create a new bucket called `product-images`
5. Set the bucket to public

### 3. Configure Environment Variables

Edit `config/config.js` with your Supabase credentials:

```javascript
const CONFIG = {
    // ... other config
    
    supabase: {
        url: "https://your-project.supabase.co",
        anonKey: "your-anon-key"
    },
    
    whatsapp: {
        number: "919876543210", // Your WhatsApp number with country code
        messageTemplate: "I want to order this product:\n\nProduct: {productName}\nColour: {colour}\nPrice: ₹{price}"
    }
};
```

Get your Supabase credentials from:
- Project Settings > API > Project URL
- Project Settings > API > Project API Keys > `anon` `public`

### 4. Deploy to Vercel

#### Option A: Using Vercel CLI

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel
```

#### Option B: Using GitHub Integration

1. Push your code to GitHub
2. Go to [Vercel](https://vercel.com)
3. Click "New Project"
4. Import your GitHub repository
5. Click "Deploy"

### 5. Set Up Custom Domain (Optional)

1. In Vercel dashboard, go to your project
2. Click "Settings" > "Domains"
3. Add your custom domain

## Admin Access

Default admin credentials (change after first login):
- **Email**: `admin@storeifywatches.com`
- **Password**: `admin123`

Access the admin panel at: `https://yourdomain.com/admin/login.html`

## Database Schema

### Products Table

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| name | VARCHAR(255) | Product name |
| category | VARCHAR(100) | Product category |
| image_url | TEXT | Product image URL |
| colours | TEXT[] | Available colors |
| price | DECIMAL(10,2) | Regular price |
| discount_price | DECIMAL(10,2) | Discounted price (optional) |
| description | TEXT | Product description |
| stock_quantity | INTEGER | Available stock |
| created_at | TIMESTAMP | Creation date |
| updated_at | TIMESTAMP | Last update date |
| tags | TEXT[] | Product tags |
| featured | BOOLEAN | Featured product flag |
| active | BOOLEAN | Product visibility |

## Product Categories

- Watches
- Perfumes
- Sunglasses
- Couple Accessories
- Lifestyle

## WhatsApp Ordering

When a customer clicks "Book This Item", they are redirected to WhatsApp with a pre-filled message containing:
- Product name
- Selected color
- Price

Configure your WhatsApp number in `config/config.js`.

## Customization

### Colors
Edit CSS variables in `css/style.css`:

```css
:root {
    --primary: #1a1a1a;
    --accent: #c9a962;
    /* ... other variables */
}
```

### Store Information
Update store details in `config/config.js`:

```javascript
store: {
    name: "Storeify Watches",
    tagline: "Premium Lifestyle Accessories",
    email: "support@storeifywatches.com",
    phone: "+91 98765 43210",
    address: "123 Fashion Street, Mumbai, India"
}
```

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Performance

- Lazy loading for images
- Optimized CSS and JavaScript
- Minimal dependencies
- Fast page load times

## Security

- Row Level Security (RLS) enabled on Supabase
- Secure authentication flow
- Input validation on all forms
- Protected admin routes

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## License

This project is licensed under the MIT License.

## Support

For support, email support@storeifywatches.com or contact us through WhatsApp.

---

Built with ❤️ by Storeify Watches Team
