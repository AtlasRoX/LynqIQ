-- Create the products table
CREATE TABLE products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) DEFAULT auth.uid(),
  name TEXT NOT NULL,
  sku TEXT,
  cost NUMERIC,
  price NUMERIC,
  category TEXT,
  description TEXT,
  image_url TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Create the customers table
CREATE TABLE customers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) DEFAULT auth.uid(),
  name TEXT NOT NULL,
  email TEXT,
  phone TEXT,
  company TEXT,
  city TEXT,
  country TEXT,
  total_spent NUMERIC,
  total_orders INTEGER,
  last_purchase_date TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Create the sales table
CREATE TABLE sales (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) DEFAULT auth.uid(),
  customer_id UUID REFERENCES customers(id),
  product_id UUID REFERENCES products(id),
  quantity INTEGER,
  unit_price NUMERIC,
  total_amount NUMERIC,
  status TEXT,
  notes TEXT,
  sale_date TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Create the costs table
CREATE TABLE costs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) DEFAULT auth.uid(),
  category TEXT,
  amount NUMERIC,
  description TEXT,
  date TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Create the pro_settings table
CREATE TABLE pro_settings (
  id TEXT PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) DEFAULT auth.uid(),
  value JSONB,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Create the coach_cards table
CREATE TABLE coach_cards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) DEFAULT auth.uid(),
  type TEXT,
  title TEXT,
  content TEXT,
  severity TEXT,
  metrics JSONB,
  recommendation TEXT,
  generated_at TIMESTAMPTZ,
  is_dismissed BOOLEAN DEFAULT false
);

-- Create the fraud_signals table
CREATE TABLE fraud_signals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) DEFAULT auth.uid(),
  type TEXT,
  severity TEXT,
  message TEXT,
  metadata JSONB,
  detected_at TIMESTAMPTZ
);

-- Create the key_value table
CREATE TABLE key_value (
  id TEXT PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) DEFAULT auth.uid(),
  value JSONB
);

-- Create the anomalies table
CREATE TABLE anomalies (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) DEFAULT auth.uid(),
    type TEXT,
    productId UUID,
    severity TEXT,
    message TEXT,
    data JSONB,
    createdAt TIMESTAMPTZ
);

CREATE TABLE categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) DEFAULT auth.uid(),
  name TEXT NOT NULL
);

-- RLS Policies for categories
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can only see their own categories" ON categories FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can only insert their own categories" ON categories FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can only update their own categories" ON categories FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can only delete their own categories" ON categories FOR DELETE USING (auth.uid() = user_id);

-- RLS Policies
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can only see their own products" ON products FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can only insert their own products" ON products FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can only update their own products" ON products FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can only delete their own products" ON products FOR DELETE USING (auth.uid() = user_id);

ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can only see their own customers" ON customers FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can only insert their own customers" ON customers FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can only update their own customers" ON customers FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can only delete their own customers" ON customers FOR DELETE USING (auth.uid() = user_id);

ALTER TABLE sales ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can only see their own sales" ON sales FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can only insert their own sales" ON sales FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can only update their own sales" ON sales FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can only delete their own sales" ON sales FOR DELETE USING (auth.uid() = user_id);

ALTER TABLE costs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can only see their own costs" ON costs FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can only insert their own costs" ON costs FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can only update their own costs" ON costs FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can only delete their own costs" ON costs FOR DELETE USING (auth.uid() = user_id);

ALTER TABLE pro_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can only see their own pro_settings" ON pro_settings FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can only insert their own pro_settings" ON pro_settings FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can only update their own pro_settings" ON pro_settings FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can only delete their own pro_settings" ON pro_settings FOR DELETE USING (auth.uid() = user_id);

ALTER TABLE coach_cards ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can only see their own coach_cards" ON coach_cards FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can only insert their own coach_cards" ON coach_cards FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can only update their own coach_cards" ON coach_cards FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can only delete their own coach_cards" ON coach_cards FOR DELETE USING (auth.uid() = user_id);

ALTER TABLE fraud_signals ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can only see their own fraud_signals" ON fraud_signals FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can only insert their own fraud_signals" ON fraud_signals FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can only update their own fraud_signals" ON fraud_signals FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can only delete their own fraud_signals" ON fraud_signals FOR DELETE USING (auth.uid() = user_id);

ALTER TABLE key_value ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can only see their own key_value" ON key_value FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can only insert their own key_value" ON key_value FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can only update their own key_value" ON key_value FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can only delete their own key_value" ON key_value FOR DELETE USING (auth.uid() = user_id);

ALTER TABLE anomalies ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can only see their own anomalies" ON anomalies FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can only insert their own anomalies" ON anomalies FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can only update their own anomalies" ON anomalies FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can only delete their own anomalies" ON anomalies FOR DELETE USING (auth.uid() = user_id);