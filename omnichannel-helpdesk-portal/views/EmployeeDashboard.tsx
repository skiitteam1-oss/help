
import React, { useState } from 'react';
import { User, ServiceToken, TokenStatus, Priority, DeviceMode } from '../types';
import Badge from '../components/Badge';
import { Plus, Clock, CheckCircle2, CircleDashed, LogOut, Send, Camera, Sparkles, Loader2, X } from 'lucide-react';
import { suggestPriority } from '../services/geminiService';

interface EmployeeDashboardProps {
  user: User;
  tokens: ServiceToken[];
  onCreateToken: (token: Omit<ServiceToken, 'id' | 'createdAt' | 'updatedAt' | 'userName'>) => void;
  deviceMode: DeviceMode;
  onLogout: () => void;
}

const EmployeeDashboard: React.FC<EmployeeDashboardProps> = ({ user, tokens, onCreateToken, deviceMode, onLogout }) => {
  const [showForm, setShowForm] = useState(false);
  const [isSuggesting, setIsSuggesting] = useState(false);
  
  // Form State
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<Priority>(Priority.MEDIUM);
  const [attachment, setAttachment] = useState<string | null>(null);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    onCreateToken({
      userId: user.id,
      title,
      description,
      priority,
      status: TokenStatus.OPEN,
      attachment: attachment || undefined,
    });
    // Reset form
    setTitle('');
    setDescription('');
    setPriority(Priority.MEDIUM);
    setAttachment(null);
    setShowForm(false);
  };

  const handleAISuggest = async () => {
    if (!title && !description) return;
    setIsSuggesting(true);
    const suggested = await suggestPriority(title, description);
    setPriority(suggested);
    setIsSuggesting(false);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setAttachment(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <header className={`px-6 py-4 bg-white border-b flex items-center justify-between sticky top-0 z-10 ${deviceMode === 'MOBILE' ? 'pt-10' : ''}`}>
        <div className="flex items-center gap-3">
          <img src={user.avatar} className="w-10 h-10 rounded-full border-2 border-indigo-100" alt={user.name} />
          <div>
            <h1 className="text-sm font-bold text-slate-900 leading-none">Welcome, {user.name.split(' ')[0]}</h1>
            <p className="text-[10px] text-slate-500 font-medium mt-1">Employee ID: EMP-293</p>
          </div>
        </div>
        <button onClick={onLogout} className="p-2 text-slate-400 hover:text-rose-500 transition">
          <LogOut className="w-5 h-5" />
        </button>
      </header>

      {/* Stats Summary */}
      <div className="p-6 bg-slate-50 grid grid-cols-3 gap-4">
        {[
          { label: 'Open', count: tokens.filter(t => t.status === TokenStatus.OPEN).length, color: 'blue', icon: CircleDashed },
          { label: 'Active', count: tokens.filter(t => t.status === TokenStatus.IN_PROGRESS).length, color: 'amber', icon: Clock },
          { label: 'Closed', count: tokens.filter(t => t.status === TokenStatus.CLOSED).length, color: 'emerald', icon: CheckCircle2 },
        ].map((stat) => (
          <div key={stat.label} className="bg-white p-3 rounded-xl border border-slate-200 shadow-sm flex flex-col items-center">
             <stat.icon className={`w-4 h-4 text-${stat.color}-500 mb-1`} />
             <span className="text-lg font-bold text-slate-900">{stat.count}</span>
             <span className="text-[10px] text-slate-400 font-bold uppercase tracking-tight">{stat.label}</span>
          </div>
        ))}
      </div>

      {/* Main List */}
      <div className="flex-1 p-6 space-y-4">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-xs font-bold text-slate-500 uppercase tracking-widest">Your Support Tokens</h2>
          {!showForm && (
            <button 
              onClick={() => setShowForm(true)}
              className="flex items-center gap-1.5 bg-indigo-600 text-white px-3 py-1.5 rounded-lg text-xs font-bold hover:bg-indigo-700 shadow-md active:scale-95 transition"
            >
              <Plus className="w-4 h-4" /> New Token
            </button>
          )}
        </div>

        {tokens.length === 0 ? (
          <div className="text-center py-12 border-2 border-dashed border-slate-200 rounded-2xl">
            <CircleDashed className="w-12 h-12 text-slate-200 mx-auto mb-3" />
            <p className="text-sm text-slate-400">No tokens found</p>
          </div>
        ) : (
          <div className="space-y-3">
            {tokens.map(token => (
              <div key={token.id} className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm hover:border-indigo-200 transition">
                <div className="flex justify-between items-start mb-2">
                  <span className="text-[10px] font-bold text-slate-400 tracking-tighter">{token.id}</span>
                  <Badge type="status" value={token.status} />
                </div>
                <h3 className="font-bold text-slate-900 text-sm mb-1">{token.title}</h3>
                <p className="text-xs text-slate-500 line-clamp-2 mb-3">{token.description}</p>
                <div className="flex items-center justify-between pt-3 border-t border-slate-50">
                  <Badge type="priority" value={token.priority} />
                  <span className="text-[10px] text-slate-400 font-medium">Updated {new Date(token.updatedAt).toLocaleDateString()}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal Form */}
      {showForm && (
        <div className="absolute inset-0 z-20 bg-white flex flex-col animate-slide-up">
           <div className="flex items-center justify-between px-6 py-4 border-b">
              <h2 className="font-bold text-slate-900">Create Service Token</h2>
              <button onClick={() => setShowForm(false)} className="p-2 text-slate-400"><X /></button>
           </div>
           
           <form onSubmit={handleCreate} className="flex-1 overflow-y-auto p-6 space-y-5">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Issue Title</label>
                <input 
                  required
                  placeholder="e.g. My laptop screen is flickering"
                  className="w-full px-4 py-3 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-sm transition"
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Details</label>
                <textarea 
                  required
                  rows={4}
                  placeholder="Describe what happened..."
                  className="w-full px-4 py-3 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-sm transition resize-none"
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-bold text-slate-500 uppercase">Priority Level</label>
                  <button 
                    type="button"
                    disabled={isSuggesting || (!title && !description)}
                    onClick={handleAISuggest}
                    className="flex items-center gap-1 text-[10px] font-bold text-indigo-600 uppercase hover:bg-indigo-50 px-2 py-1 rounded-md transition disabled:opacity-30"
                  >
                    {isSuggesting ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />}
                    AI Suggest
                  </button>
                </div>
                <div className="flex gap-2">
                  {Object.values(Priority).map(p => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setPriority(p)}
                      className={`flex-1 py-2 rounded-lg text-[10px] font-bold border transition ${priority === p ? 'bg-indigo-600 border-indigo-600 text-white shadow-md' : 'bg-white border-slate-200 text-slate-500'}`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Attachment (Optional)</label>
                <div className="flex items-center gap-4">
                   <div className="relative overflow-hidden w-full">
                      <input 
                        type="file" 
                        accept="image/*" 
                        onChange={handleFileUpload}
                        className="absolute inset-0 opacity-0 cursor-pointer"
                      />
                      <div className="flex items-center justify-center gap-2 w-full py-4 border-2 border-dashed border-slate-200 rounded-xl hover:bg-slate-50 transition">
                         <Camera className="w-5 h-5 text-slate-400" />
                         <span className="text-xs text-slate-500 font-medium">{attachment ? 'Image Selected' : 'Add Photo'}</span>
                      </div>
                   </div>
                </div>
                {attachment && (
                  <div className="mt-2 relative inline-block">
                    <img src={attachment} className="w-20 h-20 object-cover rounded-lg border shadow-sm" alt="preview" />
                    <button onClick={() => setAttachment(null)} className="absolute -top-1 -right-1 bg-rose-500 text-white p-0.5 rounded-full"><X className="w-3 h-3" /></button>
                  </div>
                )}
              </div>

              <div className="pt-4 sticky bottom-0 bg-white">
                 <button 
                   type="submit"
                   className="w-full bg-indigo-600 text-white py-4 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-indigo-700 shadow-xl active:scale-95 transition"
                 >
                   <Send className="w-4 h-4" />
                   Submit Token
                 </button>
              </div>
           </form>
        </div>
      )}
    </div>
  );
};

export default EmployeeDashboard;
