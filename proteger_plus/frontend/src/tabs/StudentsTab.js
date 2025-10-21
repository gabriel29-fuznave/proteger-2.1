import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Formik, Form, Field } from 'formik';

export default function StudentsTab({ token }){
  const api = axios.create({ baseURL: process.env.REACT_APP_API_URL||'http://localhost:4000', headers: { Authorization: 'Bearer '+token }});
  const [students, setStudents] = useState([]);
  const load = async ()=>{ const r = await api.get('/api/students'); setStudents(r.data); };
  useEffect(()=>{ load(); },[]);
  return (
    <div>
      <h2>Alunos</h2>
      <div style={{display:'flex',gap:20}}>
        <div style={{flex:1}}>
          <h3>Cadastrar</h3>
          <Formik initialValues={{name:'', birthdate:'', school:''}} onSubmit={async (v,{resetForm})=>{ await api.post('/api/students', v); resetForm(); load(); }}>
            <Form>
              <div><label>Nome</label><Field name="name"/></div>
              <div><label>Data Nasc</label><Field name="birthdate" type="date"/></div>
              <div><label>Escola</label><Field name="school"/></div>
              <button type="submit">Salvar</button>
            </Form>
          </Formik>
        </div>
        <div style={{flex:2}}>
          <h3>Lista</h3>
          <table border="1" cellPadding="6">
            <thead><tr><th>Nome</th><th>Data Nasc</th><th>Escola</th></tr></thead>
            <tbody>
              {students.map(s=> <tr key={s.id}><td>{s.name}</td><td>{s.birthdate}</td><td>{s.school}</td></tr>)}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
