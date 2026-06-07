import { useState, useEffect } from 'react';
import { Modal, Button } from 'react-bootstrap';
import FormInput from './ui/FormInput';
import { toast } from 'react-toastify';

export default function ProductModal({ show, onHide, onSave, initial = null }) {
  const [nombre, setNombre] = useState('');
  const [precio, setPrecio] = useState('');
  const [stock, setStock] = useState('');
  const [imagenUrl, setImagenUrl] = useState('');

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (initial) {
      setNombre(initial.nombre || '');
      setPrecio(initial.precio !== undefined ? String(initial.precio) : '');
      setStock(initial.stock !== undefined ? String(initial.stock) : '');
      setImagenUrl(initial.imagen_url || initial.imagenUrl || '');
    } else {
      setNombre('');
      setPrecio('');
      setStock('');
      setImagenUrl('');
    }
  }, [initial, show]);

  const validate = () => {
    // Nombre: no vacío ni solo espacios
    if (!nombre || nombre.trim() === '') {
      toast.error('Error técnico: El nombre del producto es requerido.');
      return false;
    }

    // Precio: estrictamente mayor a 0
    const p = parseFloat(precio);
    if (!precio || Number.isNaN(p) || p <= 0) {
      toast.error('Error técnico: El precio debe ser un número estrictamente mayor que 0.');
      return false;
    }

    // Stock: entero >= 1, ni cero ni negativo
    const s = parseInt(stock, 10);
    if (!stock || Number.isNaN(s) || s < 1) {
      toast.error('Error técnico: El stock debe ser un número entero mayor o igual a 1.');
      return false;
    }

    // URL de Imagen: si se proporciona, validar formato básico
    if (imagenUrl && imagenUrl.trim() !== '') {
      const urlRegex = /^https?:\/\/.+\..+/i;
      if (!urlRegex.test(imagenUrl.trim())) {
        toast.error('Error técnico: La URL de imagen no tiene un formato válido (debe empezar con http:// o https://).');
        return false;
      }
    }

    return true;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    const payload = {
      nombre: nombre.trim(),
      precio: parseFloat(precio),
      stock: parseInt(stock, 10),
      imagen_url: imagenUrl.trim() || '',
    };
    onSave(payload);
  };

  return (
    <Modal show={show} onHide={onHide} centered className="modal-dark" contentClassName="bg-muted-panel text-muted-primary border-muted">
      <Modal.Header closeButton className="border-muted-light">
        <Modal.Title>{initial ? 'Editar Producto' : 'Nuevo Producto'}</Modal.Title>
      </Modal.Header>
      <form onSubmit={handleSubmit} noValidate>
        <Modal.Body>
          <FormInput
            label="Nombre del Producto"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
          />
          <FormInput
            label="Precio ($)"
            type="number"
            min="0.01"
            step="0.01"
            value={precio}
            onChange={(e) => setPrecio(e.target.value)}
          />
          <FormInput
            label="Stock (unidades)"
            type="number"
            min="1"
            value={stock}
            onChange={(e) => setStock(e.target.value)}
          />
          <FormInput
            label="URL de Imagen"
            type="text"
            value={imagenUrl}
            onChange={(e) => setImagenUrl(e.target.value)}
            placeholder="https://ejemplo.com/imagen.jpg"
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
