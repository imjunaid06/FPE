
import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import TicketManager from './components/TicketManager';
import TeamManager from './components/TeamManager';
import ClientManager from './components/ClientManager';
import SettingsPage from './components/SettingsPage';
import ChatTroubleshooter from './components/ChatTroubleshooter';
import { Ticket, Client, TeamMember, TicketStatus, TicketPriority, SystemSettings } from './types';

const INITIAL_CLIENTS: Client[] = [
  { id: 'c1', name: 'John Miller', company: 'CyberDyne Systems', email: 'john@cyberdyne.com', createdAt: new Date().toISOString() },
  { id: 'c2', name: 'Sarah Connor', company: 'Resistance IT', email: 'sarah@resistance.org', createdAt: new Date().toISOString() },
];

const INITIAL_TEAM: TeamMember[] = [
  { id: 't1', name: 'Alex Rivera', role: 'Admin', email: 'alex@nexus.io', status: 'active' },
  { id: 't2', name: 'Jordan Lee', role: 'Senior Agent', email: 'jordan@nexus.io', status: 'active' },
];

const INITIAL_SETTINGS: SystemSettings = {
  appName: 'Nexus',
  organizationName: 'Nexus Global',
  supportEmail: 'support@nexus.io',
  aiModel: 'gemini-3-flash-preview',
  autoCategorization: true,
  defaultPriority: TicketPriority.MEDIUM,
  retentionDays: 90
};

const INITIAL_TICKETS: Ticket[] = [
  {
    id: 'tk1',
    title: 'Server downtime in US-EAST-1',
    description: 'Production cluster is unresponsive. Critical latency spikes detected.',
    clientId: 'c1',
    status: TicketStatus.OPEN,
    priority: TicketPriority.URGENT,
    category: 'Infrastructure',
    createdAt: new Date().toISOString(),
    aiAnalysis: 'Urgent system outage requires immediate DevOps intervention.'
  }
];

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [tickets, setTickets] = useState<Ticket[]>(INITIAL_TICKETS);
  const [clients, setClients] = useState<Client[]>(INITIAL_CLIENTS);
  const [team, setTeam] = useState<TeamMember[]>(INITIAL_TEAM);
  const [settings, setSettings] = useState<SystemSettings>(INITIAL_SETTINGS);

  // Persistence
  useEffect(() => {
    const savedTickets = localStorage.getItem('nexus_tickets');
    const savedClients = localStorage.getItem('nexus_clients');
    const savedTeam = localStorage.getItem('nexus_team');
    const savedSettings = localStorage.getItem('nexus_settings');

    if (savedTickets) setTickets(JSON.parse(savedTickets));
    if (savedClients) setClients(JSON.parse(savedClients));
    if (savedTeam) setTeam(JSON.parse(savedTeam));
    if (savedSettings) setSettings(JSON.parse(savedSettings));
  }, []);

  const saveState = (tk: Ticket[], cl: Client[], tm: TeamMember[], st: SystemSettings) => {
    localStorage.setItem('nexus_tickets', JSON.stringify(tk));
    localStorage.setItem('nexus_clients', JSON.stringify(cl));
    localStorage.setItem('nexus_team', JSON.stringify(tm));
    localStorage.setItem('nexus_settings', JSON.stringify(st));
  };

  const addTicket = (ticket: Omit<Ticket, 'id' | 'createdAt'>) => {
    const newTicket = { ...ticket, id: `tk-${Date.now()}`, createdAt: new Date().toISOString() };
    const nextTickets = [newTicket, ...tickets];
    setTickets(nextTickets);
    saveState(nextTickets, clients, team, settings);
  };

  const updateTicketStatus = (id: string, status: TicketStatus) => {
    const nextTickets = tickets.map(t => t.id === id ? { ...t, status } : t);
    setTickets(nextTickets);
    saveState(nextTickets, clients, team, settings);
  };

  const addClient = (client: Omit<Client, 'id' | 'createdAt'>) => {
    const newClient = { ...client, id: `c-${Date.now()}`, createdAt: new Date().toISOString() };
    const nextClients = [...clients, newClient];
    setClients(nextClients);
    saveState(tickets, nextClients, team, settings);
  };

  const removeClient = (id: string) => {
    const nextClients = clients.filter(c => c.id !== id);
    setClients(nextClients);
    saveState(tickets, nextClients, team, settings);
  };

  const addTeamMember = (member: Omit<TeamMember, 'id'>) => {
    const newMember = { ...member, id: `t-${Date.now()}` };
    const nextTeam = [...team, newMember];
    setTeam(nextTeam);
    saveState(tickets, clients, nextTeam, settings);
  };

  const removeTeamMember = (id: string) => {
    const nextTeam = team.filter(t => t.id !== id);
    setTeam(nextTeam);
    saveState(tickets, clients, nextTeam, settings);
  };

  const updateSettings = (nextSettings: SystemSettings) => {
    setSettings(nextSettings);
    saveState(tickets, clients, team, nextSettings);
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard tickets={tickets} clients={clients} teamCount={team.length} />;
      case 'tickets':
        return <TicketManager tickets={tickets} clients={clients} onAddTicket={addTicket} onUpdateStatus={updateTicketStatus} />;
      case 'troubleshoot':
        return <ChatTroubleshooter />;
      case 'team':
        return <TeamManager members={team} onAddMember={addTeamMember} onRemoveMember={removeTeamMember} />;
      case 'clients':
        return <ClientManager clients={clients} onAddClient={addClient} onRemoveClient={removeClient} />;
      case 'settings':
        return <SettingsPage settings={settings} onUpdateSettings={updateSettings} />;
      default:
        return <Dashboard tickets={tickets} clients={clients} teamCount={team.length} />;
    }
  };

  return (
    <div className="min-h-screen flex bg-slate-50">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} appName={settings.appName} />
      <main className="flex-1 ml-64 p-8">
        <header className="mb-8 flex justify-between items-center">
          <div>
            <p className="text-slate-500 text-sm font-medium">{settings.organizationName} Management Console</p>
            <h1 className="text-2xl font-bold text-slate-900 capitalize">{activeTab.replace('-', ' ')}</h1>
          </div>
          <div className="flex items-center space-x-4">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-bold text-slate-900">System Admin</p>
              <p className="text-xs text-slate-500">Super User (Full Access)</p>
            </div>
            <div className="w-10 h-10 rounded-full bg-blue-100 border-2 border-white shadow-sm flex items-center justify-center font-bold text-blue-600">
              AD
            </div>
          </div>
        </header>

        <div className="max-w-7xl mx-auto animate-in fade-in duration-500">
          {renderContent()}
        </div>
      </main>
    </div>
  );
};

export default App;
