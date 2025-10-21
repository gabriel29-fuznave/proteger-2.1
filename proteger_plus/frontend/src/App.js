import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';

export default function App(){
  const [token, setToken] = useState(localStorage.getItem('token'));
  useEffect(()=>{ if(token) localStorage.setItem('token', token); else localStorage.removeItem('token'); },[token]);

  if(!token) return <BrowserRouter><Routes><Route path="/*" element={<Login onLogin={t=>setToken(t)} />}/></Routes></BrowserRouter>;

  return (
    <BrowserRouter>
      <nav style={{padding:10, borderBottom:'1px solid #ddd'}}>
        <Link to="/">Dashboard</Link> {' | '}
        <a href="#" onClick={()=>{setToken(null)}}>Sair</a>
      </nav>
      <Routes>
        <Route path="/" element={<Dashboard token={token} />} />
      </Routes>
    </BrowserRouter>
  );
}
