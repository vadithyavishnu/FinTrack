import React from 'react';
import ReactApexChart from 'react-apexcharts';

const ProfitLossChart = ({ data = [] }) => {
  const months = [...new Set(data.map(d => `${d.year}-${String(d.month).padStart(2,'0')}`))].sort();

  const incomeMap = {}, expenseMap = {};
  data.forEach(d => {
    const key = `${d.year}-${String(d.month).padStart(2,'0')}`;
    if (d.type === 'income') incomeMap[key] = parseFloat(d.total || 0);
    if (d.type === 'expense') expenseMap[key] = parseFloat(d.total || 0);
  });

  const profitData = months.map(m => (incomeMap[m] || 0) - (expenseMap[m] || 0));

  const options = {
    chart: { type: 'area', background: 'transparent', toolbar: { show: false }, animations: { enabled: true, speed: 800 } },
    theme: { mode: 'dark' },
    stroke: { curve: 'smooth', width: 2 },
    fill: {
      type: 'gradient',
      gradient: {
        type: 'vertical',
        colorStops: [
          [{ offset: 0, color: '#00C896', opacity: 0.4 }, { offset: 50, color: '#00C896', opacity: 0.1 }, { offset: 100, color: '#FF4C4C', opacity: 0.1 }]
        ]
      }
    },
    colors: [({ value }) => value >= 0 ? '#00C896' : '#FF4C4C'],
    dataLabels: { enabled: false },
    xaxis: {
      categories: months.map(m => { const [y, mo] = m.split('-'); const ms = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']; return `${ms[parseInt(mo)-1]} ${y.slice(2)}`; }),
      labels: { style: { colors: '#6B7280', fontSize: '11px', fontFamily: 'Fira Code' } },
      axisBorder: { show: false }, axisTicks: { show: false },
    },
    yaxis: { labels: { style: { colors: '#6B7280', fontSize: '11px', fontFamily: 'Fira Code' }, formatter: v => `₹${(v/1000).toFixed(0)}K` } },
    grid: { borderColor: '#1A2235', strokeDashArray: 4 },
    tooltip: {
      theme: 'dark',
      y: { formatter: v => { const sign = v >= 0 ? '+' : ''; return `${sign}₹${v.toLocaleString('en-IN')}`; } }
    },
    annotations: { yaxis: [{ y: 0, borderColor: '#374151', strokeDashArray: 0, borderWidth: 1 }] },
  };

  return (
    <ReactApexChart
      options={options}
      series={[{ name: 'Profit/Loss', data: profitData }]}
      type="area" height={220}
    />
  );
};

export default ProfitLossChart;
