'use strict';
const path = require('node:path');
const openDb = require('./src/db');
const views = require('./src/views');
const { createApp, mountAuth, mountContact, clean } = require('./lib/app');
const { requireUser } = require('./lib/auth');
const { today, addDays, isISODate, weekday } = require('./lib/dates');

const db = openDb();
const app = createApp({ root: __dirname, db });

const CAPACITY = 24; // covers per half-hour slot
const SLOTS = [];
for (let m = 8 * 60; m <= 15 * 60; m += 30) SLOTS.push(`${String(m / 60 | 0).padStart(2, '0')}:${m % 60 ? '30' : '00'}`);
const isClosed = (date) => weekday(date) === 1; // closed on Mondays
const MAX_DAYS = 30;

const q = {
  menu: db.prepare('SELECT * FROM menu_items ORDER BY sort'),
  featured: db.prepare('SELECT * FROM menu_items WHERE featured = 1 ORDER BY sort'),
  covers: db.prepare(`SELECT time, SUM(party) AS covers FROM bookings WHERE date = ? AND status = 'confirmed' GROUP BY time`),
  coversAt: db.prepare(`SELECT COALESCE(SUM(party), 0) AS covers FROM bookings WHERE date = ? AND time = ? AND status = 'confirmed'`),
  insert: db.prepare('INSERT INTO bookings (user_id, date, time, party, notes) VALUES (?, ?, ?, ?, ?)'),
  mine: db.prepare('SELECT * FROM bookings WHERE user_id = ? ORDER BY date, time'),
  one: db.prepare('SELECT * FROM bookings WHERE id = ? AND user_id = ?'),
  cancel: db.prepare(`UPDATE bookings SET status = 'cancelled' WHERE id = ? AND user_id = ?`),
};

function availability(date, party) {
  const taken = Object.fromEntries(q.covers.all(date).map((r) => [r.time, r.covers]));
  const now = new Date();
  const nowHM = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  return SLOTS.map((time) => {
    const left = CAPACITY - (taken[time] || 0);
    const past = date === today() && time <= nowHM;
    return { time, left, past, available: !past && left >= party && !isClosed(date) };
  });
}

function bookingDates() {
  return Array.from({ length: 14 }, (_, i) => addDays(today(), i)).map((d) => ({ date: d, closed: isClosed(d) }));
}

app.get('/', (req, res) => res.send(views.home(req.ctx({ featured: q.featured.all() }))));
app.get('/menu', (req, res) => res.send(views.menu(req.ctx({ items: q.menu.all() }))));
app.get('/about', (req, res) => res.send(views.about(req.ctx())));

app.get('/book', (req, res) => {
  let date = isISODate(req.query.date || '') ? req.query.date : null;
  if (!date) date = bookingDates().find((d) => !d.closed).date;
  const party = Math.min(8, Math.max(1, Number(req.query.party) || 2));
  res.send(views.book(req.ctx({
    date, party, dates: bookingDates(), slots: availability(date, party), closed: isClosed(date),
    values: { date, party, time: SLOTS.includes(req.query.time) ? req.query.time : undefined },
  })));
});

app.post('/book', requireUser, (req, res) => {
  const date = clean(req.body.date, 10);
  const time = clean(req.body.time, 5);
  const party = Number(req.body.party);
  const notes = clean(req.body.notes, 300);
  const errors = {};
  if (!isISODate(date) || date < today() || date > addDays(today(), MAX_DAYS)) errors.date = 'Choose a date in the next 30 days.';
  else if (isClosed(date)) errors.date = 'We\u2019re closed on Mondays.';
  if (!Number.isInteger(party) || party < 1 || party > 8) errors.party = 'Party size is 1 to 8. For bigger groups, get in touch.';
  if (!SLOTS.includes(time)) errors.time = 'Please pick a time.';

  if (!Object.keys(errors).length) {
    // Check capacity and insert atomically so two guests can't take the last table.
    db.exec('BEGIN IMMEDIATE');
    try {
      const { covers } = q.coversAt.get(date, time);
      if (covers + party > CAPACITY) {
        errors.time = 'Sorry, that time just filled up. Please choose another.';
        db.exec('ROLLBACK');
      } else {
        q.insert.run(req.user.id, date, time, party, notes || null);
        db.exec('COMMIT');
        res.flash('success', `Booked: table for ${party} on ${new Date(`${date}T12:00:00`).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })} at ${time}.`);
        return res.redirect('/account');
      }
    } catch (e) {
      db.exec('ROLLBACK');
      throw e;
    }
  }
  const d = isISODate(date) ? date : today();
  const p = Number.isInteger(party) && party >= 1 && party <= 8 ? party : 2;
  res.status(422).send(views.book(req.ctx({
    date: d, party: p, dates: bookingDates(), slots: availability(d, p), closed: isClosed(d),
    values: { date: d, party: p, time, notes }, errors,
  })));
});

app.get('/account', requireUser, (req, res) => {
  const all = q.mine.all(req.user.id);
  const t = today();
  res.send(views.account(req.ctx({
    upcoming: all.filter((b) => b.date >= t && b.status === 'confirmed'),
    past: all.filter((b) => b.date < t || b.status === 'cancelled').reverse(),
  })));
});

app.post('/bookings/:id/cancel', requireUser, (req, res) => {
  const b = q.one.get(Number(req.params.id), req.user.id);
  if (!b || b.status !== 'confirmed' || b.date < today()) {
    res.flash('error', 'That booking can\u2019t be cancelled.');
  } else {
    q.cancel.run(b.id, req.user.id);
    res.flash('info', 'Your booking has been cancelled.');
  }
  res.redirect('/account');
});

mountAuth(app, db, views);
mountContact(app, db, views, { topics: ['General question', 'Large group or event', 'Wholesale bread', 'Careers', 'Feedback'] });

app.use((req, res) => res.status(404).send(views.notFound(req.ctx())));
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).send('Something went wrong on our side. Please try again.');
});

const PORT = Number(process.env.PORT) || 3001;
if (require.main === module) {
  app.listen(PORT, () => console.log(`Ember & Oak running at http://localhost:${PORT}`));
}
module.exports = app;
