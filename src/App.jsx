import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import PropertyCard from './PropertyCard.jsx';
import { PROPIEDADES_DATA } from './data.js';

// Corrección de íconos por defecto de Leaflet en React
import markerIconPng from 'leaflet/dist/images/marker-icon.png';
import markerShadowPng from 'leaflet/dist/images/marker-shadow.png';

const customIcon = L.icon({
  iconUrl: markerIconPng,
  shadowUrl: markerShadowPng,
  iconSize: [25, 41],
  iconAnchor: [12, 41]
});

const WHATSAPP_PHONE = '5493760000000';
const ALEXIS_WHATSAPP_PHONE = '5493765056586';
const MAP_CENTER = [-27.362, -55.890];
const MISIONES_CENTER = [-27.055, -54.83];
const MISIONES_ZOOM = 8;
const POSADAS_ZOOM = 14;
const OTHER_LOCALITY = 'otra-localidad';
const LOCALITIES = [
  { value: 'posadas', label: 'Posadas' },
  { value: 'garupa', label: 'Garupá' },
  { value: 'santa-ana', label: 'Santa Ana' },
  { value: 'garuhape', label: 'Garuhapé' },
  { value: 'puerto-iguazu', label: 'Puerto Iguazú' },
  { value: 'obera', label: 'Oberá' },
  { value: 'eldorado', label: 'Eldorado' },
  { value: 'san-ignacio', label: 'San Ignacio' }
];
const DEFAULT_PROPERTY_IMAGE = 'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=900&q=85';
const EMPTY_PROPERTY = {
  titulo: '',
  operacion: 'alquiler',
  tipo: 'monoambiente',
  precio: '',
  ubicacion: '',
  localidad: 'posadas',
  otraLocalidad: '',
  imagen: '',
  fotos: [],
  telefono: '',
  esDuenoDirecto: false,
  coords: MAP_CENTER
};

const STORAGE_KEY = 'posadas-propiedades';

function normalizeProperty(property) {
  const fotos = Array.isArray(property.fotos) && property.fotos.length > 0
    ? property.fotos
    : property.imagen
      ? [property.imagen]
      : [DEFAULT_PROPERTY_IMAGE];

  return {
    ...property,
    localidad: property.localidad || 'posadas',
    fotos,
    imagen: fotos[0],
    coords: Array.isArray(property.coords) ? property.coords : MAP_CENTER
  };
}

function MapViewport({ center, zoom }) {
  const map = useMapEvents({});

  useEffect(() => {
    map.setView(center, zoom);
  }, [center, map, zoom]);

  return null;
}

function LocationPicker({ position, onChange }) {
  useMapEvents({
    click(event) {
      onChange([event.latlng.lat, event.latlng.lng]);
    }
  });

  return position ? (
    <Marker
      position={position}
      icon={customIcon}
      draggable
      eventHandlers={{
        dragend(event) {
          const marker = event.target;
          const coordinates = marker.getLatLng();
          onChange([coordinates.lat, coordinates.lng]);
        }
      }}
    />
  ) : null;
}

function getWhatsappUrl(property) {
  const phone = property.telefono || WHATSAPP_PHONE;
  const message = `Hola! Vi tu propiedad '${property.titulo}' en la web y quiero más información.`;
  return `https://wa.me/${phone.replace(/\D/g, '')}?text=${encodeURIComponent(message)}`;
}

function normalizeSearchText(value) {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

function getLocalityLabel(property) {
  const locality = LOCALITIES.find((item) => item.value === property.localidad);
  return locality?.label || property.localidad || 'Posadas';
}

function isCustomLocality(property) {
  const value = normalizeSearchText(property.localidad || '');
  return !LOCALITIES.some((locality) => (
    value === normalizeSearchText(locality.value) || value === normalizeSearchText(locality.label)
  ));
}

const appStyles = `
  .property-app {
    min-height: 100vh;
    width: 100%;
    max-width: 100%;
    overflow-x: hidden;
    background: #F8F9FA;
    color: #26332d;
    font-family: Georgia, 'Times New Roman', serif;
    padding-bottom: 5rem;
  }

  .property-header {
    background: #1B3B2B;
    color: #fff;
    padding: 1.25rem clamp(1rem, 5vw, 4rem);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1.5rem;
    flex-direction: column;
    box-sizing: border-box;
  }

  .property-header h1 {
    color: #fff;
    font-size: clamp(1.25rem, 3vw, 1.8rem);
    letter-spacing: 0.04em;
    margin: 0;
  }

  .header-actions {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    flex-wrap: wrap;
    gap: 0.75rem;
    width: 100%;
    flex-direction: column;
  }

  .header-actions > .contact-link {
    width: 100%;
  }

  .contact-link,
  .primary-action {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-height: 3.25rem;
    padding: 0.75rem 1.25rem;
    border: 0;
    border-radius: 0.4rem;
    background: #C86645;
    color: #fff;
    font: 700 1.05rem/1.2 Georgia, 'Times New Roman', serif;
    text-decoration: none;
    cursor: pointer;
    box-sizing: border-box;
  }

  .property-app button,
  .property-app input,
  .property-app select {
    min-height: 3rem;
    max-width: 100%;
  }

  .property-app img,
  .property-app form,
  .property-app section,
  .property-app main {
    max-width: 100%;
    box-sizing: border-box;
  }

  .contact-link:hover,
  .primary-action:hover {
    background: #a94f32;
  }

  .publish-button {
    background: #168C4A;
  }

  .publish-button:hover {
    background: #0f6f39;
  }

  .hero {
    min-height: 23rem;
    padding: 3rem 1rem 4.5rem;
    background: linear-gradient(rgba(27, 59, 43, 0.74), rgba(27, 59, 43, 0.82)), url('https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1800&q=85') center/cover;
    color: #fff;
    text-align: center;
    box-sizing: border-box;
    max-width: 100%;
  }

  .hero h2 {
    max-width: 48rem;
    margin: 0 auto 0.75rem;
    color: #fff;
    font-size: clamp(2rem, 5vw, 3.4rem);
    line-height: 1.1;
  }

  .hero p {
    margin: 0 auto 2rem;
    font-size: 1.25rem;
  }

  .search-panel {
    width: min(68rem, 100%);
    margin: 0 auto;
    padding: 1.25rem;
    display: grid;
    grid-template-columns: 1fr;
    gap: 1rem;
    background: #fff;
    border-radius: 0.5rem;
    box-shadow: 0 0.75rem 2rem rgba(0, 0, 0, 0.2);
    text-align: left;
    box-sizing: border-box;
  }

  .search-field {
    display: grid;
    gap: 0.4rem;
  }

  .search-field label {
    color: #1B3B2B;
    font-size: 1rem;
    font-weight: 700;
  }

  .search-field select {
    padding: 0.65rem;
    border: 2px solid #b9c5bd;
    border-radius: 0.35rem;
    background: #fff;
    color: #1f2a24;
    font: 1.125rem Georgia, 'Times New Roman', serif;
  }

  .search-panel .primary-action {
    width: 100%;
  }

  .search-field select:focus-visible,
  .contact-link:focus-visible,
  .primary-action:focus-visible,
  .publish-button:focus-visible,
  .modal-close:focus-visible,
  .property-form input:focus-visible,
  .property-form select:focus-visible {
    outline: 4px solid #f4c95d;
    outline-offset: 3px;
  }

  .modal-backdrop {
    position: fixed;
    inset: 0;
    z-index: 1100;
    display: grid;
    place-items: center;
    padding: 0.5rem;
    background: rgba(12, 31, 21, 0.7);
  }

  .publish-dialog {
    width: 100%;
    max-width: 48rem;
    max-height: calc(100dvh - 1rem);
    overflow-y: auto;
    padding: clamp(1.25rem, 4vw, 2rem);
    border-radius: 0.5rem;
    background: #fff;
    box-shadow: 0 1rem 3rem rgba(0, 0, 0, 0.35);
  }

  .dialog-heading {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 1rem;
    margin-bottom: 1.25rem;
  }

  .dialog-heading h2 {
    margin: 0;
    color: #1B3B2B;
    font-size: 1.8rem;
    line-height: 1.15;
  }

  .dialog-heading p {
    margin: 0.5rem 0 0;
    font-size: 1rem;
  }

  .modal-close {
    min-width: 3rem;
    min-height: 3rem;
    border: 2px solid #1B3B2B;
    border-radius: 0.35rem;
    background: #fff;
    color: #1B3B2B;
    font-size: 1.5rem;
    cursor: pointer;
  }

  .property-form {
    display: grid;
    grid-template-columns: 1fr;
    gap: 1rem;
  }

  .property-form .form-field {
    display: grid;
    gap: 0.4rem;
  }

  .property-form .form-field.full-width,
  .property-form .form-actions,
  .property-form .owner-check {
    grid-column: 1 / -1;
  }

  .property-form label {
    color: #1B3B2B;
    font-size: 1.1rem;
    font-weight: 700;
  }

  .property-form input,
  .property-form select {
    min-height: 3.25rem;
    box-sizing: border-box;
    padding: 0.7rem;
    border: 2px solid #b9c5bd;
    border-radius: 0.35rem;
    background: #fff;
    color: #1f2a24;
    font: 1.1rem Georgia, 'Times New Roman', serif;
  }

  .owner-check {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    padding: 0.75rem;
    border: 2px solid #d9e1dc;
    border-radius: 0.35rem;
  }

  .owner-check input {
    width: 1.5rem;
    height: 1.5rem;
    min-height: auto;
    accent-color: #168C4A;
  }

  .form-actions {
    display: flex;
    flex-direction: column-reverse;
    justify-content: flex-end;
    gap: 0.75rem;
    margin-top: 0.5rem;
  }

  .secondary-action {
    min-height: 3.25rem;
    padding: 0.75rem 1rem;
    border: 2px solid #1B3B2B;
    border-radius: 0.4rem;
    background: #fff;
    color: #1B3B2B;
    font: 700 1.05rem Georgia, 'Times New Roman', serif;
    cursor: pointer;
    width: 100%;
  }

  .form-error {
    grid-column: 1 / -1;
    margin: 0;
    color: #9b2c20;
    font-size: 1.05rem;
    font-weight: 700;
  }

  .main-content {
    width: min(72rem, calc(100% - 1rem));
    max-width: 100%;
    margin: 0 auto;
  }

  .section-heading {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 1rem;
    margin: 3rem 0 1rem;
  }

  .section-heading h3 {
    margin: 0;
    color: #1B3B2B;
    font-size: 1.8rem;
  }

  .result-count {
    font-size: 1.1rem;
  }

  .map-frame {
    height: 18.75rem;
    max-width: 100%;
    overflow: hidden;
    border: 3px solid #1B3B2B;
    border-radius: 0.5rem;
    box-shadow: 0 0.5rem 1.5rem rgba(27, 59, 43, 0.12);
  }

  .leaflet-container {
    max-width: 100%;
    touch-action: pan-x pan-y;
  }

  .location-picker {
    height: 18.75rem;
    max-width: 100%;
    overflow: hidden;
    border: 2px solid #1B3B2B;
    border-radius: 0.35rem;
  }

  .location-help {
    margin: 0.4rem 0 0;
    color: #3f5146;
    font-size: 1rem;
  }

  .coordinates {
    margin: 0.4rem 0 0;
    color: #0F6F39;
    font-size: 1rem;
    font-weight: 700;
  }

  .map-popup {
    min-width: 13rem;
    padding: 0.25rem;
    color: #1B3B2B;
    font-family: Georgia, 'Times New Roman', serif;
  }

  .map-popup strong,
  .map-popup span {
    display: block;
  }

  .map-popup strong {
    margin-bottom: 0.4rem;
    font-size: 1.1rem;
  }

  .map-popup span {
    color: #A94F32;
    font-size: 1.25rem;
    font-weight: 700;
  }

  .map-popup a {
    display: block;
    margin-top: 0.75rem;
    padding: 0.65rem;
    border-radius: 0.3rem;
    background: #168C4A;
    color: #fff;
    font-size: 1rem;
    font-weight: 700;
    text-align: center;
    text-decoration: none;
  }

  .map-popup a:hover {
    background: #0f6f39;
  }

  .property-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
    max-width: 100%;
    gap: 1.5rem;
    margin-bottom: 2rem;
  }

  .property-grid .card {
    background: #fff;
    border: 1px solid #d9e1dc;
    border-radius: 0.5rem;
    overflow: hidden;
    box-shadow: 0 0.35rem 1rem rgba(27, 59, 43, 0.1);
  }

  .property-grid .card img {
    display: block;
    width: 100%;
    height: 13rem;
    object-fit: cover;
    max-width: 100%;
  }

  .card-gallery {
    position: relative;
  }

  .gallery-controls {
    position: absolute;
    right: 0.6rem;
    bottom: 0.6rem;
    left: 0.6rem;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
    color: #fff;
    font-size: 1rem;
    font-weight: 700;
  }

  .gallery-controls button {
    min-height: 3rem;
    padding: 0.45rem 0.7rem;
    border: 0;
    border-radius: 0.3rem;
    background: rgba(27, 59, 43, 0.92);
    color: #fff;
    font: 1rem Georgia, 'Times New Roman', serif;
    cursor: pointer;
  }

  .gallery-controls button:hover {
    background: #168C4A;
  }

  .gallery-controls button:focus-visible {
    outline: 3px solid #f4c95d;
    outline-offset: 2px;
  }

  .photo-count {
    margin: 0.6rem 0 0;
    color: #53665a;
    font-size: 0.95rem;
  }

  .property-grid .card-content {
    padding: 1.25rem;
    text-align: left;
  }

  .property-grid .card-operation {
    background: #1B3B2B;
    color: #fff;
    padding: 0.3rem 0.65rem;
    border-radius: 0.25rem;
    font-size: 0.95rem;
    font-weight: 700;
    text-transform: uppercase;
  }

  .property-grid .owner-badge {
    display: inline-block;
    margin-left: 0.45rem;
    padding: 0.3rem 0.5rem;
    border-radius: 0.25rem;
    background: #D9F5E3;
    color: #0F6F39;
    font-size: 0.8rem;
    font-weight: 700;
  }

  .property-grid .card-price {
    margin: 0.8rem 0 0.45rem;
    color: #A94F32;
    font-size: 2rem;
    font-weight: 700;
    line-height: 1.1;
  }

  .property-grid .card h4 {
    margin: 0 0 0.5rem;
    color: #1B3B2B;
    font-size: 1.35rem;
    line-height: 1.2;
  }

  .property-grid .card small {
    color: #3f5146;
    font-size: 1.05rem;
  }

  .property-grid .card-whatsapp {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    min-height: 3.25rem;
    box-sizing: border-box;
    margin-top: 1.25rem;
    padding: 0.75rem;
    border-radius: 0.35rem;
    background: #168C4A;
    color: #fff;
    font-size: 1rem;
    font-weight: 700;
    text-align: center;
    text-decoration: none;
  }

  .property-grid .card-whatsapp:hover {
    background: #0f6f39;
    text-decoration: none;
  }

  .remove-property {
    margin-top: 0.75rem;
    padding: 0.4rem 0;
    border: 0;
    background: transparent;
    color: #7a3027;
    font: 1rem Georgia, 'Times New Roman', serif;
    text-decoration: underline;
    cursor: pointer;
  }

  .remove-property:hover {
    color: #9b2c20;
  }

  .empty-state {
    padding: 2rem;
    border: 2px dashed #9aaba0;
    border-radius: 0.5rem;
    background: #fff;
    font-size: 1.25rem;
    text-align: center;
  }

  .site-footer {
    width: 100%;
    max-width: 100%;
    box-sizing: border-box;
    margin-top: 2rem;
    padding: 1rem;
    background: transparent;
    color: #888888;
    text-align: center;
  }

  .site-footer-content {
    width: 100%;
    max-width: 100%;
    margin: 0 auto;
    display: block;
    white-space: normal;
    overflow-wrap: anywhere;
    line-height: 1.4;
  }

  .site-footer p {
    display: none;
  }

  .developer-cta {
    display: inline;
    min-height: 0;
    max-width: 100%;
    box-sizing: border-box;
    margin: 0;
    padding: 0;
    border: 0;
    border-radius: 0;
    background: transparent;
    color: #888888;
    font: 12px/1.4 Georgia, 'Times New Roman', serif;
    text-decoration: none;
    transition: color 180ms ease;
  }

  .developer-cta:hover,
  .developer-cta:focus-visible {
    color: #606060;
    text-decoration: underline;
    text-underline-offset: 2px;
  }

  .footer-note {
    display: none !important;
  }

  @media (min-width: 768px) {
    .property-header {
      flex-direction: row;
    }

    .header-actions {
      width: auto;
      flex-direction: row;
    }

    .header-actions > .contact-link {
      width: auto;
    }

    .search-panel {
      grid-template-columns: repeat(3, minmax(0, 1fr)) auto;
    }

    .search-panel .primary-action {
      width: auto;
    }

    .property-form {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    .property-form .form-field.full-width,
    .property-form .form-actions,
    .property-form .owner-check,
    .property-form .form-error {
      grid-column: 1 / -1;
    }

    .form-actions {
      flex-direction: row;
    }

    .secondary-action {
      width: auto;
    }

    .map-frame {
      height: 28.125rem;
    }

    .location-picker {
      height: 28.125rem;
    }
  }

  @media (max-width: 520px) {
    .property-header {
      align-items: stretch;
      flex-direction: column;
    }

    .contact-link {
      width: 100%;
    }

    .publish-button {
      font-size: 1rem;
    }

    .hero {
      padding-top: 2rem;
    }

    .section-heading {
      align-items: flex-start;
      flex-direction: column;
    }

    .form-actions {
      flex-direction: column-reverse;
    }

    .form-actions button {
      width: 100%;
    }

    .site-footer {
      padding: 0.9rem 0.75rem;
    }
  }
`;

export default function App() {
  const [operacion, setOperacion] = useState('todos');
  const [tipo, setTipo] = useState('todos');
  const [zona, setZona] = useState('todas');
  const [propiedades, setPropiedades] = useState(() => {
    try {
      const storedProperties = localStorage.getItem(STORAGE_KEY);
      return storedProperties
        ? JSON.parse(storedProperties).map(normalizeProperty)
        : PROPIEDADES_DATA.map(normalizeProperty);
    } catch {
      return PROPIEDADES_DATA.map(normalizeProperty);
    }
  });
  const [, setPropiedadSeleccionada] = useState(null);
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [formData, setFormData] = useState(EMPTY_PROPERTY);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(propiedades));
  }, [propiedades]);

  function handleFormChange(event) {
    const { name, value, type, checked } = event.target;
    setFormData((currentData) => ({
      ...currentData,
      [name]: type === 'checkbox' ? checked : value
    }));
  }

  function handleLocalityChange(event) {
    const { value } = event.target;
    setFormData((currentData) => ({
      ...currentData,
      localidad: value,
      otraLocalidad: value === OTHER_LOCALITY ? currentData.otraLocalidad : ''
    }));

    if (value === OTHER_LOCALITY) {
      setFormData((currentData) => ({ ...currentData, coords: MISIONES_CENTER }));
    }
  }

  function handlePhotoChange(event) {
    const files = Array.from(event.target.files || []);
    if (files.length === 0) return;

    Promise.all(files.map((file) => new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    }))).then((photos) => {
      setFormData((currentData) => ({
        ...currentData,
        fotos: [...currentData.fotos, ...photos],
        imagen: currentData.imagen || photos[0]
      }));
    });
  }

  function handlePublish(event) {
    event.preventDefault();
    const selectedLocality = formData.localidad === OTHER_LOCALITY
      ? formData.otraLocalidad.trim()
      : getLocalityLabel({ localidad: formData.localidad });

    if (!selectedLocality) {
      setFormError('Escribí el nombre de la localidad o municipio.');
      return;
    }

    if (!formData.coords) {
      setFormError('Hacé clic en el mapa para marcar la ubicación exacta de la propiedad.');
      return;
    }

    const newProperty = {
      ...formData,
      id: Date.now(),
      fotos: formData.fotos.length > 0 ? formData.fotos : [formData.imagen || DEFAULT_PROPERTY_IMAGE],
      imagen: formData.fotos[0] || formData.imagen || DEFAULT_PROPERTY_IMAGE,
      coords: formData.coords || MAP_CENTER,
      localidad: selectedLocality,
      ubicacion: `📍 ${formData.ubicacion}, ${selectedLocality}`
    };

    setPropiedades((currentProperties) => [newProperty, ...currentProperties]);
    setPropiedadSeleccionada(newProperty);
    setFormData(EMPTY_PROPERTY);
    setFormError('');
    setMostrarFormulario(false);
    setOperacion('todos');
    setTipo('todos');
    setZona('todas');
  }

  function handleDelete(propertyId) {
    setPropiedades((currentProperties) => currentProperties.filter((property) => property.id !== propertyId));
    if (propiedadSeleccionada?.id === propertyId) setPropiedadSeleccionada(null);
  }

  const propiedadesFiltradas = propiedades.filter((prop) => {
    const matchOperacion = operacion === 'todos' || prop.operacion === operacion;
    const matchTipo = tipo === 'todos' || prop.tipo === tipo;
    const searchableLocation = normalizeSearchText(`${prop.ubicacion} ${getLocalityLabel(prop)}`);
    const matchZona = zona === 'todas'
      || (zona === OTHER_LOCALITY ? isCustomLocality(prop) : searchableLocation.includes(normalizeSearchText(zona.replace('-', ' '))));
    return matchOperacion && matchTipo && matchZona;
  });

  const formMapCenter = formData.localidad === OTHER_LOCALITY ? MISIONES_CENTER : MAP_CENTER;
  const formMapZoom = formData.localidad === OTHER_LOCALITY ? MISIONES_ZOOM : POSADAS_ZOOM;

  return (
    <div className="property-app">
      <style>{appStyles}</style>
      <header className="property-header">
        <h1>POSADAS | Bienes Raíces</h1>
        <div className="header-actions">
          <button className="contact-link publish-button" type="button" onClick={() => { setFormError(''); setMostrarFormulario(true); }}>
            ➕ Publicar mi propiedad
          </button>
        </div>
      </header>

      {mostrarFormulario && (
        <div className="modal-backdrop" role="presentation">
          <section className="publish-dialog" role="dialog" aria-modal="true" aria-labelledby="publish-title">
            <div className="dialog-heading">
              <div>
                <h2 id="publish-title">Publicá tu propiedad en Posadas</h2>
                <p>Completá los datos para conectar con personas interesadas.</p>
              </div>
              <button
                className="modal-close"
                type="button"
                aria-label="Cerrar formulario"
                onClick={() => setMostrarFormulario(false)}
              >
                ×
              </button>
            </div>

            <form className="property-form" onSubmit={handlePublish}>
              <div className="form-field full-width">
                <label htmlFor="titulo">Título de la propiedad</label>
                <input
                  id="titulo"
                  name="titulo"
                  type="text"
                  placeholder="Ej: Monoambiente impecable en Villa Sarita"
                  value={formData.titulo}
                  onChange={handleFormChange}
                  required
                />
              </div>

              <div className="form-field">
                <label htmlFor="form-operacion">Operación</label>
                <select id="form-operacion" name="operacion" value={formData.operacion} onChange={handleFormChange}>
                  <option value="alquiler">Alquiler</option>
                  <option value="venta">Venta</option>
                </select>
              </div>

              <div className="form-field">
                <label htmlFor="form-tipo">Tipo de propiedad</label>
                <select id="form-tipo" name="tipo" value={formData.tipo} onChange={handleFormChange}>
                  <option value="monoambiente">Monoambiente</option>
                  <option value="departamento">Departamento</option>
                  <option value="casa">Casa</option>
                </select>
              </div>

              <div className="form-field">
                <label htmlFor="precio">Precio</label>
                <input
                  id="precio"
                  name="precio"
                  type="text"
                  placeholder="Ej: $200.000 / mes o USD 50.000"
                  value={formData.precio}
                  onChange={handleFormChange}
                  required
                />
              </div>

              <div className="form-field">
                <label htmlFor="ubicacion">Dirección / Referencia</label>
                <input
                  id="ubicacion"
                  name="ubicacion"
                  type="text"
                  placeholder="Ej: Frente a la Costanera"
                  value={formData.ubicacion}
                  onChange={handleFormChange}
                  required
                />
              </div>

              <div className="form-field">
                <label htmlFor="form-localidad">Localidad / Municipio</label>
                <select id="form-localidad" name="localidad" value={formData.localidad} onChange={handleLocalityChange}>
                  {LOCALITIES.map((locality) => (
                    <option key={locality.value} value={locality.value}>{locality.label}</option>
                  ))}
                  <option value={OTHER_LOCALITY}>📍 Otra localidad de Misiones...</option>
                </select>
              </div>

              {formData.localidad === OTHER_LOCALITY && (
                <div className="form-field full-width">
                  <label htmlFor="otraLocalidad">Nombre de la localidad o municipio</label>
                  <input
                    id="otraLocalidad"
                    name="otraLocalidad"
                    type="text"
                    placeholder="Escribe el nombre de tu localidad / municipio"
                    value={formData.otraLocalidad}
                    onChange={handleFormChange}
                    required
                  />
                </div>
              )}

              <div className="form-field full-width">
                <label htmlFor="location-map">Ubicación exacta en el mapa</label>
                <div id="location-map" className="location-picker">
                  <MapContainer center={formMapCenter} zoom={formMapZoom} style={{ height: '100%', width: '100%' }}>
                    <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                    <MapViewport center={formMapCenter} zoom={formMapZoom} />
                    <LocationPicker
                      position={formData.coords}
                      onChange={(coordinates) => {
                        setFormData((currentData) => ({ ...currentData, coords: coordinates }));
                        setFormError('');
                      }}
                    />
                  </MapContainer>
                </div>
                <p className="location-help">Hacé clic para colocar el pin y luego arrastralo hasta el punto exacto de tu propiedad.</p>
                {formData.coords && (
                  <p className="coordinates" aria-live="polite">
                    Ubicación seleccionada: {formData.coords[0].toFixed(6)}, {formData.coords[1].toFixed(6)}
                  </p>
                )}
              </div>

              <div className="form-field full-width">
                <label htmlFor="imagen">URL de la foto principal (opcional)</label>
                <input
                  id="imagen"
                  name="imagen"
                  type="url"
                  placeholder="https://..."
                  value={formData.imagen}
                  onChange={handleFormChange}
                />
              </div>

              <div className="form-field full-width">
                <label htmlFor="fotos">Fotos de la propiedad</label>
                <input
                  id="fotos"
                  name="fotos"
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handlePhotoChange}
                />
                <p className="location-help">Podés seleccionar varias fotos desde la galería o la cámara.</p>
                {formData.fotos.length > 0 && (
                  <p className="coordinates" aria-live="polite">{formData.fotos.length} foto(s) seleccionada(s).</p>
                )}
              </div>

              <div className="form-field full-width">
                <label htmlFor="telefono">Teléfono / WhatsApp del dueño</label>
                <input
                  id="telefono"
                  name="telefono"
                  type="tel"
                  placeholder="Ej: +54 9 376 400 0000"
                  value={formData.telefono}
                  onChange={handleFormChange}
                  required
                />
              </div>

              <label className="owner-check" htmlFor="esDuenoDirecto">
                <input
                  id="esDuenoDirecto"
                  name="esDuenoDirecto"
                  type="checkbox"
                  checked={formData.esDuenoDirecto}
                  onChange={handleFormChange}
                />
                <span>Soy dueño directo de esta propiedad</span>
              </label>

              <div className="form-actions">
                <button className="secondary-action" type="button" onClick={() => setMostrarFormulario(false)}>
                  Cancelar
                </button>
                <button className="primary-action publish-button" type="submit">
                  Publicar propiedad
                </button>
              </div>
              {formError && <p className="form-error" role="alert">{formError}</p>}
            </form>
          </section>
        </div>
      )}

      <section className="hero">
        <h2>Encontrá tu próximo hogar en Posadas</h2>
        <p>Propiedades seleccionadas cerca del río Paraná</p>

        <form className="search-panel" aria-label="Buscar propiedades">
          <div className="search-field">
            <label htmlFor="operacion">Operación</label>
            <select id="operacion" value={operacion} onChange={(event) => setOperacion(event.target.value)}>
              <option value="todos">Alquiler o venta</option>
              <option value="alquiler">Alquiler</option>
              <option value="venta">Venta</option>
            </select>
          </div>

          <div className="search-field">
            <label htmlFor="tipo">Tipo de propiedad</label>
            <select id="tipo" value={tipo} onChange={(event) => setTipo(event.target.value)}>
              <option value="todos">Todos los tipos</option>
              <option value="monoambiente">Monoambiente</option>
              <option value="departamento">Departamento</option>
              <option value="casa">Casa</option>
            </select>
          </div>

          <div className="search-field">
            <label htmlFor="zona">Zona</label>
            <select id="zona" value={zona} onChange={(event) => setZona(event.target.value)}>
              <option value="todas">Todas las zonas y localidades</option>
              <option value="costanera">Costanera</option>
              <option value="villa-sarita">Villa Sarita</option>
              <option value="centro">Centro</option>
              <option value="villa-cabello">Villa Cabello</option>
              <option value="miguel-lanus">Miguel Lanús</option>
              <option value="itaembe guazu">Itaembé Guazú</option>
              <option value="itaembe mini">Itaembé Miní</option>
              {LOCALITIES.map((locality) => (
                <option key={locality.value} value={locality.value}>{locality.label}</option>
              ))}
              <option value={OTHER_LOCALITY}>📍 Otra localidad de Misiones...</option>
            </select>
          </div>

        </form>
      </section>

      <main className="main-content">
        <section aria-labelledby="map-title">
          <div className="section-heading">
            <h3 id="map-title">Propiedades sobre el mapa</h3>
            <span className="result-count" aria-live="polite">{propiedadesFiltradas.length} resultados</span>
          </div>
          <div className="map-frame">
            <MapContainer center={MAP_CENTER} zoom={14} style={{ height: '100%', width: '100%' }}>
            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
            {propiedadesFiltradas.map((prop) => (
              <Marker key={prop.id} position={prop.coords} icon={customIcon}>
                <Popup>
                  <div className="map-popup">
                    <strong>{prop.titulo}</strong>
                    <span>{prop.precio}</span>
                    <a href={getWhatsappUrl(prop)} target="_blank" rel="noreferrer">
                      📱 Contactar al dueño
                    </a>
                  </div>
                </Popup>
              </Marker>
            ))}
            </MapContainer>
          </div>
        </section>

        <section aria-labelledby="properties-title">
          <div className="section-heading">
            <h3 id="properties-title">Propiedades disponibles</h3>
          </div>
          {propiedadesFiltradas.length > 0 ? (
            <div className="property-grid">
              {propiedadesFiltradas.map((prop) => (
                <PropertyCard
                  key={prop.id}
                  property={prop}
                  whatsappPhone={WHATSAPP_PHONE}
                  onSelect={setPropiedadSeleccionada}
                  onDelete={handleDelete}
                />
              ))}
            </div>
          ) : (
            <p className="empty-state">No encontramos propiedades con esos filtros. Probá otra combinación.</p>
          )}
        </section>
      </main>

      <footer className="site-footer">
        <div className="site-footer-content">
          <a
            className="developer-cta"
            href={`https://wa.me/${ALEXIS_WHATSAPP_PHONE}?text=${encodeURIComponent('Hola Alexis, vi tu trabajo en la web inmobiliaria')}`}
            target="_blank"
            rel="noreferrer"
          >
            Desarrollado por Alexis Trejo
          </a>
        </div>
      </footer>

    </div>
  );
}