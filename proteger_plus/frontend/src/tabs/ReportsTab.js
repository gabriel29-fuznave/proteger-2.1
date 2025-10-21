import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from 'chart.js';
import { Bar } from 'react-chartjs-2';
ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

export default function ReportsTab({ token }){
  const api = axios.create({ baseURL: process.env.REACT_APP_API_URL||'http://localhost:4000', headers: { Authorization: 'Bearer '+token }});
  const [cases, setCases] = useState([]);
  useEffect(()=>{ api.get('/api/cases').then(r=>setCases(r.data)); },[]);
  const byStatus = cases.reduce((acc,c)=>{ acc[c.status]= (acc[c.status]||0)+1; return acc; },{});
  const data = { labels: Object.keys(byStatus), datasets: [{ label: 'Casos', data: Object.values(byStatus) }] };
  return (
    <div>
      <h2>Gráficos / Ofícios</h2>
      <div style={{maxWidth:600}}>
        <Bar data={data} />
      </div>
      <p>Gerar ofício: clique em "PDF" na lista de casos (na aba Casos).</p>
    </div>
  );
}
