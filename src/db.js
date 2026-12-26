'use strict';
const path = require('node:path');
const { openDb } = require('../lib/db');
const { hashPassword } = require('../lib/auth');
const { today, addDays, weekday } = require('../lib/dates');
// The café is closed on Mondays, so demo bookings move to the next open day.
const openDay = (n) => { let d = addDays(today(), n); while (weekday(d) === 1) d = addDays(d, n < 0 ? -1 : 1); return d; };

const SCHEMA = `
CREATE TABLE IF NOT EXISTS menu_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  category TEXT NOT NULL,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  price_cents INTEGER NOT NULL,
  tags TEXT NOT NULL DEFAULT '',
  featured INTEGER NOT NULL DEFAULT 0,
  sort INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS bookings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  guest_name TEXT,
  date TEXT NOT NULL,
  time TEXT NOT NULL,
  party INTEGER NOT NULL CHECK (party BETWEEN 1 AND 8),
  notes TEXT,
  status TEXT NOT NULL DEFAULT 'confirmed' CHECK (status IN ('confirmed', 'cancelled')),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS bookings_slot ON bookings(date, time, status);
`;

const MENU = [
  ['Coffee', 'Oak Espresso', 'Our house blend: Brazilian Cerrado and Ethiopian Guji, roasted dark and sweet.', 280, '', 0],
  ['Coffee', 'Flat White', 'Double ristretto, silky whole milk. Oat at no extra cost.', 360, '', 1],
  ['Coffee', 'Smoked Maple Latte', 'Espresso, steamed milk, maple syrup smoked over oak embers.', 420, '', 1],
  ['Coffee', 'Filter of the Week', 'A single-origin pour-over from a rotating guest roaster.', 380, '', 0],
  ['Coffee', 'Hearth Chai', 'Whole spices simmered in-house, black tea, honey.', 390, 'GF', 0],
  ['Breakfast', 'Ember Eggs', 'Two soft eggs, chilli butter, labneh and grilled sourdough.', 1050, 'V', 1],
  ['Breakfast', 'Wood-fired Porridge', 'Oats baked in the oven with roast plums and brown-butter crumble.', 780, 'V', 0],
  ['Breakfast', 'The Oak Plate', 'Cured bacon, smoked beans, mushrooms, eggs your way, toast.', 1350, '', 0],
  ['Breakfast', 'Green Shakshuka', 'Spinach, herbs and eggs baked in cast iron, with flatbread.', 1100, 'V GF', 0],
  ['Bakery', 'Cardamom Bun', 'Swedish-style knot, cardamom sugar, baked every hour.', 380, 'V', 1],
  ['Bakery', 'Sourdough Loaf', '36-hour ferment, wood-fired, crackling crust.', 650, 'VG', 0],
  ['Bakery', 'Burnt Basque Cheesecake', 'Caramelised top, soft middle, sour cherry compote.', 560, 'V GF', 0],
  ['Bakery', 'Almond Croissant', 'Twice-baked with frangipane and toasted almonds.', 420, 'V', 0],
  ['Lunch', 'Ember Toastie', 'Aged cheddar, leek, mustard and pickles on sourdough.', 980, 'V', 0],
  ['Lunch', 'Roast Squash Bowl', 'Charred squash, freekeh, herbs, tahini and pomegranate.', 1150, 'VG', 0],
  ['Lunch', 'Soup & Bread', 'Daily soup from the hearth with a hunk of sourdough.', 850, 'VG', 0],
];

function seed(db) {
  const insMenu = db.prepare('INSERT INTO menu_items (category, name, description, price_cents, tags, featured, sort) VALUES (?, ?, ?, ?, ?, ?, ?)');
  MENU.forEach((m, i) => insMenu.run(...m, i));

  const { lastInsertRowid: demo } = db.prepare('INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)')
    .run('Sam Rivera', 'demo@emberandoak.test', hashPassword('emberdemo'));

  const insBooking = db.prepare('INSERT INTO bookings (user_id, guest_name, date, time, party, notes, status) VALUES (?, ?, ?, ?, ?, ?, ?)');
  const t = today();
  insBooking.run(demo, null, openDay(2), '10:00', 2, 'Window table if possible', 'confirmed');
  insBooking.run(demo, null, openDay(9), '12:30', 4, 'Birthday brunch', 'confirmed');
  insBooking.run(demo, null, openDay(-12), '09:30', 2, null, 'confirmed');
  // Other guests, so availability is realistic (Saturday 11:00 is fully booked).
  const guests = ['Priya', 'Tom', 'Aiko', 'Luca', 'Maya', 'Noah', 'Zara'];
  for (let d = 0; d < 14; d++) {
    const date = addDays(t, d);
    if (weekday(date) === 1) continue;
    const busy = weekday(date) === 6;
    ['09:00', '10:30', '11:00', '12:30', '13:00'].forEach((time, i) => {
      const covers = busy && time === '11:00' ? [6, 6, 6, 6] : [(d + i) % 5 + 2];
      covers.forEach((party, j) => insBooking.run(null, guests[(d + i + j) % guests.length], date, time, party, null, 'confirmed'));
    });
  }
}

module.exports = () => openDb(process.env.DB_FILE || path.join(__dirname, '..', 'data', 'ember-and-oak.db'), SCHEMA, seed);
