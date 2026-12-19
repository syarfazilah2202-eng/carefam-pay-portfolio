const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];
let blocked = 2;
let protectedTransactions = 28;
let walletFrozen = false;
let toastTimer;

function toast(message) {
  const el = $('#toast'); el.textContent = message; el.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), 2800);
}
function openModal(title, message, symbol = '✓', extra = '') {
  $('#modalTitle').textContent = title; $('#modalMessage').textContent = message;
  $('#modalSymbol').textContent = symbol; $('#modalExtra').innerHTML = extra;
  $('#modalBackdrop').classList.add('open'); $('#modalBackdrop').setAttribute('aria-hidden','false');
}
function closeModal() { $('#modalBackdrop').classList.remove('open'); $('#modalBackdrop').setAttribute('aria-hidden','true'); }
$('#modalClose').addEventListener('click', closeModal);
$('#modalConfirm').addEventListener('click', closeModal);
$('#modalBackdrop').addEventListener('click', e => { if (e.target === $('#modalBackdrop')) closeModal(); });

$('#dismissBanner').addEventListener('click', () => $('#alertBanner').remove());
$('#menuToggle').addEventListener('click', () => $('#sidebar').classList.toggle('open'));
$$('.nav-link').forEach(link => link.addEventListener('click', () => {
  $$('.nav-link').forEach(item => item.classList.remove('active'));
  link.classList.add('active'); $('#sidebar').classList.remove('open');
}));

$$('.role-btn').forEach(button => button.addEventListener('click', () => {
  $$('.role-btn').forEach(item => item.classList.remove('selected'));
  button.classList.add('selected');
  const member = button.dataset.role === 'member';
  document.body.classList.toggle('member-mode', member);
  toast(member ? 'Family member view selected (demo).' : 'Guardian Control Hub view selected.');
  if (member) openModal('Family member view', 'This simplified view is designed for senior and teen users. Guardian controls are hidden in this demo view.', '⌂');
}));

$('#limitSlider').addEventListener('input', e => { $('#limitValue').textContent = `RM ${Number(e.target.value).toLocaleString('en-MY')}`; });
$('#saveLimit').addEventListener('click', () => toast(`Daily spending limit saved: ${$('#limitValue').textContent}.`));

$('#runScan').addEventListener('click', () => {
  openModal('Security check complete', 'CareFam Pay has completed a simulated review of recent family wallet activity.', '✓', '<ul><li>Transaction behaviour: reviewed</li><li>Known scam patterns: checked (demo database)</li><li>Guardian notifications: enabled</li><li>Prototype risk engine: operational</li></ul>');
});
$('#reviewAlerts').addEventListener('click', () => {
  openModal('Security alerts', 'These sample alerts demonstrate how CareFam Pay can help a guardian respond to unusual activity.', '!', '<ul><li><b>High risk:</b> Late-night transfer to an unknown recipient — blocked in this demo.</li><li><b>Review:</b> First-time recipient on teen account — guardian review recommended.</li></ul>');
});
$('#freezeWallet').addEventListener('click', () => {
  walletFrozen = !walletFrozen;
  $('#freezeState').textContent = walletFrozen ? '✓' : '→';
  $('#freezeWallet b').textContent = walletFrozen ? 'Unfreeze parent wallet' : 'Freeze parent wallet';
  toast(walletFrozen ? 'Parent wallet frozen in prototype.' : 'Parent wallet unfrozen in prototype.');
});
$('#helpFamily').addEventListener('click', () => openModal('Family assistance', 'For this academic prototype, contact care@carefampay.demo for support enquiries.', '♡', '<p style="font-size:10px;color:#3268d8;margin-top:10px">care@carefampay.demo</p>'));
$('#manageFamily').addEventListener('click', () => openModal('Family accounts', 'Three demo accounts are linked to The Abdullah Family: Parent account, Nurul (Guardian), and Teen account.', '♧'));
$('#notificationBtn').addEventListener('click', () => $('#reviewAlerts').click());
$('#viewAll').addEventListener('click', e => { e.preventDefault(); openModal('Transaction history', 'The four transactions shown are sample records created for the CareFam Pay interface demonstration.', '↕'); });

$('#periodSelect').addEventListener('change', e => {
  const november = e.target.value === 'November';
  const values = november ? [58,42,68,52] : [48,76,57,67];
  const amounts = november ? ['RM 290','RM 210','RM 340','RM 260'] : ['RM 240','RM 380','RM 285','RM 335'];
  $$('#chartBars .bar').forEach((bar,i) => { bar.style.height = `${values[i]}%`; bar.title = amounts[i]; });
  $('#chartTotal').textContent = november ? 'RM 1,100.00' : 'RM 1,240.00';
  toast(`${e.target.value} spending summary loaded (sample data).`);
});

// Interactive risk-scoring demonstration. This is rule-based sample logic, not a live AI model.
const demoTransactions = [
  {amount:35, time:'2:30 PM', recipient:'Known grocery store', known:true},
  {amount:850, time:'11:48 PM', recipient:'Unknown overseas recipient', known:false},
  {amount:120, time:'4:15 PM', recipient:'New online seller', known:false}
];
function assessRisk(tx) {
  let score = 8;
  if (tx.amount >= 500) score += 45;
  else if (tx.amount >= 200) score += 20;
  if (!tx.known) score += 30;
  const hour = Number(tx.time.split(':')[0]);
  const lateNight = tx.time.includes('PM') && hour >= 10;
  if (lateNight) score += 25;
  return Math.min(score, 99);
}
const demoTrigger = document.createElement('button');
demoTrigger.className = 'outline-button'; demoTrigger.style.marginTop = '9px'; demoTrigger.style.width = '100%';
demoTrigger.textContent = 'Try a sample transaction';
demoTrigger.addEventListener('click', () => {
  const tx = demoTransactions[Math.floor(Math.random()*demoTransactions.length)];
  const score = assessRisk(tx); const highRisk = score >= 60;
  if (highRisk) blocked++;
  else protectedTransactions++;
  $('#blockedCount').textContent = blocked;
  $('#alertNumber').textContent = blocked;
  $('#protectedCount').textContent = protectedTransactions;
  openModal(highRisk ? 'Suspicious transaction intercepted' : 'Transaction looks safe', highRisk ? `A simulated risk score of ${score}/100 was detected for RM ${tx.amount}. The transfer is held for guardian review.` : `A simulated risk score of ${score}/100 was calculated for RM ${tx.amount}. No suspicious pattern was detected in this example.`, highRisk ? '!' : '✓', `<ul><li>Recipient: ${tx.recipient}</li><li>Time: ${tx.time}</li><li>Risk score: ${score}/100</li><li>Decision: ${highRisk ? 'Hold and notify guardian' : 'Allow (demo)'}</li></ul>`);
});
$('#protection .demo-note').before(demoTrigger);

// Keep all displayed amounts and account records clearly labelled as sample prototype data.
