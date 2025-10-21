import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Formik, Form, Field } from 'formik';

export default function CasesTab({ token }){
  const api = axios.create({ baseURL: process.env.REACT_APP_API_URL||'http://localhost:4000', headers: { Authorization: 'Bearer '+token }});
  const [cases, setCases] = useState([]);
  const [students, setStudents] = useState([]);
  const load = async ()=>{ const r = await api.get('/api/cases'); setCases(r.data); const s = await api.get('/api/students'); setStudents(s.data); };
  useEffect(()=>{ load(); },[]);
  return (
    <div>
      <h2>Casos</h2>
      <div style={{display:'flex', gap:20}}>
        <div style={{flex:1}}>
          <h3>Novo Caso</h3>
          <Formik initialValues={{student_id:'', reporter:'', description:'', confidentiality:true}} onSubmit={async (v,{resetForm})=>{ await api.post('/api/cases', v); resetForm(); load(); }}>
            <Form>
              <div><label>Aluno (opcional)</label>
                <Field as="select" name="student_id">
                  <option value="">--nenhum--</option>
                  {students.map(s=> <option key={s.id} value={s.id}>{s.name}</option>)}
                </Field>
              </div>
              <div><label>Repórter</label><Field name="reporter"/></div>
              <div><label>Descrição</label><Field as="textarea" name="description"/></div>
              <div><label>Confidencial?</label><Field type="checkbox" name="confidentiality"/></div>
              <button type="submit">Registrar Caso</button>
            </Form>
          </Formik>
        </div>
        <div style={{flex:2}}>
          <h3>Lista de Casos</h3>
          <table border="1" cellPadding="6">
            <thead><tr><th>ID</th><th>Aluno</th><th>Repórter</th><th>Data</th><th>Ações</th></tr></thead>
            <tbody>
              {cases.map(c=> <tr key={c.id}><td>{c.id.slice(0,8)}</td><td>{c.student_name}</td><td>{c.reporter}</td><td>{new Date(c.date_reported).toLocaleDateString()}</td><td><a href={(process.env.REACT_APP_API_URL||'http://localhost:4000')+`/api/cases/${c.id}/report`} target="_blank" rel="noreferrer">PDF</a></td></tr>)}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
