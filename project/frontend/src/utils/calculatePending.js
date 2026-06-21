export const calculatePending = (finance) => {
  if (!finance) return { percent: 0, status: 'clear' };
  const { totalDue, pending } = finance;
  const percent = totalDue > 0 ? Math.round((pending / totalDue) * 100) : 0;
  let status = 'clear';
  if (percent > 0 && percent <= 30) status = 'low';
  else if (percent > 30 && percent <= 70) status = 'medium';
  else if (percent > 70) status = 'high';
  return { percent, status };
};

export const getPendingColor = (status) => {
  const colors = { clear: '#00C896', low: '#F59E0B', medium: '#F97316', high: '#FF4C4C' };
  return colors[status] || '#00C896';
};
