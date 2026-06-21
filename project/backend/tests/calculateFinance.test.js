const calculateFinance = require('../utils/calculateFinance');

describe('calculateFinance', () => {
  const createViewer = (overrides = {}) => ({
    monthlyRent: 10000,
    currentBill: 2000,
    maintenance: 500,
    ...overrides,
  });

  const createPayment = (overrides = {}) => ({
    amount: 0,
    type: 'rent',
    status: 'paid',
    ...overrides,
  });

  test('zero payments - full amount pending', () => {
    const viewer = createViewer();
    const result = calculateFinance(viewer, []);
    expect(result.totalDue).toBe(12500);
    expect(result.totalCollected).toBe(0);
    expect(result.pending).toBe(12500);
    expect(result.rentLeft).toBe(10000);
    expect(result.billLeft).toBe(2000);
    expect(result.maintenanceLeft).toBe(500);
  });

  test('all paid - nothing pending', () => {
    const viewer = createViewer();
    const payments = [
      createPayment({ amount: 10000, type: 'rent', status: 'paid' }),
      createPayment({ amount: 2000, type: 'bill', status: 'paid' }),
      createPayment({ amount: 500, type: 'maintenance', status: 'paid' }),
    ];
    const result = calculateFinance(viewer, payments);
    expect(result.totalDue).toBe(12500);
    expect(result.totalCollected).toBe(12500);
    expect(result.pending).toBe(0);
    expect(result.rentLeft).toBe(0);
    expect(result.billLeft).toBe(0);
    expect(result.maintenanceLeft).toBe(0);
  });

  test('partial rent only', () => {
    const viewer = createViewer();
    const payments = [
      createPayment({ amount: 5000, type: 'rent', status: 'partial' }),
    ];
    const result = calculateFinance(viewer, payments);
    expect(result.totalCollected).toBe(5000);
    expect(result.pending).toBe(7500);
    expect(result.rentLeft).toBe(5000);
    expect(result.billLeft).toBe(2000);
    expect(result.maintenanceLeft).toBe(500);
  });

  test('mixed payment types', () => {
    const viewer = createViewer();
    const payments = [
      createPayment({ amount: 10000, type: 'rent', status: 'paid' }),
      createPayment({ amount: 1000, type: 'bill', status: 'partial' }),
      createPayment({ amount: 300, type: 'maintenance', status: 'paid' }),
      createPayment({ amount: 200, type: 'other', status: 'paid' }),
    ];
    const result = calculateFinance(viewer, payments);
    expect(result.totalCollected).toBe(11500);
    expect(result.pending).toBe(1000);
    expect(result.rentLeft).toBe(0);
    expect(result.billLeft).toBe(1000);
    expect(result.maintenanceLeft).toBe(200);
  });

  test('overpayment edge case - pending should be 0', () => {
    const viewer = createViewer();
    const payments = [
      createPayment({ amount: 15000, type: 'rent', status: 'paid' }),
      createPayment({ amount: 2000, type: 'bill', status: 'paid' }),
    ];
    const result = calculateFinance(viewer, payments);
    expect(result.pending).toBe(0);
    expect(result.rentLeft).toBe(0);
    expect(result.billLeft).toBe(0);
  });

  test('pending status payments do not count toward collected', () => {
    const viewer = createViewer();
    const payments = [
      createPayment({ amount: 10000, type: 'rent', status: 'pending' }),
    ];
    const result = calculateFinance(viewer, payments);
    expect(result.totalCollected).toBe(0);
    expect(result.pending).toBe(12500);
  });

  test('viewer with zero dues', () => {
    const viewer = createViewer({ monthlyRent: 0, currentBill: 0, maintenance: 0 });
    const result = calculateFinance(viewer, []);
    expect(result.totalDue).toBe(0);
    expect(result.pending).toBe(0);
  });
});
