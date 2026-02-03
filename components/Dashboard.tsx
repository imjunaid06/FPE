
import React from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, LineChart, Line, Legend, AreaChart, Area 
} from 'recharts';
import { Ticket, Users, CheckCircle2, AlertCircle, TrendingUp, Clock, Zap, Target } from 'lucide-react';
import { Ticket as TicketType, TicketStatus, TicketPriority, Client } from '../types';

interface DashboardProps {
  tickets: TicketType[];
  clients: Client[];
  teamCount: number;
}

const Dashboard: React.FC<DashboardProps> = ({ tickets, clients, teamCount }) => {
  const openTickets = tickets.filter(t => t.status === TicketStatus.OPEN).length;
  const inProgressTickets = tickets.filter(t => t.status === TicketStatus.IN_PROGRESS).length;
  const resolvedTickets = tickets.filter(t => t.status === TicketStatus.RESOLVED).length;

  // Calculate Incident Distribution by Client
  const clientIncidentData = clients.map(client => ({
    name: client.company,
    count: tickets.filter(t => t.clientId === client.id).length,
    urgent: tickets.filter(t => t.clientId === client.id && t.priority === TicketPriority.URGENT).length
  })).sort((a, b) => b.count - a.count).slice(0, 5);

  // Calculate Priority Distribution
  const priorityData = [
    { name: 'Urgent', value: tickets.filter(t => t.priority === TicketPriority.URGENT).length, color: '#ef4444' },
    { name: 'High', value: tickets.filter(t => t.priority === TicketPriority.HIGH).length, color: '#f97316' },
    { name: 'Medium', value: tickets.filter(t => t.priority === TicketPriority.MEDIUM).length, color: '#3b82f6' },
    { name: 'Low', value: tickets.filter(t => t.priority === TicketPriority.LOW).length, color: '#94a3b8' },
  ].filter(p => p.value > 0);

  // Status Pie Data
  const statusPieData = [
    { name: 'Open', value: openTickets, color: '#3b82f6' },
    { name: 'In Progress', value: inProgressTickets, color: '#f59e0b' },
    { name: 'Resolved', value: resolvedTickets, color: '#10b981' },
  ].filter(s => s.value > 0);

  // Mock Trend Data
  const trendData = [
    { time: '08:00', load: 12 },
    { time: '10:00', load: 45 },
    { time: '12:00', load: 30 },
    { time: '14:00', load: 85 },
    { time: '16:00', load: 40 },
    { time: '18:00', load: 25 },
  ];

  const StatCard = ({ icon: Icon, label, value, color, trend }: any) => (
    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-all group">
      <div className="flex justify-between items-start mb-4">
        <div className={`p-3 rounded-xl ${color} text-white shadow-lg shadow-current/10 group-hover:scale-110 transition-transform`}>
          <Icon size={24} />
        </div>
        {trend && (
          <div className="flex items-center space-x-1 text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full text-xs font-bold">
            <TrendingUp size={12} />
            <span>{trend}</span>
          </div>
        )}
      </div>
      <div>
        <p className="text-sm text-slate-500 font-semibold tracking-tight uppercase">{label}</p>
        <p className="text-3xl font-bold text-slate-900 mt-1">{value}</p>
      </div>
    </div>
  );

  return (
    <div className="space-y-6 pb-12">
      {/* Top Level KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Ticket} label="Total Volume" value={tickets.length} color="bg-blue-600" trend="+12%" />
        <StatCard icon={AlertCircle} label="Active SLAs" value={openTickets + inProgressTickets} color="bg-orange-500" trend="-4%" />
        <StatCard icon={CheckCircle2} label="Resolution Rate" value={`${Math.round((resolvedTickets / (tickets.length || 1)) * 100)}%`} color="bg-emerald-500" />
        <StatCard icon={Clock} label="Avg Response" value="1.2h" color="bg-indigo-600" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Client Incident Heatmap (Graphical Presentation per Client) */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h3 className="text-lg font-bold text-slate-900">Incident Distribution by Client</h3>
              <p className="text-sm text-slate-500">Top 5 clients with highest support activity</p>
            </div>
            <div className="flex items-center space-x-2">
              <div className="flex items-center space-x-1 text-xs text-slate-500">
                <div className="w-3 h-3 bg-blue-600 rounded-sm"></div>
                <span>Total</span>
              </div>
              <div className="flex items-center space-x-1 text-xs text-slate-500">
                <div className="w-3 h-3 bg-red-500 rounded-sm"></div>
                <span>Urgent</span>
              </div>
            </div>
          </div>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={clientIncidentData} layout="vertical" margin={{ left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#f1f5f9" />
                <XAxis type="number" hide />
                <YAxis 
                  dataKey="name" 
                  type="category" 
                  axisLine={false} 
                  tickLine={false} 
                  width={140}
                  style={{ fontSize: '12px', fontWeight: 600, fill: '#64748b' }}
                />
                <Tooltip 
                  cursor={{ fill: '#f8fafc' }}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                />
                <Bar dataKey="count" fill="#3b82f6" radius={[0, 4, 4, 0]} barSize={24} />
                <Bar dataKey="urgent" fill="#ef4444" radius={[0, 4, 4, 0]} barSize={24} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Priority Breakdown */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <h3 className="text-lg font-bold text-slate-900 mb-2">Priority Spectrum</h3>
          <p className="text-sm text-slate-500 mb-8">Criticality analysis across all active incidents</p>
          <div className="h-64 w-full flex items-center justify-center relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={priorityData}
                  cx="50%"
                  cy="50%"
                  innerRadius={70}
                  outerRadius={90}
                  paddingAngle={8}
                  dataKey="value"
                  animationBegin={0}
                  animationDuration={1500}
                >
                  {priorityData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-3xl font-black text-slate-900">{tickets.length}</span>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Incidents</span>
            </div>
          </div>
          <div className="mt-4 space-y-3">
            {priorityData.map((item) => (
              <div key={item.name} className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }}></div>
                  <span className="text-sm font-medium text-slate-600">{item.name}</span>
                </div>
                <span className="text-sm font-bold text-slate-900">{item.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* System Load / Activity Trend */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-bold text-slate-900">System Pressure</h3>
              <p className="text-sm text-slate-500">Live request load monitoring</p>
            </div>
            <Zap className="text-yellow-500" size={20} />
          </div>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData}>
                <defs>
                  <linearGradient id="colorLoad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="time" axisLine={false} tickLine={false} style={{ fontSize: '10px', fill: '#94a3b8' }} />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Area type="monotone" dataKey="load" stroke="#6366f1" strokeWidth={3} fillOpacity={1} fill="url(#colorLoad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Enterprise Efficiency Targets */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-bold text-slate-900">Efficiency Targets</h3>
              <p className="text-sm text-slate-500">Performance against enterprise benchmarks</p>
            </div>
            <Target className="text-emerald-500" size={20} />
          </div>
          <div className="space-y-6">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="font-semibold text-slate-700">First Response Time</span>
                <span className="font-bold text-blue-600">88%</span>
              </div>
              <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-blue-600 w-[88%] rounded-full shadow-sm shadow-blue-200"></div>
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="font-semibold text-slate-700">Ticket Deflection (AI)</span>
                <span className="font-bold text-indigo-600">42%</span>
              </div>
              <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-indigo-600 w-[42%] rounded-full shadow-sm shadow-indigo-200"></div>
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="font-semibold text-slate-700">Client Satisfaction (CSAT)</span>
                <span className="font-bold text-emerald-600">94%</span>
              </div>
              <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-emerald-600 w-[94%] rounded-full shadow-sm shadow-emerald-200"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
