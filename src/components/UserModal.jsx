import { useState, useEffect } from 'react';
import { Modal, Button } from 'react-bootstrap';
import FormInput from './ui/FormInput';
import { toast } from 'react-toastify';
import apiService from '../services/ApiService';

export default function UserModal({ show, onHide, onSave, initial = null }) {
  const [usuario, setUsuario] = useState('');
  const [nombre_completo, setNombreCompleto] = useState('');
  const [cedula, setCedula] = useState('');
  const [isEditing, setIsEditing] = useState(false);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (initial) {
      setUsuario(initial.usuario || '');
      setNombreCompleto(initial.nombre_completo || '');
      setCedula(initial.cedula || '');
      setIsEditing(true);
    } else {
      setUsuario('');
      setNombreCompleto('');
      setCedula('');
      setIsEditing(false);
    }
  }, [initial, show]);

  // Permitir solo dígitos en cédula y máximo 10
  const handleCedulaChange = (e) => {
    const valor = e.target.value.replace(/\D/g, '').slice(0, 10);
    setCedula(valor);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!usuario) {
      toast.error('Error técnico: El campo usuario es requerido.');
      return;
    }

    if (!cedula) {
      toast.error('Error técnico: La cédula es requerida.');
      return;
    }

    if (!apiService.validarCedula(cedula)) {
      toast.error('Error técnico: La cédula debe tener exactamente 10 dígitos.');
      return;
    }

    const payload = { usuario, nombre_completo, cedula, rol: 'Cliente' };
    onSave(payload);
  };

  return (
    <Modal show={show} onHide={onHide} centered contentClassName="bg-muted-panel text-muted-primary border-muted">
      <Modal.Header closeButton className="border-muted-light">
        <Modal.Title>{isEditing ? 'Editar Usuario' : 'Nuevo Usuario'}</Modal.Title>
      </Modal.Header>
      <form onSubmit={handleSubmit}>
        <Modal.Body>
          <FormInput 
            label="Usuario (email)" 
            type="email" 
            value={usuario} 
            onChange={(e) => setUsuario(e.target.value)} 
            required 
          />
          <FormInput 
            label="Nombre Completo" 
            value={nombre_completo} 
            onChange={(e) => setNombreCompleto(e.target.value)} 
          />
          <FormInput 
            label="Cédula (10 dígitos)" 
            type="text" 
            maxLength="10"
            placeholder="Ej: 1800000000"
            value={cedula} 
            onChange={handleCedulaChange}
            disabled={isEditing}
            required
          />
        </Modal.Body>
        <Modal.Footer className="border-muted-light">
          <Button variant="secondary" onClick={onHide}>Cancelar</Button>
          <Button variant="primary" type="submit" className="btn-muted-primary">Guardar</Button>
        </Modal.Footer>
      </form>
    </Modal>
  );
}
