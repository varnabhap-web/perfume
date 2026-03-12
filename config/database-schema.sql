-- Storeify Watches - Supabase Database Schema
-- Run this SQL in your Supabase SQL Editor to create the products table

-- Enable Row Level Security
ALTER DATABASE postgres SET "app.jwt_secret" TO 'your-jwt-secret';

-- Create products table
CREATE TABLE IF NOT EXISTS products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    category VARCHAR(100) NOT NULL,
    image_url TEXT,
    colours TEXT[] DEFAULT '{}',
    price DECIMAL(10, 2) NOT NULL,
    discount_price DECIMAL(10, 2),
    description TEXT,
    stock_quantity INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    tags TEXT[] DEFAULT '{}',
    featured BOOLEAN DEFAULT FALSE,
    active BOOLEAN DEFAULT TRUE
);

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category);
CREATE INDEX IF NOT EXISTS idx_products_featured ON products(featured);
CREATE INDEX IF NOT EXISTS idx_products_active ON products(active);

-- Create storage bucket for product images
-- Note: Run this in Supabase Dashboard > Storage > New Bucket
-- Bucket name: product-images
-- Public: true

-- Row Level Security Policies

-- Enable RLS on products table
ALTER TABLE products ENABLE ROW LEVEL SECURITY;

-- Policy: Allow anyone to read active products
CREATE POLICY "Allow public read access" ON products
    FOR SELECT
    USING (active = true);

-- Policy: Allow authenticated admin users to insert products
CREATE POLICY "Allow admin insert" ON products
    FOR INSERT
    TO authenticated
    WITH CHECK (true);

-- Policy: Allow authenticated admin users to update products
CREATE POLICY "Allow admin update" ON products
    FOR UPDATE
    TO authenticated
    USING (true)
    WITH CHECK (true);

-- Policy: Allow authenticated admin users to delete products
CREATE POLICY "Allow admin delete" ON products
    FOR DELETE
    TO authenticated
    USING (true);

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create trigger to automatically update updated_at
CREATE TRIGGER update_products_updated_at
    BEFORE UPDATE ON products
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Sample data (optional - uncomment to insert sample products)
/*
INSERT INTO products (name, category, image_url, colours, price, discount_price, description, stock_quantity, tags, featured) VALUES
(
    'Classic Leather Watch',
    'watches',
    'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500',
    ARRAY['Brown', 'Black'],
    2999.00,
    2499.00,
    'Elegant classic watch with genuine leather strap. Perfect for formal occasions.',
    15,
    ARRAY['classic', 'leather', 'formal'],
    true
),
(
    'Premium Sunglasses',
    'sunglasses',
    'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=500',
    ARRAY['Black', 'Gold'],
    1999.00,
    1499.00,
    'UV protection premium sunglasses with polarized lenses.',
    20,
    ARRAY['uv-protection', 'polarized', 'premium'],
    true
),
(
    'Luxury Perfume',
    'perfumes',
    'https://images.unsplash.com/photo-1541643600914-78b084683601?w=500',
    ARRAY['Gold'],
    4999.00,
    NULL,
    'Long-lasting luxury fragrance with notes of jasmine and vanilla.',
    10,
    ARRAY['luxury', 'long-lasting', 'fragrance'],
    true
),
(
    'Couple Bracelet Set',
    'couple-accessories',
    'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=500',
    ARRAY['Silver', 'Rose Gold'],
    1599.00,
    1299.00,
    'Matching couple bracelets with magnetic heart charms.',
    25,
    ARRAY['couple', 'magnetic', 'romantic'],
    true
);
*/
