'use strict';
const { html, raw } = require('../lib/html');
const { csrfField, field, select, formError, flashBox, honeypot } = require('../lib/forms');
const { fmt, money, today } = require('../lib/dates');

const NAV = [['/menu', 'Menu'], ['/book', 'Book a table'], ['/about', 'Our story'], ['/contact', 'Contact']];

const logo = raw(`<svg class="logo-mark" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="19" fill="none" stroke="currentColor" stroke-width="2"/><path d="M20 8c4 6 9 9 9 15a9 9 0 0 1-18 0c0-4 2-6 4-8 0 3 1 5 3 6-1-5 0-9 2-13z" fill="currentColor"/></svg>`);

function layout(ctx, { title, description = 'Ember & Oak is a wood-fired bakery and coffee house. Book a table, browse the menu, come in from the cold.', body, bodyClass = '' }) {
  const { user, path, flash, csrf } = ctx;
  return `<!doctype html>${html`<html lang="en-GB">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title ? `${title} \u00b7 Ember & Oak` : 'Ember & Oak \u00b7 Wood-fired bakery & coffee house'}</title>
  <meta name="description" content="${description}">
  <link rel="icon" href="/img/favicon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="/css/style.css">
  <script src="/js/site.js" defer></script>
</head>
<body class="${bodyClass}">
  <a class="skip" href="#main">Skip to content</a>
  <header class="site-header">
    <div class="wrap header-inner">
      <a class="brand" href="/" aria-label="Ember & Oak home">${logo}<span>Ember <em>&amp;</em> Oak</span></a>
      <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="site-nav"><span class="sr-only">Menu</span><span class="bars" aria-hidden="true"></span></button>
      <nav id="site-nav" class="site-nav" aria-label="Main">
        <ul>
          ${NAV.map(([href, label]) => html`<li><a href="${href}" ${path === href ? raw('aria-current="page"') : ''}>${label}</a></li>`)}
        </ul>
        <div class="nav-account">
          ${user
            ? html`<a class="btn btn-ghost" href="/account">My bookings</a>
              <form method="post" action="/logout">${csrfField(csrf)}<button class="link-btn" type="submit">Sign out</button></form>`
            : html`<a class="link" href="/login">Sign in</a><a class="btn btn-primary btn-sm" href="/book">Book a table</a>`}
        </div>
      </nav>
    </div>
  </header>
  <main id="main">
    ${flash ? html`<div class="wrap flash-wrap">${flashBox(flash)}</div>` : ''}
    ${raw(body)}
  </main>
  <footer class="site-footer">
    <div class="wrap footer-grid">
      <div>
        <a class="brand brand-footer" href="/">${logo}<span>Ember <em>&amp;</em> Oak</span></a>
        <p>Wood-fired bakery &amp; coffee house.<br>14 Harbour Lane, Fairhaven.</p>
      </div>
      <div>
        <h2 class="footer-h">Opening hours</h2>
        <p>Tuesday to Sunday, 8am to 4pm<br>Closed Mondays</p>
      </div>
      <div>
        <h2 class="footer-h">Visit</h2>
        <ul class="footer-links">
          ${NAV.map(([href, label]) => html`<li><a href="${href}">${label}</a></li>`)}
        </ul>
      </div>
      <div>
        <h2 class="footer-h">Say hello</h2>
        <p><a href="mailto:hello@emberandoak.example">hello@emberandoak.example</a><br>(555) 014-2290</p>
      </div>
    </div>
    <div class="wrap footer-note"><p>Ember &amp; Oak is a fictional brand. This is a concept website built for a design and development portfolio.</p></div>
  </footer>
</body>
</html>`}`;
}

const tagLabel = { V: 'Vegetarian', VG: 'Vegan', GF: 'Gluten free' };
const tags = (t) => (t ? t.split(' ').map((x) => html`<abbr class="tag" title="${tagLabel[x]}">${x}</abbr>`) : '');

// ---------------- Pages ----------------
function home(ctx) {
  return layout(ctx, {
    bodyClass: 'page-home',
    body: html`
<section class="hero">
  <div class="wrap hero-grid">
    <div class="hero-copy">
      <p class="eyebrow">Wood-fired bakery &amp; coffee house</p>
      <h1>Slow bread, strong coffee and a warm seat by the fire.</h1>
      <p class="lede">Since 2019 we\u2019ve lit the oak oven at five every morning. Sourdough, cardamom buns and breakfasts cooked over embers, with coffee we roast ourselves.</p>
      <div class="actions">
        <a class="btn btn-primary" href="/book">Book a table</a>
        <a class="btn btn-ghost" href="/menu">See the menu</a>
      </div>
      <dl class="hero-facts">
        <div><dt>Open</dt><dd>Tue to Sun, 8 to 4</dd></div>
        <div><dt>Oven lit</dt><dd>5:00 every morning</dd></div>
        <div><dt>Seats</dt><dd>48, plus a fireside nook</dd></div>
      </dl>
    </div>
    <figure class="hero-art">
      <img src="/img/hero.png" alt="Illustration of a flat white, a sourdough loaf and a cardamom bun on a terracotta table">
      <figcaption class="badge-card"><strong>Fresh out the oven</strong><span>Cardamom buns, every hour on the hour</span></figcaption>
    </figure>
  </div>
</section>

<section class="pillars wrap" aria-label="What we do">
  <article><img src="/img/icon-fire.svg" alt="" width="48" height="48"><h2>Fired by oak</h2><p>One wood oven does the baking, the roasting and the breakfasts.</p></article>
  <article><img src="/img/icon-bean.svg" alt="" width="48" height="48"><h2>Roasted in-house</h2><p>Small batches every Thursday, rested a week before they reach your cup.</p></article>
  <article><img src="/img/icon-wheat.svg" alt="" width="48" height="48"><h2>Grown close by</h2><p>Flour milled 30 miles away, milk from a single farm up the valley.</p></article>
</section>

<section class="section featured">
  <div class="wrap">
    <div class="section-head">
      <div><p class="eyebrow">From the menu</p><h2>What regulars order</h2></div>
      <a class="link-arrow" href="/menu">Full menu <span aria-hidden="true">\u2192</span></a>
    </div>
    <ul class="dish-grid">
      ${ctx.featured.map((d, i) => html`<li class="dish-card tone-${i % 4}">
        <div class="dish-top"><span class="dish-cat">${d.category}</span><span class="price">${money(d.price_cents)}</span></div>
        <h3>${d.name}</h3>
        <p>${d.description}</p>
        <div class="dish-tags">${tags(d.tags)}</div>
      </li>`)}
    </ul>
  </div>
</section>

<section class="section story">
  <div class="wrap story-grid">
    <img class="story-img" src="/img/oven.png" alt="Illustration of the wood-fired oven with loaves on a peel">
    <div>
      <p class="eyebrow">Our story</p>
      <h2>One oven, one street, a lot of regulars.</h2>
      <p>Ember &amp; Oak started as a Saturday bread stall run by two friends with a secondhand oven. The queue got longer, so we found a home for it: a former boat shed on Harbour Lane, with long tables and room for the oven to breathe.</p>
      <a class="link-arrow" href="/about">Read our story <span aria-hidden="true">\u2192</span></a>
    </div>
  </div>
</section>

<section class="section visit">
  <div class="wrap visit-grid">
    <div class="visit-card">
      <h2>Come and find us</h2>
      <p class="address">14 Harbour Lane<br>Fairhaven</p>
      <table class="hours">
        <caption class="sr-only">Opening hours</caption>
        <tbody>
          <tr><th scope="row">Monday</th><td>Closed</td></tr>
          <tr><th scope="row">Tuesday to Friday</th><td>8:00 to 16:00</td></tr>
          <tr><th scope="row">Saturday and Sunday</th><td>8:00 to 16:00</td></tr>
        </tbody>
      </table>
      <a class="btn btn-primary" href="/book">Book a table</a>
    </div>
    <img class="map" src="/img/map.png" alt="Stylised map showing Ember & Oak on Harbour Lane, near the quay">
  </div>
</section>

<section class="cta-band">
  <div class="wrap cta-inner">
    <h2>Weekend brunch fills up fast.</h2>
    <p>Bookings open 30 days ahead. Walk-ins always welcome at the bar.</p>
    <a class="btn btn-light" href="/book">Reserve your table</a>
  </div>
</section>`.s,
  });
}

function menu(ctx) {
  const groups = {};
  for (const it of ctx.items) (groups[it.category] ||= []).push(it);
  return layout(ctx, {
    title: 'Menu',
    body: html`
<section class="page-hero">
  <div class="wrap">
    <p class="eyebrow">Menu</p>
    <h1>Cooked over oak, served all day.</h1>
    <p class="lede">Breakfast until 11:30, lunch from 12. Bakes come out of the oven every hour until they\u2019re gone.</p>
    <nav class="chips" aria-label="Menu sections">${Object.keys(groups).map((g) => html`<a class="chip" href="#${g.toLowerCase()}">${g}</a>`)}</nav>
  </div>
</section>
<div class="wrap menu-wrap">
  ${Object.entries(groups).map(([cat, items]) => html`
  <section class="menu-section" id="${cat.toLowerCase()}" aria-labelledby="h-${cat.toLowerCase()}">
    <h2 id="h-${cat.toLowerCase()}">${cat}</h2>
    <ul class="menu-list">
      ${items.map((it) => html`<li>
        <div class="menu-row"><h3>${it.name} ${it.featured ? html`<span class="pill">House favourite</span>` : ''}</h3><span class="dots" aria-hidden="true"></span><span class="price">${money(it.price_cents)}</span></div>
        <p>${it.description} ${tags(it.tags)}</p>
      </li>`)}
    </ul>
  </section>`)}
</div>
<p class="wrap menu-key">V vegetarian \u00b7 VG vegan \u00b7 GF gluten free. Please tell us about allergies when you order; our kitchen handles nuts, gluten and dairy.</p>`.s,
  });
}

function about(ctx) {
  return layout(ctx, {
    title: 'Our story',
    body: html`
<section class="page-hero">
  <div class="wrap narrow">
    <p class="eyebrow">Our story</p>
    <h1>We started with a secondhand oven and a Saturday queue.</h1>
  </div>
</section>
<section class="wrap about-grid">
  <img class="about-img" src="/img/oven.png" alt="Illustration of the oven with loaves">
  <div class="prose">
    <p>Ember &amp; Oak began in 2019 as a bread stall at the Fairhaven Saturday market. Two friends, Ada and Jonah, had rescued a wood-fired oven from a closing pizzeria and wanted to see whether anyone would queue for proper sourdough. People did, in the rain.</p>
    <p>A year later we moved into an old boat shed on Harbour Lane. We kept the beams, built long tables from the oak we cleared, and gave the oven pride of place. It still does almost everything: the loaves, the breakfasts, even the beans we roast on Thursdays.</p>
    <h2>What we care about</h2>
    <ul class="checks">
      <li><strong>Time over shortcuts.</strong> Our dough ferments for 36 hours.</li>
      <li><strong>Close-to-home suppliers.</strong> Flour, milk, eggs and veg from within 40 miles.</li>
      <li><strong>Nothing wasted.</strong> Yesterday\u2019s bread becomes crumble, croutons and our bread-and-butter pudding.</li>
    </ul>
  </div>
</section>
<section class="section team">
  <div class="wrap">
    <h2 class="center">The people by the fire</h2>
    <ul class="team-grid">
      ${[['Ada Okafor', 'Co-founder and head baker', 'A'], ['Jonah Pell', 'Co-founder and roaster', 'J'], ['Mei Tanaka', 'Head chef', 'M'], ['Rafa Duarte', 'Front of house', 'R']]
        .map(([n, r, i], k) => html`<li><span class="avatar tone-${k}" aria-hidden="true">${i}</span><h3>${n}</h3><p>${r}</p></li>`)}
    </ul>
  </div>
</section>
<section class="stats wrap" aria-label="Ember & Oak in numbers">
  <div><strong>36h</strong><span>sourdough ferment</span></div>
  <div><strong>1,200</strong><span>buns baked each week</span></div>
  <div><strong>40mi</strong><span>furthest supplier</span></div>
  <div><strong>2019</strong><span>first loaf sold</span></div>
</section>`.s,
  });
}

function contact(ctx) {
  const { values: v, errors: e, csrf, topics } = ctx;
  return layout(ctx, {
    title: 'Contact',
    body: html`
<section class="page-hero">
  <div class="wrap"><p class="eyebrow">Contact</p><h1>Questions, big groups or a bread order?</h1><p class="lede">Send us a note and the team replies within one working day.</p></div>
</section>
<section class="wrap contact-grid">
  <form class="card form" method="post" action="/contact" novalidate>
    ${csrfField(csrf)}${honeypot()}${formError(e)}
    <div class="form-row">
      ${field({ label: 'Your name', name: 'name', value: v.name, error: e.name, required: true, autocomplete: 'name' })}
      ${field({ label: 'Email', name: 'email', type: 'email', value: v.email, error: e.email, required: true, autocomplete: 'email' })}
    </div>
    ${select({ label: 'What\u2019s it about?', name: 'topic', options: [['', 'Choose a topic'], ...topics], value: v.topic, error: e.topic })}
    ${field({ label: 'Message', name: 'body', type: 'textarea', value: v.body, error: e.body, required: true })}
    <button class="btn btn-primary" type="submit">Send message</button>
  </form>
  <aside class="contact-aside">
    <div class="card">
      <h2>Visit</h2><p>14 Harbour Lane, Fairhaven<br>Tue to Sun, 8am to 4pm</p>
      <h2>Call</h2><p>(555) 014-2290</p>
      <h2>Email</h2><p><a href="mailto:hello@emberandoak.example">hello@emberandoak.example</a></p>
    </div>
    <img class="map" src="/img/map.png" alt="Stylised map of Harbour Lane">
  </aside>
</section>`.s,
  });
}

function authShell(ctx, { title, heading, intro, form, alt }) {
  return layout(ctx, {
    title, bodyClass: 'page-auth',
    body: html`<section class="auth">
  <div class="auth-card card">
    <h1>${heading}</h1>
    <p class="lede-sm">${intro}</p>
    ${raw(form)}
    <p class="auth-alt">${raw(alt)}</p>
  </div>
  <div class="auth-art" aria-hidden="true"><img src="/img/hero.png" alt=""></div>
</section>`.s,
  });
}

function login(ctx) {
  const { values: v, errors: e, csrf, next } = ctx;
  return authShell(ctx, {
    title: 'Sign in', heading: 'Welcome back', intro: 'Sign in to book a table and manage your bookings.',
    form: html`<form class="form" method="post" action="/login" novalidate>
      ${csrfField(csrf)}${next ? html`<input type="hidden" name="next" value="${next}">` : ''}${formError(e)}
      ${field({ label: 'Email', name: 'email', type: 'email', value: v.email, required: true, autocomplete: 'email' })}
      ${field({ label: 'Password', name: 'password', type: 'password', required: true, autocomplete: 'current-password' })}
      <button class="btn btn-primary btn-block" type="submit">Sign in</button>
      <p class="hint demo-hint">Demo account: demo@emberandoak.test / emberdemo</p>
    </form>`.s,
    alt: html`New here? <a href="/signup${next ? `?next=${encodeURIComponent(next)}` : ''}">Create an account</a>`.s,
  });
}

function signup(ctx) {
  const { values: v, errors: e, csrf, next } = ctx;
  return authShell(ctx, {
    title: 'Create account', heading: 'Create your account', intro: 'It takes a minute, and your bookings live in one place.',
    form: html`<form class="form" method="post" action="/signup" novalidate>
      ${csrfField(csrf)}${next ? html`<input type="hidden" name="next" value="${next}">` : ''}${formError(e)}
      ${field({ label: 'Full name', name: 'name', value: v.name, error: e.name, required: true, autocomplete: 'name' })}
      ${field({ label: 'Email', name: 'email', type: 'email', value: v.email, error: e.email, required: true, autocomplete: 'email' })}
      ${field({ label: 'Password', name: 'password', type: 'password', error: e.password, required: true, autocomplete: 'new-password', hint: 'At least 8 characters.' })}
      <button class="btn btn-primary btn-block" type="submit">Create account</button>
    </form>`.s,
    alt: html`Already have an account? <a href="/login">Sign in</a>`.s,
  });
}

function book(ctx) {
  const { user, csrf, date, party, dates, slots, closed, values: v, errors: e } = ctx;
  const any = slots.some((s) => s.available);
  return layout(ctx, {
    title: 'Book a table',
    body: html`
<section class="page-hero compact">
  <div class="wrap"><p class="eyebrow">Book a table</p><h1>Pull up a chair.</h1><p class="lede">Tables for 1 to 8, up to 30 days ahead. We hold tables for 15 minutes.</p></div>
</section>
<section class="wrap book-grid">
  <div class="card">
    <form class="form availability" method="get" action="/book" data-autosubmit>
      <fieldset>
        <legend>1. Choose a day</legend>
        <div class="day-picker">
          ${dates.map((d) => html`<label class="day${d.closed ? ' is-closed' : ''}${d.date === date ? ' is-checked' : ''}">
            <input type="radio" name="date" value="${d.date}" ${d.date === date ? raw('checked') : ''} ${d.closed ? raw('disabled') : ''}>
            <span class="dow">${fmt(d.date, { weekday: 'short' })}</span><span class="dnum">${fmt(d.date, { day: 'numeric' })}</span><span class="mon">${d.closed ? 'Closed' : fmt(d.date, { month: 'short' })}</span>
          </label>`)}
        </div>
      </fieldset>
      <div class="form-inline">
        ${select({ label: '2. Party size', name: 'party', options: [1, 2, 3, 4, 5, 6, 7, 8].map((n) => [n, `${n} ${n === 1 ? 'guest' : 'guests'}`]), value: party })}
        <button class="btn btn-ghost js-hide" type="submit">Check availability</button>
      </div>
    </form>

    <form class="form" method="post" action="/book" novalidate>
      ${csrfField(csrf)}
      <input type="hidden" name="date" value="${date}"><input type="hidden" name="party" value="${party}">
      ${formError(e)}
      ${e.date ? html`<div class="alert alert-error" role="alert">${e.date}</div>` : ''}
      <fieldset>
        <legend>3. Pick a time on ${fmt(date, { weekday: 'long', day: 'numeric', month: 'long' })}</legend>
        ${closed ? html`<p class="empty">We\u2019re closed on Mondays. Please choose another day.</p>`
          : !any ? html`<p class="empty">No tables left for ${party} on this day. Try a smaller party or another day.</p>`
          : html`<div class="slot-grid">
            ${slots.map((s) => html`<label class="slot${s.available ? '' : ' is-full'}${v.time === s.time ? ' is-checked' : ''}">
              <input type="radio" name="time" value="${s.time}" ${s.available ? '' : raw('disabled')} ${v.time === s.time ? raw('checked') : ''}>
              <span class="t">${s.time}</span><span class="left">${s.available ? (s.left <= 6 ? `${s.left} seats left` : 'Available') : s.past ? 'Passed' : 'Full'}</span>
            </label>`)}
          </div>`}
        ${e.time ? html`<p class="error" role="alert">${e.time}</p>` : ''}
      </fieldset>
      ${field({ label: '4. Anything we should know?', name: 'notes', type: 'textarea', value: v.notes, hint: 'Allergies, a high chair, a birthday\u2026', attrs: 'rows="3" maxlength="300"' })}
      ${user
        ? html`<button class="btn btn-primary" type="submit" ${any && !closed ? '' : raw('disabled')}>Confirm booking for ${party}</button>`
        : html`<a class="btn btn-primary" href="/login?next=${encodeURIComponent(`/book?date=${date}&party=${party}`)}">Sign in to confirm</a> <span class="hint">No account? <a href="/signup?next=${encodeURIComponent(`/book?date=${date}&party=${party}`)}">Create one</a> in a minute.</span>`}
    </form>
  </div>
  <aside class="book-aside">
    <div class="card soft">
      <h2>Good to know</h2>
      <ul class="checks">
        <li>Groups of 9 or more: <a href="/contact">get in touch</a>.</li>
        <li>Dogs welcome in the fireside nook.</li>
        <li>Free cancellation any time before your booking.</li>
      </ul>
    </div>
  </aside>
</section>`.s,
  });
}

function bookingRow(b, csrf, canCancel) {
  return html`<li class="booking${b.status === 'cancelled' ? ' is-cancelled' : ''}">
    <div class="booking-date"><span class="dnum">${fmt(b.date, { day: 'numeric' })}</span><span>${fmt(b.date, { month: 'short' })}</span></div>
    <div class="booking-info">
      <h3>${fmt(b.date, { weekday: 'long' })} at ${b.time}</h3>
      <p>Table for ${b.party}${b.notes ? html` \u00b7 \u201c${b.notes}\u201d` : ''}</p>
    </div>
    <div class="booking-actions">
      ${b.status === 'cancelled' ? html`<span class="status status-off">Cancelled</span>`
        : canCancel ? html`<span class="status">Confirmed</span><form method="post" action="/bookings/${b.id}/cancel">${csrfField(csrf)}<button class="link-btn danger" type="submit">Cancel</button></form>`
        : html`<span class="status status-past">Visited</span>`}
    </div>
  </li>`;
}

function account(ctx) {
  const { user, upcoming, past, csrf } = ctx;
  return layout(ctx, {
    title: 'My bookings',
    body: html`
<section class="page-hero compact">
  <div class="wrap account-head">
    <div><p class="eyebrow">Your account</p><h1>Hello, ${user.name.split(' ')[0]}.</h1><p class="lede">${user.email} \u00b7 member since ${fmt(user.created_at.slice(0, 10), { month: 'long', year: 'numeric' })}</p></div>
    <a class="btn btn-primary" href="/book">New booking</a>
  </div>
</section>
<section class="wrap account-grid">
  <div>
    <h2>Upcoming</h2>
    ${upcoming.length ? html`<ul class="booking-list">${upcoming.map((b) => bookingRow(b, csrf, true))}</ul>`
      : html`<div class="card empty-card"><p>No upcoming bookings.</p><a class="btn btn-ghost" href="/book">Book a table</a></div>`}
    <h2>History</h2>
    ${past.length ? html`<ul class="booking-list">${past.map((b) => bookingRow(b, csrf, false))}</ul>` : html`<p class="empty">Nothing here yet.</p>`}
  </div>
  <aside class="card soft">
    <h2>Loyalty card</h2>
    <p>Every 9th coffee is on us.</p>
    <div class="stamps" aria-label="6 of 9 stamps collected">${Array.from({ length: 9 }, (_, i) => html`<span class="stamp${i < 6 ? ' on' : ''}"></span>`)}</div>
    <p class="hint">6 of 9 stamps (demo data)</p>
  </aside>
</section>`.s,
  });
}

function notFound(ctx) {
  return layout(ctx, {
    title: 'Page not found',
    body: html`<section class="page-hero"><div class="wrap narrow center"><p class="eyebrow">404</p><h1>This page has gone cold.</h1><p class="lede">The link may be old, or the page has moved.</p><a class="btn btn-primary" href="/">Back to the warmth</a></div></section>`.s,
  });
}

module.exports = { home, menu, about, contact, login, signup, book, account, notFound };
