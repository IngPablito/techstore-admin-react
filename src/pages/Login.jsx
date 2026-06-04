import { useState } from 'react';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../services/firebase';
import { useNavigate } from 'react-router-dom';
import apiService from '../services/ApiService';
import { toast } from 'react-toastify';
import { FiMail, FiLock, FiEye, FiEyeOff, FiShoppingCart } from 'react-icons/fi';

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
      toast.error('Error técnico: No se pudo iniciar sesión. Verifique sus credenciales.');
    }
  };

  return (
    <div className="min-vh-100 bg-dark text-white-50 d-flex align-items-center justify-content-center">
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-md-6 col-lg-5">
            <div className="card bg-dark text-white border-secondary shadow-lg rounded-3">
              <div className="card-body p-5">
                {/* Logo */}
                <div className="text-center mb-4">
                  <div className="login-logo-icon">
                    <FiShoppingCart size={48} color="#5865f2" />
                  </div>
                  <h2 className="mt-3 fw-bold text-white">TechStore 360</h2>
                  <p className="text-secondary fs-6">Panel Administrativo</p>
                </div>

                <hr className="border-secondary my-4" />

                <form onSubmit={handleSubmit} noValidate>
                  {/* Email Input */}
                  <div className="mb-4">
                    <label className="form-label text-secondary fw-500 mb-2">Correo Electrónico</label>
                    <div className="input-group">
                      <span className="input-group-text bg-dark border-secondary text-white">
                        <FiMail size={20} />
                      </span>
                      <input
                        type="email"
                        className="form-control bg-dark text-white border-secondary"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        placeholder="usuario@ejemplo.com"
                        aria-label="Correo electrónico"
                      />
                    </div>
                  </div>

                  {/* Password Input */}
                  <div className="mb-4">
                    <label className="form-label text-secondary fw-500 mb-2">Contraseña</label>
                    <div className="input-group">
                      <span className="input-group-text bg-dark border-secondary text-white">
                        <FiLock size={20} />
                      </span>
                      <input
                        type={showPassword ? 'text' : 'password'}
                        className="form-control bg-dark text-white border-secondary"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        placeholder="Ingrese su contraseña"
                        aria-label="Contraseña"
                      />
                      <button
                        type="button"
                        className="btn btn-outline-secondary border-secondary"
                        onClick={handleTogglePassword}
                        aria-label="Alternar visibilidad contraseña"
                      >
                        {showPassword ? <FiEyeOff size={20} /> : <FiEye size={20} />}
                      </button>
                    </div>
                  </div>

                  {/* Submit Button */}
                  <div className="d-grid gap-2 mt-5">
                    <button type="submit" className="btn btn-primary btn-lg fw-bold rounded-2">
                      Ingresar
                    </button>
                  </div>
                </form>

                <hr className="border-secondary my-4" />

                <p className="text-center text-secondary small">
                  © 2026 TechStore 360. Todos los derechos reservados.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}