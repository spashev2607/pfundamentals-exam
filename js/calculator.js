// Pure calculation logic, independent of the DOM.
const Calculator = (() => {
  const MAX_MONTHS = 120;

  // Rounds up, ignoring floating point noise such as 25.000000000000004.
  const roundUp = (value) => Math.ceil(value - 1e-9);

  function funnel(revenue, orderValue, leadRate, prospectRate) {
    const valid = revenue > 0 && orderValue > 0 && leadRate > 0 && prospectRate > 0;
    if (!valid) {
      return { customers: 0, leads: 0, prospects: 0 };
    }

    // Formula 01: customers = revenue / average order value
    const customers = roundUp(revenue / orderValue);
    // Formula 02: leads = customers * 100 / lead response rate
    const leads = roundUp((customers * 100) / leadRate);
    // Formula 03: prospects = leads * 100 / prospect response rate
    const prospects = roundUp((leads * 100) / prospectRate);

    return { customers, leads, prospects };
  }

  // Number of started months between two "yyyy-mm-dd" dates.
  function campaignMonths(start, end) {
    if (!start || !end) {
      return 1;
    }
    const [y1, m1, d1] = start.split('-').map(Number);
    const [y2, m2, d2] = end.split('-').map(Number);
    const months = (y2 - y1) * 12 + (m2 - m1) + (d2 > d1 ? 1 : 0);
    return Math.min(MAX_MONTHS, Math.max(1, months));
  }

  // Cumulative totals reached by the end of each month.
  function monthly(totals, months) {
    return Array.from({ length: months }, (_, index) => {
      const share = (index + 1) / months;
      return {
        month: index + 1,
        prospects: totals.prospects * share,
        leads: totals.leads * share,
        customers: totals.customers * share,
      };
    });
  }

  const percent = (part, whole) => (whole > 0 ? Math.round((part / whole) * 100) : 0);

  return { roundUp, funnel, campaignMonths, monthly, percent };
})();
