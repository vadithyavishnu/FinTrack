const calculateFinance = require('../utils/calculateFinance');

describe('Finance Integration Logic', () => {
  test('POST /payments -> finance recalculation', () => {
    const viewer = {
      monthlyRent: 15000,
      currentBill: 3000,
      maintenance: 1000,
    };

    const payments = [
      { amount: 15000, type: 'rent', status: 'paid' },
      { amount: 3000, type: 'bill', status: 'paid' },
    ];

    const result = calculateFinance(viewer, payments);
    expect(result.totalDue).toBe(19000);
    expect(result.totalCollected).toBe(18000);
    expect(result.pending).toBe(1000);
    expect(result.maintenanceLeft).toBe(1000);
  });

  test('multiple payments same type', () => {
    const viewer = {
      monthlyRent: 10000,
      currentBill: 0,
      maintenance: 0,
    };

    const payments = [
      { amount: 4000, type: 'rent', status: 'paid' },
      { amount: 4000, type: 'rent', status: 'paid' },
      { amount: 2000, type: 'rent', status: 'partial' },
    ];

    const result = calculateFinance(viewer, payments);
    expect(result.totalCollected).toBe(10000);
    expect(result.pending).toBe(0);
    expect(result.rentLeft).toBe(0);
  });
});
