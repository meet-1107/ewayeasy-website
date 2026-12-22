/*
 * The shared catalogue page, opened from a seller's link: https://ewayeasy.in/c/<token>.
 * Shows the seller's products (from the E-Way Easy app), lets the customer pick quantities by pack,
 * box pack or unit, and sends the order with their mobile and GSTIN to the seller's app.
 * Who may order (data.orders): through a firm's link the seller's saved customers ("parties", matched by mobile or
 * GSTIN), anyone ("anyone"), or nobody ("personal": the link shows the catalogue). A customer's own link (data.party) fills in their
 * details and takes only their mobile. The server decides; this page says so up front.
 * Plain browser JavaScript, no build step; every text from the server goes in as text, never as HTML.
 */
(function () {
  'use strict';

  var local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  var params = new URLSearchParams(location.search);
  var API = (local && params.get('api')) || 'https://ewb---generator.web.app/api';
  var token = (location.pathname.match(/\/c\/([A-Za-z0-9]{12})(?:\/|$)/) || [])[1] || (local ? params.get('t') : null);
  var root = document.getElementById('app');

  var STATES = [['01', 'Jammu and Kashmir'], ['02', 'Himachal Pradesh'], ['03', 'Punjab'], ['04', 'Chandigarh'], ['05', 'Uttarakhand'], ['06', 'Haryana'], ['07', 'Delhi'], ['08', 'Rajasthan'], ['09', 'Uttar Pradesh'], ['10', 'Bihar'], ['11', 'Sikkim'], ['12', 'Arunachal Pradesh'], ['13', 'Nagaland'], ['14', 'Manipur'], ['15', 'Mizoram'], ['16', 'Tripura'], ['17', 'Meghalaya'], ['18', 'Assam'], ['19', 'West Bengal'], ['20', 'Jharkhand'], ['21', 'Odisha'], ['22', 'Chhattisgarh'], ['23', 'Madhya Pradesh'], ['24', 'Gujarat'], ['26', 'Dadra and Nagar Haveli and Daman and Diu'], ['27', 'Maharashtra'], ['29', 'Karnataka'], ['30', 'Goa'], ['31', 'Lakshadweep'], ['32', 'Kerala'], ['33', 'Tamil Nadu'], ['34', 'Puducherry'], ['35', 'Andaman and Nicobar Islands'], ['36', 'Telangana'], ['37', 'Andhra Pradesh'], ['38', 'Ladakh'], ['97', 'Other Territory']];
  var GSTIN_SHAPE = /^[0-9]{2}[A-Z0-9]{10}[0-9A-Z]Z[0-9A-Z]$/;
  // The app this page comes from, on the Play Store.
  var APP_LINK = 'https://play.google.com/store/apps/details?id=com.ewayeasy.app&referrer=utm_source%3Dcatalogue_link';

  /* ---------- Small helpers ---------- */

  function h(tag, attrs) {
    var el = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (key) {
        var value = attrs[key];
        if (value === undefined || value === null || value === false) return;
        if (key === 'class') el.className = value;
        else if (key === 'text') el.textContent = value;
        else if (key.slice(0, 2) === 'on') el.addEventListener(key.slice(2), value);
        else el.setAttribute(key, value === true ? '' : value);
      });
    }
    for (var i = 2; i < arguments.length; i++) append(el, arguments[i]);
    return el;
  }
  function append(el, child) {
    if (child === undefined || child === null || child === false || child === '') return;
    if (Array.isArray(child)) child.forEach(function (item) { append(el, item); });
    else el.appendChild(typeof child === 'string' || typeof child === 'number' ? document.createTextNode(String(child)) : child);
  }
  function clear(el) { while (el.firstChild) el.removeChild(el.firstChild); }
  var save = {
    get: function (key, fallback) { try { var raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : fallback; } catch (e) { return fallback; } },
    set: function (key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* private mode */ } },
  };
  function rupees(paise) { return '\u20b9' + (paise / 100).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function amount(value) { return Number(value.toFixed(3)).toLocaleString('en-IN', { maximumFractionDigits: 3 }); }
  function lower(value) { return String(value || '').trim().toLowerCase(); }
  function mobileOf(value) {
    var digits = String(value || '').replace(/\D/g, '');
    var ten = digits.length === 12 && digits.indexOf('91') === 0 ? digits.slice(2) : digits.length === 11 && digits[0] === '0' ? digits.slice(1) : digits;
    return /^[6-9]\d{9}$/.test(ten) ? ten : '';
  }
  function stateOfGstin(gstin) {
    var code = gstin.slice(0, 2);
    for (var i = 0; i < STATES.length; i++) if (STATES[i][0] === code) return STATES[i][1];
    return '';
  }
  function gstNote(product) {
    if (!product.taxRate) return product.kind === 'service' ? '' : 'GST 0%';
    return (product.rateIncludesTax ? 'incl. GST ' : '+ GST ') + product.taxRate + '%';
  }
  /** "Pack of 100 · Box Pack of 500 NOS": the unit once, at the end. */
  function packText(packs, unit) {
    var list = (packs || []).map(function (pack) { return pack.name + ' of ' + amount(pack.quantity); });
    return list.length ? list.join(' \u00b7 ') + ' ' + unit : '';
  }
  function request(method, path, body) {
    return fetch(API + path, { method: method, headers: body ? { 'Content-Type': 'application/json' } : {}, body: body ? JSON.stringify(body) : undefined })
      .then(function (response) {
        return response.json().catch(function () { return {}; }).then(function (data) {
          if (!response.ok) { var error = new Error(data.message || 'Something went wrong. Try again.'); error.status = response.status; error.code = data.error; throw error; }
          return data;
        });
      }, function () { var error = new Error('No internet connection. Check it and try again.'); error.code = 'offline'; throw error; });
  }

  /* ---------- State ---------- */

  var CART = 'ewe-order-' + token;
  var ME = 'ewe-customer';
  var data = null;
  var byId = {};
  var cart = [];
  var category = '';
  var query = '';
  var photos = {};
  /** False on a firm's link that takes orders only through customers' own links: the catalogue shows, without Add. */
  var canOrder = true;

  function variantOf(product, id) {
    var list = product.variants || [];
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }
  function packsFor(product, variant) { return (variant ? variant.packs : product.packs) || []; }
  function rateFor(product, variant) { return variant && variant.ratePaise !== undefined ? variant.ratePaise : product.ratePaise; }
  function lineKey(line) { return line.productId + '|' + (line.variantId || '') + '|' + lower(line.pack); }
  function perPack(line) {
    var product = byId[line.productId];
    if (!line.pack || !product) return 1;
    var packs = packsFor(product, line.variantId ? variantOf(product, line.variantId) : null);
    for (var i = 0; i < packs.length; i++) if (lower(packs[i].name) === lower(line.pack)) return packs[i].quantity;
    return 0;
  }
  /** Lines whose product, variant or pack is gone from the catalogue are dropped. */
  function cleanCart(lines) {
    return (lines || []).filter(function (line) {
      var product = byId[line.productId];
      if (!product || !(line.count > 0)) return false;
      var hasVariants = (product.variants || []).length > 0;
      if (hasVariants ? !variantOf(product, line.variantId) : line.variantId) return false;
      return !line.pack || perPack(line) > 0;
    });
  }
  function storeCart() { save.set(CART, cart); }
  function findLine(productId, variantId) {
    return cart.filter(function (line) { return line.productId === productId && (line.variantId || '') === (variantId || ''); });
  }
  /** Units, amount without GST and GST of one cart line (amounts only when rates are shown). */
  function lineMoney(line) {
    var product = byId[line.productId];
    var variant = line.variantId ? variantOf(product, line.variantId) : null;
    var units = line.count * perPack(line);
    var rate = rateFor(product, variant);
    if (!data.rates || !rate) return { units: units, taxable: 0, tax: 0, priced: false };
    var gross = Math.round(units * rate);
    var taxable = product.rateIncludesTax ? Math.round(gross * 100 / (100 + product.taxRate)) : gross;
    return { units: units, taxable: taxable, tax: product.rateIncludesTax ? gross - taxable : Math.round(taxable * product.taxRate / 100), priced: true };
  }
  function totals() {
    var sum = { items: cart.length, taxable: 0, tax: 0, unpriced: 0, units: {} };
    cart.forEach(function (line) {
      var money = lineMoney(line);
      var unit = byId[line.productId].unit;
      sum.units[unit] = (sum.units[unit] || 0) + money.units;
      if (money.priced) { sum.taxable += money.taxable; sum.tax += money.tax; } else sum.unpriced += 1;
    });
    return sum;
  }

  /* ---------- Screens ---------- */

  function showLoading() {
    clear(root);
    root.appendChild(h('div', { class: 'loading' }, h('div', null, h('div', { class: 'spinner' }), 'Opening the catalogue\u2026')));
  }
  /** E-Way Easy's mark and a link to get the app, at the foot of the catalogue and the sent page. */
  function brandFooter() {
    return h('footer', { class: 'footer' },
      h('a', { class: 'brand', href: '/' }, h('img', { src: '/favicon.svg', alt: '', width: '28', height: '28' }), h('span', { text: 'E-Way Easy' })),
      h('p', { text: 'This catalogue is made with E-Way Easy' }),
      h('a', { class: 'get', href: APP_LINK, target: '_blank', rel: 'noopener' }, 'Download E-Way Easy on Play Store'));
  }

  function showClosed(message) {
    clear(root);
    document.title = 'Catalogue link closed';
    root.appendChild(h('div', { class: 'closed' }, h('div', null, h('h1', { text: 'This catalogue is not available' }), h('p', { text: message || 'This catalogue link is no longer open. Ask the seller for a new link.' }))));
  }

  function load() {
    if (!token) return showClosed('This link is not complete. Open the link the seller sent you again.');
    showLoading();
    request('GET', '/c/' + token).then(function (result) {
      data = result;
      byId = {};
      data.products.forEach(function (product) { byId[product.id] = product; });
      data.products.sort(function (a, b) {
        var ca = lower(a.category), cb = lower(b.category);
        if (ca !== cb) return !ca ? 1 : !cb ? -1 : ca < cb ? -1 : 1;
        var sa = lower(a.subCategory), sb = lower(b.subCategory);
        if (sa !== sb) return !sa ? 1 : !sb ? -1 : sa < sb ? -1 : 1;
        return lower(a.name) < lower(b.name) ? -1 : lower(a.name) > lower(b.name) ? 1 : 0;
      });
      cart = cleanCart(save.get(CART, []));
      storeCart();
      canOrder = !(data.orders === 'personal' && !data.party);
      // A customer's own link: their firm details as the seller saved them (they type their mobile to order).
      if (data.party) {
        if (data.party.name) form.firmName = data.party.name;
        ['gstin', 'address', 'state', 'pincode'].forEach(function (key) { if (data.party[key]) form[key] = data.party[key]; });
      }
      if (data.firm.accent && data.firm.accent.toLowerCase() !== '#ffffff') document.documentElement.style.setProperty('--accent', data.firm.accent);
      document.title = data.firm.name + ' \u00b7 Catalogue';
      showCatalogue();
    }, function (error) {
      if (error.status === 404) return showClosed(error.message);
      clear(root);
      root.appendChild(h('div', { class: 'closed' }, h('div', null, h('h1', { text: 'Could not open the catalogue' }), h('p', { text: error.message }), h('button', { class: 'primary', onclick: load, text: 'Try again' }))));
    });
  }

  function firmHeader() {
    var firm = data.firm;
    var mobile = mobileOf(firm.phone);
    var place = [firm.address, firm.state, firm.pincode].filter(Boolean).join(', ');
    return h('header', { class: 'firm' }, h('div', { class: 'wrap' },
      h('div', { class: 'row' },
        firm.logo ? h('img', { class: 'logo', src: firm.logo, alt: '' }) : null,
        h('div', null,
          h('h1', { text: firm.name }),
          firm.gstin ? h('div', { class: 'meta', text: 'GSTIN ' + firm.gstin }) : null,
          place ? h('div', { class: 'meta', text: place }) : null)),
      firm.phone ? h('div', { class: 'actions' },
        h('a', { class: 'chipbtn', href: 'tel:' + (mobile ? '+91' + mobile : firm.phone.replace(/[^\d+]/g, '')) }, '\u260e Call ' + (mobile ? '+91 ' + mobile.slice(0, 5) + ' ' + mobile.slice(5) : firm.phone)),
        mobile ? h('a', { class: 'chipbtn', href: 'https://wa.me/91' + mobile, target: '_blank', rel: 'noopener' }, 'WhatsApp') : null) : null));
  }

  /** Who may order here, said once over the catalogue. */
  function whoBanner() {
    if (data.party) return h('div', { class: 'banner' }, h('div', { class: 'wrap' }, h('b', { text: 'Your order link' }), ' \u00b7 for ' + data.party.name));
    if (!canOrder) return h('div', { class: 'banner' }, h('div', { class: 'wrap', text: 'To order, ask ' + data.firm.name + ' to send you your own order link.' }));
    return null;
  }

  function categoriesOf() {
    var seen = {}, list = [];
    data.products.forEach(function (product) {
      var key = lower(product.category);
      if (!key) return;
      if (!seen[key]) { seen[key] = { key: key, name: product.category, count: 0 }; list.push(seen[key]); }
      seen[key].count += 1;
    });
    return list;
  }

  function matches(product) {
    if (category && lower(product.category) !== category) return false;
    if (!query) return true;
    var hay = [product.name, product.category, product.subCategory, product.itemCode, product.description].concat((product.variants || []).map(function (variant) { return variant.name + ' ' + (variant.itemCode || ''); })).join(' ').toLowerCase();
    return query.split(/\s+/).every(function (word) { return hay.indexOf(word) >= 0; });
  }

  var listBox = null, barBox = null;

  function showCatalogue() {
    screen = 'catalogue';
    clear(root);
    window.scrollTo(0, 0);
    var cats = categoriesOf();
    var chipRow = cats.length > 1 ? h('div', { class: 'chips', role: 'toolbar', 'aria-label': 'Categories' }) : null;
    function drawChips() {
      if (!chipRow) return;
      clear(chipRow);
      chipRow.appendChild(h('button', { class: 'chip', 'aria-pressed': String(!category), onclick: function () { category = ''; drawChips(); drawList(); } }, 'All ' + data.products.length));
      cats.forEach(function (item) {
        chipRow.appendChild(h('button', { class: 'chip', 'aria-pressed': String(category === item.key), onclick: function () { category = item.key; drawChips(); drawList(); } }, item.name + ' ' + item.count));
      });
    }
    var search = h('input', { class: 'search', type: 'search', placeholder: 'Search products', 'aria-label': 'Search products', value: query, oninput: function (event) { query = lower(event.target.value); drawList(); } });
    listBox = h('main', { class: 'wrap' });
    barBox = h('div');
    root.appendChild(firmHeader());
    append(root, whoBanner());
    root.appendChild(h('div', { class: 'tools' }, h('div', { class: 'wrap' }, search, chipRow)));
    root.appendChild(listBox);
    root.appendChild(brandFooter());
    root.appendChild(barBox);
    drawChips();
    drawList();
    drawBar();
  }

  function drawList() {
    clear(listBox);
    var shown = data.products.filter(matches);
    if (!data.products.length) return listBox.appendChild(h('div', { class: 'empty', text: 'No products in this catalogue yet.' }));
    if (!shown.length) return listBox.appendChild(h('div', { class: 'empty', text: 'Nothing matches "' + query + '".' }));
    var last = null;
    shown.forEach(function (product) {
      var group = product.category ? product.category : 'Other products';
      if (lower(group) !== last) { listBox.appendChild(h('div', { class: 'group', text: group })); last = lower(group); }
      listBox.appendChild(productCard(product));
    });
    watchPhotos();
  }

  function photoBox(product) {
    var initial = (product.name.trim()[0] || '?').toUpperCase();
    if (!product.photo) return h('div', { class: 'photo', 'aria-hidden': 'true' }, initial);
    var box = h('button', { class: 'photo', 'data-photo': product.id, 'aria-label': 'Photo of ' + product.name, onclick: function () { if (photos[product.id]) viewPhoto(photos[product.id]); } }, initial);
    if (photos[product.id]) { clear(box); box.appendChild(h('img', { src: photos[product.id], alt: '' })); }
    return box;
  }
  var observer = null;
  /** Photos load as they scroll into view, through fetch (the page may show images only from itself). */
  function watchPhotos() {
    var boxes = listBox.querySelectorAll('[data-photo]');
    if (!('IntersectionObserver' in window)) { boxes.forEach(loadPhoto); return; }
    if (observer) observer.disconnect();
    observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) { if (entry.isIntersecting) { observer.unobserve(entry.target); loadPhoto(entry.target); } });
    }, { rootMargin: '300px' });
    boxes.forEach(function (box) { observer.observe(box); });
  }
  function loadPhoto(box) {
    var id = box.getAttribute('data-photo');
    var product = byId[id];
    if (!product) return;
    var show = function (url) { clear(box); box.appendChild(h('img', { src: url, alt: '' })); };
    if (photos[id]) return show(photos[id]);
    fetch(API + '/c/' + token + '/photo/' + encodeURIComponent(id) + '?v=' + encodeURIComponent(product.photo))
      .then(function (response) { return response.ok ? response.blob() : null; })
      .then(function (blob) { if (blob) { photos[id] = URL.createObjectURL(blob); show(photos[id]); } })
      .catch(function () { /* the initial stays */ });
  }
  function viewPhoto(url) {
    var viewer = h('div', { class: 'viewer', role: 'dialog', 'aria-label': 'Photo', onclick: function () { viewer.remove(); } }, h('img', { src: url, alt: '' }));
    document.body.appendChild(viewer);
  }

  function rateLine(product, variant) {
    if (!data.rates) return null;
    var rate = rateFor(product, variant);
    if (!rate) return h('span', { class: 'gst', text: 'Ask for rate' });
    return h('span', null, h('span', { class: 'rate', text: rupees(rate) }), h('span', { class: 'gst', text: ' / ' + product.unit + (gstNote(product) ? ' \u00b7 ' + gstNote(product) : '') }));
  }
  function addButton(product, variant) {
    if (!canOrder) return null;
    var lines = findLine(product.id, variant ? variant.id : '');
    var label = lines.length ? lines.map(function (line) { return amount(line.count) + ' ' + (line.pack || product.unit); }).join(', ') : 'Add';
    return h('button', { class: 'add' + (lines.length ? ' in' : ''), 'aria-label': (lines.length ? 'Change ' : 'Add ') + product.name + (variant ? ' ' + variant.name : ''), onclick: function () { openQuantity(product, variant, lines[0]); } }, label);
  }
  /** Option names over the variant rows when every variant was made from them (Size · Length). */
  function optionHead(product) {
    var options = product.variantOptions || [];
    if (!options.length) return null;
    var complete = (product.variants || []).every(function (variant) {
      var parts = variant.name.split(',').map(function (part) { return part.trim(); });
      return parts.length === options.length && parts.every(function (part, index) { return options[index].values.some(function (value) { return lower(value) === lower(part); }); });
    });
    return complete ? h('div', { class: 'head', text: options.map(function (option) { return option.name; }).join(' \u00b7 ') }) : null;
  }

  function productCard(product) {
    var variants = product.variants || [];
    var attrs = (product.attributes || []).map(function (item) { return h('span', null, item.name + ': ', h('b', { text: item.value })); });
    var card = h('article', { class: 'card' },
      h('div', { class: 'top' },
        photoBox(product),
        h('div', { style: 'flex:1;min-width:0' },
          h('h2', { text: product.name }),
          (product.subCategory || product.itemCode) ? h('div', { class: 'sub', text: [product.subCategory, product.itemCode ? 'Code ' + product.itemCode : ''].filter(Boolean).join(' \u00b7 ') }) : null,
          attrs.length ? h('div', { class: 'attrs' }, attrs) : null,
          product.description ? h('div', { class: 'desc', text: product.description }) : null,
          variants.length && data.rates && product.taxRate ? h('div', { class: 'gst', text: 'Rates per ' + product.unit + ', ' + gstNote(product) }) : null)));
    if (!variants.length) {
      card.appendChild(h('div', { class: 'single' },
        h('div', null, rateLine(product, null), product.packs && product.packs.length ? h('div', { class: 'packs', text: packText(product.packs, product.unit) }) : null),
        addButton(product, null)));
    } else {
      var rows = h('div', { class: 'variants' }, optionHead(product));
      variants.forEach(function (variant) {
        var rate = data.rates ? rateFor(product, variant) : 0;
        rows.appendChild(h('div', { class: 'vrow' },
          h('div', { class: 'name' },
            h('strong', { text: variant.name }),
            variant.itemCode ? h('div', { class: 'code', text: variant.itemCode }) : null,
            variant.packs && variant.packs.length ? h('div', { class: 'packs', text: packText(variant.packs, product.unit) }) : null),
          data.rates ? h('div', { class: 'price' }, rate ? h('span', { class: 'rate', text: rupees(rate) }) : h('span', { class: 'gst', text: 'Ask' })) : null,
          addButton(product, variant)));
      });
      card.appendChild(rows);
    }
    return card;
  }

  function drawBar() {
    clear(barBox);
    if (!cart.length || !canOrder) return;
    var sum = totals();
    var units = Object.keys(sum.units).map(function (unit) { return amount(sum.units[unit]) + ' ' + unit; }).join(' + ');
    barBox.appendChild(h('div', { class: 'bar' }, h('div', { class: 'wrap' },
      h('div', { class: 'sum' }, h('b', { text: sum.items + ' item' + (sum.items === 1 ? '' : 's') + (data.rates && sum.taxable ? ' \u00b7 ' + rupees(sum.taxable + sum.tax) : '') }), units),
      h('button', { class: 'primary', onclick: showOrder }, 'Review order \u2192'))));
  }

  /* ---------- Quantity sheet ---------- */

  function openQuantity(product, variant, existing) {
    var packs = packsFor(product, variant);
    var choices = packs.map(function (pack) { return { pack: pack.name, per: pack.quantity }; }).concat([{ pack: '', per: 1 }]);
    var chosen = existing ? choices.filter(function (choice) { return lower(choice.pack) === lower(existing.pack); })[0] || choices[0] : choices[0];
    var count = existing ? existing.count : 1;
    var overlay, input, equals, segment;

    function close() { overlay.remove(); document.removeEventListener('keydown', onKey); }
    function onKey(event) { if (event.key === 'Escape') close(); }
    function valid() { return count > 0 && (!chosen.pack || Number.isInteger(count)); }
    function drawEquals() {
      clear(equals);
      if (!valid()) { equals.appendChild(h('span', { class: 'danger', text: chosen.pack ? 'Enter how many ' + chosen.pack + 's (whole number).' : 'Enter the quantity.' })); return; }
      var units = count * chosen.per;
      var rate = data.rates ? rateFor(product, variant) : 0;
      equals.appendChild(h('span', null, chosen.pack ? '= ' : '', h('b', { text: amount(units) + ' ' + product.unit }), rate ? ' \u00b7 ' + rupees(Math.round(units * rate)) + (product.taxRate ? ' ' + gstNote(product) : '') : ''));
    }
    function drawSegment() {
      clear(segment);
      choices.forEach(function (choice) {
        segment.appendChild(h('button', { type: 'button', 'aria-pressed': String(choice === chosen), onclick: function () { chosen = choice; if (chosen.pack) count = Math.max(1, Math.round(count)); input.value = String(count); drawSegment(); drawEquals(); } },
          choice.pack || product.unit, h('small', { text: choice.pack ? amount(choice.per) + ' ' + product.unit + ' each' : 'Loose, by ' + product.unit })));
      });
    }
    function step(by) { count = Math.max(chosen.pack ? 1 : 0, (Number(count) || 0) + by); count = Number(count.toFixed(3)); input.value = String(count); drawEquals(); }
    function commit() {
      if (!valid()) return drawEquals();
      cart = cart.filter(function (line) { return !(existing && lineKey(line) === lineKey(existing)); });
      var next = { productId: product.id, variantId: variant ? variant.id : undefined, pack: chosen.pack || undefined, count: count };
      var same = cart.filter(function (line) { return lineKey(line) === lineKey(next); })[0];
      if (same) same.count = Number((same.count + count).toFixed(3));
      else cart.push(next);
      storeCart();
      close();
      refresh();
    }
    function remove() {
      cart = cart.filter(function (line) { return lineKey(line) !== lineKey(existing); });
      storeCart();
      close();
      refresh();
    }

    input = h('input', { type: 'number', inputmode: 'decimal', min: '0', step: 'any', value: String(count), 'aria-label': 'How many', oninput: function (event) { count = Number(event.target.value); drawEquals(); } });
    equals = h('div', { class: 'equals' });
    segment = h('div', { class: 'seg' });
    overlay = h('div', { class: 'overlay', onclick: function (event) { if (event.target === overlay) close(); } },
      h('div', { class: 'sheet', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Quantity' },
        h('h3', { text: product.name }),
        h('div', { class: 'sub', text: [variant ? variant.name : '', packText(packs, product.unit)].filter(Boolean).join(' \u00b7 ') }),
        choices.length > 1 ? h('div', { class: 'label', text: 'Order in' }) : null,
        choices.length > 1 ? segment : null,
        h('div', { class: 'label', text: 'How many' }),
        h('div', { class: 'stepper' }, h('button', { type: 'button', 'aria-label': 'Less', onclick: function () { step(-1); } }, '\u2212'), input, h('button', { type: 'button', 'aria-label': 'More', onclick: function () { step(1); } }, '+')),
        equals,
        h('div', { class: 'buttons' },
          existing ? h('button', { class: 'ghost danger', type: 'button', onclick: remove }, 'Remove') : h('button', { class: 'ghost', type: 'button', onclick: close }, 'Cancel'),
          h('button', { class: 'primary', type: 'button', onclick: commit }, existing ? 'Update' : 'Add to order'))));
    drawSegment();
    drawEquals();
    document.body.appendChild(overlay);
    document.addEventListener('keydown', onKey);
    setTimeout(function () { input.focus(); input.select(); }, 50);
  }

  /** After the cart changes: redraw what is on screen. */
  var screen = 'catalogue';
  function refresh() {
    if (screen === 'catalogue') { drawList(); drawBar(); } else if (screen === 'order') showOrder();
  }

  /* ---------- Review and send ---------- */

  function lineRow(line) {
    var product = byId[line.productId];
    var variant = line.variantId ? variantOf(product, line.variantId) : null;
    var money = lineMoney(line);
    var how = line.pack ? amount(line.count) + ' ' + line.pack + ' (' + amount(money.units) + ' ' + product.unit + ')' : amount(line.count) + ' ' + product.unit;
    return h('div', { class: 'line' },
      h('div', { class: 'what' },
        h('strong', { text: product.name }),
        variant ? h('div', { class: 'sub', text: variant.name }) : null,
        h('div', { text: how }),
        h('button', { class: 'link', type: 'button', onclick: function () { openQuantity(product, variant, line); } }, 'Change')),
      money.priced ? h('div', { class: 'amount', text: rupees(money.taxable + money.tax) }) : null);
  }

  var form = save.get(ME, { mobile: '', gstin: '', name: '', firmName: '', address: '', state: '', pincode: '' });
  var remember = true;

  function showOrder() {
    screen = 'order';
    if (!cart.length || !canOrder) { screen = 'catalogue'; return showCatalogue(); }
    clear(root);
    window.scrollTo(0, 0);
    var sum = totals();
    var page = h('div', { class: 'wrap page' });
    page.appendChild(h('button', { class: 'back', type: 'button', onclick: function () { screen = 'catalogue'; showCatalogue(); } }, '\u2190 Back to catalogue'));
    page.appendChild(h('h1', { text: 'Your order for ' + data.firm.name }));
    var lines = h('div', { class: 'card' });
    cart.forEach(function (line) { lines.appendChild(lineRow(line)); });
    if (data.rates && sum.taxable) {
      lines.appendChild(h('div', { class: 'totals' },
        h('div', null, h('span', { text: 'Amount' }), h('span', { text: rupees(sum.taxable) })),
        h('div', null, h('span', { text: 'GST' }), h('span', { text: rupees(sum.tax) })),
        h('div', { class: 'grand' }, h('span', { text: 'Total (approx.)' }), h('span', { text: rupees(sum.taxable + sum.tax) }))));
      lines.appendChild(h('div', { class: 'note', text: 'The seller confirms the final amount on the bill' + (sum.unpriced ? '; items without a rate are not in this total.' : '.') }));
    }
    page.appendChild(lines);
    page.appendChild(detailsForm());
    root.appendChild(page);
  }

  var fieldCount = 0;
  /** `mark`: 'req' for a required field (a red *), true for an optional one. */
  function field(label, input, hint, mark) {
    if (!input.id) input.id = 'field-' + (fieldCount += 1);
    if (mark === 'req') { input.required = true; input.setAttribute('aria-required', 'true'); }
    return h('div', { class: 'field' }, h('label', { for: input.id }, label,
      mark === 'req' ? h('span', { class: 'req', text: ' *', 'aria-hidden': 'true' }) : mark ? h('span', { class: 'opt', text: ' (optional)' }) : null), input, hint || null);
  }

  function detailsForm() {
    var box = h('div', { class: 'card' });
    var error = h('div');
    var gstHint = h('div', { class: 'hint', text: 'Have a GSTIN? Type it and your firm details fill in.' });
    var inputs = {};
    function input(key, attrs) {
      inputs[key] = h(attrs.tag || 'input', Object.assign({ value: form[key] || '', oninput: function (event) { form[key] = event.target.value; if (attrs.after) attrs.after(event.target.value); } }, attrs, { tag: undefined, after: undefined }));
      if ((attrs.tag || 'input') === 'textarea') inputs[key].value = form[key] || '';
      return inputs[key];
    }
    function fill(key, value) { if (!value) return; form[key] = value; inputs[key].value = value; }
    var lastLookup = '';
    function lookup(raw) {
      var gstin = raw.trim().toUpperCase();
      if (gstin.length !== 15 || gstin === lastLookup) return;
      if (!GSTIN_SHAPE.test(gstin) || !stateOfGstin(gstin)) { gstHint.className = 'hint bad'; gstHint.textContent = 'This GSTIN does not look right. Check it.'; return; }
      lastLookup = gstin;
      fill('state', stateOfGstin(gstin));
      gstHint.className = 'hint';
      gstHint.textContent = 'Getting your firm details\u2026';
      request('POST', '/c/' + token + '/gstin', { gstin: gstin }).then(function (result) {
        fill('firmName', result.tradeName || result.legalName);
        fill('address', result.address);
        fill('state', result.state || stateOfGstin(gstin));
        fill('pincode', result.pincode);
        var active = /active/i.test(result.status || '');
        gstHint.className = active ? 'hint ok' : 'hint bad';
        gstHint.textContent = (active ? '\u2713 ' : '') + (result.legalName || result.tradeName) + (result.status ? ' \u00b7 ' + result.status : '');
      }, function (failure) {
        gstHint.className = 'hint bad';
        gstHint.textContent = failure.message;
      });
    }
    var stateSelect = input('state', { tag: 'select', 'aria-label': 'State' });
    stateSelect.appendChild(h('option', { value: '', text: 'Choose state' }));
    STATES.forEach(function (state) { stateSelect.appendChild(h('option', { value: state[1], text: state[1] })); });
    stateSelect.value = form.state || '';
    stateSelect.addEventListener('change', function (event) { form.state = event.target.value; });

    var mobile = input('mobile', { type: 'tel', inputmode: 'tel', autocomplete: 'tel', maxlength: '16', placeholder: '10-digit mobile' });
    var gstin = input('gstin', { autocapitalize: 'characters', maxlength: '15', placeholder: 'e.g. 24ABCDE1234F1Z5', spellcheck: 'false', after: function (value) { var up = value.toUpperCase(); if (up !== value) { inputs.gstin.value = up; form.gstin = up; } lookup(up); } });
    var send = h('button', { class: 'primary block', type: 'button' }, 'Send order');
    var rememberBox = h('input', { type: 'checkbox', checked: remember, onchange: function (event) { remember = event.target.checked; } });

    var lastMend = null;
    send.addEventListener('click', function () {
      clear(error);
      if (lastMend) lastMend();
      // Mobile, name, firm, address, state and PIN are required; the GSTIN only has to look right when given.
      var text = function (key) { return String(form[key] || '').trim(); };
      var checks = [
        ['mobile', !mobileOf(form.mobile), 'Enter your 10-digit mobile number.'],
        ['gstin', text('gstin') && !GSTIN_SHAPE.test(text('gstin').toUpperCase()), 'The GSTIN does not look right. Check it, or leave it empty.'],
        ['name', text('name').length < 2, 'Enter your name.'],
        ['firmName', text('firmName').length < 2, 'Enter your firm name.'],
        ['address', text('address').length < 3, 'Enter your address.'],
        ['state', !text('state'), 'Choose your state.'],
        ['pincode', !/^\d{6}$/.test(text('pincode')), 'Enter your 6-digit PIN code.'],
      ];
      var failed = checks.filter(function (check) { return check[1]; })[0];
      if (failed) {
        // The message goes under the field that needs it, and that field gets a red border until it is changed.
        var bad = inputs[failed[0]];
        var note = h('div', { class: 'hint bad', role: 'alert', text: failed[2] });
        bad.parentNode.appendChild(note);
        bad.classList.add('missing');
        var mend = function () { bad.classList.remove('missing'); if (note.parentNode) note.parentNode.removeChild(note); bad.removeEventListener('input', mend); bad.removeEventListener('change', mend); };
        lastMend = mend;
        bad.addEventListener('input', mend);
        bad.addEventListener('change', mend);
        bad.scrollIntoView({ block: 'center' });
        try { bad.focus({ preventScroll: true }); } catch (e) { bad.focus(); }
        return;
      }
      send.disabled = true;
      send.textContent = 'Sending\u2026';
      var customer = { name: form.name.trim(), mobile: mobileOf(form.mobile) };
      ['gstin', 'firmName', 'address', 'state', 'pincode'].forEach(function (key) { var value = String(form[key] || '').trim(); if (value) customer[key] = key === 'gstin' ? value.toUpperCase() : value; });
      var body = { customer: customer, lines: cart.map(function (line) { var out = { productId: line.productId, count: line.count }; if (line.variantId) out.variantId = line.variantId; if (line.pack) out.pack = line.pack; return out; }) };
      if ((form.note || '').trim()) body.note = form.note.trim();
      request('POST', '/c/' + token + '/orders', body).then(function (result) {
        var keep = Object.assign({}, form, { note: '' });
        if (remember) save.set(ME, keep); else { try { localStorage.removeItem(ME); } catch (e) { /* ignore */ } }
        var sent = cart;
        cart = [];
        storeCart();
        showDone(result, sent, customer);
      }, function (failure) {
        send.disabled = false;
        send.textContent = 'Send order';
        if (failure.status === 404) return showClosed(failure.message);
        error.appendChild(h('div', { class: 'error', text: failure.message }));
        if (failure.code === 'item_gone' || failure.code === 'personal_only') { setTimeout(load, 2500); }
        error.scrollIntoView({ block: 'center' });
      });
    });

    box.appendChild(h('h2', { style: 'font-size:17px;margin:0 0 4px', text: 'Your details' }));
    box.appendChild(h('div', { class: 'note', style: 'margin:0 0 12px', text: 'Fields marked * are required.' }));
    var mobileHint = data.party ? 'The mobile number ' + data.firm.name + ' has for you.' : data.orders === 'parties' ? data.firm.name + ' takes orders from their saved customers: use the mobile number or GSTIN they have for you.' : '';
    box.appendChild(field('Mobile number', mobile, mobileHint ? h('div', { class: 'hint', text: mobileHint }) : null, 'req'));
    box.appendChild(field('GSTIN', gstin, gstHint, true));
    box.appendChild(field('Your name', input('name', { autocomplete: 'name', maxlength: '80', placeholder: 'Name' }), null, 'req'));
    box.appendChild(field('Firm name', input('firmName', { autocomplete: 'organization', maxlength: '120', placeholder: 'Shop or company' }), null, 'req'));
    box.appendChild(field('Address', input('address', { tag: 'textarea', maxlength: '300', autocomplete: 'street-address', placeholder: 'Delivery address' }), null, 'req'));
    box.appendChild(h('div', { class: 'two' }, field('State', stateSelect, null, 'req'), field('PIN code', input('pincode', { inputmode: 'numeric', maxlength: '6', autocomplete: 'postal-code', placeholder: '6 digits' }), null, 'req')));
    box.appendChild(field('Note for the seller', input('note', { tag: 'textarea', maxlength: '500', placeholder: 'Delivery date, transport, anything else' }), null, true));
    box.appendChild(h('label', { class: 'check' }, rememberBox, 'Remember my details on this phone'));
    box.appendChild(error);
    box.appendChild(h('div', { style: 'margin-top:14px' }, send));
    box.appendChild(h('div', { class: 'note', text: 'Your details go only to ' + data.firm.name + ', to process this order.' }));
    return box;
  }

  function showDone(result, sent, customer) {
    screen = 'done';
    clear(root);
    window.scrollTo(0, 0);
    var firm = data.firm;
    var mobile = mobileOf(firm.phone);
    var message = 'Hello ' + firm.name + ', I have sent order #' + result.number + ' (' + sent.length + ' item' + (sent.length === 1 ? '' : 's') + ') from your catalogue. - ' + (customer.firmName || customer.name);
    root.appendChild(h('div', { class: 'wrap done' },
      h('div', { class: 'tick', 'aria-hidden': 'true' }, '\u2713'),
      h('h1', { text: 'Order #' + result.number + ' sent' }),
      h('p', { text: firm.name + ' has your order and will contact you on ' + customer.mobile.slice(0, 5) + ' ' + customer.mobile.slice(5) + '.' }),
      h('div', { class: 'buttons' },
        mobile ? h('a', { class: 'primary', href: 'https://wa.me/91' + mobile + '?text=' + encodeURIComponent(message), target: '_blank', rel: 'noopener' }, 'Tell them on WhatsApp') : null,
        h('button', { class: 'ghost', type: 'button', onclick: function () { screen = 'catalogue'; showCatalogue(); } }, 'Back to catalogue'))));
    root.appendChild(brandFooter());
  }

  load();
})();
