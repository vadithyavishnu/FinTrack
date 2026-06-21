import React from 'react';
import ReactApexChart from 'react-apexcharts';

const CategoryDonut = ({ data = [] }) => {
  const labels = data.map(d => d.category || 'other');
  const values = data.map(d => parseFloat(d.total) || 0);

  if (values.every(v => v === 0)) {
    return <p className="text-gray-600 text-sm text-center py-8 font-mono">No expense data</p>;
  }

  const series = values;
  const options = {
    chart: { type: 'donut', background: 'transparent' },
    labels,
    colors: ['#00C896', '#FF4C4C', '#FFB800', '#7C3AED', '#3B82F6', '#F97316'],
    legend: {
      position: 'bottom',
      labels: { colors: '#9CA3AF' },
      fontFamily: 'DM Sans, sans-serif',
      fontSize: '12px',
    },
    dataLabels: { enabled: false },
    plotOptions: {
      pie: {
        donut: {
          size: '65%',
          labels: {
            show: true,
            total: { show: true, label: 'Total', color: '#E5E7EB', fontFamily: 'DM Sans' },
          },
        },
      },
    },
    responsive: [{ breakpoint: 480, options: { chart: { width: 300 }, legend: { position: 'bottom' } } }],
  };

  return <ReactApexChart options={options} series={series} type="donut" height={300} />;
};

export default CategoryDonut;
