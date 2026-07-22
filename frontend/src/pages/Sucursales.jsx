import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { 
  Building2, Plus, Search, MapPin, Phone, Power, PowerOff, 
  Loader2, X, ArrowLeft, Map, CheckCircle2, Edit2, Eye, 
  Clock, Mail, Activity, Timer, ChevronRight,
  Stethoscope, Settings2, Sparkles, ShieldCheck, Wrench // <-- Nuevos íconos para la tabla
} from 'lucide-react';
import { MapContainer, TileLayer, Marker, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';
let DefaultIcon = L.icon({ iconUrl: icon, shadowUrl: iconShadow, iconSize: [25, 41], iconAnchor: [12, 41] });
L.Marker.prototype.options.icon = DefaultIcon;

function ChangeView({ center }) {
  const map = useMap();
  map.setView(center);
  return null;
}

const getColorForService = (serviceName) => {
  const styles = [
    "bg-blue-50 text-blue-700 border-blue-200",
    "bg-purple-50 text-purple-700 border-purple-200",
    "bg-pink-50 text-pink-700 border-pink-200",
    "bg-orange-50 text-orange-700 border-orange-200",
    "bg-indigo-50 text-indigo-700 border-indigo-200",
    "bg-cyan-50 text-cyan-700 border-cyan-200",
  ];
  const index = serviceName.length % styles.length;
  return styles[index];
};

const getTipoColor = (tipo) => {
  switch (tipo) {
    case 'HGZ': return 'bg-purple-100 text-purple-800 border-purple-200';
    case 'Especialidades': return 'bg-amber-100 text-amber-800 border-amber-200';
    case 'UMF': return 'bg-blue-100 text-blue-800 border-blue-200';
    default: return 'bg-slate-100 text-slate-700 border-slate-200';
  }
};

const Sucursales = () => {
  const [sucursales, setSucursales] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  
  const [showEditModal, setShowEditModal] = useState(false);
  const [viewingSucursal, setViewingSucursal] = useState(null); 
  const [searchTerm, setSearchTerm] = useState('');

  const initialState = {
    nombre_sede: '', nombre_corto: '', direccion: '', telefono_contacto: '', 
    email_contacto: '', tipo_unidad: '', horario_apertura: '', horario_cierre: '', 
    duracion_consulta_minutos: 30, coordenadas_lat: null, coordenadas_lng: null,
    id_estado: '', servicios_disponibles: []
  };

  const [formData, setFormData] = useState(initialState);
  const [editingId, setEditingId] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isFetchingCoords, setIsFetchingCoords] = useState(false);
  const [nuevoServicio, setNuevoServicio] = useState(''); 

  const token = localStorage.getItem('token');

  // Ajuste: permitimos cargar datos en silencio (sin pantalla de carga)
  const fetchData = async (mostrarLoading = true) => {
    try {
      if (mostrarLoading) setIsLoading(true);
      const res = await axios.get('http://localhost:3000/api/sucursales', { headers: { Authorization: `Bearer ${token}` } });
      setSucursales(res.data);
    } catch (error) {
      console.error('Error cargando datos:', error);
    } finally {
      if (mostrarLoading) setIsLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  // MEJORA: Optimistic UI (Cero parpadeos)
  const handleToggleEstatus = async (id, estatusActual) => {
    // 1. Cambiamos la interfaz AL INSTANTE para que el usuario lo vea súper rápido
    setSucursales(prevSucursales => 
      prevSucursales.map(s => s.id_sucursal === id ? { ...s, activa: !estatusActual } : s)
    );

    try {
      // 2. Le avisamos al servidor en silencio
      await axios.patch(`http://localhost:3000/api/sucursales/${id}/estatus`, { activa: !estatusActual }, { headers: { Authorization: `Bearer ${token}` } });
    } catch (error) {
      alert('Hubo un error de conexión, revirtiendo cambio...');
      // 3. Si falla, recuperamos los datos reales del servidor en silencio
      fetchData(false); 
    }
  };

  const handleEditClick = (sucursal) => {
    setFormData({
      nombre_sede: sucursal.nombre_sede || '',
      nombre_corto: sucursal.nombre_corto || '',
      direccion: sucursal.direccion || '',
      telefono_contacto: sucursal.telefono_contacto || '',
      email_contacto: sucursal.email_contacto || '',
      tipo_unidad: sucursal.tipo_unidad || '',
      horario_apertura: sucursal.horario_apertura || '',
      horario_cierre: sucursal.horario_cierre || '',
      duracion_consulta_minutos: sucursal.duracion_consulta_minutos || 30,
      coordenadas_lat: sucursal.coordenadas_lat || null,
      coordenadas_lng: sucursal.coordenadas_lng || null,
      id_estado: sucursal.id_estado || '',
      servicios_disponibles: sucursal.servicios_disponibles || [] 
    });
    setEditingId(sucursal.id_sucursal);
    setShowEditModal(true);
  };

  const handleNewClick = () => {
    setFormData(initialState);
    setEditingId(null);
    setShowEditModal(true);
  };

  const handleViewDetails = (sucursal) => setViewingSucursal(sucursal);

  const agregarServicio = () => {
    if (nuevoServicio.trim() !== '') {
      setFormData({ ...formData, servicios_disponibles: [...formData.servicios_disponibles, nuevoServicio.trim()] });
      setNuevoServicio('');
    }
  };

  const quitarServicio = (index) => {
    const nuevos = formData.servicios_disponibles.filter((_, i) => i !== index);
    setFormData({ ...formData, servicios_disponibles: nuevos });
  };

  const getCoordinates = async () => {
    if (!formData.direccion) return alert("Escribe una dirección primero.");
    setIsFetchingCoords(true);
    try {
      const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
      const res = await axios.get(`https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(formData.direccion + ', México')}&key=${apiKey}`);
      if (res.data.status === 'OK') {
        const loc = res.data.results[0].geometry.location;
        setFormData({ ...formData, coordenadas_lat: loc.lat, coordenadas_lng: loc.lng });
      } else {
        alert("Google Maps no encontró la dirección.");
      }
    } catch (e) { alert("Error conectando con Maps"); } 
    finally { setIsFetchingCoords(false); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.coordenadas_lat) return alert("Busca las coordenadas primero.");

    setIsSubmitting(true);
    try {
      if (editingId) {
        await axios.put(`http://localhost:3000/api/sucursales/${editingId}`, formData, { headers: { Authorization: `Bearer ${token}` } });
      } else {
        await axios.post('http://localhost:3000/api/sucursales', formData, { headers: { Authorization: `Bearer ${token}` } });
      }
      setShowEditModal(false);
      fetchData(); 
    } catch (error) {
      alert(error.response?.data?.error || 'Error al guardar');
    } finally {
      setIsSubmitting(false);
    }
  };

  const sucursalesFiltradas = sucursales.filter(s => s.nombre_sede?.toLowerCase().includes(searchTerm.toLowerCase()));

  return (
    <div className="p-4 sm:p-8 min-h-screen bg-slate-50 flex flex-col font-sans">
      
      <div className="mb-6">
        <Link to="/dashboard" className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-600 bg-emerald-50 hover:bg-emerald-100 hover:shadow-sm px-4 py-2 rounded-xl transition-all">
          <ArrowLeft size={16} /> Volver al Panel
        </Link>
      </div>

      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
        <div>
          <h2 className="text-3xl font-extrabold text-slate-800 flex items-center gap-3">
            <div className="p-2.5 bg-gradient-to-br from-emerald-400 to-emerald-600 rounded-xl shadow-lg shadow-emerald-200">
              <Building2 className="text-white" size={24} strokeWidth={2.5}/>
            </div>
            Gestión de Sucursales
          </h2>
          <p className="text-slate-500 mt-2 font-medium">Administra la operación y servicios de tu red de clínicas.</p>
        </div>
        <button onClick={handleNewClick} className="bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white px-6 py-3 rounded-xl font-bold shadow-lg shadow-emerald-200 flex items-center gap-2 transition-all transform hover:-translate-y-0.5">
          <Plus size={20} strokeWidth={3} /> Nueva Sucursal
        </button>
      </div>

      <div className="bg-white p-2 rounded-2xl shadow-sm border border-slate-200 mb-6 flex items-center group focus-within:ring-2 focus-within:ring-emerald-500 focus-within:border-transparent transition-all">
        <div className="p-2 bg-slate-50 rounded-xl text-slate-400 group-focus-within:text-emerald-500 group-focus-within:bg-emerald-50 transition-colors">
          <Search size={20} />
        </div>
        <input type="text" placeholder="Buscar clínica por nombre, código o ciudad..." className="w-full pl-3 pr-4 py-2 outline-none text-slate-700 bg-transparent font-medium" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
      </div>

      <div className="flex-1 bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
        {isLoading ? (
          <div className="flex justify-center items-center h-64"><Loader2 className="animate-spin text-emerald-500 w-12 h-12" /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left min-w-[900px]">
              <thead>
                <tr className="bg-slate-100/50 border-b border-slate-200 text-slate-600 text-xs uppercase tracking-wider font-extrabold">
                  {/* ENCABEZADOS MEJORADOS CON ÍCONOS */}
                  <th className="p-5">
                    <div className="flex items-center gap-2"><Stethoscope size={16} className="text-emerald-500"/> Clínica & Ubicación</div>
                  </th>
                  <th className="p-5">
                    <div className="flex items-center gap-2"><Settings2 size={16} className="text-indigo-500"/> Operación</div>
                  </th>
                  <th className="p-5">
                    <div className="flex items-center gap-2"><Sparkles size={16} className="text-amber-500"/> Servicios Destacados</div>
                  </th>
                  <th className="p-5 text-center">
                    <div className="flex items-center justify-center gap-2"><ShieldCheck size={16} className="text-blue-500"/> Estatus</div>
                  </th>
                  <th className="p-5 text-right">
                    <div className="flex items-center justify-end gap-2"><Wrench size={16} className="text-slate-400"/> Acciones</div>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {sucursalesFiltradas.length > 0 ? sucursalesFiltradas.map(s => (
                  <tr key={s.id_sucursal} className="hover:bg-emerald-50/30 hover:shadow-[inset_4px_0_0_0_#10b981] transition-all group">
                    
                    <td className="p-5">
                      <p className="font-extrabold text-slate-800 text-base group-hover:text-emerald-700 transition-colors">
                        {s.nombre_sede} 
                        {s.nombre_corto && <span className="text-slate-400 font-semibold ml-2 text-sm bg-slate-100 px-2 py-0.5 rounded-lg border border-slate-200">{s.nombre_corto}</span>}
                      </p>
                      <div className="text-xs text-slate-500 mt-2 flex items-center gap-1.5 truncate max-w-[280px] font-medium" title={s.direccion}>
                        <MapPin size={14} className="text-slate-400"/> {s.direccion}
                      </div>
                    </td>
                    
                    <td className="p-5">
                      <div className="flex flex-col gap-2 items-start">
                        <span className={`px-3 py-1 rounded-lg text-xs font-bold border ${getTipoColor(s.tipo_unidad || 'General')}`}>
                          {s.tipo_unidad || 'General'}
                        </span>
                        <div className="flex items-center gap-1.5 text-xs text-slate-500 font-bold bg-slate-50 px-2.5 py-1 rounded-lg border border-slate-200">
                          <Clock size={14} className="text-emerald-500" /> 
                          {s.horario_apertura ? s.horario_apertura.substring(0,5) : '--:--'} a {s.horario_cierre ? s.horario_cierre.substring(0,5) : '--:--'}
                        </div>
                      </div>
                    </td>
                    
                    <td className="p-5">
                      <div className="flex flex-wrap gap-2 max-w-[280px]">
                        {s.servicios_disponibles && s.servicios_disponibles.length > 0 ? (
                          <>
                            {s.servicios_disponibles.slice(0, 3).map((srv, i) => (
                              <span key={i} className={`text-[11px] font-bold px-2.5 py-1 rounded-lg border shadow-sm truncate max-w-[110px] ${getColorForService(srv)}`} title={srv}>
                                {srv}
                              </span>
                            ))}
                            {s.servicios_disponibles.length > 3 && (
                              <span className="bg-slate-800 text-white shadow-md text-[11px] font-bold px-2.5 py-1 rounded-lg border border-slate-700 cursor-help" title="Ver detalles para más servicios">
                                +{s.servicios_disponibles.length - 3}
                              </span>
                            )}
                          </>
                        ) : (
                          <span className="text-xs text-slate-400 font-medium italic bg-slate-50 px-3 py-1 rounded-lg border border-dashed border-slate-200">Sin registrar</span>
                        )}
                      </div>
                    </td>

                    <td className="p-5 text-center">
                      <div className="flex justify-center">
                        {s.activa ? (
                          <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-200 shadow-sm transition-all">
                            <span className="relative flex h-2.5 w-2.5">
                              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
                            </span>
                            Operativa
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-rose-50 text-rose-700 text-xs font-bold border border-rose-200 shadow-sm transition-all">
                            <div className="w-2.5 h-2.5 rounded-full bg-rose-500"></div>
                            Inactiva
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="p-5 text-right">
                      <div className="flex justify-end gap-2.5">
                        <button onClick={() => handleViewDetails(s)} className="p-2.5 bg-white border border-slate-200 hover:border-slate-300 hover:bg-slate-50 hover:text-slate-800 text-slate-500 rounded-xl transition-all shadow-sm hover:shadow" title="Ver expediente">
                          <Eye size={18} strokeWidth={2.5}/>
                        </button>
                        <button onClick={() => handleEditClick(s)} className="p-2.5 bg-blue-50 border border-blue-100 hover:bg-blue-600 hover:text-white text-blue-600 rounded-xl transition-all shadow-sm hover:shadow" title="Editar">
                          <Edit2 size={18} strokeWidth={2.5}/>
                        </button>
                        <button onClick={() => handleToggleEstatus(s.id_sucursal, s.activa)} className={`p-2.5 rounded-xl transition-all shadow-sm hover:shadow border ${s.activa ? 'bg-rose-50 border-rose-100 hover:bg-rose-600 hover:text-white text-rose-600' : 'bg-emerald-50 border-emerald-100 hover:bg-emerald-600 hover:text-white text-emerald-600'}`} title={s.activa ? "Apagar" : "Encender"}>
                          {s.activa ? <PowerOff size={18} strokeWidth={2.5}/> : <Power size={18} strokeWidth={2.5}/>}
                        </button>
                      </div>
                    </td>
                  </tr>
                )) : (
                  <tr><td colSpan="5" className="p-12 text-center text-slate-500 font-medium">No se encontraron clínicas que coincidan con la búsqueda.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ========================================================= */}
      {/* MODAL DE VISTA DETALLADA */}
      {/* ========================================================= */}
      {viewingSucursal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md flex justify-center items-center z-50 p-4">
          <div className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-fade-in-up border border-slate-200">
            
            <div className="p-6 border-b border-slate-100 flex justify-between items-start bg-gradient-to-br from-slate-50 to-white">
              <div>
                <h3 className="text-3xl font-extrabold text-slate-800 tracking-tight">{viewingSucursal.nombre_sede}</h3>
                {viewingSucursal.nombre_corto && <p className="text-slate-500 font-bold mt-1 text-sm bg-slate-100 w-fit px-3 py-1 rounded-lg border border-slate-200">{viewingSucursal.nombre_corto}</p>}
              </div>
              <div className="flex items-center gap-4">
                <button onClick={() => setViewingSucursal(null)} className="text-slate-400 hover:text-slate-700 p-2 bg-white border border-slate-200 rounded-full transition-all shadow-sm hover:shadow"><X size={20} strokeWidth={3}/></button>
              </div>
            </div>
            
            <div className="p-8 overflow-y-auto max-h-[75vh]">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                
                <div className="space-y-4 bg-slate-50 p-5 rounded-2xl border border-slate-100">
                  <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2"><Settings2 size={16}/> Datos Operativos</h4>
                  <div className="flex items-center gap-3 text-sm font-semibold text-slate-700">
                    <div className="p-2 bg-white rounded-lg shadow-sm border border-slate-100"><Building2 size={18} className="text-indigo-500" /></div>
                    <span className={`px-3 py-1 rounded-lg text-xs border ${getTipoColor(viewingSucursal.tipo_unidad || 'General')}`}>{viewingSucursal.tipo_unidad || 'General'}</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm font-semibold text-slate-700">
                     <div className="p-2 bg-white rounded-lg shadow-sm border border-slate-100"><Clock size={18} className="text-emerald-500" /></div>
                     {viewingSucursal.horario_apertura ? viewingSucursal.horario_apertura.substring(0,5) : 'N/A'} hrs - {viewingSucursal.horario_cierre ? viewingSucursal.horario_cierre.substring(0,5) : 'N/A'} hrs
                  </div>
                  <div className="flex items-center gap-3 text-sm font-semibold text-slate-700">
                    <div className="p-2 bg-white rounded-lg shadow-sm border border-slate-100"><Timer size={18} className="text-amber-500" /></div>
                    {viewingSucursal.duracion_consulta_minutos} minutos <span className="text-slate-400 font-normal">/ cita</span>
                  </div>
                </div>

                <div className="space-y-4 bg-slate-50 p-5 rounded-2xl border border-slate-100">
                  <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2"><MapPin size={16}/> Contacto de la Sede</h4>
                  <div className="flex items-center gap-3 text-sm font-semibold text-slate-700">
                    <div className="p-2 bg-white rounded-lg shadow-sm border border-slate-100"><Phone size={18} className="text-blue-500" /></div> 
                    {viewingSucursal.telefono_contacto || 'No registrado'}
                  </div>
                  <div className="flex items-center gap-3 text-sm font-semibold text-slate-700">
                    <div className="p-2 bg-white rounded-lg shadow-sm border border-slate-100"><Mail size={18} className="text-rose-500" /></div>
                    {viewingSucursal.email_contacto || 'No registrado'}
                  </div>
                  <div className="flex items-start gap-3 text-sm font-semibold text-slate-700">
                    <div className="p-2 bg-white rounded-lg shadow-sm border border-slate-100"><MapPin size={18} className="text-emerald-500" /></div>
                    <span className="leading-relaxed">{viewingSucursal.direccion}</span>
                  </div>
                </div>
              </div>

              <div className="mb-8">
                 <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2"><Sparkles size={16}/> Catálogo de Servicios</h4>
                 <div className="flex flex-wrap gap-2.5">
                    {viewingSucursal.servicios_disponibles && viewingSucursal.servicios_disponibles.length > 0 ? (
                      viewingSucursal.servicios_disponibles.map((srv, idx) => (
                        <span key={idx} className={`text-xs font-bold px-4 py-2 rounded-xl border shadow-sm ${getColorForService(srv)}`}>
                          {srv}
                        </span>
                      ))
                    ) : (
                      <span className="text-sm text-slate-400 bg-slate-50 px-4 py-2 rounded-xl border border-dashed border-slate-200">No hay servicios registrados.</span>
                    )}
                 </div>
              </div>

              {viewingSucursal.coordenadas_lat && viewingSucursal.coordenadas_lng && (
                <div>
                   <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2"><Map size={16}/> Ubicación Satelital</h4>
                   <div className="h-56 w-full rounded-2xl overflow-hidden border border-slate-200 relative z-0 shadow-inner">
                    <MapContainer center={[viewingSucursal.coordenadas_lat, viewingSucursal.coordenadas_lng]} zoom={16} scrollWheelZoom={false} style={{ height: '100%', width: '100%' }}>
                      <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                      <Marker position={[viewingSucursal.coordenadas_lat, viewingSucursal.coordenadas_lng]}></Marker>
                    </MapContainer>
                  </div>
                </div>
              )}
            </div>
            
            <div className="p-6 border-t border-slate-100 bg-slate-50 flex justify-end">
               <button onClick={() => setViewingSucursal(null)} className="px-8 py-3 bg-slate-800 text-white rounded-xl font-bold hover:bg-slate-900 transition-all shadow-md hover:shadow-lg flex items-center gap-2">
                 Cerrar Expediente <ChevronRight size={18}/>
               </button>
            </div>
          </div>
        </div>
      )}


      {/* ========================================================= */}
      {/* MODAL DE CREACIÓN / EDICIÓN */}
      {/* ========================================================= */}
      {showEditModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md flex justify-end z-50">
          <div className="bg-white w-full max-w-md h-full shadow-2xl flex flex-col border-l border-slate-200">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h3 className="text-2xl font-extrabold text-slate-800">{editingId ? 'Editar Sucursal' : 'Nueva Sucursal'}</h3>
              <button onClick={() => setShowEditModal(false)} className="text-slate-400 hover:text-slate-700 p-2 bg-white border border-slate-200 rounded-full transition-all hover:shadow"><X size={20} strokeWidth={3}/></button>
            </div>
            
            <div className="p-6 flex-1 overflow-y-auto bg-white">
              <form id="form" onSubmit={handleSubmit} className="space-y-5">
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-black text-slate-700 uppercase mb-2">Nombre Oficial</label>
                    <input required value={formData.nombre_sede} onChange={e => setFormData({...formData, nombre_sede: e.target.value})} className="w-full p-3 border border-slate-200 rounded-xl bg-slate-50 focus:bg-white outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 transition-all font-medium" placeholder="Clínica Centro"/>
                  </div>
                  <div>
                    <label className="block text-xs font-black text-slate-700 uppercase mb-2">Abreviatura</label>
                    <input value={formData.nombre_corto} onChange={e => setFormData({...formData, nombre_corto: e.target.value})} className="w-full p-3 border border-slate-200 rounded-xl bg-slate-50 focus:bg-white outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 transition-all font-medium" placeholder="CEN"/>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-black text-slate-700 uppercase mb-2">Dirección Completa</label>
                  <div className="relative">
                    <textarea required rows="3" value={formData.direccion} onChange={e => setFormData({...formData, direccion: e.target.value, coordenadas_lat: null})} className="w-full p-3 pb-12 border border-slate-200 rounded-xl bg-slate-50 focus:bg-white outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 transition-all resize-none font-medium"></textarea>
                    <button type="button" onClick={getCoordinates} className="absolute bottom-3 right-3 bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold px-4 py-2 rounded-lg shadow-md flex items-center gap-2 transition-all">
                      {formData.coordenadas_lat ? <><CheckCircle2 size={14} className="text-emerald-400"/> Localizada</> : <><Map size={14}/> Ubicar en Mapa</>}
                    </button>
                  </div>
                </div>

                {formData.coordenadas_lat && formData.coordenadas_lng && (
                  <div className="h-40 w-full rounded-2xl overflow-hidden border border-slate-200 relative z-0 mt-2 mb-4 shadow-inner">
                    <MapContainer center={[formData.coordenadas_lat, formData.coordenadas_lng]} zoom={16} scrollWheelZoom={false} style={{ height: '100%', width: '100%' }}>
                      <ChangeView center={[formData.coordenadas_lat, formData.coordenadas_lng]} />
                      <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                      <Marker position={[formData.coordenadas_lat, formData.coordenadas_lng]}></Marker>
                    </MapContainer>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-4 mt-6">
                  <div>
                    <label className="block text-xs font-black text-slate-700 uppercase mb-2">Estado</label>
                    <select value={formData.id_estado} onChange={e => setFormData({...formData, id_estado: e.target.value})} className="w-full p-3 border border-slate-200 rounded-xl bg-slate-50 focus:bg-white outline-none focus:border-emerald-500 font-medium cursor-pointer">
                      <option value="">Selecciona un estado</option>
                      <option value="1">Aguascalientes</option>
                      <option value="2">Baja California</option>
                      <option value="3">Baja California Sur</option>
                      <option value="4">Campeche</option>
                      <option value="5">Chiapas</option>
                      <option value="6">Chihuahua</option>
                      <option value="7">Coahuila</option>
                      <option value="8">Colima</option>
                      <option value="9">Ciudad de México</option>
                      <option value="10">Durango</option>
                      <option value="11">Guanajuato</option>
                      <option value="12">Guerrero</option>
                      <option value="13">Hidalgo</option>
                      <option value="14">Jalisco</option>
                      <option value="15">México (Edomex)</option>
                      <option value="16">Michoacán</option>
                      <option value="17">Morelos</option>
                      <option value="18">Nayarit</option>
                      <option value="19">Nuevo León</option>
                      <option value="20">Oaxaca</option>
                      <option value="21">Puebla</option>
                      <option value="22">Querétaro</option>
                      <option value="23">Quintana Roo</option>
                      <option value="24">San Luis Potosí</option>
                      <option value="25">Sinaloa</option>
                      <option value="26">Sonora</option>
                      <option value="27">Tabasco</option>
                      <option value="28">Tamaulipas</option>
                      <option value="29">Tlaxcala</option>
                      <option value="30">Veracruz</option>
                      <option value="31">Yucatán</option>
                      <option value="32">Zacatecas</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-black text-slate-700 uppercase mb-2">Tipo de Unidad</label>
                    <select value={formData.tipo_unidad} onChange={e => setFormData({...formData, tipo_unidad: e.target.value})} className="w-full p-3 border border-slate-200 rounded-xl bg-slate-50 focus:bg-white outline-none focus:border-emerald-500 font-medium cursor-pointer">
                      <option value="">Selecciona...</option>
                      <option value="UMF">Clínica (UMF)</option>
                      <option value="HGZ">Hospital (HGZ)</option>
                      <option value="Especialidades">Especialidades</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-black text-slate-700 uppercase mb-2">Teléfono</label>
                    <input type="text" value={formData.telefono_contacto} onChange={e => setFormData({...formData, telefono_contacto: e.target.value})} className="w-full p-3 border border-slate-200 rounded-xl bg-slate-50 focus:bg-white outline-none focus:border-emerald-500 font-medium" placeholder="Ej. 4421234567"/>
                  </div>
                  <div>
                    <label className="block text-xs font-black text-slate-700 uppercase mb-2">Correo Institucional</label>
                    <input type="email" value={formData.email_contacto} onChange={e => setFormData({...formData, email_contacto: e.target.value})} className="w-full p-3 border border-slate-200 rounded-xl bg-slate-50 focus:bg-white outline-none focus:border-emerald-500 font-medium" placeholder="@clinica.com"/>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3 bg-slate-50 p-4 rounded-2xl border border-slate-100">
                  <div>
                    <label className="block text-[10px] font-black text-slate-500 uppercase mb-2">Apertura</label>
                    <input type="time" value={formData.horario_apertura} onChange={e => setFormData({...formData, horario_apertura: e.target.value})} className="w-full p-2.5 border border-slate-200 rounded-lg text-sm bg-white font-bold text-slate-700 outline-none" />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-slate-500 uppercase mb-2">Cierre</label>
                    <input type="time" value={formData.horario_cierre} onChange={e => setFormData({...formData, horario_cierre: e.target.value})} className="w-full p-2.5 border border-slate-200 rounded-lg text-sm bg-white font-bold text-slate-700 outline-none" />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-slate-500 uppercase mb-2 flex items-center gap-1">Min / Cita</label>
                    <input type="number" min="5" value={formData.duracion_consulta_minutos} onChange={e => setFormData({...formData, duracion_consulta_minutos: parseInt(e.target.value)})} className="w-full p-2.5 border border-slate-200 rounded-lg text-sm bg-white font-bold text-slate-700 outline-none" />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-black text-slate-700 uppercase mb-2">Gestor de Servicios</label>
                  <div className="flex gap-2 mb-3">
                    <input type="text" placeholder="Escribe un servicio y presiona Enter" value={nuevoServicio} onChange={e => setNuevoServicio(e.target.value)} onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), agregarServicio())} className="flex-1 p-3 border border-slate-200 rounded-xl outline-none text-sm bg-slate-50 focus:bg-white focus:border-emerald-500 font-medium"/>
                    <button type="button" onClick={agregarServicio} className="bg-slate-200 hover:bg-slate-300 text-slate-700 px-5 rounded-xl font-bold text-sm transition-colors shadow-sm">Añadir</button>
                  </div>
                  <div className="flex flex-wrap gap-2 p-3 bg-slate-50 rounded-xl border border-slate-100 min-h-[60px]">
                    {formData.servicios_disponibles.map((srv, idx) => (
                      <span key={idx} className={`text-xs font-bold px-3 py-1.5 rounded-lg flex items-center gap-1.5 shadow-sm border ${getColorForService(srv)}`}>
                        {srv} <X size={14} className="cursor-pointer opacity-50 hover:opacity-100" onClick={() => quitarServicio(idx)} />
                      </span>
                    ))}
                    {formData.servicios_disponibles.length === 0 && <span className="text-xs text-slate-400 mt-2 ml-1 italic font-medium">Aún no hay servicios añadidos...</span>}
                  </div>
                </div>

              </form>
            </div>
            
            <div className="p-6 border-t border-slate-100 bg-slate-50">
              <button type="submit" form="form" disabled={isSubmitting} className="w-full bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white py-4 rounded-xl font-black text-lg transition-all shadow-lg shadow-emerald-200 hover:shadow-xl hover:-translate-y-0.5 flex justify-center items-center gap-3">
                {isSubmitting && <Loader2 className="animate-spin w-6 h-6" />}
                {isSubmitting ? 'GUARDANDO CAMBIOS...' : (editingId ? 'ACTUALIZAR SUCURSAL' : 'CONFIRMAR Y REGISTRAR')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Sucursales;