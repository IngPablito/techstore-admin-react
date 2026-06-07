import { useState, useEffect } from 'react';
import { Modal, Button } from 'react-bootstrap';
import FormInput from './ui/FormInput';
import { toast } from 'react-toastify';
import apiService from '../services/ApiService';

export default function UserModal({ show, onHide, onSave, initial = null, existingUsers = [] }) {
  const [usuario, setUsuario] = useState('');
  const [nombre_completo, setNombreCompleto] = useState('');
  const [cedula, setCedula] = useState('');
  const [cedulaOriginal, setCedulaOriginal] = useState('');
  const [email, setEmail] = useState('');
  const [emailOriginal, setEmailOriginal] = useState('');
  const [telefono, setTelefono] = useState('');
  const [telefonoOriginal, setTelefonoOriginal] = useState('');
  const [isEditing, setIsEditing] = useState(false);

  // Estados de desbloqueo independientes
  const [unlockEmailText, setUnlockEmailText] = useState('');
  const [emailUnlocked, setEmailUnlocked] = useState(false);
  const [unlockPhoneText, setUnlockPhoneText] = useState('');
  const [telefonoUnlocked, setTelefonoUnlocked] = useState(false);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (initial) {
      setUsuario(initial.usuario || '');
      setNombreCompleto(initial.nombre_completo || '');
      setCedulaOriginal(initial.cedula || '');
      setCedula(apiService.enmascararCedula(initial.cedula || ''));
      setEmailOriginal(initial.email || '');
      setEmail(initial.email || '');
      const telOriginal = initial.telefono || '';
      setTelefonoOriginal(telOriginal);
      setTelefono(telOriginal.replace(/^\+593/, ''));
      setIsEditing(true);
      setUnlockEmailText('');
      setEmailUnlocked(false);
      setUnlockPhoneText('');
      setTelefonoUnlocked(false);
    } else {
      setUsuario('');
      setNombreCompleto('');
      setCedula('');
      setCedulaOriginal('');
      setEmail('');
      setEmailOriginal('');
      setTelefono('');
      setTelefonoOriginal('');
      setIsEditing(false);
      setUnlockEmailText('');
      setEmailUnlocked(false);
      setUnlockPhoneText('');
      setTelefonoUnlocked(false);
    }
  }, [initial, show]);

  // --- Handlers de input ---

  const handleCedulaChange = (e) => {
    const valor = e.target.value.replace(/\D/g, '').slice(0, 10);
    setCedula(valor);
  };

  const handleTelefonoChange = (e) => {
    let valor = e.target.value.replace(/\D/g, '').slice(0, 9);
    if (valor.startsWith('0')) {
      valor = valor.replace(/^0+/, '');
    }
    setTelefono(valor);
  };

  const handleNombreChange = (e) => {
    const valor = e.target.value.replace(/[^a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s]/g, '');
    setNombreCompleto(valor);
  };

  const handleUsuarioChange = (e) => {
    const valor = e.target.value.replace(/\s/g, '');
    setUsuario(valor);
  };

  // --- Desbloqueo independiente: Email ---
  const handleUnlockEmailChange = (e) => {
    const valor = e.target.value;
    setUnlockEmailText(valor);
    if (emailOriginal && valor === emailOriginal) {
      setEmailUnlocked(true);
    } else {
      setEmailUnlocked(false);
    }
  };

  // --- Desbloqueo independiente: Teléfono (sin +593) ---
  const handleUnlockPhoneChange = (e) => {
    const valor = e.target.value.replace(/\D/g, '').slice(0, 9);
    setUnlockPhoneText(valor);
    const telSinPrefijo = telefonoOriginal.replace(/^\+593/, '');
    if (telSinPrefijo && valor === telSinPrefijo) {
      setTelefonoUnlocked(true);
    } else {
      setTelefonoUnlocked(false);
    }
  };

  // --- Submit ---
  const handleSubmit = (e) => {
    e.preventDefault();

    if (!usuario || usuario.trim() === '') {
      toast.error('Error técnico: El campo usuario es requerido.');
      return;
    }
    const usuarioRegex = /^[a-zA-Z0-9._@-]+$/;
    if (!usuarioRegex.test(usuario)) {
      toast.error('Error técnico: El usuario contiene caracteres no permitidos.');
      return;
    }
    const duplicado = existingUsers.find(
      (u) => u.usuario.toLowerCase() === usuario.toLowerCase() && (!isEditing || u.id !== initial?.id)
    );
    if (duplicado) {
      toast.error('Error técnico: Este nombre de usuario ya está registrado.');
      return;
    }

    if (!nombre_completo || nombre_completo.trim() === '') {
      toast.error('Error técnico: El nombre completo es requerido.');
      return;
    }
    const nombreRegex = /^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s]+$/;
    if (!nombreRegex.test(nombre_completo)) {
      toast.error('Error técnico: El nombre solo puede contener letras y espacios.');
      return;
    }

    if (!isEditing) {
      if (!cedula) {
        toast.error('Error técnico: La cédula es requerida.');
        return;
      }
      if (!apiService.validarCedula(cedula)) {
        toast.error('Error técnico: La cédula ecuatoriana no es válida (verificación Módulo 10).');
        return;
      }
    }

    // --- Email: solo validar si fue desbloqueado o es creación ---
    let emailFinal;
    if (isEditing && !emailUnlocked) {
      // Bloqueado: enviar valor original intacto, sin validar
      emailFinal = emailOriginal;
    } else {
      // Desbloqueado o creación: validar el input del usuario
      emailFinal = email;
      if (emailFinal) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(emailFinal)) {
          toast.error('Error técnico: El formato del email de facturación no es válido.');
          return;
        }
      }
    }

    // --- Teléfono: solo validar si fue desbloqueado o es creación ---
    let telefonoFinal;
    if (isEditing && !telefonoUnlocked) {
      // Bloqueado: enviar valor original intacto, sin validar
      telefonoFinal = telefonoOriginal;
    } else {
      // Desbloqueado o creación: validar el input del usuario
      if (telefono) {
        if (telefono.length !== 9) {
          toast.error('Error técnico: El teléfono debe tener exactamente 9 dígitos después del prefijo +593.');
          return;
        }
        if (telefono.startsWith('0')) {
          toast.error('Error técnico: El teléfono no debe empezar con 0. Ingrese desde el 9 (ej: 962649823).');
          return;
        }
        telefonoFinal = `+593${telefono.replace(/\D/g, '')}`;
      } else {
        telefonoFinal = '';
      }
    }

    const payload = {
      usuario,
      nombre_completo: nombre_completo.trim(),
      rol: 'Cliente',
      email: emailFinal,
      telefono: telefonoFinal,
    };

    if (isEditing) {
      payload.cedula = cedulaOriginal;
    } else {
      payload.cedula = cedula;
    }

    onSave(payload);
  };

  // Valores censurados
  const emailCensurado = apiService.enmascararEmail(emailOriginal);
  const telefonoCensurado = apiService.censurarTelefono(telefonoOriginal);

  return (
    <Modal show={show} onHide={onHide} centered contentClassName="bg-muted-panel text-muted-primary border-muted">
      <Modal.Header closeButton className="border-muted-light">
        <Modal.Title>{isEditing ? 'Editar Usuario' : 'Nuevo Usuario'}</Modal.Title>
      </Modal.Header>
      <form onSubmit={handleSubmit} noValidate>
        <Modal.Body>
          {/* --- Usuario --- */}
          <FormInput
            label="Usuario (username)"
            type="text"
            placeholder="Ej: JuanchoPerez123"
            value={usuario}
            onChange={handleUsuarioChange}
          />

          {/* --- Nombre Completo --- */}
          <FormInput
            label="Nombre Completo"
            placeholder="Solo letras y espacios"
            value={nombre_completo}
            onChange={handleNombreChange}
          />

          {/* --- Cédula --- */}
          <FormInput
            label="Cédula (10 dígitos)"
            type="text"
            maxLength="10"
            placeholder="Ej: 1800000000"
            value={cedula}
            onChange={handleCedulaChange}
            disabled={isEditing}
          />

          {/* ========== SECCIÓN EMAIL ========== */}
          <div className="mt-3">
            {isEditing && (
              <div className="mb-2">
                <label className="form-label text-muted-light" style={{ fontSize: '0.82rem' }}>
                  {emailUnlocked ? '🔓' : '🔒'} Ingrese el email actual para desbloquear
                </label>
                <input
                  className={`form-control form-control-dark form-control-sm ${emailUnlocked ? 'border-success' : ''}`}
                  type="email"
                  placeholder="Escriba el email actual del usuario"
                  value={unlockEmailText}
                  onChange={handleUnlockEmailChange}
                  autoComplete="off"
                />
                {unlockEmailText && !emailUnlocked && (
                  <small className="text-danger mt-1 d-block" style={{ fontSize: '0.78rem' }}>El email no coincide.</small>
                )}
                {emailUnlocked && (
                  <small className="text-success mt-1 d-block" style={{ fontSize: '0.78rem' }}>✅ Email desbloqueado.</small>
                )}
              </div>
            )}

            {isEditing && !emailUnlocked ? (
              <div className="mb-3">
                <label className="form-label">Email de Facturación 🔒</label>
                <input
                  className="form-control form-control-dark"
                  type="text"
                  value={emailCensurado}
                  disabled
                  style={{ letterSpacing: '1px' }}
                />
              </div>
            ) : (
              <FormInput
                label={isEditing ? 'Email de Facturación 🔓' : 'Email de Facturación'}
                type="email"
                placeholder="correo@ejemplo.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            )}
          </div>

          {/* ========== SECCIÓN TELÉFONO ========== */}
          <div className="mt-3">
            {isEditing && (
              <div className="mb-2">
                <label className="form-label text-muted-light" style={{ fontSize: '0.82rem' }}>
                  {telefonoUnlocked ? '🔓' : '🔒'} Ingrese el teléfono actual para desbloquear (sin +593)
                </label>
                <input
                  className={`form-control form-control-dark form-control-sm ${telefonoUnlocked ? 'border-success' : ''}`}
                  type="text"
                  placeholder="Ej: 962649823"
                  maxLength="9"
                  value={unlockPhoneText}
                  onChange={handleUnlockPhoneChange}
                  autoComplete="off"
                />
                {unlockPhoneText && !telefonoUnlocked && (
                  <small className="text-danger mt-1 d-block" style={{ fontSize: '0.78rem' }}>El teléfono no coincide.</small>
                )}
                {telefonoUnlocked && (
                  <small className="text-success mt-1 d-block" style={{ fontSize: '0.78rem' }}>✅ Teléfono desbloqueado.</small>
                )}
              </div>
            )}

            {isEditing && !telefonoUnlocked ? (
              <div className="mb-3">
                <label className="form-label">Teléfono 🔒</label>
                <input
                  className="form-control form-control-dark"
                  type="text"
                  value={telefonoCensurado}
                  disabled
                  style={{ letterSpacing: '1px' }}
                />
              </div>
            ) : (
              <div className="mb-3">
                <label className="form-label">{isEditing ? 'Teléfono 🔓' : 'Teléfono'}</label>
                <div className="input-group">
                  <span className="input-group-text bg-muted-dark text-muted-light border-muted" style={{ fontWeight: 600 }}>+593</span>
                  <input
                    className="form-control form-control-dark"
                    type="text"
                    placeholder="962649823"
                    maxLength="9"
                    value={telefono}
                    onChange={handleTelefonoChange}
                  />
                </div>
                <small className="text-muted-light mt-1 d-block" style={{ fontSize: '0.8rem' }}>
                  9 dígitos sin el 0 inicial (ej: 962649823)
                </small>
              </div>
            )}
          </div>
        </Modal.Body>
        <Modal.Footer className="border-muted-light">
          <Button variant="secondary" onClick={onHide}>Cancelar</Button>
          <Button variant="primary" type="submit" className="btn-muted-primary">Guardar</Button>
        </Modal.Footer>
      </form>
    </Modal>
  );
}
