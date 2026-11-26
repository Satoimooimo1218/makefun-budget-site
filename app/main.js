// Kakeibo — household budget, simply kept.
// All state lives in localStorage; nothing is sent anywhere.
'use strict';

var EXPENSE_CATS = ['Groceries', 'Dining out', 'Transport', 'Housing', 'Utilities', 'Health', 'Fun', 'Shopping', 'Other'];
var INCOME_CATS = ['Salary', 'Side income', 'Other income'];
var CAT_COLORS = {
  'Groceries': '#3d7a44', 'Dining out': '#e07b39', 'Transport': '#4a7fb5',
  'Housing': '#8a6bb8', 'Utilities': '#c9a227', 'Health': '#c2547a',
  'Fun': '#3aa6a0', 'Shopping': '#7a9e43', 'Other': '#9a958a'
};
var DEFAULT_BUDGETS = {
  'Groceries': 45000, 'Dining out': 15000, 'Transport': 10000, 'Housing': 65000,
  'Utilities': 15000, 'Health': 8000, 'Fun': 12000, 'Shopping': 10000, 'Other': 5000
};
var LS_ENTRIES = 'kakeibo.entries.v1';
var LS_BUDGETS = 'kakeibo.budgets.v1';
var LS_SAMPLE = 'kakeibo.sample.v1';

function pad(n) { return (n < 10 ? '0' : '') + n; }
function ymd(y, m, d) { return y + '-' + pad(m + 1) + '-' + pad(d); }
function yen(n) {
  var sign = n < 0 ? '-' : '';
  return sign + '¥' + Math.abs(Math.round(n)).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}
function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }

function sampleEntries() {
  var now = new Date();
  var y = now.getFullYear(), m = now.getMonth();
  var last = new Date(y, m + 1, 0).getDate();
  function d(day) { return ymd(y, m, Math.min(day, last)); }
  var rows = [
    [1, 'income', 'Salary', 'Monthly salary', 248000],
    [1, 'expense', 'Housing', 'Rent', 62000],
    [2, 'expense', 'Utilities', 'Electricity bill', 6840],
    [3, 'expense', 'Groceries', 'Weekly supermarket run', 8230],
    [4, 'expense', 'Transport', 'IC card top-up', 3000],
    [5, 'expense', 'Dining out', 'Ramen with a friend', 1280],
    [7, 'expense', 'Groceries', 'Market vegetables and rice', 6410],
    [8, 'expense', 'Fun', 'Cinema ticket', 1900],
    [9, 'expense', 'Utilities', 'Water bill', 3420],
    [10, 'expense', 'Groceries', 'Supermarket — meat and fish', 7580],
    [11, 'expense', 'Health', 'Pharmacy', 2140],
    [12, 'expense', 'Dining out', 'Family restaurant', 3480],
    [13, 'expense', 'Transport', 'Train to the city', 1160],
    [14, 'expense', 'Groceries', 'Weekly supermarket run', 7910],
    [15, 'income', 'Side income', 'Sold old books online', 4200],
    [16, 'expense', 'Shopping', 'New umbrella', 2980],
    [17, 'expense', 'Groceries', 'Convenience store top-up', 3120],
    [18, 'expense', 'Fun', 'Streaming subscription', 1490],
    [19, 'expense', 'Utilities', 'Phone bill', 3980],
    [20, 'expense', 'Groceries', 'Supermarket — weekend shop', 8640],
    [21, 'expense', 'Dining out', 'Café lunch', 1150],
    [22, 'expense', 'Health', 'Dental check-up', 3300],
    [23, 'expense', 'Shopping', 'Stationery and notebooks', 1760],
    [24, 'expense', 'Groceries', 'Weekly supermarket run', 7340]
  ];
  return rows.filter(function (r) { return r[0] <= now.getDate() || now.getDate() > 24; })
    .map(function (r) {
      return { id: uid() + r[0], date: d(r[0]), type: r[1], category: r[2], memo: r[3], amount: r[4] };
    });
}

function loadEntries() {
  try {
    var raw = localStorage.getItem(LS_ENTRIES);
    if (raw === null) {
      var s = sampleEntries();
      localStorage.setItem(LS_ENTRIES, JSON.stringify(s));
      localStorage.setItem(LS_SAMPLE, '1');
      return s;
    }
    return JSON.parse(raw) || [];
  } catch (e) { return []; }
}
function saveEntries(list) { localStorage.setItem(LS_ENTRIES, JSON.stringify(list)); }
function loadBudgets() {
  try {
    var raw = localStorage.getItem(LS_BUDGETS);
    if (raw) return Object.assign({}, DEFAULT_BUDGETS, JSON.parse(raw));
  } catch (e) { /* fall through */ }
  return Object.assign({}, DEFAULT_BUDGETS);
}
function saveBudgets(b) { localStorage.setItem(LS_BUDGETS, JSON.stringify(b)); }

var entries = loadEntries();
var budgets = loadBudgets();
var cursor = new Date();
cursor.setDate(1);
var formType = 'expense';

function monthKey(date) { return date.getFullYear() * 12 + date.getMonth(); }
function monthEntries() {
  var k = monthKey(cursor);
  return entries.filter(function (e) {
    var d = new Date(e.date + 'T00:00:00');
    return d.getFullYear() * 12 + d.getMonth() === k;
  });
}

var $ = function (id) { return document.getElementById(id); };

function render() {
  var list = monthEntries();
  var income = 0, expense = 0, inCount = 0, outCount = 0;
  var byCat = {};
  list.forEach(function (e) {
    if (e.type === 'income') { income += e.amount; inCount++; }
    else { expense += e.amount; outCount++; byCat[e.category] = (byCat[e.category] || 0) + e.amount; }
  });
  var balance = income - expense;

  $('monthLabel').textContent = cursor.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
  $('sumIncome').textContent = yen(income);
  $('sumExpense').textContent = yen(expense);
  $('sumIncomeCount').textContent = inCount + (inCount === 1 ? ' entry' : ' entries');
  $('sumExpenseCount').textContent = outCount + (outCount === 1 ? ' entry' : ' entries');
  var bal = $('sumBalance');
  bal.textContent = yen(balance);
  bal.classList.toggle('neg', balance < 0);
  $('sumBalanceNote').textContent = balance >= 0 ? 'left over this month' : 'overdrawn this month';
  if (income > 0) {
    var rate = Math.max(0, Math.round(balance / income * 100));
    $('sumRate').textContent = rate + '%';
    $('rateFill').style.width = Math.min(100, rate) + '%';
  } else {
    $('sumRate').textContent = '—';
    $('rateFill').style.width = '0%';
  }

  $('sampleBanner').hidden = localStorage.getItem(LS_SAMPLE) !== '1' || entries.length === 0;

  drawDaily(list);
  drawDoughnut(byCat, expense);
  renderBreakdown(byCat, expense);
  renderBudgets(byCat);
  renderEntries(list);
}

function drawDaily(list) {
  var cv = $('dailyChart');
  var ctx = cv.getContext('2d');
  var W = cv.width, H = cv.height;
  ctx.clearRect(0, 0, W, H);
  var days = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 0).getDate();
  var per = new Array(days).fill(0);
  var total = 0;
  list.forEach(function (e) {
    if (e.type !== 'expense') return;
    var d = new Date(e.date + 'T00:00:00').getDate();
    per[d - 1] += e.amount; total += e.amount;
  });
  $('chartNote').textContent = total > 0 ? 'Total spent: ' + yen(total) : 'No spending recorded this month';
  var padL = 8, padB = 24, padT = 18;
  var max = Math.max.apply(null, per.concat([1]));
  var bw = (W - padL * 2) / days;
  ctx.strokeStyle = '#e3ddcc'; ctx.beginPath();
  ctx.moveTo(padL, H - padB); ctx.lineTo(W - padL, H - padB); ctx.stroke();
  ctx.fillStyle = '#3d7a44';
  for (var i = 0; i < days; i++) {
    if (per[i] <= 0) continue;
    var h = (H - padB - padT) * per[i] / max;
    ctx.fillRect(padL + i * bw + 1, H - padB - h, Math.max(2, bw - 2), h);
  }
  ctx.fillStyle = '#6b7563'; ctx.font = '11px sans-serif'; ctx.textAlign = 'center';
  [1, 5, 10, 15, 20, 25, days].forEach(function (d) {
    ctx.fillText(String(d), padL + (d - 0.5) * bw, H - 8);
  });
  if (max > 1) {
    ctx.textAlign = 'left';
    ctx.fillText('peak day ' + yen(max), padL, 12);
  }
}

function drawDoughnut(byCat, total) {
  var cv = $('catChart');
  var ctx = cv.getContext('2d');
  var cx = 110, cy = 110, r = 92, inner = 56;
  ctx.clearRect(0, 0, 220, 220);
  var cats = Object.keys(byCat).sort(function (a, b) { return byCat[b] - byCat[a]; });
  if (!cats.length || total <= 0) {
    ctx.strokeStyle = '#e3ddcc'; ctx.lineWidth = 30;
    ctx.beginPath(); ctx.arc(cx, cy, (r + inner) / 2, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#6b7563'; ctx.font = '13px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('no expenses', cx, cy + 4);
    return;
  }
  var start = -Math.PI / 2;
  cats.forEach(function (c) {
    var sweep = byCat[c] / total * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(cx, cy, r, start, start + sweep);
    ctx.arc(cx, cy, inner, start + sweep, start, true);
    ctx.closePath();
    ctx.fillStyle = CAT_COLORS[c] || '#9a958a';
    ctx.fill();
    start += sweep;
  });
  ctx.fillStyle = '#22301f'; ctx.textAlign = 'center';
  ctx.font = '700 17px sans-serif';
  ctx.fillText(yen(total), cx, cy + 2);
  ctx.font = '11px sans-serif'; ctx.fillStyle = '#6b7563';
  ctx.fillText('spent', cx, cy + 18);
}

function renderBreakdown(byCat, total) {
  var ul = $('catBreakdown');
  ul.innerHTML = '';
  var cats = Object.keys(byCat).sort(function (a, b) { return byCat[b] - byCat[a]; });
  if (!cats.length) {
    var li = document.createElement('li');
    li.textContent = 'Nothing spent yet this month.';
    ul.appendChild(li);
    return;
  }
  cats.forEach(function (c) {
    var li = document.createElement('li');
    var dot = document.createElement('span');
    dot.className = 'dot'; dot.style.background = CAT_COLORS[c] || '#9a958a';
    var name = document.createElement('span'); name.textContent = c;
    var amt = document.createElement('span'); amt.className = 'amt'; amt.textContent = yen(byCat[c]);
    var pct = document.createElement('span'); pct.className = 'pct';
    pct.textContent = Math.round(byCat[c] / total * 100) + '%';
    li.appendChild(dot); li.appendChild(name); li.appendChild(amt); li.appendChild(pct);
    ul.appendChild(li);
  });
}

function renderBudgets(byCat) {
  var wrap = $('budgetList');
  wrap.innerHTML = '';
  EXPENSE_CATS.forEach(function (c) {
    var target = budgets[c] || 0;
    var spent = byCat[c] || 0;
    var item = document.createElement('div');
    item.className = 'budget-item';
    var pct = target > 0 ? spent / target * 100 : (spent > 0 ? 100 : 0);
    var cls = pct >= 100 ? 'over' : (pct >= 80 ? 'warn' : '');
    var head = document.createElement('div');
    head.className = 'b-head';
    var nm = document.createElement('span'); nm.className = 'b-name'; nm.textContent = c;
    var nums = document.createElement('span');
    nums.className = 'b-nums' + (pct >= 100 ? ' over' : '');
    nums.textContent = yen(spent) + ' / ' + yen(target);
    head.appendChild(nm); head.appendChild(nums);
    var bar = document.createElement('div'); bar.className = 'b-bar';
    var fill = document.createElement('div');
    fill.className = 'b-fill ' + cls;
    fill.style.width = Math.min(100, pct) + '%';
    bar.appendChild(fill);
    item.appendChild(head); item.appendChild(bar);
    if (pct >= 100 && target > 0) {
      var note = document.createElement('p');
      note.className = 'over-note';
      note.textContent = 'Over budget by ' + yen(spent - target);
      item.appendChild(note);
    }
    var edit = document.createElement('div');
    edit.className = 'b-edit';
    var lab = document.createElement('span'); lab.textContent = 'Target ¥';
    var inp = document.createElement('input');
    inp.type = 'number'; inp.min = '0'; inp.step = '500'; inp.value = target;
    inp.setAttribute('aria-label', 'Monthly target for ' + c);
    var btn = document.createElement('button');
    btn.type = 'button'; btn.textContent = 'Set';
    btn.addEventListener('click', function () {
      var v = parseInt(inp.value, 10);
      if (!isNaN(v) && v >= 0) { budgets[c] = v; saveBudgets(budgets); render(); }
    });
    edit.appendChild(lab); edit.appendChild(inp); edit.appendChild(btn);
    item.appendChild(edit);
    wrap.appendChild(item);
  });
}

function renderEntries(list) {
  var ul = $('entryList');
  ul.innerHTML = '';
  var sorted = list.slice().sort(function (a, b) {
    return a.date < b.date ? 1 : (a.date > b.date ? -1 : 0);
  });
  $('entriesNote').textContent = sorted.length + (sorted.length === 1 ? ' entry' : ' entries') + ' this month';
  $('emptyNote').hidden = sorted.length > 0;
  sorted.forEach(function (e) {
    var li = document.createElement('li');
    var d = document.createElement('span'); d.className = 'e-date';
    var dt = new Date(e.date + 'T00:00:00');
    d.textContent = dt.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
    var cat = document.createElement('span'); cat.className = 'e-cat'; cat.textContent = e.category;
    var memo = document.createElement('span'); memo.className = 'e-memo'; memo.textContent = e.memo || '';
    var amt = document.createElement('span');
    amt.className = 'e-amt ' + (e.type === 'income' ? 'in' : 'out');
    amt.textContent = (e.type === 'income' ? '+' : '−') + yen(e.amount).slice(0);
    var del = document.createElement('button');
    del.className = 'del-btn'; del.type = 'button'; del.textContent = '×';
    del.title = 'Delete this entry';
    del.setAttribute('aria-label', 'Delete entry ' + (e.memo || e.category));
    del.addEventListener('click', function () {
      entries = entries.filter(function (x) { return x.id !== e.id; });
      saveEntries(entries);
      render();
    });
    li.appendChild(d); li.appendChild(cat); li.appendChild(memo); li.appendChild(amt); li.appendChild(del);
    ul.appendChild(li);
  });
}

function fillCategories() {
  var sel = $('fCategory');
  sel.innerHTML = '';
  (formType === 'expense' ? EXPENSE_CATS : INCOME_CATS).forEach(function (c) {
    var o = document.createElement('option');
    o.value = c; o.textContent = c;
    sel.appendChild(o);
  });
}
function setType(t) {
  formType = t;
  $('typeExpense').classList.toggle('active', t === 'expense');
  $('typeIncome').classList.toggle('active', t === 'income');
  fillCategories();
}

$('typeExpense').addEventListener('click', function () { setType('expense'); });
$('typeIncome').addEventListener('click', function () { setType('income'); });
$('prevMonth').addEventListener('click', function () { cursor.setMonth(cursor.getMonth() - 1); render(); });
$('nextMonth').addEventListener('click', function () { cursor.setMonth(cursor.getMonth() + 1); render(); });
$('thisMonth').addEventListener('click', function () { cursor = new Date(); cursor.setDate(1); render(); });
$('clearSample').addEventListener('click', function () {
  entries = [];
  saveEntries(entries);
  localStorage.removeItem(LS_SAMPLE);
  render();
});
$('clearAll').addEventListener('click', function () {
  entries = [];
  saveEntries(entries);
  localStorage.removeItem(LS_SAMPLE);
  render();
});
$('entryForm').addEventListener('submit', function (ev) {
  ev.preventDefault();
  var amount = parseInt($('fAmount').value, 10);
  var date = $('fDate').value;
  if (!date || isNaN(amount) || amount <= 0) return;
  entries.push({
    id: uid(), date: date, type: formType,
    category: $('fCategory').value, memo: $('fMemo').value.trim(), amount: amount
  });
  saveEntries(entries);
  localStorage.removeItem(LS_SAMPLE);
  var d = new Date(date + 'T00:00:00');
  cursor = new Date(d.getFullYear(), d.getMonth(), 1);
  $('fMemo').value = '';
  $('fAmount').value = '';
  render();
});

(function init() {
  var today = new Date();
  $('fDate').value = ymd(today.getFullYear(), today.getMonth(), today.getDate());
  setType('expense');
  render();
  // ?view=budgets / ?view=entries show just that section (used for screenshots).
  var view = new URLSearchParams(location.search).get('view');
  if (view === 'budgets' || view === 'entries') {
    var keep = view === 'budgets' ? '.budgets-panel' : '.entries-panel';
    ['.topbar', '.sample-banner', '.cards', '.layout', '.budgets-panel', '.entries-panel', 'footer']
      .forEach(function (sel) {
        if (sel === keep) return;
        var el = document.querySelector(sel);
        if (el) el.style.display = 'none';
      });
    window.scrollTo(0, 0);
  }
})();
