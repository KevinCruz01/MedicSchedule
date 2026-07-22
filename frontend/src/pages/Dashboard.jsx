import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { 
  LayoutDashboard, Users, Calendar, Settings, LogOut, Activity, 
  CalendarCheck, DollarSign, Stethoscope, UserPlus, TrendingUp,
  Building2, ShieldAlert, Network, Loader2, Megaphone
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  Cell,
  Legend,
  LineChart,       
  Line,            
  CartesianGrid,
  AreaChart,   // 👈 Agrega este
  Area
} from 'recharts';

const Dashboard = () => {
  const [user, setUser] = useState(null);
  const [metrics, setMetrics] = useState(null);
  const [graficas, setGraficas] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchDashboardData = async () => {
      const token = localStorage.getItem('token');
      const storedUser = localStorage.getItem('user');

      if (!token || !storedUser) {
        navigate('/login');
        return;
      }

      try {
        const response = await axios.get('http://localhost:3000/api/dashboard/metrics', {
          headers: { Authorization: `Bearer ${token}` }
        });
        
        // AQUÍ ESTÁ LA MAGIA: Guardamos la info del usuario que viene desde la Base de Datos
        // (Incluye la foto de perfil y la institución)
        setUser(response.data.usuario); 
        setMetrics(response.data.metricas);
        setGraficas(response.data.graficas);
        
      } catch (error) {
        if (error.response && (error.response.status === 401 || error.response.status === 403)) {
          handleLogout();
        }
      } finally {
        setIsLoading(false);
      }
    };

    fetchDashboardData();
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  if (isLoading) return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50">
      <Loader2 className="w-10 h-10 animate-spin text-emerald-500 mb-4" />
      <p className="text-slate-500 font-medium animate-pulse">Sincronizando plataforma...</p>
    </div>
  );

  if (!user) return null;
  // Ahora user.rol sí existe y la validación será exacta
  const isSuperAdmin = user.rol === 'Super_Admin';

  // KPIs DINÁMICOS
  const superAdminKpis = [
    { id: 1, title: "Clínicas Activas", value: metrics?.clinicas_activas || "0", trend: "Tiempo real", isPositive: true, icon: Building2, color: "text-blue-600", bgColor: "bg-blue-50", borderColor: "border-blue-100" },
    { id: 2, title: "Médicos en la Red", value: metrics?.medicos_red || "0", trend: "Tiempo real", isPositive: true, icon: Network, color: "text-indigo-600", bgColor: "bg-indigo-50", borderColor: "border-indigo-100" },
    { id: 3, title: "Pacientes Globales", value: metrics?.pacientes_globales || "0", trend: "Tiempo real", isPositive: true, icon: Users, color: "text-emerald-600", bgColor: "bg-emerald-50", borderColor: "border-emerald-100" },
    { id: 4, title: "Citas Plataforma (Hoy)", value: metrics?.citas_hoy || "0", trend: "Tiempo real", isPositive: true, icon: Activity, color: "text-violet-600", bgColor: "bg-violet-50", borderColor: "border-violet-100" }
  ];

  const adminKpis = [
    { id: 1, title: "Citas para Hoy", value: metrics?.citas_hoy || "0", trend: "Tiempo real", isPositive: true, icon: CalendarCheck, color: "text-blue-600", bgColor: "bg-blue-50", borderColor: "border-blue-100" },
    { id: 2, title: "Puntuación Médica", value: metrics?.mejor_calificacion || "0.0", trend: "Rating", isPositive: true, icon: Stethoscope, color: "text-emerald-600", bgColor: "bg-emerald-50", borderColor: "border-emerald-100" },
    { id: 3, title: "Pacientes Activos", value: metrics?.pacientes_activos || "0", trend: "Confirmados", isPositive: true, icon: Users, color: "text-indigo-600", bgColor: "bg-indigo-50", borderColor: "border-indigo-100" },
    { id: 4, title: "Inasistencias (Hoy)", value: metrics?.inasistencias || "0", trend: "Crítico", isPositive: false, icon: UserPlus, color: "text-rose-600", bgColor: "bg-rose-50", borderColor: "border-rose-100" }
  ];

  const currentKpis = isSuperAdmin ? superAdminKpis : adminKpis;
  
  // MÚLTIPLES MENÚS DEPENDIENDO DEL ROL
  const currentMenu = isSuperAdmin ? [
    { name: "Gestión de Sucursales", icon: Building2, path: "/sucursales" },
    { name: "Administradores", icon: ShieldAlert, path: "/administradores" },
    { name: "Avisos y Alertas", icon: Megaphone, path: "/anuncios" }, // <-- NUEVO BOTÓN
    { name: "Auditoría Global", icon: Activity, path: "/auditoria" }
  ] : [
    { name: "Directorio Médico", icon: Stethoscope, path: "/medicos" },
    { name: "Personal Administrativo", icon: Users, path: "/administrativo" },
    { name: "Control de Agendas", icon: Calendar, path: "/horarios" },
    { name: "Avisos y Alertas", icon: Megaphone, path: "/anuncios" } // <-- NUEVO BOTÓN
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex font-sans">
      
      {/* BARRA LATERAL */}
      <aside className="w-64 bg-slate-900 text-slate-300 flex flex-col shadow-xl z-20">
        <div className="h-16 flex items-center px-6 bg-slate-950 border-b border-slate-800">
          <Activity className="text-emerald-500 w-6 h-6 mr-3" />
          <span className="text-white font-bold text-lg tracking-wide">MedicSchedule</span>
        </div>
        <nav className="flex-1 px-4 py-6 space-y-2">
          <Link to="/dashboard" className="flex items-center gap-3 px-4 py-3 bg-emerald-500/10 text-emerald-400 rounded-xl font-medium border border-emerald-500/20">
            <LayoutDashboard size={20} />
            Panel {isSuperAdmin ? 'Global SaaS' : 'Analítico'}
          </Link>
          
          {currentMenu.map((item, index) => (
            <Link key={index} to={item.path} className="flex items-center gap-3 px-4 py-3 hover:bg-slate-800 hover:text-white rounded-xl font-medium transition-colors text-slate-400">
              <item.icon size={20} />
              {item.name}
            </Link>
          ))}
        </nav>
        <div className="p-4 border-t border-slate-800">
          <Link to="/configuracion" className="flex w-full items-center gap-3 px-4 py-3 hover:bg-slate-800 hover:text-white rounded-xl font-medium transition-colors text-slate-400">
            <Settings size={20} /> Configuración
          </Link>
          <button onClick={handleLogout} className="flex w-full items-center gap-3 px-4 py-3 mt-2 text-rose-400 hover:bg-rose-500/10 hover:text-rose-300 rounded-xl font-medium transition-colors">
            <LogOut size={20} /> Cerrar Sesión
          </button>
        </div>
      </aside>

      {/* ÁREA PRINCIPAL */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden relative">
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 z-10 sticky top-0">
          <div>
            <h2 className="text-xl font-bold text-slate-800">
              {isSuperAdmin ? 'Visión Global' : 'Gestión Local'}
            </h2>
          </div>

          {/* PERFIL EN HEADER - DISEÑO NUEVO CON FOTO REAL */}
          <Link 
            to="/perfil" 
            className="flex items-center gap-3 hover:bg-slate-50 p-1.5 pr-4 rounded-full transition-all border border-transparent hover:border-slate-200 group"
          >
            <div className="text-right flex flex-col justify-center">
              <p className="text-sm font-bold text-slate-800 leading-tight group-hover:text-emerald-600 transition-colors">
                {user.nombre}
              </p>
              {/* Aquí mostramos el ROL y la INSTITUCIÓN */}
              <p className="text-[10px] font-extrabold text-slate-400 uppercase tracking-tighter flex items-center justify-end gap-1 mt-0.5">
                <ShieldAlert size={10} className="text-emerald-500" /> {user.rol.replace('_', ' ')} • {isSuperAdmin ? user.institucion : user.sucursal}
              </p>
            </div>
            
            <div className="w-10 h-10 rounded-full border-2 border-emerald-500/20 overflow-hidden bg-emerald-50 flex items-center justify-center text-emerald-700 font-bold shadow-sm group-hover:border-emerald-500 transition-all">
              {user.foto ? (
                <img src={user.foto} alt="Perfil" className="w-full h-full object-cover" />
              ) : (
                user.nombre?.charAt(0)
              )}
            </div>
          </Link>
        </header>

        <div className="flex-1 overflow-y-auto p-8 pb-20">
          <div className="mb-8 flex items-end justify-between">
            <div>
              <h3 className="text-2xl font-bold text-slate-800 mb-1">
                Hola, {user.nombre?.split(' ')[0]} 👋
              </h3>
              <p className="text-slate-500 text-sm font-medium">
                {isSuperAdmin ? `Monitoreando el rendimiento de ${user.institucion}` : `Operación actual de sucursal.`}
              </p>
            </div>
            <div className="text-xs font-bold text-slate-400 bg-white px-3 py-1.5 rounded-lg border border-slate-200 shadow-sm uppercase tracking-widest">
              {new Date().toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' })}
            </div>
          </div>

          {/* KPIs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {currentKpis.map((kpi) => (
              <div key={kpi.id} className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm hover:shadow-md transition-shadow group">
                <div className="flex justify-between items-start mb-4">
                  <div className={`p-3 rounded-xl ${kpi.bgColor} ${kpi.color} border ${kpi.borderColor} group-hover:scale-110 transition-transform`}>
                    <kpi.icon size={24} strokeWidth={2} />
                  </div>
                  <div className={`flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full ${kpi.isPositive ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>
                    {kpi.trend}
                  </div>
                </div>
                <div>
                  <h4 className="text-slate-500 text-xs font-bold uppercase tracking-wider mb-1">{kpi.title}</h4>
                  <p className="text-3xl font-black text-slate-800 tracking-tight">{kpi.value}</p>
                </div>
              </div>
            ))}
          </div>

          {/* GRÁFICAS */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
              <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
                <TrendingUp size={20} className="text-emerald-500" />
                {isSuperAdmin ? 'Eficiencia Mensual por Sucursal' : 'Flujo de Citas Hoy'}
              </h3>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  {isSuperAdmin ? (
                    <BarChart data={graficas?.eficiencia_sucursales || []}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis dataKey="nombre" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 11}} dy={10} />
                      <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 11}} />
                      <Tooltip cursor={{fill: '#f8fafc'}} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} />
                      <Legend verticalAlign="top" align="right" iconType="circle" wrapperStyle={{paddingBottom: '20px', fontSize: '12px', fontWeight: 'bold'}} />
                      <Bar name="Completadas" dataKey="completadas" fill="#10b981" radius={[4, 4, 0, 0]} barSize={25} />
                      <Bar name="Fugas" dataKey="fugas" fill="#f43f5e" radius={[4, 4, 0, 0]} barSize={25} />
                    </BarChart>
                  ) : (
                    <AreaChart data={graficas?.ocupacion || []}>
                      <defs>
                        <linearGradient id="colorProg" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                          <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis dataKey="hora" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 11}} />
                      <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 11}} />
                      <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} />
                      <Area type="monotone" name="Citas" dataKey="programadas" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorProg)" />
                    </AreaChart>
                  )}
                </ResponsiveContainer>
              </div>
            </div>
            
              <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
                <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
                  <Stethoscope size={20} className="text-emerald-500" />
                  {isSuperAdmin ? 'Tendencia de Citas Diarias' : 'Ranking Médico'}
                </h3>
                <div className="h-72 w-full">
                  {isSuperAdmin ? (
                    /* 👇 AQUÍ REEMPLAZAMOS EL TEXTO POR LA GRÁFICA DE LÍNEAS 👇 */
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={graficas?.crecimiento || []} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                        <XAxis 
                          dataKey="fecha" 
                          axisLine={false} 
                          tickLine={false} 
                          tick={{fill: '#64748b', fontSize: 12}} 
                        />
                        <YAxis 
                          axisLine={false} 
                          tickLine={false} 
                          tick={{fill: '#64748b', fontSize: 12}} 
                          allowDecimals={false} 
                        />
                        <Tooltip 
                          contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                        />
                        <Line 
                          type="monotone" 
                          dataKey="total_citas" 
                          name="Citas Programadas"
                          stroke="#10b981" 
                          strokeWidth={3} 
                          dot={{ r: 4, fill: '#10b981', strokeWidth: 2, stroke: '#fff' }}
                          activeDot={{ r: 6 }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  ) : (
                    /* Lo que ya tenías para el Administrador de sucursal */
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={graficas?.ranking_medicos || []} layout="vertical">
                        <XAxis type="number" domain={[0, 5]} hide />
                        <YAxis dataKey="nombre" type="category" axisLine={false} tickLine={false} tick={{fill: '#475569', fontSize: 11, fontWeight: 'bold'}} width={80} />
                        <Tooltip cursor={{fill: '#f8fafc'}} />
                        <Bar dataKey="calificacion" radius={[0, 4, 4, 0]} barSize={15}>
                          {(graficas?.ranking_medicos || []).map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.calificacion < 4 ? '#f59e0b' : '#10b981'} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  )}
                </div>
              </div>
            
          </div>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;