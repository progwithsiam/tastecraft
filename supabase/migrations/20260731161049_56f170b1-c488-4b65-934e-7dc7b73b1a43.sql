
CREATE TYPE public.app_role AS ENUM ('admin','user');
CREATE TYPE public.order_status AS ENUM ('pending','confirmed','delivered','cancelled');
CREATE TYPE public.payment_method AS ENUM ('cod','bkash','nagad');

CREATE OR REPLACE FUNCTION public.set_updated_at() RETURNS TRIGGER AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END; $$ LANGUAGE plpgsql SET search_path = public;

-- roles
CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL DEFAULT 'user',
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "users read own roles" ON public.user_roles FOR SELECT TO authenticated USING (user_id = auth.uid());

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role);
$$;

-- categories
CREATE TABLE public.categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text NOT NULL UNIQUE,
  description text NOT NULL DEFAULT '',
  image_url text NOT NULL DEFAULT '',
  sort_order int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.categories TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.categories TO authenticated;
GRANT ALL ON public.categories TO service_role;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
CREATE POLICY "categories public read" ON public.categories FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "categories admin write" ON public.categories FOR ALL TO authenticated
  USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));

-- products
CREATE TABLE public.products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text NOT NULL UNIQUE,
  short_description text NOT NULL DEFAULT '',
  description text NOT NULL DEFAULT '',
  price numeric(10,2) NOT NULL DEFAULT 0,
  images text[] NOT NULL DEFAULT '{}',
  category_id uuid REFERENCES public.categories(id) ON DELETE SET NULL,
  is_featured boolean NOT NULL DEFAULT false,
  is_available boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TRIGGER products_updated_at BEFORE UPDATE ON public.products FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
GRANT SELECT ON public.products TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.products TO authenticated;
GRANT ALL ON public.products TO service_role;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
CREATE POLICY "products public read" ON public.products FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "products admin write" ON public.products FOR ALL TO authenticated
  USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));

-- orders
CREATE TABLE public.orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number text NOT NULL UNIQUE DEFAULT ('NMH-' || upper(substr(replace(gen_random_uuid()::text,'-',''),1,6))),
  customer_name text NOT NULL,
  phone text NOT NULL,
  address text NOT NULL,
  note text NOT NULL DEFAULT '',
  payment_method public.payment_method NOT NULL DEFAULT 'cod',
  transaction_id text NOT NULL DEFAULT '',
  subtotal numeric(10,2) NOT NULL DEFAULT 0,
  delivery_charge numeric(10,2) NOT NULL DEFAULT 0,
  total numeric(10,2) NOT NULL DEFAULT 0,
  status public.order_status NOT NULL DEFAULT 'pending',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TRIGGER orders_updated_at BEFORE UPDATE ON public.orders FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
GRANT INSERT ON public.orders TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.orders TO authenticated;
GRANT ALL ON public.orders TO service_role;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
CREATE POLICY "orders public insert" ON public.orders FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "orders admin read" ON public.orders FOR SELECT TO authenticated USING (public.has_role(auth.uid(),'admin'));
CREATE POLICY "orders admin update" ON public.orders FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
CREATE POLICY "orders admin delete" ON public.orders FOR DELETE TO authenticated USING (public.has_role(auth.uid(),'admin'));

-- order items
CREATE TABLE public.order_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  product_id uuid REFERENCES public.products(id) ON DELETE SET NULL,
  product_name text NOT NULL,
  product_image text NOT NULL DEFAULT '',
  unit_price numeric(10,2) NOT NULL DEFAULT 0,
  quantity int NOT NULL DEFAULT 1,
  line_total numeric(10,2) NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT INSERT ON public.order_items TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.order_items TO authenticated;
GRANT ALL ON public.order_items TO service_role;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "order items public insert" ON public.order_items FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "order items admin read" ON public.order_items FOR SELECT TO authenticated USING (public.has_role(auth.uid(),'admin'));
CREATE POLICY "order items admin delete" ON public.order_items FOR DELETE TO authenticated USING (public.has_role(auth.uid(),'admin'));

-- settings
CREATE TABLE public.settings (
  id int PRIMARY KEY DEFAULT 1,
  store_name text NOT NULL DEFAULT 'Noah''s Mom Homemade',
  tagline text NOT NULL DEFAULT '',
  contact_number text NOT NULL DEFAULT '',
  whatsapp_number text NOT NULL DEFAULT '',
  bkash_number text NOT NULL DEFAULT '',
  nagad_number text NOT NULL DEFAULT '',
  address text NOT NULL DEFAULT '',
  email text NOT NULL DEFAULT '',
  delivery_charge numeric(10,2) NOT NULL DEFAULT 60,
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT settings_singleton CHECK (id = 1)
);
CREATE TRIGGER settings_updated_at BEFORE UPDATE ON public.settings FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
GRANT SELECT ON public.settings TO anon;
GRANT SELECT, INSERT, UPDATE ON public.settings TO authenticated;
GRANT ALL ON public.settings TO service_role;
ALTER TABLE public.settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "settings public read" ON public.settings FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "settings admin write" ON public.settings FOR ALL TO authenticated
  USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));

INSERT INTO public.settings (id, tagline, contact_number, whatsapp_number, bkash_number, nagad_number, address, email, delivery_charge)
VALUES (1, 'Fresh Homemade Cake, Pitha & Protein Food', '+8801711000000', '8801711000000', '01711000000', '01822000000', 'House 12, Road 5, Dhanmondi, Dhaka', 'hello@noahsmomhomemade.com', 60);

INSERT INTO public.categories (name, slug, description, image_url, sort_order) VALUES
 ('Cake','cake','Soft, freshly baked cakes made in small batches.','/images/cat-cake.jpg',1),
 ('Pitha','pitha','Traditional Bangladeshi pitha, handmade daily.','/images/cat-pitha.jpg',2),
 ('Protein Food','protein-food','High protein homemade meals and snacks.','/images/cat-protein.jpg',3);

INSERT INTO public.products (name, slug, short_description, description, price, images, category_id, is_featured) VALUES
 ('Chocolate Fudge Cake','chocolate-fudge-cake','Rich cocoa sponge with silky fudge frosting.','A deeply chocolatey sponge baked fresh to order, layered with homemade fudge frosting and finished with dark chocolate shavings. Made with real butter, cocoa and farm eggs — no preservatives. Serves 6-8 people.',950,ARRAY['/images/cake-chocolate.jpg'],(SELECT id FROM public.categories WHERE slug='cake'),true),
 ('Vanilla Butter Cake','vanilla-butter-cake','Classic buttery vanilla sponge, light and moist.','A timeless vanilla butter cake with a tender crumb and delicate vanilla bean aroma. Perfect for birthdays, tea time or gifting. Baked the same morning it is delivered.',780,ARRAY['/images/cake-vanilla.jpg'],(SELECT id FROM public.categories WHERE slug='cake'),true),
 ('Bhapa Pitha','bhapa-pitha','Steamed rice cake with jaggery and coconut.','Winter favourite bhapa pitha made from stone-ground rice flour, filled generously with khejur gur and fresh grated coconut, then steamed in cloth. Sold in packs of 6.',320,ARRAY['/images/pitha-bhapa.jpg'],(SELECT id FROM public.categories WHERE slug='pitha'),true),
 ('Patishapta Pitha','patishapta-pitha','Thin crepes rolled with creamy kheer filling.','Soft rice-flour crepes rolled around slow-cooked milk kheer with coconut and gur. A festive classic, handmade in small batches. Pack of 6 pieces.',380,ARRAY['/images/pitha-patishapta.jpg'],(SELECT id FROM public.categories WHERE slug='pitha'),false),
 ('Grilled Chicken Protein Box','grilled-chicken-protein-box','42g protein. Grilled chicken, brown rice & veggies.','A clean, macro-balanced meal box with herb-grilled chicken breast, brown rice, steamed broccoli and garden salad. Cooked with minimal oil, no MSG. Approx. 42g protein per box.',280,ARRAY['/images/protein-chicken.jpg'],(SELECT id FROM public.categories WHERE slug='protein-food'),true),
 ('Oats Peanut Protein Bar','oats-peanut-protein-bar','No-sugar oats, peanut butter & date energy bar.','Homemade protein bars made with rolled oats, natural peanut butter, dates and whey. No refined sugar, no preservatives. Pack of 4 bars — great post-workout or office snack.',420,ARRAY['/images/protein-bar.jpg'],(SELECT id FROM public.categories WHERE slug='protein-food'),false);
