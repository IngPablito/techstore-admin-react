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
    if (!nombre || nombre.trim() === '') {
      toast.error('Error técnico: El nombre del producto es requerido.');
      return false;
    }
    const p = parseFloat(precio);
    const s = parseInt(stock, 10);
    if (Number.isNaN(p) || p <= 0) {
      toast.error('Error técnico: El precio debe ser un número mayor que 0.');
      return false;
    }
    if (Number.isNaN(s) || s < 0) {
      toast.error('Error técnico: El stock no puede ser negativo.');
      return false;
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
      <form onSubmit={handleSubmit}>
        <Modal.Body>
          <FormInput
            label="Nombre del Producto"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            required
          />
          <FormInput
            label="Precio ($)"
            type="number"
            min="0.01"
            step="0.01"
            value={precio}
            onChange={(e) => setPrecio(e.target.value)}
            required
          />
          <FormInput
            label="Stock (unidades)"
            type="number"
            min="0"
            value={stock}
            onChange={(e) => setStock(e.target.value)}
            required
          />
          <FormInput
            label="URL de Imagen"
            type="url"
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
