import React, { useState } from 'react';
import FormInput from './ui/FormInput';

export default function ProductForm({ onCreate }) {
  const [nombre, setNombre] = useState('');
  const [precio, setPrecio] = useState('');
  const [stock, setStock] = useState('');
  const [imagenUrl, setImagenUrl] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const payload = { nombre, precio: parseFloat(precio), stock: parseInt(stock, 10), imagen_url: imagenUrl };
    onCreate(payload);
    setNombre('');
    setPrecio('');
    setStock('');
    setImagenUrl('');
  };

  return (
    <form onSubmit={handleSubmit} className="card bg-dark text-light shadow-lg rounded-3 mb-4">
      <div className="card-body">
        <div className="row g-3">
          <div className="col-md-3">
            <FormInput label="Nombre" value={nombre} onChange={(e) => setNombre(e.target.value)} required />
          </div>
          <div className="col-md-2">
            <FormInput label="Precio" type="number" value={precio} onChange={(e) => setPrecio(e.target.value)} required />
          </div>
          <div className="col-md-2">
            <FormInput label="Stock" type="number" value={stock} onChange={(e) => setStock(e.target.value)} required />
          </div>
          <div className="col-md-3">
            <FormInput label="URL Imagen" type="url" value={imagenUrl} onChange={(e) => setImagenUrl(e.target.value)} required />
          </div>
          <div className="col-md-2 d-flex align-items-end">
            <button type="submit" className="btn btn-primary w-100">Guardar</button>
          </div>
        </div>
      </div>
    </form>
  );
}
