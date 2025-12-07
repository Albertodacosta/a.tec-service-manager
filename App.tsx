import React, { useEffect, useState } from 'react';
import { HashRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import { Home, PlusCircle, Users, History, Settings, Smartphone, Clock, Wrench } from 'lucide-react';
import { initDB } from './services/db';
import Dashboard from './pages/Dashboard';
import NewServiceWizard from './pages/NewServiceWizard';
import ServiceHistory from './pages/ServiceHistory';
import ServiceDetails from './pages/ServiceDetails';
import ClientsPage from './pages/ClientsPage';
import DevicesPage from './pages/DevicesPage';
import InProgressServices from './pages/InProgressServices';

// Layout Component
const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const location = useLocation();

  const navItems = [
    { icon: Home, label: 'Início', path: '/' },
    { icon: PlusCircle, label: 'Novo Serviço', path: '/new-service' },
    { icon: Clock, label: 'Em Andamento', path: '/in-progress' },
    { icon: Users, label: 'Clientes', path: '/clients' },
    { icon: Smartphone, label: 'Aparelhos', path: '/devices' },
    { icon: History, label: 'Histórico', path: '/history' },
  ];

  const isWizard = location.pathname.includes('/new-service');

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col md:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-64 bg-slate-800 border-r border-slate-700 h-screen sticky top-0 no-print">
        <div className="p-6 border-b border-slate-700 flex items-center gap-2">
          <Wrench className="w-8 h-8 text-blue-500" />
          <h1 className="text-xl font-bold bg-gradient-to-r from-blue-400 to-cyan-300 bg-clip-text text-transparent">
            A.Tec Manager
          </h1>
        </div>
        <nav className="flex-1 p-4 space-y-2">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                location.pathname === item.path
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-400 hover:bg-slate-700 hover:text-white'
              }`}
            >
              <item.icon className="w-5 h-5" />
              <span className="font-medium">{item.label}</span>
            </Link>
          ))}
        </nav>
        <div className="p-4 border-t border-slate-700 text-xs text-slate-500 text-center">
          v1.1.0
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto">
        <div className="p-4 md:p-8 max-w-7xl mx-auto">
          {children}
        </div>
        <div className="h-24 md:hidden"></div> {/* Spacer for mobile nav */}
      </main>

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-slate-800 border-t border-slate-700 z-50 flex justify-around p-3 no-print pb-safe">
        {navItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className={`flex flex-col items-center gap-1 p-2 rounded-lg ${
              location.pathname === item.path
                ? 'text-blue-500'
                : 'text-slate-400'
            }`}
          >
            <item.icon className="w-6 h-6" />
            <span className="text-[10px] font-medium">{item.label}</span>
          </Link>
        ))}
      </nav>
    </div>
  );
};

const App: React.FC = () => {
  useEffect(() => {
    initDB();
  }, []);

  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/new-service" element={<NewServiceWizard />} />
          <Route path="/new-service/:id" element={<NewServiceWizard />} />
          <Route path="/in-progress" element={<InProgressServices />} />
          <Route path="/history" element={<ServiceHistory />} />
          <Route path="/clients" element={<ClientsPage />} />
          <Route path="/devices" element={<DevicesPage />} />
          <Route path="/service/:id" element={<ServiceDetails />} />
        </Routes>
      </Layout>
    </Router>
  );
};

export default App;