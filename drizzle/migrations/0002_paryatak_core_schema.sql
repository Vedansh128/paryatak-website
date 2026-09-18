-- Roles ---------------------------------------------------------------
CREATE TYPE public.app_role AS ENUM ('tourist', 'business', 'admin');

CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL DEFAULT 'Traveller',
  home_city TEXT,
  interests TEXT[] NOT NULL DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users read own profile" ON public.profiles FOR SELECT TO authenticated USING (auth.uid() = id);
CREATE POLICY "Users insert own profile" ON public.profiles FOR INSERT TO authenticated WITH CHECK (auth.uid() = id);
CREATE POLICY "Users update own profile" ON public.profiles FOR UPDATE TO authenticated USING (auth.uid() = id);

CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);
GRANT SELECT, INSERT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users read own roles" ON public.user_roles FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users claim tourist or business role" ON public.user_roles FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id AND role <> 'admin');

CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role public.app_role)
RETURNS BOOLEAN LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role)
$$;

-- Favorites -----------------------------------------------------------
CREATE TABLE public.favorites (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  item_type TEXT NOT NULL CHECK (item_type IN ('destination', 'experience', 'business')),
  item_key TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, item_type, item_key)
);
GRANT SELECT, INSERT, DELETE ON public.favorites TO authenticated;
GRANT ALL ON public.favorites TO service_role;
ALTER TABLE public.favorites ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own favorites" ON public.favorites FOR ALL TO authenticated
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Trips ---------------------------------------------------------------
CREATE TABLE public.trips (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  destination_slug TEXT NOT NULL,
  destination_name TEXT NOT NULL,
  start_date DATE,
  end_date DATE,
  days INTEGER NOT NULL DEFAULT 3,
  travelers INTEGER NOT NULL DEFAULT 2,
  budget INTEGER NOT NULL DEFAULT 15000,
  interests TEXT[] NOT NULL DEFAULT '{}',
  travel_style TEXT NOT NULL DEFAULT 'Balanced',
  crowd_preference TEXT NOT NULL DEFAULT 'Moderate',
  itinerary JSONB NOT NULL DEFAULT '[]'::jsonb,
  cost_breakdown JSONB NOT NULL DEFAULT '{}'::jsonb,
  estimated_cost INTEGER NOT NULL DEFAULT 0,
  source TEXT NOT NULL DEFAULT 'database',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.trips TO authenticated;
GRANT ALL ON public.trips TO service_role;
ALTER TABLE public.trips ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own trips" ON public.trips FOR ALL TO authenticated
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Businesses ----------------------------------------------------------
CREATE TABLE public.businesses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  address TEXT NOT NULL DEFAULT '',
  city TEXT NOT NULL,
  state TEXT NOT NULL,
  destination_slug TEXT,
  phone TEXT NOT NULL DEFAULT '',
  price_range TEXT NOT NULL DEFAULT '₹₹',
  services TEXT[] NOT NULL DEFAULT '{}',
  image TEXT NOT NULL DEFAULT '',
  lat DOUBLE PRECISION,
  lng DOUBLE PRECISION,
  verification_status TEXT NOT NULL DEFAULT 'Pending' CHECK (verification_status IN ('Pending', 'Verified', 'Rejected')),
  rating NUMERIC(2,1) NOT NULL DEFAULT 4.5,
  profile_views INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.businesses TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.businesses TO authenticated;
GRANT ALL ON public.businesses TO service_role;
ALTER TABLE public.businesses ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone reads businesses" ON public.businesses FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Owners insert own business" ON public.businesses FOR INSERT TO authenticated WITH CHECK (auth.uid() = owner_id);
CREATE POLICY "Owners update own business" ON public.businesses FOR UPDATE TO authenticated
  USING (auth.uid() = owner_id OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Owners delete own business" ON public.businesses FOR DELETE TO authenticated
  USING (auth.uid() = owner_id OR public.has_role(auth.uid(), 'admin'));

-- Experiences ---------------------------------------------------------
CREATE TABLE public.experiences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id UUID NOT NULL REFERENCES public.businesses(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL,
  price INTEGER NOT NULL DEFAULT 0,
  duration TEXT NOT NULL DEFAULT '2 hours',
  location TEXT NOT NULL DEFAULT '',
  destination_slug TEXT,
  lat DOUBLE PRECISION,
  lng DOUBLE PRECISION,
  image TEXT NOT NULL DEFAULT '',
  availability TEXT NOT NULL DEFAULT 'Daily',
  rating NUMERIC(2,1) NOT NULL DEFAULT 4.6,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX experiences_destination_idx ON public.experiences (destination_slug);
GRANT SELECT ON public.experiences TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.experiences TO authenticated;
GRANT ALL ON public.experiences TO service_role;
ALTER TABLE public.experiences ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone reads experiences" ON public.experiences FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Owners insert experiences" ON public.experiences FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM public.businesses b WHERE b.id = business_id AND b.owner_id = auth.uid()));
CREATE POLICY "Owners update experiences" ON public.experiences FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.businesses b WHERE b.id = business_id AND b.owner_id = auth.uid())
    OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Owners delete experiences" ON public.experiences FOR DELETE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.businesses b WHERE b.id = business_id AND b.owner_id = auth.uid())
    OR public.has_role(auth.uid(), 'admin'));

-- Bookings ------------------------------------------------------------
CREATE TABLE public.bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  experience_id UUID NOT NULL REFERENCES public.experiences(id) ON DELETE CASCADE,
  business_id UUID NOT NULL REFERENCES public.businesses(id) ON DELETE CASCADE,
  visit_date DATE NOT NULL,
  number_of_people INTEGER NOT NULL DEFAULT 1,
  amount INTEGER NOT NULL DEFAULT 0,
  special_request TEXT NOT NULL DEFAULT '',
  contact_name TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending', 'Accepted', 'Rejected', 'Completed', 'Cancelled')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.bookings TO authenticated;
GRANT ALL ON public.bookings TO service_role;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Tourists read own bookings" ON public.bookings FOR SELECT TO authenticated
  USING (auth.uid() = user_id
    OR EXISTS (SELECT 1 FROM public.businesses b WHERE b.id = business_id AND b.owner_id = auth.uid())
    OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Tourists create bookings" ON public.bookings FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Owners and tourists update bookings" ON public.bookings FOR UPDATE TO authenticated
  USING (auth.uid() = user_id
    OR EXISTS (SELECT 1 FROM public.businesses b WHERE b.id = business_id AND b.owner_id = auth.uid())
    OR public.has_role(auth.uid(), 'admin'));

-- Reviews -------------------------------------------------------------
CREATE TABLE public.reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  author_name TEXT NOT NULL DEFAULT 'Traveller',
  destination_slug TEXT,
  experience_id UUID REFERENCES public.experiences(id) ON DELETE CASCADE,
  business_id UUID REFERENCES public.businesses(id) ON DELETE CASCADE,
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.reviews TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.reviews TO authenticated;
GRANT ALL ON public.reviews TO service_role;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone reads reviews" ON public.reviews FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Users write own reviews" ON public.reviews FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users update own reviews" ON public.reviews FOR UPDATE TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users or admins delete reviews" ON public.reviews FOR DELETE TO authenticated
  USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'));

-- Emergency contacts --------------------------------------------------
CREATE TABLE public.emergency_contacts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  destination_slug TEXT NOT NULL,
  destination_name TEXT NOT NULL,
  state TEXT NOT NULL DEFAULT '',
  police TEXT,
  hospital TEXT,
  fire TEXT,
  women_helpline TEXT,
  child_helpline TEXT,
  disaster_management TEXT,
  tourist_assistance TEXT,
  is_verified BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (destination_slug)
);
GRANT SELECT ON public.emergency_contacts TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.emergency_contacts TO authenticated;
GRANT ALL ON public.emergency_contacts TO service_role;
ALTER TABLE public.emergency_contacts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone reads emergency contacts" ON public.emergency_contacts FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Admins manage emergency contacts" ON public.emergency_contacts FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Demo emergency contacts (national numbers shown separately in the UI)
INSERT INTO public.emergency_contacts (destination_slug, destination_name, state, police, hospital, fire, women_helpline, child_helpline, disaster_management, tourist_assistance, is_verified) VALUES
('jaipur','Jaipur','Rajasthan','100','108','101','1090','1098','1070','1363', false),
('agra','Agra','Uttar Pradesh','100','108','101','1090','1098','1070','1363', false),
('hampi','Hampi','Karnataka','100','108','101','1091','1098','1070','1363', false),
('munnar','Munnar','Kerala','100','108','101','1091','1098','1070','1363', false),
('gokarna','Gokarna','Karnataka','100','108','101','1091','1098','1070','1363', false),
('spiti-valley','Spiti Valley','Himachal Pradesh','100','108','101','1091','1098','1070','1363', false),
('orchha','Orchha','Madhya Pradesh','100','108','101','1091','1098','1070','1363', false),
('lepakshi','Lepakshi','Andhra Pradesh','100','108','101','181','1098','1070','1363', false),
('ziro-valley','Ziro Valley','Arunachal Pradesh','100','108','101','181','1098','1070','1363', false),
('sanchi','Sanchi','Madhya Pradesh','100','108','101','1091','1098','1070','1363', false),
('majuli','Majuli','Assam','100','108','101','181','1098','1070','1363', false),
('meghalaya','Meghalaya','Meghalaya','100','108','101','181','1098','1070','1363', false),
('deoghar','Deoghar','Jharkhand','100','108','101','181','1098','1070','1363', false),
('varanasi','Varanasi','Uttar Pradesh','100','108','101','1090','1098','1070','1363', false),
('udaipur','Udaipur','Rajasthan','100','108','101','1090','1098','1070','1363', false),
('goa','Goa','Goa','100','108','101','1091','1098','1070','1363', false),
('rishikesh','Rishikesh','Uttarakhand','100','108','101','1091','1098','1070','1363', false),
('amritsar','Amritsar','Punjab','100','108','101','181','1098','1070','1363', false),
('jaisalmer','Jaisalmer','Rajasthan','100','108','101','1090','1098','1070','1363', false),
('leh-ladakh','Leh & Ladakh','Ladakh','100','108','101','181','1098','1070','1363', false),
('darjeeling','Darjeeling','West Bengal','100','108','101','1091','1098','1070','1363', false),
('mysuru','Mysuru','Karnataka','100','108','101','1091','1098','1070','1363', false),
('kochi','Kochi','Kerala','100','108','101','1091','1098','1070','1363', false);

-- Demo local businesses and experiences
INSERT INTO public.businesses (id, name, category, description, address, city, state, destination_slug, phone, price_range, services, image, lat, lng, verification_status, rating) VALUES
('11111111-1111-4111-8111-111111111101','Pink City Heritage Walks','Local guide','Third-generation Jaipur guides running slow walks through the old city bazaars and stepwells.','Chandpole Bazaar','Jaipur','Rajasthan','jaipur','+91 98290 00001','₹₹','{"Heritage walks","Bazaar tours","Photography walks"}','/images/destinations/jaipur.jpg',26.9260,75.8235,'Verified',4.8),
('11111111-1111-4111-8111-111111111102','Rangoli Home Kitchen','Restaurant','Family kitchen serving Rajasthani thalis and running small cooking classes for visitors.','Gangapole','Jaipur','Rajasthan','jaipur','+91 98290 00002','₹','{"Thali meals","Cooking class","Vegetarian"}','/images/destinations/jaipur.jpg',26.9310,75.8290,'Verified',4.7),
('11111111-1111-4111-8111-111111111103','Yamuna View Homestay','Homestay','Six-room homestay behind Mehtab Bagh with rooftop views of the Taj and sunrise breakfasts.','Katchpura','Agra','Uttar Pradesh','agra','+91 99270 00003','₹₹','{"Rooms","Breakfast","Airport pickup"}','/images/destinations/mehtab-bagh.jpg',27.1800,78.0420,'Verified',4.6),
('11111111-1111-4111-8111-111111111104','Anegundi Coracle Collective','Experience provider','Boatmen co-operative offering coracle rides and cycle trails across the river from Hampi.','Anegundi Village','Hampi','Karnataka','hampi','+91 99450 00004','₹','{"Coracle ride","Cycle trail","Village tour"}','/images/destinations/anegundi.jpg',15.3450,76.4800,'Verified',4.7),
('11111111-1111-4111-8111-111111111105','Munnar Spice Trails','Experience provider','Plantation family guiding tea and cardamom estate walks with tasting sessions.','Pallivasal','Munnar','Kerala','munnar','+91 94470 00005','₹₹','{"Estate walk","Tea tasting","Sunrise trek"}','/images/destinations/munnar.jpg',10.0700,77.0400,'Verified',4.8),
('11111111-1111-4111-8111-111111111106','Majuli Mask Workshop','Artisan','Satra artisans teaching traditional bamboo and clay mask making on Majuli island.','Samaguri Satra','Majuli','Assam','majuli','+91 94350 00006','₹','{"Mask making","Studio visit","Craft shopping"}','/images/destinations/samaguri-satra.jpg',26.9500,94.1700,'Verified',4.9),
('11111111-1111-4111-8111-111111111107','Varanasi Dawn Boats','Experience provider','Licensed boatmen running sunrise rides and evening aarti viewing from the water.','Assi Ghat','Varanasi','Uttar Pradesh','varanasi','+91 90000 00007','₹','{"Sunrise boat","Aarti viewing","Ghat walk"}','/images/destinations/varanasi.jpg',25.2880,83.0060,'Pending',4.5),
('11111111-1111-4111-8111-111111111108','Ziro Apatani Homestays','Homestay','Apatani families hosting visitors with village walks and millet-beer tasting.','Hong Village','Ziro','Arunachal Pradesh','ziro-valley','+91 90000 00008','₹','{"Homestay","Village walk","Local cuisine"}','/images/destinations/ziro.jpg',27.5400,93.8300,'Pending',4.8);

INSERT INTO public.experiences (business_id, name, description, category, price, duration, location, destination_slug, lat, lng, image, availability, rating) VALUES
('11111111-1111-4111-8111-111111111101','Old City Heritage Walk','A three-hour morning walk through Jaipur''s havelis, stepwells and craft workshops with a local historian.','Local guides',900,'3 hours','Chandpole, Jaipur','jaipur',26.9260,75.8235,'/images/destinations/jaipur.jpg','Daily 7am',4.8),
('11111111-1111-4111-8111-111111111101','Blue Pottery Studio Visit','Meet a potter family in Sanganer, try the wheel and glaze your own tile.','Handicrafts',1200,'2 hours','Sanganer, Jaipur','jaipur',26.8180,75.7900,'/images/destinations/jaipur.jpg','Tue to Sun',4.7),
('11111111-1111-4111-8111-111111111102','Rajasthani Cooking Class','Cook dal baati churma and gatte ki sabzi with a home cook, then eat together.','Cooking classes',1500,'4 hours','Gangapole, Jaipur','jaipur',26.9310,75.8290,'/images/destinations/jaipur.jpg','Daily 11am',4.9),
('11111111-1111-4111-8111-111111111103','Sunrise Taj View Breakfast','Rooftop breakfast facing the Taj Mahal, followed by a Mehtab Bagh garden walk.','Local food',700,'2 hours','Katchpura, Agra','agra',27.1800,78.0420,'/images/destinations/mehtab-bagh.jpg','Daily 6am',4.6),
('11111111-1111-4111-8111-111111111104','Coracle Ride and Ruins Trail','Cross the Tungabhadra in a coracle and cycle through Anegundi''s lesser-visited ruins.','Adventure',800,'Half day','Anegundi, Hampi','hampi',15.3450,76.4800,'/images/destinations/anegundi.jpg','Daily',4.7),
('11111111-1111-4111-8111-111111111105','Tea Estate Walk and Tasting','Walk a working plantation, learn plucking grades and taste four estate teas.','Village tours',1000,'3 hours','Pallivasal, Munnar','munnar',10.0700,77.0400,'/images/destinations/munnar.jpg','Daily 8am',4.8),
('11111111-1111-4111-8111-111111111105','Kolukkumalai Sunrise Jeep','Pre-dawn jeep climb to the world''s highest tea estate for sunrise above the clouds.','Adventure',2200,'5 hours','Kolukkumalai','munnar',9.9800,77.2200,'/images/destinations/kolukkumalai.jpg','Daily 4am',4.9),
('11111111-1111-4111-8111-111111111106','Bamboo Mask Making Workshop','Learn the satra mask tradition with resident artisans and take your piece home.','Traditional art',1300,'4 hours','Samaguri Satra, Majuli','majuli',26.9500,94.1700,'/images/destinations/samaguri-satra.jpg','Mon to Sat',4.9),
('11111111-1111-4111-8111-111111111107','Sunrise Boat and Ghat Walk','Row out at first light, then walk the waking ghats with a Varanasi local.','Cultural performances',600,'2 hours','Assi Ghat, Varanasi','varanasi',25.2880,83.0060,'/images/destinations/varanasi.jpg','Daily 5am',4.7),
('11111111-1111-4111-8111-111111111108','Apatani Village Day','Spend a day with an Apatani family: paddy-fish fields, weaving and a home-cooked meal.','Village tours',1400,'Full day','Hong Village, Ziro','ziro-valley',27.5400,93.8300,'/images/destinations/ziro.jpg','Sep to Apr',4.8),
('11111111-1111-4111-8111-111111111102','Old City Food Crawl','Six stops for kachori, pyaaz ki kachori, lassi and rabdi with a food-obsessed host.','Local food',800,'3 hours','Johari Bazaar, Jaipur','jaipur',26.9180,75.8270,'/images/destinations/jaipur.jpg','Daily 5pm',4.8),
('11111111-1111-4111-8111-111111111104','Sunset Photography Walk','Shoot Hampi''s boulder landscape at golden hour with a local photographer.','Photography walks',900,'3 hours','Hampi Bazaar','hampi',15.3350,76.4600,'/images/destinations/hampi.jpg','Daily 4pm',4.7);