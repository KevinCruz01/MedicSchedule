import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { 
  Activity, ArrowLeft, Search, ShieldCheck, 
  Building2, UserPlus, AlertTriangle, Key, Clock, 
  Globe, Database, Fingerprint
} from 'lucide-react';

const Auditoria = () => {
  const [logs, setLogs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get('http://localhost:3000/api/auditoria', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setLogs(res.data);
      } catch (error) {
        console.error('Error cargando auditoría:', error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchLogs();
  }, []);

  const getLogConfig = (entidad) => {
    const ent = entidad?.toLowerCase() || '';
    if (ent.includes('auth') || ent.includes('sesión')) return { icon: Key, color: 'text-blue-600', bg: 'bg-blue-50', border: 'border-blue-200' };
    if (ent.includes('sucursal')) return { icon: Building2, color: 'text-indigo-600', bg: 'bg-indigo-50', border: 'border-indigo-200' };
    if (ent.includes('usuario') || ent.includes('admin')) return { icon: UserPlus, color: 'text-emerald-600', bg: 'bg-emerald-50', border: 'border-emerald-200' };
    if (ent.includes('error') || ent.includes('crítico')) return { icon: AlertTriangle, color: 'text-rose-600', bg: 'bg-rose-50', border: 'border-rose-200' };
    return { icon: Activity, color: 'text-slate-600', bg: 'bg-slate-50', border: 'border-slate-200' };
  };

  const formatearFecha = (fechaISO) => {
    if (!fechaISO) return 'Hora desconocida';
    
    const fechaCorregida = fechaISO.replace(' ', 'T') + (fechaISO.includes('Z') ? '' : 'Z');
    
    const date = new Date(fechaCorregida);
    return new Intl.DateTimeFormat('es-MX', {
      month: 'short', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit'
    }).format(date);
  };

  const renderDetalles = (detalleObj) => {
    // Evitamos crashes si detalleObj es null o un string en lugar de JSON
    if (!detalleObj || typeof detalleObj !== 'object' || Object.keys(detalleObj).length === 0) return null;
    
    return (
      <div className="mt-4 p-3 bg-slate-50 rounded-xl border border-slate-100 flex flex-wrap gap-2">
        {Object.entries(detalleObj).map(([key, value]) => (
          <span key={key} className="inline-flex items-center text-[11px] font-mono bg-white px-2 py-1 rounded-md border border-slate-200 text-slate-600 shadow-sm">
            <strong className="text-slate-400 font-medium capitalize mr-1">{key}:</strong> 
            {typeof value === 'object' ? JSON.stringify(value) : String(value)}
          </span>
        ))}
      </div>
    );
  };

  const logsFiltrados = logs.filter(log => 
    log.accion?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    log.usuarios?.nombre_completo?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    log.entidad_afectada?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-4 sm:p-8 min-h-screen bg-slate-50/50 flex flex-col font-sans">
      
      <div className="mb-6">
        <Link to="/dashboard" className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-slate-800 transition-colors bg-white hover:bg-slate-100 px-4 py-2 rounded-lg border border-slate-200 shadow-sm w-fit">
          <ArrowLeft size={16} strokeWidth={2.5} /> Panel Principal
        </Link>
      </div>

      <div className="bg-gradient-to-r from-slate-900 to-slate-800 p-8 rounded-3xl shadow-xl mb-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 -mt-8 -mr-8 w-64 h-64 bg-white opacity-5 rounded-full blur-3xl pointer-events-none"></div>
        <div className="relative z-10">
          <h2 className="text-3xl font-extrabold text-white flex items-center gap-3 tracking-tight">
            <ShieldCheck className="text-emerald-400" size={36} />
            Auditoría Global de Seguridad
          </h2>
          <p className="text-slate-400 mt-2 text-sm max-w-xl">
            Registro inmutable de todas las actividades críticas del sistema. Diseñado para cumplimiento normativo y trazabilidad operativa.
          </p>
        </div>
      </div>

      <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200 mb-8 flex items-center gap-3 hover:border-emerald-300 transition-colors focus-within:ring-4 focus-within:ring-emerald-50">
        <Search className="text-slate-400" size={20} />
        <input 
          type="text" placeholder="Rastrear por usuario, acción, IP o entidad..." 
          className="w-full bg-transparent outline-none text-slate-700 font-medium placeholder:font-normal"
          value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="flex-1 bg-white rounded-3xl shadow-sm border border-slate-200 p-8 sm:p-10 relative overflow-hidden">
        <h3 className="text-xl font-bold text-slate-800 mb-10 flex items-center gap-2">
          <Activity size={22} className="text-emerald-500"/> Registro de Eventos
        </h3>

        {isLoading ? (
          <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-emerald-500"></div></div>
        ) : logsFiltrados.length === 0 ? (
          <div className="text-center py-20 text-slate-400 bg-slate-50 rounded-2xl border border-dashed border-slate-200 flex flex-col items-center">
            <Database size={48} className="mb-4 opacity-20" />
            <p className="font-medium text-lg">No hay registros coincidentes</p>
            <p className="text-sm">Intenta con otros términos de búsqueda.</p>
          </div>
        ) : (
          <div className="relative">
            <div className="absolute left-[39px] top-4 bottom-4 w-[2px] bg-gradient-to-b from-emerald-400 via-slate-200 to-transparent"></div>
            
            <div className="space-y-8">
              {logsFiltrados.map((log) => {
                const { icon: Icon, color, bg, border } = getLogConfig(log.entidad_afectada);
                
                return (
                  <div key={log.id_auditoria} className="relative pl-24 group">
                    <div className={`absolute left-[20px] top-1 w-10 h-10 rounded-full flex items-center justify-center bg-white border-4 border-white ring-1 ring-slate-200 shadow-sm group-hover:scale-110 group-hover:ring-emerald-400 transition-all duration-300 z-10`}>
                      <Icon size={16} strokeWidth={2.5} className={color} />
                    </div>
                    
                    <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 hover:shadow-md hover:border-emerald-100 transition-all duration-300 relative overflow-hidden">
                      <div className={`absolute left-0 top-0 bottom-0 w-1 ${bg}`}></div>
                      
                      <div className="flex flex-col xl:flex-row xl:justify-between xl:items-start gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider ${bg} ${color} ${border} border`}>
                              {log.entidad_afectada || 'SISTEMA'}
                            </span>
                            <span className="text-slate-400 text-xs flex items-center gap-1 font-mono bg-slate-50 px-2 py-0.5 rounded border border-slate-100">
                              <Globe size={10} /> {log.ip_origen || '127.0.0.1'}
                            </span>
                          </div>
                          
                          <h4 className="text-slate-800 font-bold text-lg leading-tight mb-2">
                            {log.accion}
                          </h4>

                          {renderDetalles(log.detalle)}
                        </div>
                        
                        <div className="flex flex-row xl:flex-col items-center xl:items-end justify-between xl:justify-start gap-3 mt-4 xl:mt-0 pt-4 xl:pt-0 border-t border-slate-100 xl:border-t-0 min-w-[200px]">
                          <div className="text-right flex items-center xl:justify-end gap-2">
                            <div className="text-left xl:text-right">
                              <p className="font-semibold text-sm text-slate-700">{log.usuarios?.nombre_completo || 'Sistema Automático'}</p>
                              <p className="text-[11px] text-slate-400 truncate w-32 xl:w-auto">{log.usuarios?.correo_electronico || 'SaaS Core'}</p>
                            </div>
                            <div className="w-8 h-8 rounded-full bg-slate-800 text-white flex items-center justify-center text-xs font-bold shadow-sm">
                              {log.usuarios?.nombre_completo?.charAt(0) || <Fingerprint size={14}/>}
                            </div>
                          </div>
                          <span className="text-xs font-semibold text-slate-500 flex items-center gap-1.5 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-100">
                            <Clock size={12} className="text-emerald-500" />
                            {formatearFecha(log.fecha_hora)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Auditoria;