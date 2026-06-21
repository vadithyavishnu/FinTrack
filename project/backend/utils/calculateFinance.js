const calculateFinance = (viewer, payments) => {
  const total = viewer.monthlyRent + viewer.currentBill + viewer.maintenance;
  const collected = payments
    .filter(p => p.status === 'paid')
    .reduce((sum, p) => sum + parseFloat(p.amount), 0);
  const partial = payments
    .filter(p => p.status === 'partial')
    .reduce((sum, p) => sum + parseFloat(p.amount), 0);
  const totalCollected = collected + partial;
  const pending = Math.max(0, total - totalCollected);

  return {
    monthlyRent: viewer.monthlyRent,
    currentBill: viewer.currentBill,
    maintenance: viewer.maintenance,
    totalDue: total,
    totalCollected,
    pending,
    rentLeft: Math.max(0, viewer.monthlyRent - payments.filter(p => p.type === 'rent' && (p.status === 'paid' || p.status === 'partial')).reduce((s, p) => s + parseFloat(p.amount), 0)),
    billLeft: Math.max(0, viewer.currentBill - payments.filter(p => p.type === 'bill' && (p.status === 'paid' || p.status === 'partial')).reduce((s, p) => s + parseFloat(p.amount), 0)),
    maintenanceLeft: Math.max(0, viewer.maintenance - payments.filter(p => p.type === 'maintenance' && (p.status === 'paid' || p.status === 'partial')).reduce((s, p) => s + parseFloat(p.amount), 0)),
  };
};

module.exports = calculateFinance;
