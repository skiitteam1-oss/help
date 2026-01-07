
import React, { useState, useEffect } from 'react';
import { User, UserRole, DeviceMode, ServiceToken, TokenStatus, Priority } from './types';
import LoginView from './views/LoginView';
import EmployeeDashboard from './views/EmployeeDashboard';
import ITDashboard from './views/ITDashboard';
import { Monitor, Smartphone, Globe, Info } from 'lucide-react';

const INITIAL_USERS: User[] = [
  { id: '1', email: 'employee@company.com', password: 'password123', name: 'John Employee', role: UserRole.EMPLOYEE, avatar: 'https://picsum.photos/seed/john/100' },
  { id: '2', email: 'it@company.com', password: 'password123', name: 'Sarah Tech', role: UserRole.IT_TEAM, avatar: 'https://picsum.photos/seed/sarah/100' },
  { id: '3', email: 'mike@company.com', password: 'password123', name: 'Mike Support', role: UserRole.IT_TEAM, avatar: 'https://picsum.photos/seed/mike/100' },
  { id: '4', email: 'amy@company.com', password: 'password123', name: 'Amy DevOps', role: UserRole.IT_TEAM, avatar: 'https://picsum.photos/seed/amy/100' },
  { id: '5', email: 'bsanty@company.com', password: 'password123', name: 'Basant', role: UserRole.IT_TEAM, avatar: 'https://picsum.photos/seed/basant/100' },
];

const INITIAL_TOKENS: ServiceToken[] = [
  {
    id: 'TK-101',
    userId: '1',
    userName: 'John Employee',
    title: 'VPN Connection Issues',
    description: 'Cannot connect to the corporate VPN from home network. Receiving timeout error.',
    priority: Priority.HIGH,
    status: TokenStatus.OPEN,
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 86400000).toISOString(),
  },
  {
    id: 'TK-102',
    userId: '1',
    userName: 'John Employee',
    title: 'Monitor flickering',
    description: 'My secondary monitor is flickering randomly throughout the day.',
    priority: Priority.LOW,
    status: TokenStatus.IN_PROGRESS,
    createdAt: new Date(Date.now() - 172800000).toISOString(),
    updatedAt: new Date(Date.now() - 43200000).toISOString(),
    assignedTo: '2' // Sarah Tech
  }
];

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [deviceMode, setDeviceMode] = useState<DeviceMode>('WEB');
  const [tokens, setTokens] = useState<ServiceToken[]>(INITIAL_TOKENS);
  const [users, setUsers] = useState<User[]>(INITIAL_USERS);
  const [showNotification, setShowNotification] = useState<string | null>(null);

  // Persistence (Simulated)
  useEffect(() => {
    const savedTokens = localStorage.getItem('helpdesk_tokens');
    const savedUsers = localStorage.getItem('helpdesk_users');
    if (savedTokens) setTokens(JSON.parse(savedTokens));
    if (savedUsers) setUsers(JSON.parse(savedUsers));
  }, []);

  useEffect(() => {
    localStorage.setItem('helpdesk_tokens', JSON.stringify(tokens));
    localStorage.setItem('helpdesk_users', JSON.stringify(users));
  }, [tokens, users]);

  const handleLogin = (email: string) => {
    const foundUser = users.find(u => u.email === email);
    if (foundUser) {
      setUser(foundUser);
    } else {
      alert('Invalid credentials. If you just created a user, try their new email.');
    }
  };

  const addToken = (newToken: Omit<ServiceToken, 'id' | 'createdAt' | 'updatedAt' | 'userName'>) => {
    if (!user) return;
    const token: ServiceToken = {
      ...newToken,
      id: `TK-${Math.floor(1000 + Math.random() * 9000)}`,
      userName: user.name,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setTokens(prev => [token, ...prev]);
    
    if (deviceMode !== 'MOBILE') {
      setShowNotification(`New Token Created: ${token.id}`);
      setTimeout(() => setShowNotification(null), 5000);
    }
  };

  const updateToken = (tokenId: string, updates: Partial<ServiceToken>) => {
    setTokens(prev => prev.map(t => t.id === tokenId ? { ...t, ...updates, updatedAt: new Date().toISOString() } : t));
  };

  const deleteToken = (tokenId: string) => {
    setTokens(prev => prev.filter(t => t.id !== tokenId));
  };

  const createUser = (newUser: Omit<User, 'id' | 'avatar'>) => {
    const userObj: User = {
      ...newUser,
      id: Math.random().toString(36).substr(2, 9),
      avatar: `https://picsum.photos/seed/${newUser.name}/100`
    };
    setUsers(prev => [...prev, userObj]);
    setShowNotification(`User Created: ${newUser.name}`);
    setTimeout(() => setShowNotification(null), 3000);
  };

  const deleteUser = (userId: string) => {
    if (userId === user?.id) {
        alert("You cannot delete your own account.");
        return;
    }
    setUsers(prev => prev.filter(u => u.id !== userId));
    setShowNotification("User account deleted.");
    setTimeout(() => setShowNotification(null), 3000);
  };

  const renderContent = () => {
    if (!user) {
      return <LoginView onLogin={handleLogin} deviceMode={deviceMode} />;
    }

    if (user.role === UserRole.EMPLOYEE) {
      return (
        <EmployeeDashboard 
          user={user} 
          tokens={tokens.filter(t => t.userId === user.id)} 
          onCreateToken={addToken}
          deviceMode={deviceMode}
          onLogout={() => setUser(null)}
        />
      );
    }

    return (
      <ITDashboard 
        user={user} 
        tokens={tokens} 
        itStaff={users.filter(u => u.role === UserRole.IT_TEAM)}
        allUsers={users}
        onUpdateToken={updateToken}
        onDeleteToken={deleteToken}
        onCreateUser={createUser}
        onDeleteUser={deleteUser}
        deviceMode={deviceMode}
        onLogout={() => setUser(null)}
      />
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <div className="bg-slate-900 text-white p-2 flex items-center justify-between sticky top-0 z-50 overflow-x-auto shadow-xl">
        <div className="flex items-center gap-2 px-2 shrink-0">
          <div className="bg-indigo-600 p-1.5 rounded-lg">
            <Globe className="w-5 h-5" />
          </div>
          <span className="font-bold text-sm tracking-tight hidden sm:inline">OmniPortal Dev Hub</span>
        </div>
        
        <div className="flex bg-slate-800 rounded-lg p-1 gap-1">
          <button onClick={() => setDeviceMode('WEB')} className={`flex items-center gap-2 px-3 py-1 rounded-md text-xs font-medium transition ${deviceMode === 'WEB' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'}`}>
            <Globe className="w-3.5 h-3.5" /> Web
          </button>
          <button onClick={() => setDeviceMode('DESKTOP')} className={`flex items-center gap-2 px-3 py-1 rounded-md text-xs font-medium transition ${deviceMode === 'DESKTOP' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'}`}>
            <Monitor className="w-3.5 h-3.5" /> Desktop
          </button>
          <button onClick={() => setDeviceMode('MOBILE')} className={`flex items-center gap-2 px-3 py-1 rounded-md text-xs font-medium transition ${deviceMode === 'MOBILE' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'}`}>
            <Smartphone className="w-3.5 h-3.5" /> Mobile
          </button>
        </div>

        <div className="px-4 hidden lg:flex items-center gap-2 text-[10px] text-slate-400">
           <Info className="w-3 h-3" />
           <span>Simulating cross-platform environments in one codebase</span>
        </div>
      </div>

      <main className="flex-1 flex items-center justify-center p-4 md:p-8">
        <div className={`
          bg-white shadow-2xl overflow-hidden transition-all duration-500 relative
          ${deviceMode === 'MOBILE' ? 'w-[375px] h-[812px] rounded-[3rem] border-[8px] border-slate-900' : ''}
          ${deviceMode === 'DESKTOP' ? 'w-full max-w-6xl h-[85vh] rounded-xl border border-slate-200' : ''}
          ${deviceMode === 'WEB' ? 'w-full max-w-7xl min-h-[90vh] rounded-none md:rounded-2xl border-none shadow-none md:shadow-2xl' : ''}
        `}>
          {deviceMode === 'MOBILE' && (
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-40 h-6 bg-slate-900 rounded-b-2xl z-50"></div>
          )}
          
          <div className="h-full overflow-y-auto overflow-x-hidden">
            {renderContent()}
          </div>
        </div>
      </main>

      {showNotification && (
        <div className="fixed bottom-6 right-6 z-[60] bg-white border-l-4 border-indigo-500 shadow-2xl p-4 rounded-lg flex items-start gap-4 animate-bounce-in max-w-sm">
          <div className="bg-indigo-100 p-2 rounded-full text-indigo-600">
            <Monitor className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-bold text-sm">System Notification</h4>
            <p className="text-xs text-slate-500 mt-1">{showNotification}</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
