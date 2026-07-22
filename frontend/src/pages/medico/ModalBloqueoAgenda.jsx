import React, { useState } from 'react';
import axios from 'axios';
import { X, CalendarX, AlertOctagon, Clock, Info } from 'lucide-react';

const ModalBloqueoAgenda = ({ onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    titulo: '',
    tipo: 'Emergencia Medica',
    fecha: '',
    hora_inicio: '',
    hora_fin: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [resultado, setResultado] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // 🎯 Formato ISO crudo sin Z y sin offsets: "2024-04-11T15:30:00"
      const fechaInicioLocal = `${formData.fecha}T${formData.hora_inicio}:00`;
      const fechaFinLocal = `${formData.fecha}T${formData.hora_fin}:00`;

      const token = localStorage.getItem('token');
      const { data } = await axios.post('http://localhost:3000/api/medico/agenda/bloquear', {
        titulo: formData.titulo,
        tipo: formData.tipo,
        fecha_inicio: fechaInicioLocal,
        fecha_fin: fechaFinLocal
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      // Mostrar la pantalla de éxito con el conteo de afectadas
      setResultado(data);
    } catch (error) {
      alert(error.response?.data?.error || 'Error al procesar el bloqueo.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 backdrop-blur-sm p-4 animate-fade-in">
      <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full relative overflow-hidden">
        
        <div className="bg-rose-600 p-6 flex justify-between items-center text-white">
          <h3 className="text-lg font-black flex items-center gap-2">
            <CalendarX size={22} /> Bloqueo de Emergencia
          </h3>
          {!resultado && (
            <button onClick={onClose} className="hover:bg-rose-500 p-2 rounded-full transition-colors">
              <X size={20} />
            </button>
          )}
        </div>

        {/* PANTALLA 1: FORMULARIO */}
        {!resultado ? (
          <form onSubmit={handleSubmit} className="p-6 space-y-5">
            <div className="bg-rose-50 border border-rose-100 p-4 rounded-xl flex gap-3 text-rose-800 text-sm">
              <AlertOctagon className="shrink-0 text-rose-500" />
              <p>Cualquier cita programada dentro de este horario será cancelada y enviada al <strong>Asistente de Reprogramación Automática</strong>.</p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase block mb-1">Motivo del Bloqueo</label>
                <input required type="text" placeholder="Ej. Cirugía de urgencia" value={formData.titulo} onChange={e => setFormData({...formData, titulo: e.target.value})} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-rose-500" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="text-xs font-bold text-slate-500 uppercase block mb-1">Fecha</label>
                  <input required type="date" value={formData.fecha} onChange={e => setFormData({...formData, fecha: e.target.value})} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-rose-500" />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase block mb-1">Hora Inicio</label>
                  <input required type="time" value={formData.hora_inicio} onChange={e => setFormData({...formData, hora_inicio: e.target.value})} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-rose-500" />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase block mb-1">Hora Fin</label>
                  <input required type="time" value={formData.hora_fin} onChange={e => setFormData({...formData, hora_fin: e.target.value})} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-rose-500" />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-500 uppercase block mb-1">Tipo de Bloqueo</label>
                <select value={formData.tipo} onChange={e => setFormData({...formData, tipo: e.target.value})} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-rose-500">
                  <option value="Emergencia Medica">Emergencia Médica</option>
                  <option value="Personal">Asunto Personal / Imprevisto</option>
                  <option value="Capacitacion">Capacitación / Congreso</option>
                  <option value="Festivo">Día Festivo</option>
                  <option value="Vacaciones">Vacaciones</option>
                </select>
              </div>

            </div>

            <div className="pt-4 border-t border-slate-100 flex gap-3">
              <button type="button" onClick={onClose} className="flex-1 py-3 bg-slate-100 text-slate-600 font-bold rounded-xl hover:bg-slate-200">Cancelar</button>
              <button type="submit" disabled={isSubmitting} className="flex-1 py-3 bg-rose-600 text-white font-bold rounded-xl hover:bg-rose-700 disabled:opacity-50">
                {isSubmitting ? 'Bloqueando...' : 'Confirmar Bloqueo'}
              </button>
            </div>
          </form>
        ) : (
          
          /* PANTALLA 2: RESULTADO Y RESUMEN */
          <div className="p-8 text-center space-y-6">
            <div className="mx-auto w-16 h-16 bg-rose-100 text-rose-600 rounded-full flex items-center justify-center mb-4">
              <CalendarX size={32} />
            </div>
            <h3 className="text-2xl font-black text-slate-800">Agenda Bloqueada</h3>
            
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-left">
              <p className="text-sm text-slate-600 flex items-center gap-2 mb-2"><Clock size={16}/> El horario ha sido cerrado.</p>
              <div className="flex items-start gap-3 mt-4 pt-4 border-t border-slate-200">
                <Info className="text-emerald-500 shrink-0 mt-1" size={20}/>
                <div>
                  <p className="font-bold text-slate-800">
                    {resultado.citas_afectadas} {resultado.citas_afectadas === 1 ? 'cita enviada' : 'citas enviadas'} a reprogramación.
                  </p>
                  <p className="text-xs text-slate-500 mt-1">El sistema notificará a los pacientes automáticamente y la recepción ya puede ver el estatus.</p>
                </div>
              </div>
            </div>

            <button onClick={() => { onSuccess(); onClose(); }} className="w-full py-3 bg-slate-800 text-white font-bold rounded-xl hover:bg-slate-900">
              Entendido, volver a mi agenda
            </button>
          </div>
        )}

      </div>
    </div>
  );
};

export default ModalBloqueoAgenda;