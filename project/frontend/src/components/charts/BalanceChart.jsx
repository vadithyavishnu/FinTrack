import React from 'react';
import ReactApexChart from 'react-apexcharts';

const BalanceChart = ({ data = [] }) => {
  const months = [...new Set(data.map(d => `${d.year}-${String(d.month).padStart(2,'0')}`))].sort();

  const incomeMap = {}, expenseMap = {};
  data.forEach(d => {
    const key = `${d.year}-${String(d.month).padStart(2,'0')}`;
    if (d.type === 'income') incomeMap[key] = parseFloat(d.total || 0);
    if (d.type === 'expense') expenseMap[key] = parseFloat(d.total || 0);
  });

  const incomeData = months.map(m => incomeMap[m] || 0);
  const expenseData = months.map(m => expenseMap[m] || 0);

  const options = {
    chart: { type: 'line', background: 'transparent', toolbar: { show: false }, animations: { enabled: true, speed: 800 } },
    theme: { mode: 'dark' },
    stroke: { curve: 'smooth', width: [2, 2] },
    colors: ['#00C896', '#FF4C4C'],
    dataLabels: { enabled: false },
    xaxis: {
      categories: months.map(m => { const [y, mo] = m.split('-'); const ms = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']; return `${ms[parseInt(mo)-1]} ${y.slice(2)}`; }),
      labels: { style: { colors: '#6B7280', fontSize: '11px', fontFamily: 'Fira Code' } },
      axisBorder: { show: false }, axisTicks: { show: false },
    },
    yaxis: { labels: { style: { colors: '#6B7280', fontSize: '11px', fontFamily: 'Fira Code' }, formatter: v => `₹${(v/1000).toFixed(0)}K` } },
    legend: { labels: { colors: ['#9CA3AF'] }, fontFamily: 'Fira Code', fontSize: '12px' },
    grid: { borderColor: '#1A2235', strokeDashArray: 4 },
    tooltip: { theme: 'dark', y: { formatter: v => `₹${v.toLocaleString('en-IN')}` } },
  };

  return (
    <ReactApexChart
      options={options}
      series={[{ name: 'Income', data: incomeData }, { name: 'Expense', data: expenseData }]}
      type="line" height={220}
    />
  );
};

export default BalanceChart;
