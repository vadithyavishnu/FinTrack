import React from 'react';
import ReactApexChart from 'react-apexcharts';

const ExpenseChart = ({ data = [] }) => {
  const months = [...new Set(data.map(d => `${d.year}-${String(d.month).padStart(2,'0')}`))].sort();
  const expenseData = months.map(m => {
    const [year, month] = m.split('-');
    const found = data.find(d => d.year == year && d.month == month && d.type === 'expense');
    return parseFloat(found?.total || 0);
  });

  const options = {
    chart: { type: 'bar', background: 'transparent', toolbar: { show: false }, animations: { enabled: true, speed: 800 } },
    theme: { mode: 'dark' },
    colors: ['#FF4C4C'],
    dataLabels: { enabled: false },
    plotOptions: { bar: { borderRadius: 4, columnWidth: '55%' } },
    xaxis: {
      categories: months.map(m => { const [y, mo] = m.split('-'); const ms = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']; return `${ms[parseInt(mo)-1]}`; }),
      labels: { style: { colors: '#6B7280', fontSize: '11px', fontFamily: 'Fira Code' } },
      axisBorder: { show: false }, axisTicks: { show: false },
    },
    yaxis: { labels: { style: { colors: '#6B7280', fontSize: '11px', fontFamily: 'Fira Code' }, formatter: v => `₹${(v/1000).toFixed(0)}K` } },
    grid: { borderColor: '#1A2235', strokeDashArray: 4 },
    tooltip: { theme: 'dark', y: { formatter: v => `₹${v.toLocaleString('en-IN')}` } },
  };

  return (
    <ReactApexChart
      options={options}
      series={[{ name: 'Expense', data: expenseData }]}
      type="bar" height={220}
    />
  );
};

export default ExpenseChart;
