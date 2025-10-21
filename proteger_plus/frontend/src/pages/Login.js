import React from 'react';
import axios from 'axios';
import { Formik, Form, Field } from 'formik';

export default function Login({ onLogin }){
  return (
    <div style={{maxWidth:420, margin:'40px auto'}}>
      <h2>Login EPAZ</h2>
      <Formik initialValues={{email:'admin@gk.com', password:'admin123'}} onSubmit={async (values, {setSubmitting, setErrors})=>{
        try{
          const r = await axios.post((process.env.REACT_APP_API_URL||'http://localhost:4000')+'/api/auth/login', values);
          onLogin(r.data.token);
        }catch(e){ setErrors({general:'Credenciais inválidas'}); }
        setSubmitting(false);
      }}>
        {({isSubmitting, errors})=> (
          <Form>
            <div><label>Email</label><Field name="email"/></div>
            <div><label>Senha</label><Field type="password" name="password"/></div>
            {errors.general && <div style={{color:'red'}}>{errors.general}</div>}
            <button type="submit" disabled={isSubmitting}>Entrar</button>
          </Form>
        )}
      </Formik>
    </div>
  );
}
