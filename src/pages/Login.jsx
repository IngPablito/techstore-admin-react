import React, { useState } from 'react';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../services/firebase';
import { useNavigate } from 'react-router-dom';

export default function Login() {
  // Estas variables guardan lo que el usuario escribe en las cajas de texto
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  
  // Esta herramienta nos permite "navegar" o saltar a otra pantalla
  const navigate = useNavigate();

  // Esta función se dispara cuando le damos clic al botón "Ingresar"
  const manejarIngreso = async (e) => {
    e.preventDefault(); // Evita que la página se recargue en blanco
    setError('');
    
    try {
      // Le pedimos a Firebase que verifique el correo y contraseña
      await signInWithEmailAndPassword(auth, email, password);
      // Si todo sale bien, saltamos mágicamente al Dashboard
      navigate('/dashboard');
    } catch (err) {
      // Si la contraseña está mal, mostramos un error
      setError('Error al iniciar sesión. Verifica tus datos.');
    }
  };

  return (
    <div style={{ padding: '20px' }}>
      <h2>Iniciar Sesión - TechStore 360</h2>
      <form onSubmit={manejarIngreso}>
        <div style={{ marginBottom: '10px' }}>
          <label>Correo Electrónico: </label>
          <input 
            type="email" 
            value={email} 
            onChange={(e) => setEmail(e.target.value)} 
            required 
          />
        </div>
        <div style={{ marginBottom: '10px' }}>
          <label>Contraseña: </label>
          <input 
            type="password" 
            value={password} 
            onChange={(e) => setPassword(e.target.value)} 
            required 
          />
        </div>
        <button type="submit">Ingresar</button>
      </form>
      {/* Si hay un error, lo pintamos de color rojo */}
      {error && <p style={{ color: 'red' }}>{error}</p>}
    </div>
  );
}