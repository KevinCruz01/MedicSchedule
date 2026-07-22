import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { 
  ArrowLeft, Activity, FileText, Pill, Plus, Trash2, Save, 
  CheckCircle2, AlertCircle, AlertTriangle, HeartPulse, History, Search, Printer, X, Eye, ShieldCheck
} from 'lucide-react';
import QRCode from 'react-qr-code';

const QRCodeComponent = QRCode.default || QRCode;

const SalaConsulta = () => {
  const { id_cita } = useParams();
  const navigate = useNavigate();
  const [pacienteData, setPacienteData] = useState(null);
  const [perfilClinico, setPerfilClinico] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [alert, setAlert] = useState({ show: false, type: '', message: '' });
  
  // TABS Y MODALES
  const [activeTab, setActiveTab] = useState('consulta'); 
  const [showRecetaModal, setShowRecetaModal] = useState(false);
  const [showPerfilModal, setShowPerfilModal] = useState(false);
  const [recetaGenerada, setRecetaGenerada] = useState(null);
  
  // ESTADOS PARA EL HISTORIAL Y FILTROS
  const [historialBD, setHistorialBD] = useState([]);
  const [textoBusqueda, setTextoBusqueda] = useState('');
  const [consultaSeleccionada, setConsultaSeleccionada] = useState(null);

  const token = localStorage.getItem('token');
  const headers = { Authorization: `Bearer ${token}` };

  // ==========================================
  // ESTADOS DEL FORMULARIO
  // ==========================================
  const [signosVitales, setSignosVitales] = useState({ 
    presion_sistolica: '', 
    presion_diastolica: '', 
    temperatura: '', 
    frecuencia_cardiaca: '', 
    saturacion_oxigeno: '', 
    peso: '', 
    talla: '' 
  });
  const [diagnostico, setDiagnostico] = useState('');
  const [notasInternas, setNotasInternas] = useState('');
  const [indicaciones, setIndicaciones] = useState('');
  const [diasVigencia, setDiasVigencia] = useState(3);
  
  const [medicamentos, setMedicamentos] = useState([{ 
    nombre: '', dosis: '', cantidad: '', frecuencia: '', duracion: '', instrucciones: '' 
  }]);

  useEffect(() => {
    fetchDetalles();
  }, [id_cita]);

  const fetchDetalles = async () => {
    try {
      const res = await axios.get(`http://localhost:3000/api/medico/consulta/${id_cita}`, { headers });
      setPacienteData(res.data);
      const id_paciente = res.data.pacientes.id_paciente;
      
      // Traer historial y perfil al mismo tiempo
      fetchHistorial(id_paciente);
      fetchPerfilClinico(id_paciente);
    } catch (error) {
      showAlert('error', 'Error al cargar expediente del paciente.');
      setIsLoading(false);
    }
  };

  const fetchHistorial = async (id_paciente) => {
    try {
      const res = await axios.get(`http://localhost:3000/api/medico/consulta/historial/${id_paciente}`, { headers });
      setHistorialBD(res.data);
    } catch (error) {
      console.error("Error cargando historial");
    } finally {
      setIsLoading(false);
    }
  };

  // 👇 AQUÍ ESTÁ EL GOLPE CERTERO: Corrección de la URL del backend
  const fetchPerfilClinico = async (id_paciente) => {
    try {
      const res = await axios.get(`http://localhost:3000/api/medico/pacientes/${id_paciente}/expediente`, { headers });
      setPerfilClinico(res.data);
    } catch (error) {
      console.error("Error cargando perfil clínico", error);
    }
  };

  const showAlert = (type, message) => {
    setAlert({ show: true, type, message });
    setTimeout(() => setAlert({ show: false, type: '', message: '' }), 5000);
  };

  // Lógica de Medicamentos
  const addMedicamento = () => setMedicamentos([...medicamentos, { nombre: '', dosis: '', cantidad: '', frecuencia: '', duracion: '', instrucciones: '' }]);
  const removeMedicamento = (index) => setMedicamentos(medicamentos.filter((_, i) => i !== index));
  const handleMedChange = (index, campo, valor) => {
    const nuevos = [...medicamentos];
    nuevos[index][campo] = valor;
    setMedicamentos(nuevos);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!diagnostico) return showAlert('error', 'El diagnóstico principal es obligatorio.');
    
    const medsValidos = medicamentos.filter(m => m.nombre.trim() !== '');
    if (medsValidos.length === 0) return showAlert('error', 'Debes recetar al menos un medicamento válido.');

    setIsSubmitting(true);
    try {
      // Formateamos los números de los signos vitales
      const signosFormateados = {
        peso: parseFloat(signosVitales.peso) || null,
        talla: parseFloat(signosVitales.talla) || null,
        temperatura: parseFloat(signosVitales.temperatura) || null,
        presion_sistolica: parseInt(signosVitales.presion_sistolica) || null,
        presion_diastolica: parseInt(signosVitales.presion_diastolica) || null,
        saturacion_oxigeno: parseInt(signosVitales.saturacion_oxigeno) || null,
        frecuencia_cardiaca: parseInt(signosVitales.frecuencia_cardiaca) || null
      };

      const payload = {
        signos_vitales: signosFormateados,
        diagnostico,
        notas_internas: notasInternas,
        medicamentos: medsValidos,
        indicaciones_adicionales: indicaciones,
        dias_vigencia: diasVigencia
      };

      const res = await axios.post(`http://localhost:3000/api/medico/consulta/${id_cita}/finalizar`, payload, { headers });
      
      setRecetaGenerada({
        ...payload, 
        qr_token: res.data.qr_token,
        folio_unico: res.data.folio_unico,
        fecha_emision: res.data.fecha_emision,
        vigencia_hasta: res.data.vigencia_hasta,
        medico: JSON.parse(localStorage.getItem('user'))?.nombre_completo,
        especialidad: 'Medicina General'
      });
      
      showAlert('success', 'Consulta finalizada. Generando receta...');
      setShowRecetaModal(true); 

    } catch (error) {
      showAlert('error', error.response?.data?.error || 'Error al guardar la consulta.');
      setIsSubmitting(false);
    }
  };

  const handleImprimir = () => {
    window.print();
  };

  const cerrarYVolver = () => {
    setShowRecetaModal(false);
    navigate('/medico');
  };

  // Lógica del Filtro Inteligente
  const historialFiltrado = historialBD.filter(item => {
    const busqueda = textoBusqueda.toLowerCase();
    return (
      item.diagnostico?.toLowerCase().includes(busqueda) ||
      item.medico?.toLowerCase().includes(busqueda) ||
      item.fecha?.includes(busqueda)
    );
  });

  // ... Aquí hacia abajo se queda exactamente igual tu código del return (HTML) ...

  if (isLoading) return <div className="min-h-screen bg-slate-50 flex items-center justify-center text-slate-500 font-bold">Cargando expediente...</div>;

  return (
    <div className="min-h-screen bg-slate-50 font-sans pb-12">
      
      <style>
        {`
          @media print {
            body * { visibility: hidden; }
            #area-impresion, #area-impresion * { visibility: visible; }
            #area-impresion { position: absolute; left: 0; top: 0; width: 100%; margin: 0; padding: 20px; box-shadow: none; border: none; }
            .no-print { display: none !important; }
          }
        `}
      </style>

      {/* ALERTAS */}
      {alert.show && (
        <div className={`fixed top-6 right-6 z-50 flex items-center gap-2 px-4 py-3 rounded-lg shadow-lg text-sm font-bold text-white transition-all no-print ${alert.type === 'success' ? 'bg-emerald-500' : 'bg-rose-500'}`}>
          {alert.type === 'success' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
          {alert.message}
        </div>
      )}

      {/* CABECERA PACIENTE */}
      <div className="bg-white border-b border-slate-200 sticky top-0 z-10 shadow-sm no-print">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <Link to="/medico" className="inline-flex items-center text-xs font-bold text-slate-400 hover:text-emerald-500 transition-colors mb-4">
            <ArrowLeft size={14} className="mr-1" /> Abandonar Consulta
          </Link>
          
          <div className="flex flex-col md:flex-row justify-between md:items-end gap-4">
            <div>
              <h1 className="text-3xl font-extrabold text-slate-800 flex items-center gap-3">
                <HeartPulse className="text-emerald-500" size={32} /> 
                {pacienteData?.pacientes?.usuarios?.nombre_completo}
              </h1>
              <div className="flex items-center gap-4 mt-2 text-sm font-bold text-slate-500">
                <span>{pacienteData?.pacientes?.edad} años</span>
                <span>•</span>
                <span>{pacienteData?.pacientes?.sexo}</span>
                <span>•</span>
                <span className="flex items-center gap-1">Sangre: <span className="text-rose-500">{perfilClinico?.grupo_sanguineo || 'N/D'}</span></span>
              </div>
            </div>
            
            <div className="flex flex-col items-end gap-2">
              {pacienteData?.pacientes?.alergias && (
                <div className="bg-rose-50 border border-rose-200 px-4 py-3 rounded-xl max-w-sm">
                  <p className="text-[10px] font-black text-rose-500 uppercase tracking-wider flex items-center gap-1 mb-1">
                    <AlertTriangle size={12} /> Precaución Alergias
                  </p>
                  <p className="text-sm font-bold text-rose-700">{pacienteData.pacientes.alergias}</p>
                </div>
              )}
              <button onClick={() => setShowPerfilModal(true)} className="flex items-center gap-2 px-4 py-2 bg-slate-800 text-white rounded-xl text-xs font-bold hover:bg-slate-700 shadow-lg transition-all">
                <ShieldCheck size={16}/> VER PERFIL CLÍNICO
              </button>
            </div>
          </div>

          <div className="flex gap-6 mt-8 border-b border-slate-200">
            <button onClick={() => setActiveTab('consulta')} className={`pb-3 font-bold text-sm flex items-center gap-2 transition-colors ${activeTab === 'consulta' ? 'text-emerald-600 border-b-2 border-emerald-600' : 'text-slate-400 hover:text-slate-600'}`}>
              <Activity size={18} /> Consulta de Hoy
            </button>
            <button onClick={() => setActiveTab('expediente')} className={`pb-3 font-bold text-sm flex items-center gap-2 transition-colors ${activeTab === 'expediente' ? 'text-emerald-600 border-b-2 border-emerald-600' : 'text-slate-400 hover:text-slate-600'}`}>
              <History size={18} /> Expediente Histórico
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 mt-8 no-print">
        
        {/* ==================== PESTAÑA 1: CONSULTA ACTUAL ==================== */}
        {activeTab === 'consulta' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-fade-in-up">
            
            {/* CONTENEDOR FORMULARIO */}
            <div className="lg:col-span-8 space-y-6">
              <form id="consultaForm" onSubmit={handleSubmit} className="space-y-6">
                
                {/* 1. SIGNOS VITALES */}
                <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
                  <h3 className="text-sm font-black text-slate-500 uppercase tracking-wider mb-4 flex items-center gap-2">
                    <Activity size={16} className="text-emerald-500" /> 1. Signos Vitales
                  </h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Sistólica (mmHg)</label>
                      <input type="number" placeholder="120" value={signosVitales.presion_sistolica} onChange={e => setSignosVitales({...signosVitales, presion_sistolica: e.target.value})} className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm font-semibold outline-none focus:border-emerald-500" />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Diastólica (mmHg)</label>
                      <input type="number" placeholder="80" value={signosVitales.presion_diastolica} onChange={e => setSignosVitales({...signosVitales, presion_diastolica: e.target.value})} className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm font-semibold outline-none focus:border-emerald-500" />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Sat. Oxígeno (%)</label>
                      <input type="number" placeholder="98" value={signosVitales.saturacion_oxigeno} onChange={e => setSignosVitales({...signosVitales, saturacion_oxigeno: e.target.value})} className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm font-semibold outline-none focus:border-emerald-500" />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Frec. Cardiaca</label>
                      <input type="number" placeholder="80" value={signosVitales.frecuencia_cardiaca} onChange={e => setSignosVitales({...signosVitales, frecuencia_cardiaca: e.target.value})} className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm font-semibold outline-none focus:border-emerald-500" />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Temp (°C)</label>
                      <input type="number" step="0.1" placeholder="36.5" value={signosVitales.temperatura} onChange={e => setSignosVitales({...signosVitales, temperatura: e.target.value})} className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm font-semibold outline-none focus:border-emerald-500" />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Peso (kg)</label>
                      <input type="number" step="0.1" placeholder="75.5" value={signosVitales.peso} onChange={e => setSignosVitales({...signosVitales, peso: e.target.value})} className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm font-semibold outline-none focus:border-emerald-500" />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Talla (cm)</label>
                      <input type="number" placeholder="170" value={signosVitales.talla} onChange={e => setSignosVitales({...signosVitales, talla: e.target.value})} className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm font-semibold outline-none focus:border-emerald-500" />
                    </div>
                  </div>
                </div>

                {/* 2. EVALUACIÓN Y NOTAS */}
                <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
                  <h3 className="text-sm font-black text-slate-500 uppercase tracking-wider mb-4 flex items-center gap-2">
                    <FileText size={16} className="text-emerald-500" /> 2. Evaluación Clínica
                  </h3>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Diagnóstico Principal *</label>
                      <textarea required value={diagnostico} onChange={e => setDiagnostico(e.target.value)} rows="2" placeholder="Diagnóstico detallado..." className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium outline-none focus:border-emerald-500 resize-none"></textarea>
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Notas Internas (No visibles en receta)</label>
                      <textarea value={notasInternas} onChange={e => setNotasInternas(e.target.value)} rows="2" placeholder="Observaciones privadas..." className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium outline-none focus:border-emerald-500 resize-none"></textarea>
                    </div>
                  </div>
                </div>

                {/* 3. RECETA DIGITAL */}
                <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
                  <div className="flex justify-between items-center mb-6">
                    <h3 className="text-sm font-black text-slate-500 uppercase tracking-wider flex items-center gap-2">
                      <Pill size={16} className="text-emerald-500" /> 3. Receta Médica
                    </h3>
                    <div className="flex items-center gap-2">
                      <label className="text-[10px] font-bold text-slate-400 uppercase">Vigencia (Días)</label>
                      <input type="number" min="1" max="30" value={diasVigencia} onChange={e => setDiasVigencia(e.target.value)} className="w-16 p-1 text-center bg-slate-50 border border-slate-200 rounded-lg text-sm font-bold outline-none focus:border-emerald-500" />
                    </div>
                  </div>

                  <div className="space-y-3 mb-6">
                    {medicamentos.map((med, index) => (
                      <div key={index} className="flex flex-col gap-2 bg-slate-50 p-4 rounded-xl border border-slate-100 relative">
                        {medicamentos.length > 1 && (
                          <button type="button" onClick={() => removeMedicamento(index)} className="absolute -top-2 -right-2 p-1.5 bg-white text-slate-400 hover:text-rose-500 shadow-md border rounded-full transition-colors"><Trash2 size={14} /></button>
                        )}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          <input type="text" placeholder="Nombre (Ej. Omeprazol 20mg)" value={med.nombre} onChange={e => handleMedChange(index, 'nombre', e.target.value)} className="w-full p-2 bg-white border border-slate-200 rounded-lg text-sm font-bold outline-none focus:border-emerald-500" />
                          <input type="text" placeholder="Dosis (Ej. 1 cápsula)" value={med.dosis} onChange={e => handleMedChange(index, 'dosis', e.target.value)} className="w-full p-2 bg-white border border-slate-200 rounded-lg text-sm outline-none focus:border-emerald-500" />
                        </div>
                        <div className="grid grid-cols-3 gap-3">
                          <input type="text" placeholder="Cada X hrs" value={med.frecuencia} onChange={e => handleMedChange(index, 'frecuencia', e.target.value)} className="w-full p-2 bg-white border border-slate-200 rounded-lg text-sm outline-none focus:border-emerald-500" />
                          <input type="text" placeholder="Por X días" value={med.duracion} onChange={e => handleMedChange(index, 'duracion', e.target.value)} className="w-full p-2 bg-white border border-slate-200 rounded-lg text-sm outline-none focus:border-emerald-500" />
                          <input type="text" placeholder="Cant. Total (Ej. 14)" value={med.cantidad} onChange={e => handleMedChange(index, 'cantidad', e.target.value)} className="w-full p-2 bg-white border border-slate-200 rounded-lg text-sm outline-none focus:border-emerald-500" />
                        </div>
                        <input type="text" placeholder="Instrucciones especiales (Ej. Tomar en ayunas)" value={med.instrucciones} onChange={e => handleMedChange(index, 'instrucciones', e.target.value)} className="w-full p-2 bg-emerald-50 border border-emerald-100 rounded-lg text-xs font-medium outline-none focus:border-emerald-500" />
                      </div>
                    ))}
                    <button type="button" onClick={addMedicamento} className="w-full py-3 border-2 border-dashed border-slate-200 hover:border-emerald-400 hover:text-emerald-600 text-slate-400 font-bold text-sm rounded-xl transition-colors flex justify-center items-center gap-2">
                      <Plus size={16} /> Añadir Medicamento
                    </button>
                  </div>

                  <div className="mt-6 pt-4 border-t border-slate-100">
                    <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Indicaciones Generales (Para la receta)</label>
                    <textarea value={indicaciones} onChange={e => setIndicaciones(e.target.value)} rows="2" placeholder="Reposo relativo, dieta blanda..." className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-200 resize-none mb-4"></textarea>
                  </div>

                  <button type="submit" disabled={isSubmitting} className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-400 text-white font-bold py-4 rounded-xl shadow-lg shadow-emerald-200 transition-all flex justify-center items-center gap-2">
                    {isSubmitting ? 'PROCESANDO...' : <><Save size={20} /> FINALIZAR CONSULTA Y GENERAR RECETA</>}
                  </button>
                </div>
              </form>
            </div>

            {/* SIDEBAR TIMELINE RAPIDO */}
            <div className="lg:col-span-4 hidden lg:block">
              <div className="bg-slate-100 p-6 rounded-3xl border border-slate-200 h-full">
                <h3 className="text-sm font-black text-slate-500 uppercase tracking-wider mb-6 flex items-center gap-2">
                  <History size={16} /> Resumen Histórico
                </h3>
                
                {historialBD.length === 0 ? (
                  <p className="text-sm text-slate-400 text-center py-4">No hay consultas previas.</p>
                ) : (
                  <div className="space-y-6 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-slate-300 before:to-transparent">
                    {historialBD.slice(0, 3).map((item, i) => (
                      <div key={i} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                        <div className="flex items-center justify-center w-10 h-10 rounded-full border border-white bg-slate-200 text-slate-500 shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2">
                          <FileText size={16} />
                        </div>
                        <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] p-4 rounded-2xl bg-white shadow-sm border border-slate-200 cursor-pointer hover:border-emerald-400 transition-colors" onClick={() => setConsultaSeleccionada(item)}>
                          <p className="text-[10px] font-black uppercase text-emerald-500 mb-1">{item.fecha}</p>
                          <h4 className="text-sm font-bold text-slate-800 mb-1 truncate">{item.diagnostico}</h4>
                          <p className="text-xs text-slate-500 truncate">Dr. {item.medico}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                
                {historialBD.length > 0 && (
                  <button onClick={() => setActiveTab('expediente')} className="w-full mt-8 py-3 bg-white text-slate-600 border border-slate-300 font-bold text-sm rounded-xl hover:bg-slate-50 transition-colors">
                    Ver Expediente Completo
                  </button>
                )}
              </div>
            </div>

          </div>
        )}

        {/* ==================== PESTAÑA 2: EXPEDIENTE COMPLETO ==================== */}
        {activeTab === 'expediente' && (
          <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm animate-fade-in">
            <div className="flex flex-col md:flex-row justify-between md:items-center mb-6 gap-4">
              <h3 className="text-xl font-bold text-slate-800">Archivo Maestro</h3>
              <div className="relative w-full md:w-96">
                <Search size={18} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" />
                <input 
                  type="text" 
                  placeholder="Buscar por diagnóstico, médico o fecha..." 
                  value={textoBusqueda}
                  onChange={(e) => setTextoBusqueda(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-200" 
                />
              </div>
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-left border-collapse">
                <thead className="bg-slate-50">
                  <tr className="border-b border-slate-200">
                    <th className="py-4 px-6 text-xs font-black text-slate-500 uppercase tracking-wider">Fecha / Médico</th>
                    <th className="py-4 px-6 text-xs font-black text-slate-500 uppercase tracking-wider">Diagnóstico Principal</th>
                    <th className="py-4 px-6 text-xs font-black text-slate-500 uppercase tracking-wider">Signos Clave</th>
                    <th className="py-4 px-6 text-xs font-black text-slate-500 uppercase tracking-wider text-right">Acción</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {historialFiltrado.length === 0 ? (
                    <tr>
                      <td colSpan="4" className="py-8 text-center text-slate-400 font-medium">No se encontraron registros.</td>
                    </tr>
                  ) : (
                    historialFiltrado.map((item, i) => (
                      <tr key={i} className="hover:bg-slate-50/80 transition-colors">
                        <td className="py-4 px-6">
                          <div className="font-bold text-sm text-emerald-600 mb-1">{item.fecha}</div>
                          <div className="text-xs text-slate-500 font-medium">Dr. {item.medico}</div>
                        </td>
                        <td className="py-4 px-6 text-sm font-medium text-slate-800 max-w-xs truncate">{item.diagnostico}</td>
                        <td className="py-4 px-6">
                          <div className="flex gap-3 text-[10px] font-bold">
                            <span className="bg-white border px-2 py-1 rounded shadow-sm text-slate-600">PA: <span className="text-slate-800">{item.signos?.presion_sistolica || 'N/A'}/{item.signos?.presion_diastolica || 'N/A'}</span></span>
                            <span className="bg-white border px-2 py-1 rounded shadow-sm text-slate-600">O2: <span className="text-slate-800">{item.signos?.saturacion_oxigeno || 'N/A'}%</span></span>
                          </div>
                        </td>
                        <td className="py-4 px-6 text-right">
                          <button 
                            onClick={() => setConsultaSeleccionada(item)}
                            className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-50 text-emerald-600 hover:bg-emerald-500 hover:text-white rounded-lg font-bold text-xs transition-colors"
                          >
                            <Eye size={14} /> Ver Detalle
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* ==================== MODAL PERFIL CLÍNICO ==================== */}
      {showPerfilModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-fade-in no-print">
          <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full p-8 relative">
            <button onClick={() => setShowPerfilModal(false)} className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 bg-slate-100 p-2 rounded-full"><X size={20}/></button>
            <h3 className="text-xl font-black text-slate-800 mb-6 flex items-center gap-2"><ShieldCheck className="text-emerald-500" size={28}/> Perfil Clínico Estático</h3>
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Tabaquismo</p>
                  <p className={`font-bold text-sm ${perfilClinico?.tabaquismo ? 'text-rose-600' : 'text-emerald-600'}`}>{perfilClinico?.tabaquismo ? 'Positivo' : 'Negativo'}</p>
                </div>
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Alcoholismo</p>
                  <p className={`font-bold text-sm ${perfilClinico?.alcoholismo ? 'text-amber-600' : 'text-emerald-600'}`}>{perfilClinico?.alcoholismo ? 'Positivo' : 'Negativo'}</p>
                </div>
              </div>
              <div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Antecedentes Familiares</p>
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 text-sm font-medium text-slate-700">{perfilClinico?.antecedentes_familiares || 'No reportados.'}</div>
              </div>
              <div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Antecedentes Patológicos</p>
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 text-sm font-medium text-slate-700">{perfilClinico?.antecedentes_patologicos || 'Ninguno.'}</div>
              </div>
              <div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Cirugías Previas</p>
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 text-sm font-medium text-slate-700">{perfilClinico?.cirugias_previas || 'No refiere.'}</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== MODAL DETALLE DE CONSULTA HISTÓRICA ==================== */}
      {consultaSeleccionada && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4 animate-fade-in no-print">
          <div className="bg-white rounded-3xl shadow-xl w-full max-w-3xl overflow-hidden flex flex-col max-h-[90vh]">
            
            <div className="bg-slate-800 p-5 flex justify-between items-center text-white shrink-0">
              <h3 className="font-bold flex items-center gap-2"><History size={18} /> Detalle de Consulta: {consultaSeleccionada.fecha}</h3>
              <button onClick={() => setConsultaSeleccionada(null)} className="text-slate-400 hover:text-white"><X size={24} /></button>
            </div>

            <div className="p-8 overflow-y-auto bg-slate-50 space-y-6 flex-1">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                  <p className="text-[10px] font-black text-emerald-500 uppercase mb-1">Médico Tratante</p>
                  <p className="font-bold text-slate-700">{consultaSeleccionada.medico}</p>
                </div>
                <div className="flex-1 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                  <p className="text-[10px] font-black text-emerald-500 uppercase mb-1">Signos Vitales</p>
                  <p className="text-sm font-medium text-slate-600">
                    PA: {consultaSeleccionada.signos?.presion_sistolica || 'N/D'}/{consultaSeleccionada.signos?.presion_diastolica || 'N/D'} | 
                    O2: {consultaSeleccionada.signos?.saturacion_oxigeno || 'N/D'}% | 
                    FC: {consultaSeleccionada.signos?.frecuencia_cardiaca || 'N/D'} lpm
                  </p>
                </div>
              </div>

              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                <p className="text-[10px] font-black text-slate-400 uppercase mb-2">Diagnóstico y Evaluación</p>
                <p className="font-bold text-slate-800 mb-4">{consultaSeleccionada.diagnostico}</p>
                
                {consultaSeleccionada.notas && (
                  <div className="bg-amber-50 border-l-4 border-amber-400 p-4 rounded-r-lg">
                    <p className="text-[10px] font-black text-amber-700 uppercase mb-1 flex items-center gap-1"><AlertCircle size={12}/> Notas Internas Privadas</p>
                    <p className="text-sm text-amber-900">{consultaSeleccionada.notas}</p>
                  </div>
                )}
              </div>

              {consultaSeleccionada.medicamentos && consultaSeleccionada.medicamentos.length > 0 && (
                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                  <p className="text-[10px] font-black text-slate-400 uppercase mb-3">Receta Emitida</p>
                  <ul className="space-y-3 divide-y divide-slate-100">
                    {consultaSeleccionada.medicamentos.map((med, i) => (
                      <li key={i} className="pt-3 first:pt-0">
                        <div className="flex justify-between items-start mb-1">
                          <span className="font-bold text-sm text-slate-800">{med.nombre} <span className="text-slate-500 text-xs font-normal ml-1">({med.dosis})</span></span>
                          <span className="text-[10px] font-bold bg-slate-100 px-2 py-0.5 rounded text-slate-600 border">Cant: {med.cantidad}</span>
                        </div>
                        <span className="text-xs text-slate-600 block">Cada {med.frecuencia} por {med.duracion}.</span>
                        {med.instrucciones && <span className="text-[11px] text-emerald-600 font-medium italic mt-1 block">* {med.instrucciones}</span>}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
            
            <div className="bg-white p-4 border-t border-slate-200 flex justify-end shrink-0">
              <button onClick={() => setConsultaSeleccionada(null)} className="px-6 py-2 bg-slate-100 text-slate-600 font-bold text-sm rounded-lg hover:bg-slate-200 transition-colors">Cerrar Detalle</button>
            </div>
          </div>
        </div>
      )}

      {/* ==================== MODAL RECETA PARA IMPRESIÓN ==================== */}
      {showRecetaModal && recetaGenerada && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-fade-in no-print">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[95vh]">
            
            <div className="bg-emerald-600 p-3 flex justify-between items-center text-white shrink-0">
              <h3 className="font-bold flex items-center gap-2"><CheckCircle2 size={18}/> Documento Generado</h3>
              <button onClick={cerrarYVolver} className="text-white hover:text-emerald-200"><X size={20} /></button>
            </div>

            <div className="p-4 sm:p-6 flex-1 overflow-y-auto bg-slate-100 flex justify-center">
              <div id="area-impresion" className="bg-white p-5 sm:p-6 border border-slate-200 shadow-md w-full relative" style={{ minHeight: '60vh' }}>
                
                {/* MARCA DE AGUA */}
                <div className="absolute inset-0 flex items-center justify-center opacity-[0.03] pointer-events-none">
                  <Activity size={300} />
                </div>

                {/* CABECERA LEGAL */}
                <div className="border-b-2 border-emerald-600 pb-3 mb-4 flex justify-between items-start relative z-10">
                  <div className="w-2/3">
                    <h2 className="text-xl font-black text-emerald-700 tracking-tight leading-none mb-1">CLÍNICA MEDICSCHEDULE</h2>
                    <p className="text-sm font-bold text-slate-800">{recetaGenerada.medico}</p>
                    <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide">{recetaGenerada.especialidad}</p>
                  </div>
                  <div className="w-1/3 text-right">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Folio Único</p>
                    <p className="text-[9px] font-mono text-slate-600 bg-slate-100 py-1 px-2 rounded break-all">{recetaGenerada.folio_unico}</p>
                  </div>
                </div>

                {/* DATOS PACIENTE */}
                <div className="flex flex-wrap border-b border-slate-200 pb-3 mb-4 text-xs relative z-10 gap-y-2">
                  <div className="w-full sm:w-1/2">
                    <span className="font-bold text-slate-500">Paciente:</span> <span className="font-bold text-slate-800 uppercase">{pacienteData?.pacientes?.usuarios?.nombre_completo}</span>
                  </div>
                  <div className="w-full sm:w-1/2 sm:text-right">
                    <span className="font-bold text-slate-500">Emisión:</span> <span className="font-medium text-slate-800">{new Date(recetaGenerada.fecha_emision).toLocaleString('es-MX')}</span>
                  </div>
                  <div className="w-full sm:w-1/2">
                    <span className="font-bold text-slate-500">Edad/Sexo:</span> <span className="font-medium text-slate-800">{pacienteData?.pacientes?.edad} años / {pacienteData?.pacientes?.sexo}</span>
                  </div>
                  <div className="w-full sm:w-1/2 sm:text-right">
                    <span className="font-bold text-rose-500">Válida hasta:</span> <span className="font-bold text-rose-600">{new Date(recetaGenerada.vigencia_hasta).toLocaleDateString('es-MX')}</span>
                  </div>
                </div>

                {/* CUERPO MÉDICO */}
                <div className="space-y-4 relative z-10 min-h-[250px]">
                  <div>
                    <h4 className="text-[10px] font-black text-emerald-600 uppercase tracking-wider mb-0.5">Diagnóstico</h4>
                    <p className="text-sm font-semibold text-slate-800">{recetaGenerada.diagnostico}</p>
                  </div>

                  <div>
                    <h4 className="text-[10px] font-black text-emerald-600 uppercase tracking-wider mb-2">Prescripción (Rx)</h4>
                    <ul className="space-y-3">
                      {recetaGenerada.medicamentos.map((med, i) => (
                        <li key={i} className="text-sm pl-3 border-l-2 border-emerald-200">
                          <div className="flex justify-between items-baseline">
                            <span className="font-bold text-slate-800">{med.nombre}</span>
                            <span className="font-semibold text-slate-600 text-xs bg-slate-50 px-2 py-0.5 rounded border">Entregar: {med.cantidad}</span>
                          </div>
                          <p className="text-slate-600 text-xs mt-0.5">Tomar <span className="font-semibold">{med.dosis}</span> cada <span className="font-semibold">{med.frecuencia}</span> durante <span className="font-semibold">{med.duracion}</span>.</p>
                          {med.instrucciones && <p className="text-[10px] text-slate-500 italic mt-0.5">* {med.instrucciones}</p>}
                        </li>
                      ))}
                    </ul>
                  </div>

                  {recetaGenerada.indicaciones_adicionales && (
                    <div className="pt-2">
                      <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-wider mb-0.5">Indicaciones Adicionales</h4>
                      <p className="text-xs text-slate-600 leading-relaxed">{recetaGenerada.indicaciones_adicionales}</p>
                    </div>
                  )}
                </div>

                {/* FIRMA Y QR */}
                <div className="mt-8 pt-4 border-t border-slate-200 flex justify-between items-end relative z-10">
                  <div className="flex flex-col items-center w-1/2">
                    <div className="w-48 border-b border-slate-400 mb-1"></div>
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Firma del Médico</span>
                  </div>
                  <div className="flex flex-col items-end">
                    <div className="p-1 border border-slate-200 bg-white rounded shadow-sm">
                      <QRCodeComponent value={`http://localhost:5173/verificar/${recetaGenerada.qr_token}`} size={72} />
                    </div>
                    <span className="text-[8px] font-mono font-bold text-slate-400 mt-1 uppercase">Auth Digital</span>
                  </div>
                </div>

              </div>
            </div>

            <div className="bg-white p-4 border-t border-slate-200 flex justify-end gap-3 shrink-0">
              <button onClick={handleImprimir} className="px-5 py-2 border border-slate-200 text-slate-600 font-bold text-sm rounded-lg hover:bg-slate-50 flex items-center gap-2 transition-colors">
                <Printer size={18} /> Imprimir PDF
              </button>
              <button onClick={cerrarYVolver} className="px-5 py-2 bg-emerald-600 text-white font-bold text-sm rounded-lg hover:bg-emerald-700 transition-colors">
                Cerrar y Volver
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default SalaConsulta;