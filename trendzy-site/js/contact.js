/* contact.js - booking form with live validation, character counter and confirmation summary (DOM manipulation). */
(function () {
  const form = document.getElementById('bookForm');
  const f = id => document.getElementById(id);

  // Today's date is the minimum for the session date
  const today = new Date().toISOString().slice(0, 10);
  f('date').min = today;

  // Each rule returns an error message, or '' when the value is fine
  const RULES = {
    fullname: v => !v.trim() ? 'Please enter your name.' : !/^[A-Za-z][A-Za-z .'-]{2,}$/.test(v.trim()) ? 'Use letters only, at least 3 characters.' : '',
    email: v => !v.trim() ? 'Please enter your email.' : !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? 'Enter a valid email like name@example.com.' : '',
    phone: v => !v.trim() ? 'Please enter your phone number.' : !/^[6-9]\d{9}$/.test(v.trim()) ? 'Enter a 10-digit Indian mobile number starting with 6-9.' : '',
    session: v => !v ? 'Choose a session type.' : '',
    date: v => !v ? 'Pick a date.' : v < today ? 'The date cannot be in the past.' : '',
    message: v => v.trim().length < 10 ? 'Tell us a little more (at least 10 characters).' : v.length > 200 ? 'Keep it under 200 characters.' : ''
  };

  function check(id) {
    const el = f(id), msg = RULES[id](el.value);
    f(id + 'Err').textContent = msg;
    el.classList.toggle('invalid', !!msg);
    el.classList.toggle('valid', !msg);
    el.setAttribute('aria-invalid', !!msg);
    return !msg;
  }
  Object.keys(RULES).forEach(id => {
    f(id).addEventListener('blur', () => check(id));
    f(id).addEventListener('input', () => { if (f(id).classList.contains('invalid')) check(id); });
  });

  // Character counter
  const counter = f('counter');
  f('message').addEventListener('input', e => {
    const n = e.target.value.length;
    counter.textContent = n + ' / 200';
    counter.style.color = n > 200 ? 'var(--bad)' : '';
  });

  // Budget slider output
  const budget = f('budget');
  const showBudget = () => { f('budgetOut').textContent = Trendzy.money(Number(budget.value)); };
  budget.addEventListener('input', showBudget); showBudget();

  // Submit: validate everything, then build a summary in the DOM
  form.addEventListener('submit', e => {
    e.preventDefault();
    let ok = true;
    Object.keys(RULES).forEach(id => { if (!check(id)) ok = false; });

    const style = form.querySelector('input[name="style"]:checked');
    f('styleErr').textContent = style ? '' : 'Choose a style direction.';
    if (!style) ok = false;

    f('termsErr').textContent = f('terms').checked ? '' : 'Please accept to continue.';
    if (!f('terms').checked) ok = false;

    const box = f('summary');
    if (!ok) {
      box.hidden = true;
      const firstBad = form.querySelector('.invalid');
      if (firstBad) firstBad.focus();
      return;
    }
    const rows = [
      ['Name', f('fullname').value.trim()], ['Email', f('email').value.trim()], ['Phone', f('phone').value.trim()],
      ['Session', f('session').value], ['Style', style.value], ['Date', f('date').value],
      ['Budget', Trendzy.money(Number(budget.value))], ['Notes', f('message').value.trim()]
    ];
    box.innerHTML = '<h3>Booking request received</h3><p class="muted">This is a demo form, so nothing is sent. Here is what you entered.</p><dl>' +
      rows.map(r => '<dt>' + r[0] + '</dt><dd></dd>').join('') + '</dl>';
    box.querySelectorAll('dd').forEach((dd, i) => { dd.textContent = rows[i][1]; }); // textContent keeps user input safe
    box.hidden = false;
    box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });

  form.addEventListener('reset', () => {
    form.querySelectorAll('.invalid, .valid').forEach(el => el.classList.remove('invalid', 'valid'));
    form.querySelectorAll('.error').forEach(el => { el.textContent = ''; });
    f('summary').hidden = true; counter.textContent = '0 / 200';
    setTimeout(showBudget, 0);
  });
})();
