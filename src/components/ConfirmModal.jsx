import React from 'react';
import { Modal, Button } from 'react-bootstrap';

export default function ConfirmModal({ show, onHide, onConfirm, title = 'Confirmar', message = 'Confirmar acción' }) {
  return (
    <Modal show={show} onHide={onHide} centered contentClassName="bg-muted-panel text-muted-primary border-muted">
      <Modal.Header closeButton className="border-muted-light">
        <Modal.Title>{title}</Modal.Title>
      </Modal.Header>
      <Modal.Body>{message}</Modal.Body>
      <Modal.Footer className="border-muted-light">
        <Button variant="secondary" onClick={onHide}>Cancelar</Button>
        <Button variant="danger" onClick={() => { onConfirm(); onHide(); }} className="btn-muted-danger">Confirmar</Button>
      </Modal.Footer>
    </Modal>
  );
}
