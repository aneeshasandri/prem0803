// // import React, { useState, useEffect } from 'react';
// // import { Line } from 'react-chartjs-2';
// // import Chart from 'chart.js';

// // // import { get } from './rest'

// // const PaymentGraph = () => {
// //   const [paymentData, setPaymentData] = useState([]);

// //   useEffect(() => {
// //     const fetchData = async () => {
// //       try {
// //         const response = await fetch('YOUR_API_ENDPOINT');
// //         setPaymentData(response);
// //       } catch (error) {
// //         console.error('Error fetching payment data:', error);
// //       }
// //     };

// //     fetchData();
// //   }, []);

// //   const data = {
// //     labels: paymentData.map(entry => entry.label),
// //     datasets: [
// //       {
// //         label: 'Payments',
// //         data: paymentData.map(entry => entry.value),
// //         fill: false,
// //         borderColor: 'rgb(75, 192, 192)',
// //         tension: 0.1,
// //       },
// //     ],
// //   };

// //   const options = {
// //     scales: {
// //       y: {
// //         beginAtZero: true,
// //       },
// //     },
// //   };

// //   return <Line data={data} options={options} />;
// // };

// // export default PaymentGraph;
// import React from 'react';
// import { Line } from 'react-chartjs-2';


// const PaymentGraph = () => {
//   // Sample payment data
//   const samplePaymentData = [
//     { label: 'January', value: 1000 },
//     { label: 'February', value: 1500 },
//     { label: 'March', value: 1200 },
//     { label: 'April', value: 1800 },
//     { label: 'May', value: 2000 },
//     { label: 'June', value: 1700 },
//   ];

//   const data = {
//     labels: samplePaymentData.map(entry => entry.label),
//     datasets: [
//       {
//         label: 'Payments',
//         data: samplePaymentData.map(entry => entry.value),
//         fill: false,
//         borderColor: 'rgb(75, 192, 192)',
//         tension: 0.1,
//       },
//     ],
//   };

//   const options = {
//     scales: {
//       y: {
//         beginAtZero: true,
//       },
//     },
//   };

//   return <Line data={data} options={options} />;
// };

// export default PaymentGraph;
