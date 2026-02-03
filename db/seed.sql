-- Reference gear data (GURPS-style; personal use only)
-- Weights/costs/stats are illustrative; import your own lists as needed.

INSERT OR IGNORE INTO characters (id, name, st, dx, iq, ht) VALUES (1, 'Default Hero', 10, 10, 10, 10);

INSERT OR IGNORE INTO items (name, type, weight, cost, description, gurps_stats) VALUES
('Broadsword', 'weapon', 3, 500, 'One-handed cutting blade.', '{"damage":"sw+1 cut","st_req":10,"tl":1}'),
('Small Knife', 'weapon', 0.25, 30, 'Utility and backup.', '{"damage":"sw-2 cut","st_req":0,"tl":0}'),
('Leather Armor', 'armor', 10, 100, 'Light torso protection.', '{"dr":2,"tl":0}'),
('Plate Armor', 'armor', 45, 3500, 'Heavy torso protection.', '{"dr":7,"tl":2}'),
('Shield, Medium', 'shield', 15, 60, 'DB 2.', '{"db":2,"tl":0}'),
('Backpack', 'container', 3, 60, 'Holds gear.', '{"tl":0}'),
('Belt', 'container', 1, 20, 'Leather belt for gear.', '{"tl":0}'),
('Belt Pouch', 'container', 0.2, 10, 'Small pouch for coins or tools.', '{"tl":0}'),
('Rope, 10 yards', 'gear', 5, 50, 'Climbing and binding.', '{"tl":0}'),
('Rations, 1 day', 'consumable', 0.5, 2, 'One day food.', '{"tl":0}'),
('Waterskin', 'container', 0.25, 10, 'Holds water.', '{"tl":0}'),
('Torch', 'gear', 1, 3, 'Light source.', '{"tl":0}'),
('Healing Potion', 'consumable', 0.5, 350, 'Restores HP.', '{"tl":3}'),
('Bag of Holding', 'container', 0.5, 5000, 'Extra-dimensional storage.', '{"tl":3}'),
('Lockpick', 'gear', 0, 20, 'Opens locks.', '{"tl":1}'),
('Coins, 20', 'currency', 0.4, 20, 'Pocket change.', '{}');

INSERT OR IGNORE INTO storages (id, name, type, owner_id, slot_limit, fatigue_cost, metadata) VALUES
(1, 'On Person', 'on_person', 1, 12, 0, '{"slots":["belt","pocket_l","pocket_r","back","hands","neck","boot_l","boot_r","sheath","pouch"]}'),
(2, 'Backpack', 'backpack', 1, 16, 0, '{}'),
(3, 'Bag of Holding', 'bag_of_holding', 1, 999, 1, '{}'),
(4, 'Apartment', 'apartment', 1, 50, 1, '{"sub_locations":["drawer","hidden"]}'),
(5, 'Ship Cabin', 'ship_cabin', 1, 20, 1, '{"sub_locations":["bunk","cabin"]}');

-- Place a few items in On Person and Backpack for demo
INSERT OR IGNORE INTO item_locations (item_id, storage_id, slot) VALUES
(2, 1, 'belt'),
(6, 1, 'back'),
(1, 2, NULL),
(7, 2, NULL),
(11, 2, NULL);
