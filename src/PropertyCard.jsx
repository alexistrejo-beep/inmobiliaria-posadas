import { useState } from 'react';

export default function PropertyCard({ property, whatsappPhone, onSelect, onDelete }) {
  const phone = (property.telefono || whatsappPhone).replace(/\D/g, '');
  const message = `Hola! Vi tu propiedad '${property.titulo}' en la web y quiero más información.`;
  const whatsappUrl = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
  const photos = property.fotos?.length > 0 ? property.fotos : [property.imagen];
  const [photoIndex, setPhotoIndex] = useState(0);

  function showPreviousPhoto(event) {
    event.stopPropagation();
    setPhotoIndex((currentIndex) => (currentIndex - 1 + photos.length) % photos.length);
  }

  function showNextPhoto(event) {
    event.stopPropagation();
    setPhotoIndex((currentIndex) => (currentIndex + 1) % photos.length);
  }

  return (
    <article className="card" onClick={() => onSelect(property)}>
      <div className="card-gallery">
        <img src={photos[photoIndex]} alt={`${property.titulo}, foto ${photoIndex + 1} de ${photos.length}`} />
        {photos.length > 1 && (
          <div className="gallery-controls" aria-label="Navegación de fotos">
            <button type="button" onClick={showPreviousPhoto} aria-label="Ver foto anterior">
              Anterior
            </button>
            <span aria-live="polite">{photoIndex + 1} / {photos.length}</span>
            <button type="button" onClick={showNextPhoto} aria-label="Ver foto siguiente">
              Siguiente
            </button>
          </div>
        )}
      </div>
      <div className="card-content">
        <span className="card-operation">{property.operacion}</span>
        {property.esDuenoDirecto && <span className="owner-badge">DUEÑO DIRECTO</span>}
        <div className="card-price">{property.precio}</div>
        <h4>{property.titulo}</h4>
        <small>{property.ubicacion}</small>
        {photos.length > 1 && <p className="photo-count">{photos.length} fotos disponibles</p>}
        <a
          className="card-whatsapp"
          href={whatsappUrl}
          target="_blank"
          rel="noreferrer"
          aria-label={`Consultar por WhatsApp sobre ${property.titulo}`}
          onClick={(event) => {
            event.stopPropagation();
            onSelect(property);
          }}
        >
          📱 Contactar al dueño
        </a>
        {onDelete && (
          <button
            className="remove-property"
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              onDelete(property.id);
            }}
          >
            🗑️ Dar de baja / Eliminar
          </button>
        )}
      </div>
    </article>
  );
}
