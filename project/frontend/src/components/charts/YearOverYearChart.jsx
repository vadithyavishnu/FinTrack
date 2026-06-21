import React from 'react';
import ReactApexChart from 'react-apexcharts';

const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

const YearOverYearChart = ({ data = [], currentYear, lastYear }) => {
  if (!currentYear) {
    const now = new Date();
    currentYear = now.getFullYear();
    lastYear = currentYear - 1;
  }

  const thisYear = Array(12).fill(0);
  const prevYear = Array(12).fill(0);

  data.forEach(d => {
    const idx = parseInt(d.month) - 1;
    if (parseInt(d.year) === currentYear && d.type === 'income') {
      thisYear[idx] += parseFloat(d.total);
    } else if (parseInt(d.year) === lastYear && d.type === 'income') {
      prevYear[idx] += parseFloat(d.total);
    }
  });

  if (thisYear.every(v => v === 0) && prevYear.every(v => v === 0)) {
    return <p className="text-gray-600 text-sm text-center py-8 font-mono">No year-over-year data</p>;
  }

  const series = [
    { name: `${currentYear}`, data: thisYear },
    { name: `${lastYear}`, data: prevYear },
  ];

  const options = {
    chart: { type: 'bar', background: 'transparent', stacked: false },
    colors: ['#00C896', '#3B82F6'],
    xaxis: { categories: months, labels: { style: { colors: '#9CA3AF', fontSize: '11px' } } },
    yaxis: { labels: { style: { colors: '#9CA3AF' } } },
    legend: { position: 'top', labels: { colors: '#E5E7EB' }, fontFamily: 'DM Sans, sans-serif', fontSize: '12px' },
    grid: { borderColor: 'rgba(255,255,255,0.05)' },
    tooltip: { theme: 'dark' },
    plotOptions: { bar: { borderRadius: 4, columnWidth: '60%' } },
  };

  return <ReactApexChart options={options} series={series} type="bar" height={300} />;
};

export default YearOverYearChart;
