import React, { useState } from 'react';
import CasesTab from '../tabs/CasesTab';
import StudentsTab from '../tabs/StudentsTab';
import ReportsTab from '../tabs/ReportsTab';

export default function Dashboard({ token }){
  const [tab, setTab] = useState('cases');
  return (
    <div style={{padding:20}}>
      <h1>GK EPaz - Painel</h1>
      <div style={{marginBottom:10}}>
        <button onClick={()=>setTab('cases')}>Casos</button>
        <button onClick={()=>setTab('students')}>Alunos</button>
        <button onClick={()=>setTab('reports')}>Gráficos / Ofícios</button>
      </div>
      <div>
        {tab==='cases' && <CasesTab token={token} />}
        {tab==='students' && <StudentsTab token={token} />}
        {tab==='reports' && <ReportsTab token={token} />}
      </div>
    </div>
  );
}
