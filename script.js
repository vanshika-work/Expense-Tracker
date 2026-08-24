let transactions = [
  { id: 1, type: 'income', desc: 'Freelance payment — Aug', cat: 'other', amount: 1400, date: '2026-08-03' },
  { id: 2, type: 'expense', desc: 'Rent', cat: 'housing', amount: 950, date: '2026-08-01' },
  { id: 3, type: 'expense', desc: 'Groceries', cat: 'food', amount: 86.40, date: '2026-08-05' },
  { id: 4, type: 'expense', desc: 'Metro pass', cat: 'transport', amount: 45, date: '2026-08-02' },
  { id: 5, type: 'expense', desc: 'Cinema night', cat: 'fun', amount: 28.50, date: '2026-08-09' },
  { id: 6, type: 'expense', desc: 'Coffee', cat: 'food', amount: 5.20, date: '2026-08-12' }
];
let nextId = 7;
let currentType = 'expense';

const catLabels = { food:'Food', transport:'Transport', housing:'Housing', fun:'Entertainment', other:'Other' };
function catClass(t, cat){
  if (t === 'income') return 'income-cat';
  return cat;
}

function fmt(n){
  return '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function render(){
  const body = document.getElementById('ledgerBody');
  const sorted = [...transactions].sort((a,b) => new Date(b.date) - new Date(a.date));

  if (sorted.length === 0){
    body.innerHTML = '<div class="ledger-empty">No transactions yet. Add your first entry.</div>';
  } else {
    body.innerHTML = sorted.map(t => {
      const d = new Date(t.date + 'T00:00:00');
      const dateStr = d.toLocaleDateString('en-US', { month:'short', day:'numeric' });
      const sign = t.type === 'expense' ? '-' : '+';
      const label = t.type === 'income' ? 'Income' : catLabels[t.cat];
      return `<div class="ledger-row">
        <span class="ledger-date">${dateStr}</span>
        <span class="ledger-desc">${escapeHtml(t.desc)}<span class="cat ${catClass(t.type, t.cat)}">${label}</span></span>
        <span class="ledger-amt ${t.type === 'expense' ? 'out' : 'in'}">${sign}${fmt(t.amount)}</span>
        <span></span>
        <button class="ledger-del" onclick="removeTx(${t.id})" aria-label="Delete entry">×</button>
      </div>`;
    }).join('');
  }

  document.getElementById('rowCount').textContent = sorted.length + (sorted.length === 1 ? ' entry' : ' entries');

  const income = transactions.filter(t => t.type === 'income').reduce((s,t) => s + t.amount, 0);
  const expense = transactions.filter(t => t.type === 'expense').reduce((s,t) => s + t.amount, 0);
  const balance = income - expense;

  document.getElementById('incomeAmt').textContent = fmt(income);
  document.getElementById('expenseAmt').textContent = fmt(expense);
  document.getElementById('balanceAmt').textContent = fmt(balance);
  document.getElementById('netTotal').textContent = (balance >= 0 ? '' : '-') + fmt(Math.abs(balance));

  renderBreakdown(expense);
}

function renderBreakdown(totalExpense){
  const el = document.getElementById('breakdownBody');
  const cats = ['food','transport','housing','fun','other'];
  const sums = {};
  cats.forEach(c => sums[c] = 0);
  transactions.filter(t => t.type === 'expense').forEach(t => sums[t.cat] += t.amount);

  const active = cats.filter(c => sums[c] > 0).sort((a,b) => sums[b] - sums[a]);
  if (active.length === 0 || totalExpense === 0){
    el.innerHTML = '<div class="bd-empty">No expenses logged yet.</div>';
    return;
  }
  el.innerHTML = active.map(c => {
    const pct = Math.round((sums[c] / totalExpense) * 100);
    return `<div class="bd-row">
      <div class="bd-top"><span class="bd-name">${catLabels[c]}</span><span class="bd-val">${fmt(sums[c])} · ${pct}%</span></div>
      <div class="bd-bar-track"><div class="bd-bar-fill" style="width:${pct}%;"></div></div>
    </div>`;
  }).join('');
}

function escapeHtml(str){
  const d = document.createElement('div');
  d.textContent = str;
  return d.innerHTML;
}

function removeTx(id){
  transactions = transactions.filter(t => t.id !== id);
  render();
}

document.getElementById('typeExpense').addEventListener('click', () => setType('expense'));
document.getElementById('typeIncome').addEventListener('click', () => setType('income'));
function setType(t){
  currentType = t;
  document.getElementById('typeExpense').classList.toggle('active', t === 'expense');
  document.getElementById('typeIncome').classList.toggle('active', t === 'income');
}

document.getElementById('dateInput').valueAsDate = new Date();

document.getElementById('addBtn').addEventListener('click', () => {
  const desc = document.getElementById('descInput').value.trim();
  const amt = parseFloat(document.getElementById('amtInput').value);
  const cat = document.getElementById('catInput').value;
  const date = document.getElementById('dateInput').value || new Date().toISOString().slice(0,10);
  const errorEl = document.getElementById('formError');

  if (!desc || isNaN(amt) || amt <= 0){
    errorEl.classList.add('show');
    return;
  }
  errorEl.classList.remove('show');

  transactions.push({ id: nextId++, type: currentType, desc, cat, amount: amt, date });
  document.getElementById('descInput').value = '';
  document.getElementById('amtInput').value = '';
  render();
});

document.getElementById('descInput').addEventListener('input', () => document.getElementById('formError').classList.remove('show'));
document.getElementById('amtInput').addEventListener('input', () => document.getElementById('formError').classList.remove('show'));

render();
