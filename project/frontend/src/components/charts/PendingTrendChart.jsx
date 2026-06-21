import React from 'react';
import ReactApexChart from 'react-apexcharts';

const PendingTrendChart = ({ data = [] }) => {
  const names = data.map(d => d['payer.fullName'] || d['payer.username'] || `User #${d.userId}`);
  const amounts = data.map(d => parseFloat(d.total) || 0);

  if (amounts.every(v => v === 0)) {
    return <p className="text-gray-600 text-sm text-center py-8 font-mono">No pending payments</p>;
  }

  const series = [{ name: 'Pending Amount', data: amounts }];
  const options = {
    chart: { type: 'bar', background: 'transparent' },
    colors: ['#FF4C4C'],
    xaxis: {
      categories: names,
      labels: { style: { colors: '#9CA3AF', fontSize: '11px' } },
    },
    yaxis: { labels: { style: { colors: '#9CA3AF' }, formatter: v => `₹${v.toLocaleString()}` } },
    legend: { show: false },
    grid: { borderColor: 'rgba(255,255,255,0.05)' },
    tooltip: { theme: 'dark' },
    plotOptions: { bar: { borderRadius: 4, columnWidth: '50%' } },
  };

  return <ReactApexChart options={options} series={series} type="bar" height={300} />;
};

export default PendingTrendChart;
