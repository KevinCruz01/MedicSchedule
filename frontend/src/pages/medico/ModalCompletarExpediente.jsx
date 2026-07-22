import React, { useState, useEffect } from 'react';
import { X, Activity, FileText, Save, Droplet, Phone, Loader2 } from 'lucide-react';
import axios from 'axios';

const ESTADOS_MEXICO = [
  { id: 1, nombre: 'Aguascalientes' }, { id: 2, nombre: 'Baja California' }, { id: 3, nombre: 'Baja California Sur' },
  { id: 4, nombre: 'Campeche' }, { id: 5, nombre: 'Coahuila' }, { id: 6, nombre: 'Colima' },
  { id: 7, nombre: 'Chiapas' }, { id: 8, nombre: 'Chihuahua' }, { id: 9, nombre: 'Ciudad de México' },
  { id: 10, nombre: 'Durango' }, { id: 11, nombre: 'Guanajuato' }, { id: 12, nombre: 'Guerrero' },
  { id: 13, nombre: 'Hidalgo' }, { id: 14, nombre: 'Jalisco' }, { id: 15, nombre: 'Estado de México' },
  { id: 16, nombre: 'Michoacán' }, { id: 17, nombre: 'Morelos' }, { id: 18, nombre: 'Nayarit' },
  { id: 19, nombre: 'Nuevo León' }, { id: 20, nombre: 'Oaxaca' }, { id: 21, nombre: 'Puebla' },
  { id: 22, nombre: 'Querétaro' }, { id: 23, nombre: 'Quintana Roo' }, { id: 24, nombre: 'San Luis Potosí' },
  { id: 25, nombre: 'Sinaloa' }, { id: 26, nombre: 'Sonora' }, { id: 27, nombre: 'Tabasco' },
  { id: 28, nombre: 'Tamaulipas' }, { id: 29, nombre: 'Tlaxcala' }, { id: 30, nombre: 'Veracruz' },
  { id: 31, nombre: 'Yucatán' }, { id: 32, nombre: 'Zacatecas' }
];

const ModalCompletarExpediente = ({ pacienteInfo, onClose, onSuccess }) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoadingData, setIsLoadingData] = useState(true); // Nuevo: Estado de carga
  
  const medicoActivo = JSON.parse(localStorage.getItem('user')) || {};

  const [formData, setFormData] = useState({
    id_estado: '',
    id_institucion_preferida: medicoActivo.id_institucion,
    id_sucursal_preferida: medicoActivo.id_sucursal,
    contacto_emergencia_nombre: '',
    contacto_emergencia_telefono: '',
    grupo_sanguineo: '',
    alergias: 'Ninguna',
    tabaquismo: false,
    alcoholismo: false,
    antecedentes_familiares: '',
    antecedentes_patologicos: '',
    cirugias_previas: ''
  });

  // 1. CARGAR DATOS EXISTENTES AL ABRIR
  useEffect(() => {
    const cargarDatosPrevios = async () => {
      const idPaciente = pacienteInfo?.id_paciente;
      if (!idPaciente) return;

      try {
        const token = localStorage.getItem('token');
        const res = await axios.get(`http://localhost:3000/api/medico/pacientes/${idPaciente}/expediente`, {
          headers: { Authorization: `Bearer ${token}` }
        });

        if (res.data) {
          // Rellenamos el formulario con lo que ya existe en la BD
          setFormData({
            id_estado: res.data.id_estado || '',
            id_institucion_preferida: res.data.id_institucion_preferida || medicoActivo.id_institucion,
            id_sucursal_preferida: res.data.id_sucursal_preferida || medicoActivo.id_sucursal,
            contacto_emergencia_nombre: res.data.contacto_emergencia_nombre || '',
            contacto_emergencia_telefono: res.data.contacto_emergencia_telefono || '',
            grupo_sanguineo: res.data.grupo_sanguineo || '',
            alergias: res.data.alergias || 'Ninguna',
            tabaquismo: res.data.tabaquismo || false,
            alcoholismo: res.data.alcoholismo || false,
            antecedentes_familiares: res.data.antecedentes_familiares || '',
            antecedentes_patologicos: res.data.antecedentes_patologicos || '',
            cirugias_previas: res.data.cirugias_previas || ''
          });
        }
      } catch (error) {
        console.error("Error al recuperar datos del expediente:", error);
      } finally {
        setIsLoadingData(false);
      }
    };

    cargarDatosPrevios();
  }, [pacienteInfo]);

  // 2. GUARDAR CAMBIOS
  const handleSubmit = async (e) => {
    e.preventDefault();
    const idPaciente = pacienteInfo?.id_paciente;

    if (!idPaciente) {
      alert("Error: No se pudo identificar al paciente. Recarga la página.");
      return;
    }

    setIsSubmitting(true);
    try {
      const token = localStorage.getItem('token');
      await axios.put(`http://localhost:3000/api/medico/pacientes/${idPaciente}/expediente`, formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert('¡Expediente actualizado!');
      onSuccess();
      onClose();
    } catch (error) {
      alert('Error al guardar.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl shadow-2xl max-w-3xl w-full my-8 relative flex flex-col">
        
        {/* CABECERA */}
        <div className="bg-slate-800 p-6 rounded-t-3xl flex justify-between items-center text-white shrink-0 sticky top-0 z-10 shadow-md">
          <div>
            <h3 className="text-xl font-black flex items-center gap-2">
              <FileText size={24} className="text-emerald-400" /> Perfil Clínico
            </h3>
            <p className="text-sm text-slate-400 mt-1">Paciente: <span className="text-white font-bold">{pacienteInfo?.paciente}</span></p>
          </div>
          <button onClick={onClose} className="bg-slate-700 hover:bg-rose-500 p-2 rounded-full transition-colors"><X size={20} /></button>
        </div>

        {/* CONTENIDO */}
        {isLoadingData ? (
          <div className="p-20 flex flex-col items-center justify-center text-slate-500">
            <Loader2 size={40} className="animate-spin text-emerald-500 mb-4" />
            <p className="font-bold">Recuperando historial clínico...</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-8 space-y-6 overflow-y-auto max-h-[70vh]">
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* FISIOLOGÍA */}
              <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200">
                <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2"><Droplet size={14} className="text-rose-500" /> Origen y Sangre</h4>
                <div className="space-y-4">
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 block mb-1">Estado de Residencia *</label>
                    <select required value={formData.id_estado} onChange={e => setFormData({...formData, id_estado: e.target.value})} className="w-full p-2.5 bg-white border border-slate-200 rounded-xl text-sm outline-none focus:border-emerald-500">
                      <option value="">Seleccione...</option>
                      {ESTADOS_MEXICO.map(e => <option key={e.id} value={e.id}>{e.nombre}</option>)}
                    </select>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="col-span-2">
                      <label className="text-[10px] font-bold text-slate-500 block mb-1">Grupo Sanguíneo</label>
                      <select value={formData.grupo_sanguineo} onChange={e => setFormData({...formData, grupo_sanguineo: e.target.value})} className="w-full p-2.5 bg-white border border-slate-200 rounded-xl text-sm font-bold outline-none">
                        <option value="">N/D</option>
                        {['A+', 'O+', 'B+', 'AB+', 'A-', 'O-', 'B-', 'AB-'].map(t => <option key={t} value={t}>{t}</option>)}
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-rose-500 block mb-1">Alergias</label>
                    <input type="text" value={formData.alergias} onChange={e => setFormData({...formData, alergias: e.target.value})} className="w-full p-2.5 bg-white border border-slate-200 rounded-xl text-sm outline-none focus:border-rose-500" />
                  </div>
                </div>
              </div>

              {/* EMERGENCIAS */}
              <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200">
                <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2"><Phone size={14} className="text-emerald-500" /> Emergencias</h4>
                <div className="space-y-4">
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 block mb-1">Contacto Familiar</label>
                    <input type="text" value={formData.contacto_emergencia_nombre} onChange={e => setFormData({...formData, contacto_emergencia_nombre: e.target.value})} className="w-full p-2.5 bg-white border border-slate-200 rounded-xl text-sm outline-none focus:border-emerald-500" />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 block mb-1">Teléfono</label>
                    <input type="tel" value={formData.contacto_emergencia_telefono} onChange={e => setFormData({...formData, contacto_emergencia_telefono: e.target.value})} className="w-full p-2.5 bg-white border border-slate-200 rounded-xl text-sm outline-none focus:border-emerald-500" />
                  </div>
                </div>
              </div>
            </div>

            {/* INTERROGATORIO */}
            <div className="bg-emerald-50/50 p-6 rounded-2xl border border-emerald-100">
              <h4 className="text-xs font-black text-emerald-700 uppercase tracking-widest mb-6 flex items-center gap-2"><Activity size={16} /> Interrogatorio Médico</h4>
              
              <div className="flex gap-8 mb-6 bg-white p-4 rounded-xl border border-emerald-100">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input type="checkbox" checked={formData.tabaquismo} onChange={e => setFormData({...formData, tabaquismo: e.target.checked})} className="w-5 h-5 accent-emerald-600 rounded" />
                  <span className="text-sm font-bold text-slate-700">Tabaquismo</span>
                </label>
                <label className="flex items-center gap-3 cursor-pointer">
                  <input type="checkbox" checked={formData.alcoholismo} onChange={e => setFormData({...formData, alcoholismo: e.target.checked})} className="w-5 h-5 accent-emerald-600 rounded" />
                  <span className="text-sm font-bold text-slate-700">Alcoholismo</span>
                </label>
              </div>

              <div className="space-y-4">
                {['antecedentes_familiares', 'antecedentes_patologicos', 'cirugias_previas'].map(field => (
                  <div key={field}>
                    <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">{field.replace('_', ' ')}</label>
                    <textarea rows="2" value={formData[field]} onChange={e => setFormData({...formData, [field]: e.target.value})} className="w-full p-3 bg-white border border-emerald-200 rounded-xl text-sm outline-none focus:border-emerald-500 resize-none"></textarea>
                  </div>
                ))}
              </div>
            </div>
          </form>
        )}

        {/* FOOTER */}
        {!isLoadingData && (
          <div className="p-6 border-t border-slate-200 flex justify-end gap-3 bg-white rounded-b-3xl shrink-0 sticky bottom-0">
            <button type="button" onClick={onClose} className="px-6 py-3 bg-slate-100 text-slate-600 font-bold text-sm rounded-xl hover:bg-slate-200 transition-colors">Cancelar</button>
            <button type="submit" onClick={handleSubmit} disabled={isSubmitting} className="px-6 py-3 bg-emerald-600 text-white font-bold text-sm rounded-xl hover:bg-emerald-700 flex items-center gap-2 shadow-lg disabled:bg-emerald-400">
              {isSubmitting ? 'Guardando...' : <><Save size={18} /> Guardar Perfil Clínico</>}
            </button>
          </div>
        )}

      </div>
    </div>
  );
};

export default ModalCompletarExpediente;