PRAGMA foreign_keys=OFF;
DELETE FROM properties;
DELETE FROM agents;
DELETE FROM agent_reviews;
DELETE FROM price_history;
DELETE FROM value_history;
DELETE FROM feed_posts;
DELETE FROM tour_reels;
DELETE FROM professionals;
DELETE FROM verification_tasks;
DELETE FROM parcel_records;
DELETE FROM parcel_transfers;
DELETE FROM fractional_positions;
DELETE FROM threads;
DELETE FROM chat_messages;

INSERT OR REPLACE INTO agents (id,name,agency,avatar,phone,email,properties_count,deals,years,rating,township,bio) VALUES
('a1','Daw Su Mon','XpropertyHub Prime','/static/img/agent-3.webp','+95 9 7700 11223','su.mon@xpropertyhub.mm',143,89,8,4.9,'Chanayethazan','Licensed since 2018. Mandalay palace-district villas, heritage compounds and riverside land. 89 closed deals, 98% client satisfaction.'),
('a2','U Kyaw Zin Htet','NestFind Mandalay','/static/img/agent-1.webp','+95 9 4500 88771','kyawzin@nestfind.mm',96,61,6,4.8,'Mahaaungmyay','Family homes and new-build communities across Mahaaungmyay and Chanmyathazi. Speaks Burmese and English.'),
('a3','U Thet Naing','Harbour & Co. Mandalay','/static/img/agent-4.webp','+95 9 2500 33445','thetnaing@harbour.mm',78,54,11,4.7,'Aungmyaythazan','Shophouses, commercial plots and industrial land along the Myitnge corridor. Works with expat and diaspora buyers.'),
('a4','Daw Hnin Wai','Pyin Oo Lwin Living','/static/img/agent-2.webp','+95 9 8800 66554','hninwai@poliving.mm',64,47,9,4.8,'Pyin Oo Lwin','Hill-station villas and colonial restorations. Helps owners run short-stay programmes and long leases.');

INSERT OR REPLACE INTO properties
 (id,slug,title,title_mm,headline,description,purpose,kind,price,price_unit,prev_price,address,city,township,state,lat,lng,beds,baths,area_sqft,land_acres,parking,year_built,rating,reviews_count,hero,images,amenities,tags,agent_id,poster_name,poster_role,verify_status,claimed_parcel,parcel_no,fractional_unit_price,fractional_units_total,fractional_units_sold,roi_percent,tour_video_url,featured,est_value,posted_at) VALUES
('p1','chanayethazan-riverside-land','Chanayethazan Riverside Land','ချမ်းအေးသာစံ မြစ်ကမ်းဘေး မြေကွက်','Clear title, road frontage, Chanayethazan.','Chanayethazan Riverside Land sits on 0.24 acres of flat, clear-titled land with direct road frontage. Water and electricity lines reach the boundary, and the plot is already fenced on three sides.','buy','land',385000000,'total',0,'Riverside plot, 26th Street, Chanayethazan','Mandalay','Chanayethazan','Myanmar',21.9762,96.0864,0,0,10454,0.24,0,NULL,4.7,18,'/static/img/house-wood.webp','["/static/img/house-wood.webp", "/static/img/house-family.webp", "/static/img/villa-ocean.webp"]','["River Frontage", "Road Access", "Clear Title", "Corner Plot"]','["Prime land", "Verified"]','a1','Daw Su Mon','Owner','verified',1,'MGY-2214-0088',NULL,NULL,NULL,14.2,NULL,1,391169233,'2026-07-11 09:00:00'),
('p2','mahaaungmyay-family-house','Mahaaungmyay Family House','မဟာအောင်မြေ မိသားစု အိမ်','Family living in Mahaaungmyay.','Mahaaungmyay Family House is a well-proportioned family home in Mahaaungmyay. The compound holds covered parking and a mature garden, with city water plus a backup tank.','buy','house',520000000,'total',510000000,'Between 78th & 79th Street, Mahaaungmyay','Mandalay','Mahaaungmyay','Myanmar',21.9634,96.0981,4,3,3200,0.12,2,2016,4.8,64,'/static/img/house-family.webp','["/static/img/house-family.webp", "/static/img/bedroom-1.webp", "/static/img/kitchen-2.webp", "/static/img/kitchen-1.webp"]','["Compound", "Covered Parking", "Water Tank", "Solar Ready", "Garden"]','["Best deal", "Verified"]','a2','U Kyaw Zin Htet','Agent','verified',1,'MGY-1987-0412',NULL,NULL,NULL,9.8,NULL,1,519639318,'2026-07-22 09:00:00'),
('p3','pyigyidagun-townhouse','Pyigyidagun Townhouse','ပြည်ကြီးတံခွန် တိုက်အိမ်','Family living in Pyigyidagun.','Pyigyidagun Townhouse is a well-proportioned family home in Pyigyidagun. The compound holds covered parking and a mature garden, with city water plus a backup tank.','buy','house',180000000,'total',0,'Myoma Ward 4, Pyigyidagun','Mandalay','Pyigyidagun','Myanmar',21.9418,96.1213,3,2,1800,0.06,1,2019,4.5,22,'/static/img/house-suburban.webp','["/static/img/house-suburban.webp", "/static/img/bedroom-1.webp", "/static/img/kitchen-2.webp"]','["Two Storey", "Roof Terrace", "Parking", "City Water"]','["Popular"]','a2','U Kyaw Zin Htet','Agent','pending',0,NULL,NULL,NULL,NULL,7.4,NULL,0,177159784,'2026-07-19 09:00:00'),
('p4','aungmyaythazan-shophouse','Aungmyaythazan Shophouse','အောင်မြေသာစံ ဆိုင်ခန်းတိုက်','High-footfall frontage in Aungmyaythazan.','Aungmyaythazan Shophouse offers retail frontage at street level with storage above. Loading access is from the rear lane.','buy','commercial',640000000,'total',0,'Corner of 35th Street, Aungmyaythazan','Mandalay','Aungmyaythazan','Myanmar',21.9701,96.0712,5,4,4200,0.09,2,2014,4.7,41,'/static/img/house-triple.webp','["/static/img/house-triple.webp", "/static/img/kitchen-1.webp", "/static/img/bath-1.webp"]','["Ground Floor Retail", "Three Storeys", "Loading Bay", "Generator"]','["High yield", "Verified"]','a3','U Thet Naing','Broker','verified',1,'MGY-2004-1190',NULL,NULL,NULL,11.6,NULL,1,627281226,'2026-08-22 09:00:00'),
('p5','chanmyathazi-apartment','Chanmyathazi Apartment 3B','ချမ်းမြသာစည် အခန်း 3B','Serviced living in Chanmyathazi.','Chanmyathazi Apartment 3B is a bright unit in a serviced block with lift and backup power. The layout keeps bedrooms off the living space for privacy.','rent','apartment',850000,'month',0,'Block 7, Chanmyathazi','Mandalay','Chanmyathazi','Myanmar',21.9332,96.1046,2,2,1150,NULL,1,2021,4.6,29,'/static/img/house-dubai.webp','["/static/img/house-dubai.webp", "/static/img/bedroom-1.webp", "/static/img/kitchen-1.webp"]','["Lift", "Backup Power", "Balcony", "Security 24/7", "Air Conditioning"]','["Verified"]','a2','U Kyaw Zin Htet','Agent','verified',1,NULL,NULL,NULL,NULL,NULL,NULL,0,827277,'2026-10-05 09:00:00'),
('p6','amarapura-townhouse','Amarapura Townhouse','အမရပူရ တိုက်အိမ်','Family living in Amarapura.','Amarapura Townhouse is a well-proportioned family home in Amarapura. The compound holds covered parking and a mature garden, with city water plus a backup tank.','rent','house',420000,'month',0,'Near U Bein Bridge, Amarapura','Mandalay','Amarapura','Myanmar',21.8894,96.0508,3,2,1600,0.05,1,2018,4.4,16,'/static/img/house-classic.webp','["/static/img/house-classic.webp", "/static/img/bedroom-2.webp", "/static/img/kitchen-1.webp", "/static/img/bedroom-1.webp"]','["Compound", "Parking", "Garden", "Well Water"]','[]','a2','U Kyaw Zin Htet','Agent','pending',0,NULL,NULL,NULL,NULL,NULL,NULL,0,424684,'2026-08-05 09:00:00'),
('p7','pyin-oo-lwin-colonial-villa','Pyin Oo Lwin Colonial Villa','ပြင်ဦးလွင် ကိုလိုနီ ဗီလာ','Character, garden and privacy in Pyin Oo Lwin.','Pyin Oo Lwin Colonial Villa pairs teak joinery with modern services throughout. Deep verandas keep the interior cool, and the garden is fully walled.','buy','villa',1200000000,'total',0,'Colonial Quarter, Pyin Oo Lwin','Mandalay','Pyin Oo Lwin','Myanmar',22.0354,96.4567,5,4,6800,0.6,3,1926,4.9,57,'/static/img/house-classic.webp','["/static/img/house-classic.webp", "/static/img/bedroom-2.webp", "/static/img/kitchen-2.webp"]','["Original Shutters", "Fireplace", "Mature Garden", "Guest Annex", "Staff Quarters"]','["Heritage", "Verified"]','a4','Daw Hnin Wai','Owner','verified',1,'MDY-1926-0001',NULL,NULL,NULL,6.1,NULL,1,1239285601,'2026-07-08 09:00:00'),
('p8','mandalay-palace-view-condo','Palace View Condominium','နန်းတော် မြင်ကွင်း ကွန်ဒို','Serviced living in Chanayethazan.','Palace View Condominium is a bright unit in a serviced block with lift and backup power. The layout keeps bedrooms off the living space for privacy.','buy','apartment',780000000,'total',795000000,'Palace View Tower, Chanayethazan','Mandalay','Chanayethazan','Myanmar',21.9956,96.0974,3,2,2100,NULL,2,2022,4.8,38,'/static/img/villa-travertine.webp','["/static/img/villa-travertine.webp", "/static/img/bath-1.webp", "/static/img/bedroom-2.webp", "/static/img/kitchen-1.webp"]','["Moat View", "Gym", "Lift", "Backup Power", "Concierge"]','["Price reduced", "Verified"]','a1','Daw Su Mon','Agent','verified',1,NULL,NULL,NULL,NULL,8.9,NULL,1,766861295,'2026-08-29 09:00:00'),
('p9','yadanabon-cyber-city-land','Yadanabon Cyber City Plot','ရတနာပုံ ဆိုက်ဘာစီးတီး မြေကွက်','Clear title, road frontage, Pyin Oo Lwin.','Yadanabon Cyber City Plot sits on 0.20 acres of flat, clear-titled land with direct road frontage. Water and electricity lines reach the boundary, and the plot is already fenced on three sides.','buy','land',260000000,'total',0,'Yadanabon Cyber City, Pyin Oo Lwin Road','Mandalay','Pyin Oo Lwin','Myanmar',22.0098,96.1902,0,0,8712,0.2,0,NULL,4.6,12,'/static/img/house-driveway.webp','["/static/img/house-driveway.webp", "/static/img/villa-pool.webp", "/static/img/villa-aurora.webp"]','["Serviced Plot", "Main Road", "Electricity", "Water Line"]','["Investment"]','a3','U Thet Naing','Broker','verified',1,'MDY-2011-0455','3500000',80,31,10.4,NULL,0,271916806,'2026-10-22 09:00:00'),
('p10','chanayethazan-heritage-villa','Chanayethazan Heritage Villa','ချမ်းအေးသာစံ အမွေအနှစ် ဗီလာ','Character, garden and privacy in Chanayethazan.','Chanayethazan Heritage Villa pairs teak joinery with modern services throughout. Deep verandas keep the interior cool, and the garden is fully walled.','buy','villa',890000000,'total',0,'24th Street, Chanayethazan','Mandalay','Chanayethazan','Myanmar',21.9802,96.0918,4,3,3900,0.18,2,1948,4.9,44,'/static/img/villa-aurora.webp','["/static/img/villa-aurora.webp", "/static/img/bedroom-2.webp", "/static/img/kitchen-2.webp"]','["Teak Floors", "Courtyard", "Private Pool", "Restored 2021"]','["Heritage", "Verified"]','a1','Daw Su Mon','Owner','verified',1,'MGY-1948-0021',NULL,NULL,NULL,7.8,NULL,1,911978629,'2026-10-16 09:00:00'),
('p11','tingangyun-farmland','Tingangyun Farm Land','သိင်္ဂံကျွန်း လယ်မြေ','Clear title, road frontage, Chanayethazan.','Tingangyun Farm Land sits on 1.00 acres of flat, clear-titled land with direct road frontage. Water and electricity lines reach the boundary, and the plot is already fenced on three sides.','buy','land',145000000,'total',0,'Tingangyun Village Tract, Patheingyi','Mandalay','Chanayethazan','Myanmar',21.9411,96.1533,0,0,43560,1.0,0,NULL,4.3,8,'/static/img/villa-bali.webp','["/static/img/villa-bali.webp", "/static/img/house-suburban.webp"]','["One Acre", "Canal Access", "Farm Road", "Fertile Soil"]','[]','a3','U Thet Naing','Broker','pending',0,NULL,NULL,NULL,NULL,12.1,NULL,0,150817569,'2026-08-04 09:00:00'),
('p12','mahaaungmyay-shophouse-rent','Mahaaungmyay Shophouse','မဟာအောင်မြေ ဆိုင်ခန်းတိုက်','High-footfall frontage in Mahaaungmyay.','Mahaaungmyay Shophouse offers retail frontage at street level with storage above. Loading access is from the rear lane.','rent','commercial',1200000,'month',0,'82nd Street, Mahaaungmyay','Mandalay','Mahaaungmyay','Myanmar',21.9608,96.0937,4,3,2600,0.07,2,2017,4.6,19,'/static/img/house-triple.webp','["/static/img/house-triple.webp", "/static/img/bedroom-2.webp"]','["Retail Frontage", "Three Storeys", "Store Room", "Staff Toilet"]','["Popular"]','a2','U Kyaw Zin Htet','Agent','verified',1,NULL,NULL,NULL,NULL,NULL,NULL,0,1217591,'2026-09-12 09:00:00'),
('p13','sagaing-hillside-villa','Sagaing Hillside Villa','စစ်ကိုင်း တောင်ကုန်း ဗီလာ','Character, garden and privacy in Sagaing.','Sagaing Hillside Villa pairs teak joinery with modern services throughout. Deep verandas keep the interior cool, and the garden is fully walled.','buy','villa',430000000,'total',0,'Sagaing Hill Road, Sagaing','Mandalay','Sagaing','Myanmar',21.8785,95.9794,3,2,2800,0.22,2,2020,4.7,26,'/static/img/villa-sunset.webp','["/static/img/villa-sunset.webp", "/static/img/bedroom-1.webp", "/static/img/bedroom-2.webp", "/static/img/kitchen-1.webp"]','["River View", "Terrace", "Parking", "Solar"]','["Popular"]','a4','Daw Hnin Wai','Agent','verified',1,'SGG-2018-0112',NULL,NULL,NULL,8.4,NULL,0,427958029,'2026-09-23 09:00:00'),
('p14','myitnge-industrial-plot','Myitnge Industrial Plot','မြစ်ငယ် စက်မှုဇုန် မြေကွက်','Clear title, road frontage, Amarapura.','Myitnge Industrial Plot sits on 0.50 acres of flat, clear-titled land with direct road frontage. Water and electricity lines reach the boundary, and the plot is already fenced on three sides.','buy','land',310000000,'total',0,'Myitnge Industrial Zone, Amarapura','Mandalay','Amarapura','Myanmar',21.8697,96.0321,0,0,21780,0.5,0,NULL,4.5,14,'/static/img/house-pool.webp','["/static/img/house-pool.webp", "/static/img/villa-travertine.webp", "/static/img/house-dubai.webp"]','["Industrial Zoning", "Container Access", "Three Phase Power", "Boundary Wall"]','["Investment"]','a3','U Thet Naing','Broker','verified',1,'MDY-2009-0771',NULL,NULL,NULL,13.0,NULL,0,305631123,'2026-09-17 09:00:00'),
('p15','chanmyathazi-penthouse','Chanmyathazi Penthouse','ချန်မြသာစည် ပင်တ်ဟောက်စ်','Serviced living in Chanmyathazi.','Chanmyathazi Penthouse is a bright unit in a serviced block with lift and backup power. The layout keeps bedrooms off the living space for privacy.','rent','apartment',2400000,'month',0,'Rooftop, Block 12, Chanmyathazi','Mandalay','Chanmyathazi','Myanmar',21.9288,96.1011,4,3,2950,NULL,3,2023,4.9,31,'/static/img/villa-ocean.webp','["/static/img/villa-ocean.webp", "/static/img/bath-1.webp", "/static/img/bath-2.webp"]','["Private Roof Deck", "Lift", "Gym", "Concierge", "Two Parking"]','["Prime Rent", "Verified"]','a1','Daw Su Mon','Agent','verified',1,NULL,NULL,NULL,NULL,NULL,NULL,1,2347144,'2026-10-22 09:00:00'),
('p16','paleik-garden-house','Paleik Garden House','ပုလဲ ဥယျာဉ် အိမ်','Family living in Mahaaungmyay.','Paleik Garden House is a well-proportioned family home in Mahaaungmyay. The compound holds covered parking and a mature garden, with city water plus a backup tank.','buy','house',365000000,'total',0,'Paleik Road, Mahaaungmyay','Mandalay','Mahaaungmyay','Myanmar',21.9512,96.1105,3,2,2400,0.15,2,2015,4.6,33,'/static/img/house-pool.webp','["/static/img/house-pool.webp", "/static/img/kitchen-1.webp", "/static/img/bath-1.webp"]','["Garden", "Pool", "Covered Parking", "Water Pump"]','["Verified"]','a2','U Kyaw Zin Htet','Owner','verified',1,'MGY-1999-0333',NULL,NULL,NULL,8.1,NULL,0,385593184,'2026-10-01 09:00:00');

INSERT INTO agent_reviews (agent_id,author,avatar,rating,body,created_at) VALUES
('a1','Ko Aung Myo','/static/img/agent-1.webp',4.9,'Su Mon knew every parcel boundary before we even met. Closed in five weeks with clean paperwork.','2026-09-12'),
('a1','Daw Khin Mar','/static/img/agent-2.webp',5.0,'Very patient with my questions about the title history. Would use again.','2026-08-02'),
('a2','U Zaw Lin','/static/img/agent-3.webp',4.8,'Found us a compound in Mahaaungmyay inside our budget. Honest about the flood line.','2026-07-21'),
('a3','Ko Naing Win','/static/img/agent-4.webp',4.7,'Thet Naing handled the industrial plot transfer and the zoning check himself.','2026-06-30'),
('a4','Daw Ei Phyu','/static/img/agent-2.webp',4.9,'The colonial villa viewing was beautifully organised, full survey on the table.','2026-05-18');

INSERT INTO price_history (property_id,event_date,event,price) VALUES
('p1','2026-06-17','Listed',385000000),
('p2','2026-07-27','Listed',510000000),
('p2','2026-09-22','Price reduced',520000000),
('p3','2026-05-26','Listed',180000000),
('p4','2026-09-19','Listed',640000000),
('p5','2026-06-26','Listed',850000),
('p6','2026-07-20','Listed',420000),
('p7','2026-08-11','Listed',1200000000),
('p8','2026-07-27','Listed',795000000),
('p8','2026-09-22','Price reduced',780000000),
('p9','2026-07-23','Listed',260000000),
('p10','2026-04-13','Listed',890000000),
('p11','2026-09-09','Listed',145000000),
('p12','2026-07-14','Listed',1200000),
('p13','2026-07-08','Listed',430000000),
('p14','2026-05-23','Listed',310000000),
('p15','2026-05-28','Listed',2400000),
('p16','2026-08-31','Listed',365000000);

INSERT INTO value_history (property_id,period,value) VALUES
('p1','2024 Q4',365000000),
('p1','2025 Q1',350500000),
('p1','2025 Q2',362500000),
('p1','2025 Q3',370500000),
('p1','2025 Q4',370000000),
('p1','2026 Q1',378000000),
('p1','2026 Q2',377500000),
('p1','2026 Q3',383000000),
('p2','2024 Q4',477500000),
('p2','2025 Q1',489500000),
('p2','2025 Q2',476500000),
('p2','2025 Q3',485500000),
('p2','2025 Q4',504000000),
('p2','2026 Q1',513500000),
('p2','2026 Q2',517000000),
('p2','2026 Q3',520500000),
('p3','2024 Q4',165000000),
('p3','2025 Q1',160000000),
('p3','2025 Q2',173000000),
('p3','2025 Q3',165500000),
('p3','2025 Q4',168500000),
('p3','2026 Q1',174500000),
('p3','2026 Q2',177000000),
('p3','2026 Q3',180000000),
('p4','2024 Q4',598500000),
('p4','2025 Q1',579500000),
('p4','2025 Q2',618500000),
('p4','2025 Q3',606500000),
('p4','2025 Q4',610000000),
('p4','2026 Q1',612000000),
('p4','2026 Q2',632500000),
('p4','2026 Q3',644500000),
('p5','2024 Q4',500000),
('p5','2025 Q1',500000),
('p5','2025 Q2',500000),
('p5','2025 Q3',500000),
('p5','2025 Q4',500000),
('p5','2026 Q1',500000),
('p5','2026 Q2',500000),
('p5','2026 Q3',500000),
('p6','2024 Q4',0),
('p6','2025 Q1',0),
('p6','2025 Q2',0),
('p6','2025 Q3',0),
('p6','2025 Q4',0),
('p6','2026 Q1',0),
('p6','2026 Q2',0),
('p6','2026 Q3',0),
('p7','2024 Q4',1083500000),
('p7','2025 Q1',1073500000),
('p7','2025 Q2',1090500000),
('p7','2025 Q3',1111000000),
('p7','2025 Q4',1173000000),
('p7','2026 Q1',1185000000),
('p7','2026 Q2',1184500000),
('p7','2026 Q3',1193000000),
('p8','2024 Q4',702000000),
('p8','2025 Q1',722500000),
('p8','2025 Q2',714500000),
('p8','2025 Q3',742000000),
('p8','2025 Q4',744000000),
('p8','2026 Q1',774000000),
('p8','2026 Q2',774500000),
('p8','2026 Q3',771500000),
('p9','2024 Q4',241500000),
('p9','2025 Q1',242500000),
('p9','2025 Q2',242000000),
('p9','2025 Q3',246500000),
('p9','2025 Q4',249000000),
('p9','2026 Q1',250000000),
('p9','2026 Q2',257000000),
('p9','2026 Q3',263000000),
('p10','2024 Q4',813500000),
('p10','2025 Q1',816000000),
('p10','2025 Q2',825000000),
('p10','2025 Q3',836000000),
('p10','2025 Q4',859500000),
('p10','2026 Q1',878500000),
('p10','2026 Q2',879000000),
('p10','2026 Q3',888000000),
('p11','2024 Q4',127500000),
('p11','2025 Q1',129000000),
('p11','2025 Q2',138500000),
('p11','2025 Q3',135500000),
('p11','2025 Q4',136000000),
('p11','2026 Q1',140500000),
('p11','2026 Q2',144000000),
('p11','2026 Q3',143500000),
('p12','2024 Q4',1000000),
('p12','2025 Q1',1000000),
('p12','2025 Q2',1000000),
('p12','2025 Q3',1000000),
('p12','2025 Q4',1000000),
('p12','2026 Q1',1000000),
('p12','2026 Q2',1000000),
('p12','2026 Q3',1000000),
('p13','2024 Q4',388500000),
('p13','2025 Q1',388500000),
('p13','2025 Q2',413500000),
('p13','2025 Q3',400000000),
('p13','2025 Q4',411000000),
('p13','2026 Q1',422000000),
('p13','2026 Q2',424500000),
('p13','2026 Q3',425500000),
('p14','2024 Q4',289500000),
('p14','2025 Q1',284500000),
('p14','2025 Q2',289000000),
('p14','2025 Q3',296000000),
('p14','2025 Q4',299500000),
('p14','2026 Q1',301000000),
('p14','2026 Q2',304500000),
('p14','2026 Q3',307000000),
('p15','2024 Q4',2000000),
('p15','2025 Q1',2000000),
('p15','2025 Q2',2000000),
('p15','2025 Q3',2000000),
('p15','2025 Q4',2000000),
('p15','2026 Q1',2000000),
('p15','2026 Q2',2000000),
('p15','2026 Q3',2000000),
('p16','2024 Q4',331000000),
('p16','2025 Q1',335500000),
('p16','2025 Q2',347000000),
('p16','2025 Q3',348500000),
('p16','2025 Q4',356500000),
('p16','2026 Q1',354000000),
('p16','2026 Q2',360000000),
('p16','2026 Q3',363500000);

INSERT OR REPLACE INTO feed_posts (id,author,author_mm,avatar,role,type,township,body,body_mm,image,price_tag,property_id,likes,comments,shares,posted_at) VALUES
('f1','Daw Su Mon','ဒေါ်စုမွန်','/static/img/agent-3.webp','Owner','listing','Chanayethazan','Just listed — a restored 1948 heritage villa on 24th Street. Teak floors throughout, courtyard pool, full rewiring in 2021. Three minutes from the moat.','အသစ်တင်ထားပါတယ် — ၂၄ လမ်း ချမ်းအေးသာစံမှာ ၁၉၄၈ ခုနှစ် အမွေအနှစ်ဗီလာ။ ကျွန်းသားကြမ်းခင်း၊ ခြံထဲ ရေကူးကန်။','/static/img/villa-aurora.webp','MMK 890 M','p10',214,18,7,'2026-10-29 08:12:00'),
('f2','XpropertyHub Market',NULL,'/static/img/favicon.svg','Market desk','market',NULL,'Mandalay land index moved +2.6% this quarter, led by Chanayethazan riverside plots. Average cleared-land price is now MMK 36.8 M per acre in the core townships.','မန္တလေး မြေဈေးညွှန်းကိန်း ဒီကွာတာမှာ ၂.၆% တက်ခဲ့ပါတယ်။',NULL,NULL,NULL,96,24,31,'2026-10-28 16:40:00'),
('f3','U Kyaw Zin Htet','ဦးကျော်ဇင်ထက်','/static/img/agent-1.webp','Agent','listing','Mahaaungmyay','Price dropped on this Mahaaungmyay family house — MMK 520 M, down from 510 M listing band. Four bedrooms, walled compound, covered parking for two cars.','မဟာအောင်မြေမှာ ဈေးချထားပါတယ် — အခန်း ၄ ခန်း၊ ကားနှစ်စီးစာ ကာရံထားပြီး။','/static/img/house-family.webp','MMK 520 M','p2',143,11,4,'2026-10-27 11:05:00'),
('f4','Daw Hnin Wai','ဒေါ်နှင်းဝေ','/static/img/agent-2.webp','Owner','tip','Pyin Oo Lwin','Hill-station note: Pyin Oo Lwin colonial stock is drying up. Two of the four remaining 1920s villas on Colonial Quarter are now under offer. Survey before you commit — several have damp in the north wall.','ပြင်ဦးလွင် ကိုလိုနီခေတ် ဗီလာတွေ ရှားလာပါပြီ။ မဝယ်ခင် စစ်ဆေးဖို့ လိုပါတယ်။','/static/img/house-classic.webp',NULL,'p7',187,26,12,'2026-10-26 09:30:00'),
('f5','Ko Naing Win','ကိုနိုင်ဝင်း','/static/img/agent-4.webp','Verified owner','parcel','Aungmyaythazan','Parcel MGY-2004-1190 has been transferred and re-registered. Three previous transfers on record, all with clean receipts. Good example of what a proper parcel history should look like.','ပါဆယ်လ် MGY-2004-1190 လွှဲပြောင်းပြီးပါပြီ။ ယခင်လွှဲပြောင်းမှု ၃ ကြိမ် မှတ်တမ်းရှိပါတယ်။','/static/img/house-triple.webp',NULL,'p4',78,9,2,'2026-10-25 14:18:00'),
('f6','XpropertyHub AI',NULL,'/static/img/favicon.svg','AI desk','ai',NULL,'This week the assistant answered 1,284 parcel questions. The most common: ''is this plot inside the zoning line?'' — upload the deed photo and it will read the plot number for you.','ဒီအပတ် AI က မေးခွန်း ၁,၂၈၄ ခုကို ဖြေခဲ့ပါတယ်။ အများဆုံးမေးတာက ဇုန်သတ်မှတ်ချက် မေးခွန်းပါ။','/static/img/villa-bali.webp',NULL,NULL,342,41,58,'2026-10-24 10:00:00');

INSERT OR REPLACE INTO tour_reels (id,property_id,township,title,caption,poster,agent_name,agent_avatar,likes,beds,baths,area_sqft,price_label,position) VALUES
('r1','p15','Chanmyathazi','Rooftop penthouse, 42nd floor view','Private roof deck above the Chanmyathazi skyline — sunset walkthrough.','/static/img/villa-ocean.webp','Daw Su Mon','/static/img/agent-3.webp',1240,4,3,2950,'MMK 2.4 M / mo',0),
('r2','p10','Chanayethazan','Inside the 1948 heritage villa','Teak floors, courtyard pool and the original shutters, restored last year.','/static/img/villa-aurora.webp','Daw Su Mon','/static/img/agent-3.webp',982,4,3,3900,'MMK 890 M',1),
('r3','p7','Pyin Oo Lwin','Colonial villa at first light','Six acres of garden and a 1926 villa that has never been subdivided.','/static/img/house-classic.webp','Daw Hnin Wai','/static/img/agent-2.webp',2104,5,4,6800,'MMK 1.2 B',2),
('r4','p1','Chanayethazan','Riverside plot, drone pass','0.24 acre with direct river frontage and a cleared title.','/static/img/house-wood.webp','U Thet Naing','/static/img/agent-4.webp',734,0,0,10454,'MMK 385 M',3),
('r5','p13','Sagaing','Hillside villa, terrace walk','River view from the terrace, solar array on the roof, two-car parking.','/static/img/villa-sunset.webp','Daw Hnin Wai','/static/img/agent-2.webp',1512,3,2,2800,'MMK 430 M',4),
('r6','p8','Chanayethazan','Moat view from the 9th floor','Palace-view condominium — gym, lift, backup power, concierge.','/static/img/villa-travertine.webp','Daw Su Mon','/static/img/agent-3.webp',866,3,2,2100,'MMK 780 M',5);

INSERT OR REPLACE INTO professionals (id,name,name_mm,speciality,township,avatar,rating,jobs,verified,online,phone,bio) VALUES
('pr1','U Aung Ko','ဦးအောင်ကို','Surveyor','Chanayethazan','/static/img/agent-1.webp',4.9,212,1,1,'+95 9 7700 44112','Licensed land surveyor. Boundary disputes, subdivision plans, Mapa reference checks.'),
('pr2','Daw Mya Sandar','ဒေါ်မြစန္ဒာ','Property lawyer','Aungmyaythazan','/static/img/agent-2.webp',4.9,168,1,1,'+95 9 4500 55223','Title verification, transfer deeds, inheritance and co-ownership advice.'),
('pr3','U Soe Min','ဦးစိုးမင်း','Structural engineer','Mahaaungmyay','/static/img/agent-3.webp',4.8,143,1,0,'+95 9 2500 66334','Pre-purchase structural inspections, damp diagnosis, colonial-era restoration.'),
('pr4','Daw Thiri Aung','ဒေါ်သီရိအောင်','Valuer','Chanmyathazi','/static/img/agent-4.webp',4.7,97,1,0,'+95 9 8800 77445','Bank-grade valuations and rental yield assessments for Mandalay core.'),
('pr5','Ko Zin Ko','ကိုဇင်ကို','Interior architect','Pyin Oo Lwin','/static/img/agent-1.webp',4.8,84,1,1,'+95 9 7700 88556','Heritage-sensitive interiors, teak restoration, short-stay fit-outs.');

INSERT OR REPLACE INTO verification_tasks (id,label,label_mm,detail,status,points,position) VALUES
('v1','Identity verified','ကိုယ်ရေးအချက်အလက် အတည်ပြုပြီး','NRC and phone matched to your account.','verified',40,0),
('v2','Parcel MGY-2214-0088 claimed','ပါဆယ်လ် MGY-2214-0088','Riverside plot registered in your name.','verified',60,1),
('v3','Upload deed for MGY-1987-0412','MGY-1987-0412 ဂရန်စာချုပ် တင်ပါ','A clear photo of the grant deed unlocks the parcel history.','review',30,2),
('v4','Boundary survey on Sagaing plot','စစ်ကိုင်း မြေကွက် နယ်နိမိတ်တိုင်းတာ','A licensed surveyor has been assigned. Awaiting site visit.','review',30,3),
('v5','Ownership transfer receipt','ပိုင်ဆိုင်မှု လွှဲပြောင်းပြေစာ','Attach the stamped receipt once the township office returns it.','pending',25,4),
('v6','Professional licence on file','ကျွမ်းကျင်သူ လိုင်စင်','Required only if you list as a professional.','pending',20,5);

INSERT OR REPLACE INTO parcel_records (id,parcel_no,title,township,acres,holder,holder_role,status,transfers,mapa_ref,updated_at) VALUES
('pc1','MGY-2214-0088','Riverside plot, 26th Street','Chanayethazan',0.24,'Daw Su Mon','Owner','verified',3,'MGY-2214','2026-09-14'),
('pc2','MGY-1987-0412','Family compound, 78th Street','Mahaaungmyay',0.12,'Daw Su Mon','Owner','review',1,'MGY-1987','2026-08-22'),
('pc3','SGG-2018-0112','Hillside villa plot','Sagaing',0.22,'Daw Su Mon','Owner','verified',2,'SGG-2018','2026-07-30'),
('pc4','MDY-1926-0001','Colonial villa estate','Pyin Oo Lwin',0.6,'Daw Su Mon','Co-holder','verified',4,'MDY-1926','2026-06-11');

INSERT INTO parcel_transfers (parcel_id,event_date,from_holder,to_holder,note,amount) VALUES
('pc1','1988-04-02','U Hla Maung','Daw Tin Tin','Original grant',1200000),
('pc1','2004-11-19','Daw Tin Tin','Ko Myint Oo','Sale, stamped receipt',8500000),
('pc1','2016-03-08','Ko Myint Oo','Daw Su Mon','Sale, stamped receipt',210000000),
('pc4','1952-01-15','Colonial Trust','U Ba Nyunt','Estate transfer',NULL),
('pc4','1997-06-23','U Ba Nyunt','Daw Nu Nu','Inheritance',NULL);

INSERT OR REPLACE INTO fractional_positions (id,user_id,property_id,units,unit_price,yield_percent,created_at) VALUES
('fp1',NULL,'p9',31,3500000,10.4,'2026-04-12'),
('fp2',NULL,'p14',18,1240000,13.0,'2026-06-03');

INSERT OR REPLACE INTO threads (id,user_id,kind,name,name_mm,avatar,preview,unread,property_id,updated_at) VALUES
('t1',NULL,'chat','U Kyaw Zin Htet','ဦးကျော်ဇင်ထက်','/static/img/agent-1.webp','Is the Mahaaungmyay compound open for a Saturday viewing?',1,'p2','2026-10-29 18:22:00'),
('t2',NULL,'chat','Daw Hnin Wai','ဒေါ်နှင်းဝေ','/static/img/agent-2.webp','I can send the 1926 survey report across tonight.',0,'p7','2026-10-29 11:40:00'),
('t3',NULL,'chat','Property lawyer — Daw Mya Sandar',NULL,'/static/img/agent-2.webp','Transfer deed is stamped, collect from the township office.',2,'p1','2026-10-28 09:15:00'),
('t4',NULL,'alert','Tour confirmed','ခရီးစဉ် အတည်ပြုပြီး',NULL,'Your viewing at the heritage villa is confirmed for Sat 2 Nov, 10:00.',0,'p10','2026-10-29 20:02:00'),
('t5',NULL,'alert','Price drop on a saved home','သိမ်းထားသော အိမ် ဈေးချ','None','Palace View Condominium dropped to MMK 780 M — MMK 15 M below list.',1,'p8','2026-10-28 15:03:00'),
('t6',NULL,'alert','Verification approved','အတည်ပြုချက် အတည်ပြုပြီး',NULL,'Parcel MGY-2214-0088 is now verified on the map.',0,'p1','2026-10-27 10:44:00');

INSERT INTO chat_messages (thread_id,mine,body,offer,created_at) VALUES
('t1',0,'Hello, is the Mahaaungmyay compound still available?',NULL,'2026-10-29 17:50:00'),
('t1',1,'Yes, four bedrooms, walled compound. Price is MMK 520 M.',NULL,'2026-10-29 18:05:00'),
('t1',0,'Is the Mahaaungmyay compound open for a Saturday viewing?',NULL,'2026-10-29 18:22:00'),
('t2',0,'Could you send the survey report for the colonial villa?',NULL,'2026-10-29 10:30:00'),
('t2',1,'Of course. It covers the north wall damp and the roof timbers.',NULL,'2026-10-29 11:10:00'),
('t2',1,'I can send the 1926 survey report across tonight.',NULL,'2026-10-29 11:40:00'),
('t3',0,'Any update on the transfer of MGY-2214-0088?',NULL,'2026-10-28 08:40:00'),
('t3',1,'Stamped yesterday. You can collect the deed this week.',NULL,'2026-10-28 09:15:00');
