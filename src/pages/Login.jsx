import React, { useState } from 'react';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../services/firebase';
import { useNavigate } from 'react-router-dom';
import apiService from '../services/ApiService';
import { toast } from 'react-toastify';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);

  const handleTogglePassword = () => setShowPassword((s) => !s);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const credential = await signInWithEmailAndPassword(auth, email, password);
      const user = credential.user;
      if (user) {
        const token = await user.getIdToken();
        apiService.setToken(token);
      }
      navigate('/dashboard');
    } catch (err) {
      console.error('Login error:', err);
      toast.error('Error: No se pudo iniciar sesión. Verifique sus credenciales.');
    }
  };

  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center bg-dark text-light">
      <div className="container-fluid mt-5">
        <div className="row justify-content-center">
          <div className="col-11 col-sm-9 col-md-6 col-lg-4">
            <div className="card bg-dark text-light shadow-lg rounded-3">
              <div className="card-body">
                <h3 className="card-title mb-4">Iniciar Sesión</h3>
                <form onSubmit={handleSubmit} noValidate>
                  <div className="mb-3">
                    <label className="form-label">Correo electrónico</label>
                    <input
                      type="email"
                      className="form-control bg-dark text-light border-secondary"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      placeholder="usuario@ejemplo.com"
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label">Contraseña</label>
                    <div className="input-group">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        className="form-control bg-dark text-light border-secondary"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        aria-label="Contraseña"
                      />
                      <button type="button" className="btn btn-outline-secondary" onClick={handleTogglePassword} aria-label="Alternar visibilidad contraseña">
                        {showPassword ? 'Ocultar' : 'Mostrar'}
                      </button>
                    </div>
                  </div>

                  <div className="d-grid">
                    <button type="submit" className="btn btn-primary">Ingresar</button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
