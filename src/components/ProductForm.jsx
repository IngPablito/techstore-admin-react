import React, { useState, useEffect } from 'react';
import FormInput from './ui/FormInput';
import { toast } from 'react-toastify';

export default function ProductForm({ onCreate, onUpdate, initial = null }) {
  const [nombre, setNombre] = useState('');
  const [precio, setPrecio] = useState('');
  const [stock, setStock] = useState('');
  const [imagenUrl, setImagenUrl] = useState('');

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
  }, [initial]);

  const validate = () => {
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
    const payload = { nombre, precio: parseFloat(precio), stock: parseInt(stock, 10), imagen_url: imagenUrl };
    if (initial && initial.id && onUpdate) {
      onUpdate(initial.id, payload);
    } else if (onCreate) {
      onCreate(payload);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="row g-3">
        <div className="col-md-6">
          <FormInput label="Nombre" value={nombre} onChange={(e) => setNombre(e.target.value)} required />
        </div>
        <div className="col-md-3">
          <FormInput label="Precio" type="number" min="0.01" step="0.01" value={precio} onChange={(e) => setPrecio(e.target.value)} required />
        </div>
        <div className="col-md-3">
          <FormInput label="Stock" type="number" min="0" value={stock} onChange={(e) => setStock(e.target.value)} required />
        </div>
        <div className="col-md-12">
          <FormInput label="URL Imagen" type="url" value={imagenUrl} onChange={(e) => setImagenUrl(e.target.value)} required />
        </div>
        <div className="col-md-4 mt-4">
          <button type="submit" className="btn btn-primary w-100">{initial ? 'Actualizar' : 'Guardar'}</button>
        </div>
      </div>
    </form>
  );
}
