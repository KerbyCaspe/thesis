const db = require("../config/db");

// Create menu_items table
const createMenuItemsTable = `
    CREATE TABLE IF NOT EXISTS menu_items (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        category VARCHAR(100) NOT NULL,
        subcategory VARCHAR(100) NULL,
        description TEXT NULL,
        is_active TINYINT(1) DEFAULT 1,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
`;

// Create staff table
const createStaffTable = `
    CREATE TABLE IF NOT EXISTS staff (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        role VARCHAR(100) NOT NULL,
        position VARCHAR(100) NULL,
        contact_number VARCHAR(20) NULL,
        email VARCHAR(255) NULL,
        is_active TINYINT(1) DEFAULT 1,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
`;

// Create event_staff table to link staff to events
const createEventStaffTable = `
    CREATE TABLE IF NOT EXISTS event_staff (
        id INT AUTO_INCREMENT PRIMARY KEY,
        quotation_id INT NULL,
        booking_id INT NULL,
        staff_id INT NOT NULL,
        role VARCHAR(100) NULL,
        is_on_call TINYINT(1) DEFAULT 0,
        assigned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (staff_id) REFERENCES staff(id) ON DELETE CASCADE
    )
`;

// Create event_inventory table to link inventory to events
const createEventInventoryTable = `
    CREATE TABLE IF NOT EXISTS event_inventory (
        id INT AUTO_INCREMENT PRIMARY KEY,
        quotation_id INT NULL,
        booking_id INT NULL,
        inventory_id INT NOT NULL,
        quantity INT NOT NULL DEFAULT 1,
        assigned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (inventory_id) REFERENCES inventories(id) ON DELETE CASCADE
    )
`;

// Menu items data
const menuItemsData = [
    // Beef
    { name: 'Beef Brocoli', category: 'Main Course', subcategory: 'Beef' },
    { name: 'Beef Stroganoff', category: 'Main Course', subcategory: 'Beef' },
    { name: 'Beef with Mushroom', category: 'Main Course', subcategory: 'Beef' },
    { name: 'Beef Mechado', category: 'Main Course', subcategory: 'Beef' },
    { name: 'Beef Caldereta', category: 'Main Course', subcategory: 'Beef' },
    { name: 'Beef Kare-Kare', category: 'Main Course', subcategory: 'Beef' },
    { name: 'Beef Teriyaki', category: 'Main Course', subcategory: 'Beef' },
    // Pork
    { name: 'Pork Hamonado', category: 'Main Course', subcategory: 'Pork' },
    { name: 'Pork Caldereta', category: 'Main Course', subcategory: 'Pork' },
    { name: 'Sweet & Sour Pork', category: 'Main Course', subcategory: 'Pork' },
    { name: 'Grilled Pork w/ Mushroom Sauce', category: 'Main Course', subcategory: 'Pork' },
    { name: 'Pork Mechado', category: 'Main Course', subcategory: 'Pork' },
    { name: 'Pork Menudo', category: 'Main Course', subcategory: 'Pork' },
    { name: 'Pork Loin with Gravy Sauce', category: 'Main Course', subcategory: 'Pork' },
    // Chicken
    { name: 'Chicken Cordon Bleu', category: 'Main Course', subcategory: 'Chicken' },
    { name: 'Chicken Teriyaki', category: 'Main Course', subcategory: 'Chicken' },
    { name: 'Orange Chicken', category: 'Main Course', subcategory: 'Chicken' },
    { name: 'Breaded Baked Chicken', category: 'Main Course', subcategory: 'Chicken' },
    { name: 'Chicken Fillet w/ Gravy Sauce', category: 'Main Course', subcategory: 'Chicken' },
    { name: 'Fried Chicken', category: 'Main Course', subcategory: 'Chicken' },
    { name: 'Chicken Pastel', category: 'Main Course', subcategory: 'Chicken' },
    { name: 'Chicken Afritada', category: 'Main Course', subcategory: 'Chicken' },
    { name: 'Chicken Fillet Ala King', category: 'Main Course', subcategory: 'Chicken' },
    // Vegetables
    { name: 'Chop Suey', category: 'Main Course', subcategory: 'Vegetables' },
    { name: 'Green Peas w/ Quail Egg', category: 'Main Course', subcategory: 'Vegetables' },
    { name: 'Mixed Vegetable w/ Quail Egg', category: 'Main Course', subcategory: 'Vegetables' },
    { name: 'Stir Fry Vegetable', category: 'Main Course', subcategory: 'Vegetables' },
    // Fish
    { name: 'Sweet & Sour Fish', category: 'Main Course', subcategory: 'Fish' },
    { name: 'Fish Fillet w/ Tartar Sauce', category: 'Main Course', subcategory: 'Fish' },
    { name: 'Seafood Kare-Kare', category: 'Main Course', subcategory: 'Fish' },
    // Pasta
    { name: 'Baked Macaroni', category: 'Pasta', subcategory: null },
    { name: 'Creamy Carbonara', category: 'Pasta', subcategory: null },
    { name: 'Pasta Alfredo', category: 'Pasta', subcategory: null },
    { name: 'Spaghetti', category: 'Pasta', subcategory: null },
    { name: 'Pancit Canton', category: 'Pasta', subcategory: null },
    { name: 'Pancit Bihon', category: 'Pasta', subcategory: null },
    // Desserts
    { name: 'Buko Salad', category: 'Dessert', subcategory: null },
    { name: 'Fruit Salad', category: 'Dessert', subcategory: null },
    { name: 'Buko Pandan', category: 'Dessert', subcategory: null },
    { name: 'Coffee Jelly', category: 'Dessert', subcategory: null },
    { name: 'Mango Sago', category: 'Dessert', subcategory: null },
    // Drinks
    { name: 'Iced Tea', category: 'Drinks', subcategory: null },
    { name: 'Red Ice Tea', category: 'Drinks', subcategory: null },
    { name: 'Lemon Ice Tea', category: 'Drinks', subcategory: null },
    { name: 'Pineapple Juice', category: 'Drinks', subcategory: null },
    { name: 'Blue Lemonade', category: 'Drinks', subcategory: null },
    { name: 'Cucumber Lemonade', category: 'Drinks', subcategory: null },
    { name: 'Sago Gulaman', category: 'Drinks', subcategory: null },
];

// Staff data
const staffData = [
    { name: 'Genaley B. Ebit', role: 'Management', position: 'CEO' },
    { name: 'Norberto Ebit', role: 'Management', position: 'Manager/Chief Cook' },
    { name: 'Eva B. Reprado', role: 'Kitchen', position: 'Master Cook' },
    { name: 'Nimfa Gimena', role: 'Kitchen', position: 'Assistant Cook' },
    { name: 'Marites Garcia', role: 'Kitchen', position: 'Assistant Cook' },
    { name: 'Gido Gimena', role: 'Kitchen', position: 'Assistant Cook' },
    { name: 'Jenifer Ola', role: 'Kitchen', position: 'Assistant Cook' },
    { name: 'Allen Galos Mente', role: 'Coordinator', position: 'Coordinator' },
    { name: 'Richard Abrera', role: 'Service', position: 'Head Waiter' },
    { name: 'Gerald Del Rosario', role: 'Service', position: 'Head Waiter' },
    { name: 'Akira Shakshita', role: 'Service', position: 'Head Waiter' },
    { name: 'Ivan Grifado', role: 'Service', position: 'Waiter/Server' },
    { name: 'Princinol', role: 'Service', position: 'Waiter/Server' },
];

// Package data
const packageData = [
    // Debut Packages
    {
        id: 'diamond-debut-package',
        title: 'Diamond Debut Package',
        category: 'Debut',
        package_group: 'Debut',
        pax: '100',
        price: 135000,
        features: JSON.stringify([
            'Complete debut set up',
            'Red carpet, tiffany chairs',
            'Round tables',
            'Table napkin and Balloon/flower centerpiece',
            'Entrance arch',
            'Complete dining set up (Drinking glasses, flatware silverware goblets and cutlery)',
            'Skirted buffet table with elegant well-lit chaffing dish',
            'Uniformed waiters and servers',
            '3 main course (Beef or Pork, Chicken, Fish/Vegetable), Dessert, Rice and drinks',
            'Professional Event host',
            'Lights and Sound with DJ',
            '2 On the day coordinator',
            'Grazing table (5 kinds of fruits: watermelon, melon, orange, dragon fruits, orange)',
            'Kakanin (sapinsapin, puto, pitchi)',
            'Cookies and biscuits',
            'Nachos and chips with brewed coffee and Juice',
            '2hrs Unlimited Mobile bar',
            '2 tier thematic cake',
            'On the day photographer with pre photoshoot',
            'On the day videographer with Same day edit video, aerial shot',
            'Hair and Make up Artist',
            'LEDWALL 9 by 12ft',
            'Free use of mannequin',
            'Sintra board (Welcome board)',
            '18 artificial lighted candles',
            'Elegant Backdrop',
            'Couch for celebrant',
            'Neon lights signage',
            'Food tasting'
        ]),
        is_active: 1,
        show_on_client: 1
    },
    {
        id: 'diamond-debut-package-50',
        title: 'Diamond Debut Package (50 pax)',
        category: 'Debut',
        package_group: 'Debut',
        pax: '50',
        price: 120000,
        features: JSON.stringify([
            'Complete debut set up',
            'Red carpet, tiffany chairs',
            'Round tables',
            'Table napkin and Balloon/flower centerpiece',
            'Entrance arch',
            'Complete dining set up (Drinking glasses, flatware silverware goblets and cutlery)',
            'Skirted buffet table with elegant well-lit chaffing dish',
            'Uniformed waiters and servers',
            '3 main course (Beef or Pork, Chicken, Fish/Vegetable), Dessert, Rice and drinks',
            'Professional Event host',
            'Lights and Sound with DJ',
            '2 On the day coordinator',
            'Grazing table (5 kinds of fruits: watermelon, melon, orange, dragon fruits, orange)',
            'Kakanin (sapinsapin, puto, pitchi)',
            'Cookies and biscuits',
            'Nachos and chips with brewed coffee and Juice',
            '2hrs Unlimited Mobile bar',
            '2 tier thematic cake',
            'On the day photographer with pre photoshoot',
            'On the day videographer with Same day edit video, aerial shot',
            'Hair and Make up Artist',
            'LEDWALL 9 by 12ft',
            'Free use of mannequin',
            'Sintra board (Welcome board)',
            '18 artificial lighted candles',
            'Elegant Backdrop',
            'Couch for celebrant',
            'Neon lights signage',
            'Food tasting'
        ]),
        is_active: 1,
        show_on_client: 1
    },
    {
        id: 'platinum-debut-package',
        title: 'Platinum Debut Package',
        category: 'Debut',
        package_group: 'Debut',
        pax: '100',
        price: 120000,
        features: JSON.stringify([
            'Complete debut set up',
            'Red carpet, tiffany chairs',
            'Round tables',
            'Table napkin and Balloon/flower centerpiece',
            'Entrance arch',
            'Complete dining set up (Drinking glasses, flatware silverware goblets and cutlery)',
            'Skirted buffet table with elegant well-lit chaffing dish',
            'Uniformed waiters and servers',
            '3 main course (Beef or Pork, Chicken, Fish/Vegetable), Dessert, Rice and drinks',
            'Professional Event host',
            'Lights and Sound with DJ',
            '2 On the day coordinator',
            'Grazing table (5 kinds of fruits: watermelon, melon, orange, dragon fruits, orange)',
            'Kakanin (sapinsapin, puto, pitchi)',
            'Cookies and biscuits',
            'Nachos and chips with brewed coffee and Juice',
            '2hrs Unlimited Mobile bar',
            '2 tier thematic cake',
            'On the day photographer with pre photoshoot',
            'On the day videographer with Same day edit video, aerial shot',
            'Hair and Make up Artist',
            'AVP projector white screen',
            'Free use of mannequin',
            'Sintra board (Welcome board)',
            '18 artificial lighted candles',
            'Elegant Backdrop',
            'Couch for celebrant',
            'Neon lights signage',
            'Food tasting'
        ]),
        is_active: 1,
        show_on_client: 1
    },
    {
        id: 'platinum-debut-package-50',
        title: 'Platinum Debut Package (50 pax)',
        category: 'Debut',
        package_group: 'Debut',
        pax: '50',
        price: 105000,
        features: JSON.stringify([
            'Complete debut set up',
            'Red carpet, tiffany chairs',
            'Round tables',
            'Table napkin and Balloon/flower centerpiece',
            'Entrance arch',
            'Complete dining set up (Drinking glasses, flatware silverware goblets and cutlery)',
            'Skirted buffet table with elegant well-lit chaffing dish',
            'Uniformed waiters and servers',
            '3 main course (Beef or Pork, Chicken, Fish/Vegetable), Dessert, Rice and drinks',
            'Professional Event host',
            'Lights and Sound with DJ',
            '2 On the day coordinator',
            'Grazing table (5 kinds of fruits: watermelon, melon, orange, dragon fruits, orange)',
            'Kakanin (sapinsapin, puto, pitchi)',
            'Cookies and biscuits',
            'Nachos and chips with brewed coffee and Juice',
            '2hrs Unlimited Mobile bar',
            '2 tier thematic cake',
            'On the day photographer with pre photoshoot',
            'On the day videographer with Same day edit video, aerial shot',
            'Hair and Make up Artist',
            'AVP projector white screen',
            'Free use of mannequin',
            'Sintra board (Welcome board)',
            '18 artificial lighted candles',
            'Elegant Backdrop',
            'Couch for celebrant',
            'Neon lights signage',
            'Food tasting'
        ]),
        is_active: 1,
        show_on_client: 1
    },
    {
        id: 'gold-debut-package',
        title: 'Gold Debut Package',
        category: 'Debut',
        package_group: 'Debut',
        pax: '100',
        price: 105000,
        features: JSON.stringify([
            'Complete debut set up',
            'Red carpet Monoblock chairs',
            'Round tables',
            'Table napkin and Balloon/flower centerpiece',
            'Entrance arch',
            'Complete dining set up (Drinking glasses, flatware silverware goblets and cutlery)',
            'Skirted buffet table with elegant well-lit chaffing dish',
            'Uniformed waiters and servers',
            '3 main course (Beef or Pork, Chicken, Fish/Vegetable)',
            'Dessert, Rice and drinks',
            'Professional Event host',
            'Lights and Sound with DJ',
            '2 On the day coordinator',
            'Grazing table 5 kinds of fruits (watermelon, melon, orange, dragon fruits, orange)',
            'Kakanin (sapinsapin, puto, pitchi)',
            'Cookies and biscuits',
            'Nachos and chips',
            'With brewed coffee and Juice',
            '2hrs Unlimited Mobile bar',
            '2 tier thematic cake',
            'On the day photographer with pre photoshoot',
            'On the day videographer MTV highlights with free aerial shot',
            'Free use of mannequin',
            'Sintra board (Welcome board)',
            '18 artificial lighted candles',
            'Elegant Backdrop',
            'Couch for celebrant',
            'Neon lights signage',
            'Food tasting'
        ]),
        is_active: 1,
        show_on_client: 1
    },
    {
        id: 'gold-debut-package-50',
        title: 'Gold Debut Package (50 pax)',
        category: 'Debut',
        package_group: 'Debut',
        pax: '50',
        price: 89000,
        features: JSON.stringify([
            'Complete debut set up',
            'Red carpet Monoblock chairs',
            'Round tables',
            'Table napkin and Balloon/flower centerpiece',
            'Entrance arch',
            'Complete dining set up (Drinking glasses, flatware silverware goblets and cutlery)',
            'Skirted buffet table with elegant well-lit chaffing dish',
            'Uniformed waiters and servers',
            '3 main course (Beef or Pork, Chicken, Fish/Vegetable)',
            'Dessert, Rice and drinks',
            'Professional Event host',
            'Lights and Sound with DJ',
            '2 On the day coordinator',
            'Grazing table 5 kinds of fruits (watermelon, melon, orange, dragon fruits, orange)',
            'Kakanin (sapinsapin, puto, pitchi)',
            'Cookies and biscuits',
            'Nachos and chips',
            'With brewed coffee and Juice',
            '2hrs Unlimited Mobile bar',
            '2 tier thematic cake',
            'On the day photographer with pre photoshoot',
            'On the day videographer MTV highlights with free aerial shot',
            'Free use of mannequin',
            'Sintra board (Welcome board)',
            '18 artificial lighted candles',
            'Elegant Backdrop',
            'Couch for celebrant',
            'Neon lights signage',
            'Food tasting'
        ]),
        is_active: 1,
        show_on_client: 1
    },
    {
        id: 'classic-debut-package',
        title: 'Classic Debut Package',
        category: 'Debut',
        package_group: 'Debut',
        pax: '100',
        price: 62000,
        features: JSON.stringify([
            'Complete debut set up',
            'Red carpet Monoblock chairs',
            'Round tables',
            'Table napkin and Balloon/flower centerpiece',
            'Entrance arch',
            'Complete dining set up (Drinking glasses, flatware, silverware, goblets and cutlery)',
            'Skirted buffet table with elegant well-lit chaffing dish',
            'Uniformed waiters and servers',
            '3 main course (Beef or Pork, Chicken, Fish/Vegetable), Dessert, Rice and drinks',
            'Professional Event host',
            'Lights and Sound with DJ',
            'On the day coordinator',
            'Grazing table with 5 kinds of fruits (watermelon, melon, orange, dragon fruits, orange)',
            'Kakanin (sapinsapin, puto, pitchi)',
            'Cookies and biscuits',
            'Nachos and chips',
            'With brewed coffee and Juice',
            'Free use of mannequin',
            '18 artificial lighted candles',
            'Elegant Backdrop',
            'Couch for celebrant',
            'Neon lights signage',
            'Food tasting'
        ]),
        is_active: 1,
        show_on_client: 1
    },
    {
        id: 'classic-debut-package-50',
        title: 'Classic Debut Package (50 pax)',
        category: 'Debut',
        package_group: 'Debut',
        pax: '50',
        price: 55000,
        features: JSON.stringify([
            'Complete debut set up',
            'Red carpet Monoblock chairs',
            'Round tables',
            'Table napkin and Balloon/flower centerpiece',
            'Entrance arch',
            'Complete dining set up (Drinking glasses, flatware, silverware, goblets and cutlery)',
            'Skirted buffet table with elegant well-lit chaffing dish',
            'Uniformed waiters and servers',
            '3 main course (Beef or Pork, Chicken, Fish/Vegetable), Dessert, Rice and drinks',
            'Professional Event host',
            'Lights and Sound with DJ',
            'On the day coordinator',
            'Grazing table with 5 kinds of fruits (watermelon, melon, orange, dragon fruits, orange)',
            'Kakanin (sapinsapin, puto, pitchi)',
            'Cookies and biscuits',
            'Nachos and chips',
            'With brewed coffee and Juice',
            'Free use of mannequin',
            '18 artificial lighted candles',
            'Elegant Backdrop',
            'Couch for celebrant',
            'Neon lights signage',
            'Food tasting'
        ]),
        is_active: 1,
        show_on_client: 1
    },
    // Kiddie Party Packages
    {
        id: 'premium-kiddie-package',
        title: 'Premium Kiddie Party Package',
        category: 'Kiddie Party',
        package_group: 'Birthday',
        pax: '100',
        price: 88000,
        features: JSON.stringify([
            'Kiddie Set up',
            'Red carpet Tiffany Chairs',
            'Round tables',
            'Table napkin and Balloon/flower centerpiece',
            'Entrance arch',
            '30 kiddie chairs and tables',
            'Menu for kids (Spaghetti, Fried chicken, hotdog with mallows, dessert rice and drinks)',
            'Complete dining set up (Drinking glasses, flatware silverware goblets and cutlery)',
            'Skirted buffet table with elegant well-lit chaffing dish uniformed waiters and servers',
            '3 main course: Beef or Pork, Chicken, Fish/Vegetable, Dessert, Rice and drinks',
            'Lights and Sounds with DJ',
            'Clown magician or host',
            '2hrs Unlimited Photobooth',
            '2 tier theme Cake',
            'On the day photographer with pre photoshoot',
            'On the day Videographer Mtv',
            'Highlights with free aerial shots',
            'Same day edit video',
            'Grazing table 5 kinds of fruits (watermelon, melon, orange, dragon fruits, orange)',
            'Kakanin (sapinsapin, puto, pitchi)',
            'Cookies and biscuits',
            'Nachos and chips',
            'with brewed coffee and Juice',
            '2 on the day coordinators',
            '30pcs loot bags',
            'Elegant Backdrop, couch for celebrant',
            'Number standee',
            'Sintra board',
            'Happy birthday Neon light Signage',
            'Food tasting'
        ]),
        is_active: 1,
        show_on_client: 1
    },
    {
        id: 'premium-kiddie-package-50',
        title: 'Premium Kiddie Party Package (50 pax)',
        category: 'Kiddie Party',
        package_group: 'Birthday',
        pax: '50',
        price: 75000,
        features: JSON.stringify([
            'Kiddie Set up',
            'Red carpet Tiffany Chairs',
            'Round tables',
            'Table napkin and Balloon/flower centerpiece',
            'Entrance arch',
            '30 kiddie chairs and tables',
            'Menu for kids (Spaghetti, Fried chicken, hotdog with mallows, dessert rice and drinks)',
            'Complete dining set up (Drinking glasses, flatware silverware goblets and cutlery)',
            'Skirted buffet table with elegant well-lit chaffing dish uniformed waiters and servers',
            '3 main course: Beef or Pork, Chicken, Fish/Vegetable, Dessert, Rice and drinks',
            'Lights and Sounds with DJ',
            'Clown magician or host',
            '2hrs Unlimited Photobooth',
            '2 tier theme Cake',
            'On the day photographer with pre photoshoot',
            'On the day Videographer Mtv',
            'Highlights with free aerial shots',
            'Same day edit video',
            'Grazing table 5 kinds of fruits (watermelon, melon, orange, dragon fruits, orange)',
            'Kakanin (sapinsapin, puto, pitchi)',
            'Cookies and biscuits',
            'Nachos and chips',
            'with brewed coffee and Juice',
            '2 on the day coordinators',
            '30pcs loot bags',
            'Elegant Backdrop, couch for celebrant',
            'Number standee',
            'Sintra board',
            'Happy birthday Neon light Signage',
            'Food tasting'
        ]),
        is_active: 1,
        show_on_client: 1
    },
    {
        id: 'ultimate-kiddie-package',
        title: 'Ultimate Kiddie Party Package',
        category: 'Kiddie Party',
        package_group: 'Birthday',
        pax: '100',
        price: 75000,
        features: JSON.stringify([
            'Kiddie Set up, Red carpet Tiffany Chairs, Round tables, Table napkin and Balloon/flower centerpiece, Entrance arch',
            '30 kiddie chairs and tables',
            'Menu for kids (Spaghetti, Fried chicken, hotdog with mallows, dessert rice and drinks)',
            'Complete dining set up (Drinking glasses, flatware silverware goblets and cutlery)',
            'Skirted buffet table with elegant well-lit chaffing dish uniformed waiters and servers',
            '3 main course Beef or Pork, Chicken, Fish/Vegetable, Dessert, Rice and drinks',
            'Lights and Sounds with DJ',
            'Clown magician or host',
            '2hrs Unlimited Photobooth',
            '2 tier theme Cake',
            'On the day photographer with pre photoshoot',
            'On the day Videographer with free aerial shots',
            'Grazing table 5 kinds of fruits (watermelon, melon, orange, dragon fruits, orange)',
            'Kakanin (sapinsapin, puto, pitchi)',
            'Cookies and biscuits',
            'Nachos and chips',
            'with brewed coffee and Juice',
            'On the day coordinator (oversee the event and assist guest and program)',
            'Elegant Backdrop, couch for celebrant',
            'Number standee',
            'Sintra board',
            'Happy birthday Neon light Signage',
            'Food tasting'
        ]),
        is_active: 1,
        show_on_client: 1
    },
    {
        id: 'ultimate-kiddie-package-50',
        title: 'Ultimate Kiddie Party Package (50 pax)',
        category: 'Kiddie Party',
        package_group: 'Birthday',
        pax: '50',
        price: 65000,
        features: JSON.stringify([
            'Kiddie Set up, Red carpet Tiffany Chairs, Round tables, Table napkin and Balloon/flower centerpiece, Entrance arch',
            '30 kiddie chairs and tables',
            'Menu for kids (Spaghetti, Fried chicken, hotdog with mallows, dessert rice and drinks)',
            'Complete dining set up (Drinking glasses, flatware silverware goblets and cutlery)',
            'Skirted buffet table with elegant well-lit chaffing dish uniformed waiters and servers',
            '3 main course Beef or Pork, Chicken, Fish/Vegetable, Dessert, Rice and drinks',
            'Lights and Sounds with DJ',
            'Clown magician or host',
            '2hrs Unlimited Photobooth',
            '2 tier theme Cake',
            'On the day photographer with pre photoshoot',
            'On the day Videographer with free aerial shots',
            'Grazing table 5 kinds of fruits (watermelon, melon, orange, dragon fruits, orange)',
            'Kakanin (sapinsapin, puto, pitchi)',
            'Cookies and biscuits',
            'Nachos and chips',
            'with brewed coffee and Juice',
            'On the day coordinator (oversee the event and assist guest and program)',
            'Elegant Backdrop, couch for celebrant',
            'Number standee',
            'Sintra board',
            'Happy birthday Neon light Signage',
            'Food tasting'
        ]),
        is_active: 1,
        show_on_client: 1
    },
    {
        id: 'supreme-kiddie-package',
        title: 'Supreme Kiddie Party Package',
        category: 'Kiddie Party',
        package_group: 'Birthday',
        pax: '100',
        price: 52000,
        features: JSON.stringify([
            'Kiddie Set up (Red carpet Monoblock Chairs, Round tables, Table napkin and Balloon/flower centerpiece, Entrance arch, 30 kiddie chairs and tables)',
            'Menu for kids (Spaghetti, Fried chicken, hotdog with mallows, dessert rice and drinks)',
            'Complete dining set up (Drinking glasses, flatware silverware goblets and cutlery)',
            'Skirted buffet table with elegant well-lit chaffing dish',
            'Uniformed waiters and servers',
            '3 main course (Beef or Pork, Chicken, Fish/Vegetable), Dessert, Rice and drinks',
            'Lights and Sounds with DJ',
            'Clown magician or host',
            '2hrs Unlimited Photobooth',
            'On the day coordinator (oversee the event and assist guest and program)',
            'Elegant Backdrop, couch for celebrant',
            'Number standee',
            'Happy birthday Neon light Signage',
            'Food tasting'
        ]),
        is_active: 1,
        show_on_client: 1
    },
    {
        id: 'supreme-kiddie-package-50',
        title: 'Supreme Kiddie Party Package (50 pax)',
        category: 'Kiddie Party',
        package_group: 'Birthday',
        pax: '50',
        price: 40000,
        features: JSON.stringify([
            'Kiddie Set up (Red carpet Monoblock Chairs, Round tables, Table napkin and Balloon/flower centerpiece, Entrance arch, 30 kiddie chairs and tables)',
            'Menu for kids (Spaghetti, Fried chicken, hotdog with mallows, dessert rice and drinks)',
            'Complete dining set up (Drinking glasses, flatware silverware goblets and cutlery)',
            'Skirted buffet table with elegant well-lit chaffing dish',
            'Uniformed waiters and servers',
            '3 main course (Beef or Pork, Chicken, Fish/Vegetable), Dessert, Rice and drinks',
            'Lights and Sounds with DJ',
            'Clown magician or host',
            '2hrs Unlimited Photobooth',
            'On the day coordinator (oversee the event and assist guest and program)',
            'Elegant Backdrop, couch for celebrant',
            'Number standee',
            'Happy birthday Neon light Signage',
            'Food tasting'
        ]),
        is_active: 1,
        show_on_client: 1
    },
    {
        id: 'classic-kiddie-package',
        title: 'Classic Kiddie Party Package',
        category: 'Kiddie Party',
        package_group: 'Birthday',
        pax: '100',
        price: 40000,
        features: JSON.stringify([
            'Kiddie Set up, Red carpet Monoblock Chairs',
            'Round tables, Table napkin and Balloon/flower centerpiece, Entrance arch',
            '30 kiddie chairs and tables',
            'Menu for kids (Spaghetti, Fried chicken, hotdog with mallows, dessert rice and drinks)',
            'Complete dining set up (Drinking glasses, flatware silverware goblets and cutlery)',
            'Skirted buffet table with elegant well-lit chaffing dish uniformed waiters and servers',
            '3 main course (Beef or Pork, Chicken, Fish/Vegetable), Dessert, Rice and drinks',
            '70 Adults and 30 kids',
            'Elegant Backdrop',
            'Couch for celebrant',
            'Number standee',
            'Happy birthday Neon light Signage',
            'Food tasting'
        ]),
        is_active: 1,
        show_on_client: 1
    },
    {
        id: 'classic-kiddie-package-50',
        title: 'Classic Kiddie Party Package (50 pax)',
        category: 'Kiddie Party',
        package_group: 'Birthday',
        pax: '50',
        price: 24000,
        features: JSON.stringify([
            'Kiddie Set up, Red carpet Monoblock Chairs',
            'Round tables, Table napkin and Balloon/flower centerpiece, Entrance arch',
            '30 kiddie chairs and tables',
            'Menu for kids (Spaghetti, Fried chicken, hotdog with mallows, dessert rice and drinks)',
            'Complete dining set up (Drinking glasses, flatware silverware goblets and cutlery)',
            'Skirted buffet table with elegant well-lit chaffing dish uniformed waiters and servers',
            '3 main course (Beef or Pork, Chicken, Fish/Vegetable), Dessert, Rice and drinks',
            '70 Adults and 30 kids',
            'Elegant Backdrop',
            'Couch for celebrant',
            'Number standee',
            'Happy birthday Neon light Signage',
            'Food tasting'
        ]),
        is_active: 1,
        show_on_client: 1
    },
    // Christening Packages
    {
        id: 'supreme-christening-package',
        title: 'Supreme Christening Package',
        category: 'Christening',
        package_group: 'Christening',
        pax: '100',
        price: 81000,
        features: JSON.stringify([
            'Complete catering set up',
            'Red carpet Tiffany chairs',
            'Round tables',
            'Table napkin and Balloon/flower centerpiece, Entrance arch',
            'Complete dining set up (Drinking glasses, flatware, silverware goblets and cutlery)',
            'Skirted buffet table with elegant well-lit chaffing dish',
            'Uniformed waiters and servers',
            '3 main course (Beef or Pork, Chicken, Fish/Vegetable)',
            'Dessert',
            'Rice and drinks',
            '2 hrs unlimited photobooth',
            'On the day Photographer with pre photoshoot',
            'On the day videographer MTV highlights',
            '2 tier thematic cake',
            'Professional event host',
            'Lights and sounds with DJ',
            'Grazing table 5 kinds of fruits (watermelon, melon, orange, dragon fruits, orange)',
            'Kakanin (sapinsapin, puto, pitchi)',
            'Cookies and biscuits',
            'Nachos and chips',
            'With brewed coffee and Juice',
            'Elegant Backdrop',
            'Couch for celebrant',
            'Neon lights signage',
            'Food tasting'
        ]),
        is_active: 1,
        show_on_client: 1
    },
    {
        id: 'supreme-christening-package-50',
        title: 'Supreme Christening Package (50 pax)',
        category: 'Christening',
        package_group: 'Christening',
        pax: '50',
        price: 71000,
        features: JSON.stringify([
            'Complete catering set up',
            'Red carpet Tiffany chairs',
            'Round tables',
            'Table napkin and Balloon/flower centerpiece, Entrance arch',
            'Complete dining set up (Drinking glasses, flatware, silverware goblets and cutlery)',
            'Skirted buffet table with elegant well-lit chaffing dish',
            'Uniformed waiters and servers',
            '3 main course (Beef or Pork, Chicken, Fish/Vegetable)',
            'Dessert',
            'Rice and drinks',
            '2 hrs unlimited photobooth',
            'On the day Photographer with pre photoshoot',
            'On the day videographer MTV highlights',
            '2 tier thematic cake',
            'Professional event host',
            'Lights and sounds with DJ',
            'Grazing table 5 kinds of fruits (watermelon, melon, orange, dragon fruits, orange)',
            'Kakanin (sapinsapin, puto, pitchi)',
            'Cookies and biscuits',
            'Nachos and chips',
            'With brewed coffee and Juice',
            'Elegant Backdrop',
            'Couch for celebrant',
            'Neon lights signage',
            'Food tasting'
        ]),
        is_active: 1,
        show_on_client: 1
    },
    {
        id: 'deluxe-christening-package',
        title: 'Deluxe Christening Package',
        category: 'Christening',
        package_group: 'Christening',
        pax: '100',
        price: 53000,
        features: JSON.stringify([
            'Complete catering set up',
            'Red carpet Monoblock chairs',
            'Round tables',
            'Table napkin and Balloon/flower centerpiece, Entrance arch',
            'Complete dining set up (Drinking glasses, flatware silverware goblets and cutlery)',
            'Skirted buffet table with elegant well-lit chaffing dish uniformed waiters and servers',
            '3 main course (Beef or Pork, Chicken, Fish/Vegetable), Dessert, Rice and drinks',
            '2 hrs unlimited photobooth',
            'On the day Photographer with pre photoshoot',
            '1 tier thematic cake',
            'Elegant Backdrop',
            'Couch for celebrant',
            'Neon lights signage',
            'Food tasting'
        ]),
        is_active: 1,
        show_on_client: 1
    },
    {
        id: 'deluxe-christening-package-50',
        title: 'Deluxe Christening Package (50 pax)',
        category: 'Christening',
        package_group: 'Christening',
        pax: '50',
        price: 40000,
        features: JSON.stringify([
            'Complete catering set up',
            'Red carpet Monoblock chairs',
            'Round tables',
            'Table napkin and Balloon/flower centerpiece, Entrance arch',
            'Complete dining set up (Drinking glasses, flatware silverware goblets and cutlery)',
            'Skirted buffet table with elegant well-lit chaffing dish uniformed waiters and servers',
            '3 main course (Beef or Pork, Chicken, Fish/Vegetable), Dessert, Rice and drinks',
            '2 hrs unlimited photobooth',
            'On the day Photographer with pre photoshoot',
            '1 tier thematic cake',
            'Elegant Backdrop',
            'Couch for celebrant',
            'Neon lights signage',
            'Food tasting'
        ]),
        is_active: 1,
        show_on_client: 1
    },
];

async function runMigration() {
    try {
        console.log('Starting migration...');

        // Create tables
        console.log('Creating menu_items table...');
        await new Promise((resolve, reject) => {
            db.query(createMenuItemsTable, (err) => {
                if (err) reject(err);
                else resolve();
            });
        });

        console.log('Creating staff table...');
        await new Promise((resolve, reject) => {
            db.query(createStaffTable, (err) => {
                if (err) reject(err);
                else resolve();
            });
        });

        console.log('Creating event_staff table...');
        await new Promise((resolve, reject) => {
            db.query(createEventStaffTable, (err) => {
                if (err) reject(err);
                else resolve();
            });
        });

        console.log('Creating event_inventory table...');
        await new Promise((resolve, reject) => {
            db.query(createEventInventoryTable, (err) => {
                if (err) reject(err);
                else resolve();
            });
        });

        // Insert menu items
        console.log('Inserting menu items...');
        for (const item of menuItemsData) {
            await new Promise((resolve, reject) => {
                const query = 'INSERT INTO menu_items (name, category, subcategory) VALUES (?, ?, ?)';
                db.query(query, [item.name, item.category, item.subcategory], (err) => {
                    if (err) reject(err);
                    else resolve();
                });
            });
        }

        // Insert staff
        console.log('Inserting staff...');
        for (const staff of staffData) {
            await new Promise((resolve, reject) => {
                const query = 'INSERT INTO staff (name, role, position) VALUES (?, ?, ?)';
                db.query(query, [staff.name, staff.role, staff.position], (err) => {
                    if (err) reject(err);
                    else resolve();
                });
            });
        }

        // Insert or update packages
        console.log('Inserting packages...');
        for (const pkg of packageData) {
            await new Promise((resolve, reject) => {
                const checkQuery = 'SELECT id FROM packages WHERE id = ?';
                db.query(checkQuery, [pkg.id], (err, results) => {
                    if (err) {
                        reject(err);
                        return;
                    }

                    if (results && results.length > 0) {
                        // Update existing
                        const updateQuery = `
                            UPDATE packages 
                            SET title = ?, category = ?, package_group = ?, pax = ?, price = ?, 
                                features = ?, is_active = ?, show_on_client = ?
                            WHERE id = ?
                        `;
                        db.query(updateQuery, [
                            pkg.title, pkg.category, pkg.package_group, pkg.pax, pkg.price,
                            pkg.features, pkg.is_active, pkg.show_on_client, pkg.id
                        ], (err) => {
                            if (err) reject(err);
                            else resolve();
                        });
                    } else {
                        // Insert new
                        const insertQuery = `
                            INSERT INTO packages 
                            (id, title, category, package_group, pax, price, features, is_active, show_on_client)
                            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                        `;
                        db.query(insertQuery, [
                            pkg.id, pkg.title, pkg.category, pkg.package_group, pkg.pax, pkg.price,
                            pkg.features, pkg.is_active, pkg.show_on_client
                        ], (err) => {
                            if (err) reject(err);
                            else resolve();
                        });
                    }
                });
            });
        }

        console.log('Migration completed successfully!');
        process.exit(0);
    } catch (error) {
        console.error('Migration failed:', error);
        process.exit(1);
    }
}

runMigration();
