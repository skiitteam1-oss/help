
import React, { useState, useMemo } from 'react';
import { User, ServiceToken, TokenStatus, Priority, DeviceMode, UserRole } from '../types';
import Badge from '../components/Badge';
import { Search, Filter, MessageSquare, User as UserIcon, LogOut, CheckCircle, ChevronRight, LayoutGrid, List as ListIcon, Trash2, UserPlus, Users, BarChart3, Ticket, Plus, X, ShieldAlert, ShieldCheck, Download, FileSpreadsheet, Lock } from 'lucide-react';

interface ITDashboardProps {
  user: User;
  tokens: ServiceToken[];
  itStaff: User[];
  allUsers: User[];
  onUpdateToken: (id: string, updates: Partial<ServiceToken>) => void;
  onDeleteToken: (id: string) => void;
  onCreateUser: (newUser: Omit<User, 'id' | 'avatar'>) => void;
  onDeleteUser: (userId: string) => void;
  deviceMode: DeviceMode;
  onLogout: () => void;
}

const ITDashboard: React.FC<ITDashboardProps> = ({ user, tokens, itStaff, allUsers, onUpdateToken, onDeleteToken, onCreateUser, onDeleteUser, deviceMode, onLogout }) => {
  const [activeTab, setActiveTab] = useState<'tickets' | 'users' | 'analytics'>('tickets');
  const [searchTerm, setSearchTerm] = useState('');
  const [userSearchTerm, setUserSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<TokenStatus | 'ALL'>('ALL');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>(deviceMode === 'MOBILE' ? 'grid' : 'list');
  
  // User Management State
  const [showAddUserModal, setShowAddUserModal] = useState(false);
  const [newUserName, setNewUserName] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserPassword, setNewUserPassword] = useState('password123');
  const [newUserRole, setNewUserRole] = useState<UserRole>(UserRole.EMPLOYEE);

  const filteredTokens = useMemo(() => {
    return tokens.filter(t => {
      const matchesSearch = t.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          t.userName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          t.id.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = statusFilter === 'ALL' || t.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [tokens, searchTerm, statusFilter]);

  const filteredUsers = useMemo(() => {
    return allUsers.filter(u => 
        u.name.toLowerCase().includes(userSearchTerm.toLowerCase()) || 
        u.email.toLowerCase().includes(userSearchTerm.toLowerCase())
    );
  }, [allUsers, userSearchTerm]);

  const handleStatusChange = (id: string, newStatus: TokenStatus) => {
    onUpdateToken(id, { status: newStatus });
  };

  const handleAssign = (id: string, userId: string) => {
    onUpdateToken(id, { assignedTo: userId || undefined });
  };

  const handleCreateUserSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onCreateUser({
      name: newUserName,
      email: newUserEmail,
      password: newUserPassword,
      role: newUserRole
    });
    setNewUserName('');
    setNewUserEmail('');
    setNewUserPassword('password123');
    setShowAddUserModal(false);
  };

  const exportToCSV = () => {
    const headers = ['ID', 'User', 'Title', 'Description', 'Priority', 'Status', 'Created At', 'Assigned To'];
    const rows = filteredTokens.map(t => [
      t.id,
      t.userName,
      `"${t.title.replace(/"/g, '""')}"`,
      `"${t.description.replace(/"/g, '""')}"`,
      t.priority,
      t.status,
      t.createdAt,
      itStaff.find(s => s.id === t.assignedTo)?.name || 'Unassigned'
    ]);

    const csvContent = [headers, ...rows].map(e => e.join(",")).join("\n");
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `it_tickets_report_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const renderTicketsTab = () => (
    <>
      <div className="p-4 lg:p-6 space-y-4">
        <div className="flex flex-col md:flex-row gap-4">
           <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input 
                placeholder="Search user, issue, or token ID..."
                className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none transition"
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
              />
           </div>
           
           <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0">
              <div className="flex bg-slate-200 rounded-lg p-1 shrink-0">
                <button onClick={() => setStatusFilter('ALL')} className={`px-3 py-1.5 rounded-md text-[10px] font-bold uppercase tracking-tight transition ${statusFilter === 'ALL' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500'}`}>All</button>
                <button onClick={() => setStatusFilter(TokenStatus.OPEN)} className={`px-3 py-1.5 rounded-md text-[10px] font-bold uppercase tracking-tight transition ${statusFilter === TokenStatus.OPEN ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500'}`}>Open</button>
                <button onClick={() => setStatusFilter(TokenStatus.IN_PROGRESS)} className={`px-3 py-1.5 rounded-md text-[10px] font-bold uppercase tracking-tight transition ${statusFilter === TokenStatus.IN_PROGRESS ? 'bg-white text-amber-600 shadow-sm' : 'text-slate-500'}`}>Progress</button>
                <button onClick={() => setStatusFilter(TokenStatus.CLOSED)} className={`px-3 py-1.5 rounded-md text-[10px] font-bold uppercase tracking-tight transition ${statusFilter === TokenStatus.CLOSED ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-500'}`}>Closed</button>
              </div>

              <div className="flex gap-2 shrink-0 ml-2">
                <button 
                  onClick={exportToCSV}
                  title="Export to CSV (Excel)"
                  className="p-2 bg-indigo-50 text-indigo-600 border border-indigo-100 rounded-lg hover:bg-indigo-100 transition shadow-sm flex items-center gap-2 text-xs font-bold px-3"
                >
                  <FileSpreadsheet className="w-4 h-4" />
                  <span className="hidden sm:inline">Export</span>
                </button>

                {deviceMode !== 'MOBILE' && (
                  <div className="flex bg-slate-200 rounded-lg p-1">
                    <button onClick={() => setViewMode('list')} className={`p-1.5 rounded-md ${viewMode === 'list' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-400'}`}>
                      <ListIcon className="w-4 h-4" />
                    </button>
                    <button onClick={() => setViewMode('grid')} className={`p-1.5 rounded-md ${viewMode === 'grid' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-400'}`}>
                      <LayoutGrid className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
           </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 lg:px-6 pb-8">
        {filteredTokens.length === 0 ? (
          <div className="bg-white rounded-2xl border border-dashed border-slate-200 p-12 text-center">
             <Filter className="w-10 h-10 text-slate-200 mx-auto mb-2" />
             <p className="text-sm font-medium text-slate-400">No tickets matching your criteria</p>
          </div>
        ) : (
          <div className={viewMode === 'grid' ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4' : 'space-y-3'}>
            {filteredTokens.map(token => (
              <div key={token.id} className={`group bg-white border border-slate-200 rounded-2xl p-4 shadow-sm hover:shadow-md hover:border-indigo-200 transition ${viewMode === 'list' ? 'flex items-center gap-4' : ''}`}>
                <div className={`w-1 self-stretch rounded-full ${token.priority === Priority.URGENT ? 'bg-rose-500' : token.priority === Priority.HIGH ? 'bg-orange-500' : token.priority === Priority.MEDIUM ? 'bg-indigo-500' : 'bg-slate-300'}`} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold text-slate-400">{token.id}</span>
                      <Badge type="priority" value={token.priority} />
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge type="status" value={token.status} />
                      <button onClick={() => onDeleteToken(token.id)} className="p-1 text-slate-300 hover:text-rose-500 transition opacity-0 group-hover:opacity-100"><Trash2 className="w-3.5 h-3.5" /></button>
                    </div>
                  </div>
                  <h3 className="font-bold text-slate-900 text-sm truncate group-hover:text-indigo-600 transition">{token.title}</h3>
                  <div className="flex items-center justify-between mt-2">
                    <div className="flex items-center gap-2">
                      <img src={`https://picsum.photos/seed/${token.userName}/40`} className="w-5 h-5 rounded-full" alt="" />
                      <span className="text-xs text-slate-600 font-medium">{token.userName}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <UserPlus className="w-3 h-3 text-slate-400" />
                      <select className="text-[10px] font-bold text-slate-500 bg-slate-50 border-none rounded focus:ring-1 focus:ring-indigo-500 outline-none p-1" value={token.assignedTo || ''} onChange={(e) => handleAssign(token.id, e.target.value)}>
                        <option value="">Unassigned</option>
                        {itStaff.map(staff => <option key={staff.id} value={staff.id}>{staff.id === user.id ? 'Me' : staff.name}</option>)}
                      </select>
                    </div>
                  </div>
                  {viewMode === 'list' && <p className="text-xs text-slate-400 mt-2 line-clamp-1">{token.description}</p>}
                  <div className="mt-4 flex flex-wrap gap-2">
                    {token.status !== TokenStatus.IN_PROGRESS && token.status !== TokenStatus.CLOSED && <button onClick={() => handleStatusChange(token.id, TokenStatus.IN_PROGRESS)} className="flex-1 bg-amber-50 text-amber-700 text-[10px] font-bold uppercase py-2 rounded-lg border border-amber-100 hover:bg-amber-100 transition">Accept</button>}
                    {token.status !== TokenStatus.CLOSED && <button onClick={() => handleStatusChange(token.id, TokenStatus.CLOSED)} className="flex-1 bg-emerald-50 text-emerald-700 text-[10px] font-bold uppercase py-2 rounded-lg border border-emerald-100 hover:bg-emerald-100 transition">Resolve</button>}
                    {token.status === TokenStatus.CLOSED && <button onClick={() => handleStatusChange(token.id, TokenStatus.OPEN)} className="flex-1 bg-slate-50 text-slate-700 text-[10px] font-bold uppercase py-2 rounded-lg border border-slate-100 hover:bg-slate-100 transition">Reopen</button>}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );

  const renderUsersTab = () => (
    <div className="p-6 space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
            <h2 className="text-lg font-bold text-slate-900">User Directory</h2>
            <p className="text-xs text-slate-500 font-medium">Manage corporate access and roles</p>
        </div>
        <button onClick={() => setShowAddUserModal(true)} className="flex items-center gap-2 bg-indigo-600 text-white px-5 py-2.5 rounded-xl text-sm font-bold shadow-lg hover:bg-indigo-700 transition active:scale-95">
          <UserPlus className="w-4 h-4" /> Add User
        </button>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <input 
          placeholder="Search users by name or email..."
          className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-2xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none transition shadow-sm"
          value={userSearchTerm}
          onChange={e => setUserSearchTerm(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredUsers.map(u => (
          <div key={u.id} className="group bg-white border border-slate-200 rounded-2xl p-4 flex items-center gap-4 hover:border-indigo-200 hover:shadow-md transition">
            <img src={u.avatar} className="w-12 h-12 rounded-full border-2 border-slate-100" alt="" />
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-slate-900 text-sm truncate">{u.name}</h3>
                <button onClick={() => onDeleteUser(u.id)} className="p-1 text-slate-300 hover:text-rose-500 transition opacity-0 group-hover:opacity-100">
                    <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
              <p className="text-xs text-slate-500 truncate">{u.email}</p>
              <div className="mt-2 flex items-center gap-2">
                {u.role === UserRole.IT_TEAM ? 
                  <span className="flex items-center gap-1 text-[10px] font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full border border-indigo-100 uppercase tracking-tight">
                    <ShieldCheck className="w-3 h-3" /> IT TEAM
                  </span> : 
                  <span className="flex items-center gap-1 text-[10px] font-bold text-slate-600 bg-slate-50 px-2 py-0.5 rounded-full border border-slate-200 uppercase tracking-tight">
                    <UserIcon className="w-3 h-3" /> EMPLOYEE
                  </span>
                }
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderAnalyticsTab = () => (
    <div className="p-6 space-y-6">
      <h2 className="text-lg font-bold text-slate-900">Performance Analytics</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Response Time</p>
          <p className="text-3xl font-bold text-slate-900">1.2h</p>
          <p className="text-[10px] text-emerald-500 font-bold mt-2">↓ 14% from last week</p>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Resolution Rate</p>
          <p className="text-3xl font-bold text-slate-900">92%</p>
          <div className="w-full bg-slate-100 h-1.5 rounded-full mt-3">
             <div className="bg-emerald-500 h-full rounded-full w-[92%]"></div>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Active Tickets</p>
          <p className="text-3xl font-bold text-slate-900">{tokens.filter(t => t.status !== TokenStatus.CLOSED).length}</p>
          <p className="text-[10px] text-slate-400 font-bold mt-2">Across all departments</p>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">SLA Compliance</p>
          <p className="text-3xl font-bold text-slate-900">88%</p>
          <p className="text-[10px] text-rose-500 font-bold mt-2">↓ 2% from last week</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm h-64 flex flex-col items-center justify-center text-slate-300">
           <BarChart3 className="w-12 h-12 mb-2" />
           <p className="text-sm font-medium">Ticket Volume by Day</p>
           <p className="text-[10px]">(Visualization Simulation)</p>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm h-64 flex flex-col items-center justify-center text-slate-300">
           <LayoutGrid className="w-12 h-12 mb-2" />
           <p className="text-sm font-medium">Issue Categories</p>
           <p className="text-[10px]">(Visualization Simulation)</p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex flex-col h-full bg-slate-50">
      <header className={`px-6 py-4 bg-white border-b flex items-center justify-between sticky top-0 z-10 ${deviceMode === 'MOBILE' ? 'pt-10' : ''}`}>
        <div className="flex items-center gap-3">
          <div className="bg-indigo-100 p-2 rounded-lg text-indigo-600">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-sm font-bold text-slate-900 leading-none">Admin: {user.name}</h1>
            <p className="text-[10px] text-slate-500 font-medium mt-1 uppercase tracking-wider">IT Operations Management</p>
          </div>
        </div>
        
        {/* Navigation Tabs */}
        {deviceMode !== 'MOBILE' && (
          <nav className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl mx-4">
            <button onClick={() => setActiveTab('tickets')} className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-xs font-bold transition ${activeTab === 'tickets' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>
              <Ticket className="w-4 h-4" /> Tickets
            </button>
            <button onClick={() => setActiveTab('users')} className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-xs font-bold transition ${activeTab === 'users' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>
              <Users className="w-4 h-4" /> Users
            </button>
            <button onClick={() => setActiveTab('analytics')} className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-xs font-bold transition ${activeTab === 'analytics' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>
              <BarChart3 className="w-4 h-4" /> Analytics
            </button>
          </nav>
        )}

        <button onClick={onLogout} className="p-2 text-slate-400 hover:text-rose-500 transition">
          <LogOut className="w-5 h-5" />
        </button>
      </header>

      {deviceMode === 'MOBILE' && (
        <div className="flex bg-white border-b overflow-x-auto px-4 gap-4 no-scrollbar">
           <button onClick={() => setActiveTab('tickets')} className={`py-3 px-2 border-b-2 font-bold text-[10px] uppercase tracking-wider transition ${activeTab === 'tickets' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-400'}`}>Tickets</button>
           <button onClick={() => setActiveTab('users')} className={`py-3 px-2 border-b-2 font-bold text-[10px] uppercase tracking-wider transition ${activeTab === 'users' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-400'}`}>Users</button>
           <button onClick={() => setActiveTab('analytics')} className={`py-3 px-2 border-b-2 font-bold text-[10px] uppercase tracking-wider transition ${activeTab === 'analytics' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-400'}`}>Stats</button>
        </div>
      )}

      {activeTab === 'tickets' && renderTicketsTab()}
      {activeTab === 'users' && renderUsersTab()}
      {activeTab === 'analytics' && renderAnalyticsTab()}

      {/* Add User Modal */}
      {showAddUserModal && (
        <div className="fixed inset-0 z-[100] bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
           <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden animate-zoom-in">
              <div className="px-6 py-4 border-b flex items-center justify-between bg-indigo-600 text-white">
                 <h3 className="font-bold flex items-center gap-2"><UserPlus className="w-5 h-5" /> Provision New User</h3>
                 <button onClick={() => setShowAddUserModal(false)} className="p-2 hover:bg-white/10 rounded-lg transition"><X /></button>
              </div>
              <form onSubmit={handleCreateUserSubmit} className="p-6 space-y-4">
                 <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 ml-1">Full Name</label>
                    <div className="relative">
                        <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
                        <input required value={newUserName} onChange={e => setNewUserName(e.target.value)} className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-sm transition" placeholder="Jane Doe" />
                    </div>
                 </div>
                 <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 ml-1">Corporate Email</label>
                    <div className="relative">
                        <ShieldAlert className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
                        <input required type="email" value={newUserEmail} onChange={e => setNewUserEmail(e.target.value)} className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-sm transition" placeholder="jane.doe@company.com" />
                    </div>
                 </div>
                 <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 ml-1">Access Password</label>
                    <div className="relative">
                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
                        <input required type="password" value={newUserPassword} onChange={e => setNewUserPassword(e.target.value)} className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-sm transition" placeholder="••••••••" />
                    </div>
                 </div>
                 <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 ml-1">Organization Role</label>
                    <div className="grid grid-cols-2 gap-2">
                        <button 
                            type="button" 
                            onClick={() => setNewUserRole(UserRole.EMPLOYEE)}
                            className={`py-2.5 rounded-xl text-xs font-bold border transition ${newUserRole === UserRole.EMPLOYEE ? 'bg-indigo-600 border-indigo-600 text-white shadow-md' : 'bg-slate-50 border-slate-200 text-slate-500 hover:bg-slate-100'}`}
                        >Employee</button>
                        <button 
                            type="button" 
                            onClick={() => setNewUserRole(UserRole.IT_TEAM)}
                            className={`py-2.5 rounded-xl text-xs font-bold border transition ${newUserRole === UserRole.IT_TEAM ? 'bg-indigo-600 border-indigo-600 text-white shadow-md' : 'bg-slate-50 border-slate-200 text-slate-500 hover:bg-slate-100'}`}
                        >IT Staff</button>
                    </div>
                 </div>
                 <div className="pt-4">
                    <button type="submit" className="w-full bg-indigo-600 text-white py-3.5 rounded-xl font-bold shadow-xl hover:bg-indigo-700 active:scale-95 transition flex items-center justify-center gap-2">
                       <ShieldCheck className="w-4 h-4" />
                       Activate User Account
                    </button>
                 </div>
              </form>
           </div>
        </div>
      )}

      {activeTab === 'tickets' && deviceMode === 'MOBILE' && (
        <div className="absolute bottom-6 right-6">
           <button className="w-14 h-14 bg-indigo-600 rounded-full flex items-center justify-center text-white shadow-2xl active:scale-95 transition">
              <MessageSquare className="w-6 h-6" />
           </button>
        </div>
      )}
    </div>
  );
};

export default ITDashboard;
