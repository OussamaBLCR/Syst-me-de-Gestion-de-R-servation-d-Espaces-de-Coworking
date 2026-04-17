-- 1. Insert Spaces
INSERT INTO space (id, name, type, capacity, price_per_hour, description, site_name) 
VALUES (1, 'Elite Gaming Suite', 'GAMING_SUITE', 10, 15.0, 'High-performance setup with RTX 50 series GPUs and 240Hz monitors.', 'Tech Hub Downtown');

-- 2. Insert Space Photos
INSERT INTO space_photos (space_id, photos) 
VALUES (1, 'https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=2070&auto=format&fit=crop');

-- 3. Insert Users

INSERT INTO users (id, email, password, nom, prenom, role, enabled, actif) 
VALUES (5, 'TestLCR@email.com', 'CQ2zmQEAMgLTWm7', 'LCR', 'Test', 'ROLE_MEMBER', true, true);

INSERT INTO users (id, email, password, nom, prenom, role, enabled, actif) 
VALUES (10, 'TestSnom@email.com', 'CQ2zmQEAMgLTWm7', 'Snom', 'Test', 'ROLE_ADMIN', true, true);

-- 4. Insert Sample Equipments
INSERT INTO space_equipments (space_id, equipment) VALUES (1, 'Fiber Internet');
INSERT INTO space_equipments (space_id, equipment) VALUES (1, 'RTX PCs');
INSERT INTO space_equipments (space_id, equipment) VALUES (1, 'Ergonomic Chairs');
INSERT INTO space_equipments (space_id, equipment) VALUES (1, 'Coffee');