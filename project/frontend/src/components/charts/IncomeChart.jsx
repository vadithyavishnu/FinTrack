import React from 'react';
import ReactApexChart from 'react-apexcharts';

const IncomeChart = ({ data = [] }) => {
  const months = [...new Set(data.map(d => `${d.year}-${String(d.month).padStart(2,'0')}`))].sort();
  const incomeData = months.map(m => {
    const [year, month] = m.split('-');
    const found = data.find(d => d.year == year && d.month == month && d.type === 'income');
    return parseFloat(found?.total || 0);
  });

  const options = {
    chart: { type: 'area', background: 'transparent', toolbar: { show: false }, animations: { enabled: true, speed: 800 } },
    theme: { mode: 'dark' },
    stroke: { curve: 'smooth', width: 2 },
    fill: { type: 'gradient', gradient: { shadeIntensity: 1, opacityFrom: 0.4, opacityTo: 0.05, stops: [0, 100] } },
    colors: ['#00C896'],
    dataLabels: { enabled: false },
    xaxis: {
      categories: months.map(m => { const [y, mo] = m.split('-'); const months2 = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']; return `${months2[parseInt(mo)-1]} ${y}`; }),
      labels: { style: { colors: '#6B7280', fontSize: '11px', fontFamily: 'Fira Code' } },
      axisBorder: { show: false }, axisTicks: { show: false },
    },
    yaxis: {
      labels: { style: { colors: '#6B7280', fontSize: '11px', fontFamily: 'Fira Code' }, formatter: v => `₹${(v/1000).toFixed(0)}K` },
    },
    grid: { borderColor: '#1A2235', strokeDashArray: 4 },
    tooltip: { theme: 'dark', y: { formatter: v => `₹${v.toLocaleString('en-IN')}` } },
  };

  return (
    <ReactApexChart
      options={options}
      series={[{ name: 'Income', data: incomeData }]}
      type="area" height={220}
    />
  );
};

export default IncomeChart;
