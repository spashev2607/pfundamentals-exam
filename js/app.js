(() => {
  const SYMBOLS = { USD: '$', EUR: '€', GBP: '£' };
  const byId = (id) => document.getElementById(id);
  const inputs = Object.fromEntries(
    ['language', 'currency', 'start', 'end', 'revenue', 'order', 'leadRate', 'prospectRate']
      .map((id) => [id, byId(id)]),
  );

  function formatDate(value, t) {
    if (!value) {
      return '';
    }
    const [year, month, day] = value.split('-');
    return `${day}-${t.monthNames[Number(month) - 1]}-${year}`;
  }

  function updateStat(id, value, percentage) {
    const card = byId(id);
    const output = card.querySelector('.stat__value');
    output.textContent = value.toLocaleString('en-US');
    output.classList.toggle('stat__value--long', output.textContent.length > 10);
    card.querySelector('.stat__percent').textContent = `${percentage}%`;
    card.querySelector('.stat__bar span').style.width = `${percentage}%`;
  }

  function updateSlider(input) {
    // A rate of 0% would require an infinite number of contacts.
    if (Number(input.value) < 1) {
      input.value = 1;
    }
    const rate = input.closest('.rate');
    rate.style.setProperty('--value', `${input.value}%`);
    rate.querySelector('output').textContent = `${Number(input.value).toFixed(2)}%`;
  }

  function render() {
    const language = inputs.language.value;
    const t = TRANSLATIONS[language];

    document.documentElement.lang = language;
    document.querySelectorAll('[data-i18n]').forEach((element) => {
      element.textContent = t[element.dataset.i18n];
    });
    byId('flag').src = `img/flag-${language === 'bg' ? 'bg' : 'us'}.svg`;
    document.querySelectorAll('.control__symbol').forEach((element) => {
      element.textContent = SYMBOLS[inputs.currency.value];
    });
    for (const input of [inputs.start, inputs.end]) {
      input.nextElementSibling.textContent = formatDate(input.value, t);
    }
    inputs.end.setAttribute('aria-invalid', Boolean(inputs.end.value && inputs.end.value < inputs.start.value));

    updateSlider(inputs.leadRate);
    updateSlider(inputs.prospectRate);

    const totals = Calculator.funnel(
      Number(inputs.revenue.value),
      Number(inputs.order.value),
      Number(inputs.leadRate.value),
      Number(inputs.prospectRate.value),
    );

    for (const id of ['prospects', 'leads', 'customers']) {
      updateStat(id, totals[id], Calculator.percent(totals[id], totals.prospects));
    }

    const months = Calculator.campaignMonths(inputs.start.value, inputs.end.value);
    FunnelChart.render(Calculator.monthly(totals, months), t);
  }

  for (const input of Object.values(inputs)) {
    input.addEventListener('input', render);
  }

  // Clicking anywhere on a date field opens the native picker.
  for (const input of [inputs.start, inputs.end]) {
    input.addEventListener('click', () => {
      try {
        input.showPicker();
      } catch {
        // Unsupported browser: the field can still be typed into.
      }
    });
  }

  byId('settings').addEventListener('submit', (event) => event.preventDefault());

  render();
})();
