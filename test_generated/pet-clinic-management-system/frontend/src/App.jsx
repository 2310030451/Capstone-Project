import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  PawPrint, Users, Calendar, FileText, Pill, DollarSign, LogOut,
  Plus, CheckCircle, AlertCircle, XCircle, Stethoscope, Search
}
from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

export default function App() {
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('user') || 'null'));
  const [activeTab, setActiveTab] = useState('dashboard');

  useEffect(() => {
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    } else {
      delete axios.defaults.headers.common['Authorization'];
    }
  }, [token]);

  const handleLogin = (authToken, authUser) => {
    localStorage.setItem('token', authToken);
    localStorage.setItem('user', JSON.stringify(authUser));
    setToken(authToken);
    setUser(authUser);
    setActiveTab('dashboard');
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken('');
    setUser(null);
  };

  if (!token || !user) {
    return <LoginScreen onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen flex flex-col md:flex-row">
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-slate-900 text-slate-100 flex flex-col">
        <div className="p-6 flex items-center space-x-3 border-b border-slate-800">
          <PawPrint className="h-8 w-8 text-emerald-400" />
          <span className="text-xl font-bold tracking-wide">PetClinic AI</span>
        </div>
        <div className="p-4 border-b border-slate-800 bg-slate-800/50">
          <p className="text-sm font-medium text-slate-300">{user.name}</p>
          <span className="inline-block mt-1 px-2 py-0.5 text-xs font-semibold bg-emerald-500/20 text-emerald-300 rounded uppercase">
            {user.role}
          </span>
        </div>
        <nav className="flex-1 p-4 space-y-1">
          <NavItem
            icon={<Calendar className="h-5 w-5" />}
            label="Dashboard & Appts"
            active={activeTab === 'dashboard'}
            onClick={() => setActiveTab('dashboard')}
          />
          <NavItem
            icon={<Users className="h-5 w-5" />}
            label="Owners & Pets"
            active={activeTab === 'pets'}
            onClick={() => setActiveTab('pets')}
          />
          <NavItem
            icon={<FileText className="h-5 w-5" />}
            label="Medical Records"
            active={activeTab === 'records'}
            onClick={() => setActiveTab('records')}
          />
          <NavItem
            icon={<DollarSign className="h-5 w-5" />}
            label="Billing & Invoices"
            active={activeTab === 'billing'}
            onClick={() => setActiveTab('billing')}
          />
        </nav>
        <div className="p-4 border-t border-slate-800">
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center space-x-2 py-2 px-4 bg-rose-600/20 text-rose-300 hover:bg-rose-600/30 rounded-lg transition"
          >
            <LogOut className="h-5 w-5" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6 md:p-10 overflow-y-auto">
        {activeTab === 'dashboard' && <AppointmentsView user={user} />}
        {activeTab === 'pets' && <PetsView user={user} />}
        {activeTab === 'records' && <MedicalRecordsView user={user} />}
        {activeTab === 'billing' && <BillingView user={user} />}
      </main>
    </div>
  );
}

function NavItem({ icon, label, active, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-sm font-medium transition ${
        active ? 'bg-emerald-600 text-white' : 'text-slate-300 hover:bg-slate-800 hover:text-white'
      }`}
    >
      {icon}
      <span>{label}</span>
    </button>
  );
}

function LoginScreen({ onLogin }) {
  const [email, setEmail] = useState('receptionist@petclinic.com');
  const [password, setPassword] = useState('password123');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await axios.post(`${API_URL}/api/auth/login`, { email, password });
      onLogin(res.data.access_token, res.data.user);
    } catch (err) {
      setError(err.response?.data?.detail || 'Login failed. Check credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-slate-800 rounded-2xl shadow-xl p-8 border border-slate-700">
        <div className="flex flex-col items-center mb-8">
          <div className="p-3 bg-emerald-500/10 rounded-2xl mb-3">
            <PawPrint className="h-10 w-10 text-emerald-400" />
          </div>
          <h1 className="text-2xl font-bold text-white">Pet Clinic Portal</h1>
          <p className="text-sm text-slate-400 mt-1">Sign in to manage appointments & records</p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-rose-500/10 border border-rose-500/30 text-rose-300 rounded-lg text-sm flex items-center space-x-2">
            <AlertCircle className="h-5 w-5 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Email Address</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full px-4 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-emerald-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full px-4 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-emerald-500"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-lg transition shadow-lg shadow-emerald-600/20 disabled:opacity-50"
          >
            {loading ? 'Authenticating...' : 'Sign In'}
          </button>
        </form>

        <div className="mt-6 text-center text-xs text-slate-400">
          <p>Demo Accounts:</p>
          <p className="mt-1 text-slate-300">Receptionist: receptionist@petclinic.com / password123</p>
          <p className="text-slate-300">Veterinarian: vet@petclinic.com / password123</p>
        </div>
      </div>
    </div>
  );
}

function AppointmentsView({ user }) {
  const [appointments, setAppointments] = useState([]);
  const [pets, setPets] = useState([]);
  const [vets, setVets] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [form, setForm] = useState({
    pet_id: '',
    vet_id: '',
    appointment_date: new Date().toISOString().split('T')[0],
    time_slot: '09:00',
    reason: ''
  });

  const fetchAppointments = async () => {
    try {
      const res = await axios.get(`${API_URL}/api/appointments`);
      setAppointments(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchMetaData = async () => {
    try {
      const [petsRes, vetsRes] = await Promise.all([
        axios.get(`${API_URL}/api/pets`),
        axios.get(`${API_URL}/api/vets`)
      ]);
      setPets(petsRes.data);
      setVets(vetsRes.data);
      if (petsRes.data.length > 0) setForm(f => ({ ...f, pet_id: petsRes.data[0].id }));
      if (vetsRes.data.length > 0) setForm(f => ({ ...f, vet_id: vetsRes.data[0].id }));
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchAppointments();
    fetchMetaData();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      await axios.post(`${API_URL}/api/appointments`, form);
      setSuccess('Appointment booked successfully!');
      setShowModal(false);
      fetchAppointments();
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to book appointment.');
    }
  };

  const handleCancel = async (id) => {
    if (!confirm('Are you sure you want to cancel this appointment?')) return;
    try {
      await axios.put(`${API_URL}/api/appointments/${id}/cancel`);
      fetchAppointments();
    } catch (err) {
      alert(err.response?.data?.detail || 'Failed to cancel');
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Appointments & Schedule</h1>
          <p className="text-sm text-slate-500">Manage clinic visits and prevent veterinarian double-booking</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center space-x-2 bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-lg font-medium shadow transition"
        >
          <Plus className="h-5 w-5" />
          <span>Book Appointment</span>
        </button>
      </div>

      {success && <div className="mb-4 p-3 bg-emerald-50 text-emerald-700 rounded-lg text-sm border border-emerald-200">{success}</div>}
      {error && <div className="mb-4 p-3 bg-rose-50 text-rose-700 rounded-lg text-sm border border-rose-200">{error}</div>}

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600 uppercase">
              <th className="p-4">Pet</th>
              <th className="p-4">Veterinarian</th>
              <th className="p-4">Date & Time</th>
              <th className="p-4">Reason</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {appointments.length === 0 ? (
              <tr>
                <td colSpan="6" className="p-8 text-center text-slate-500">No appointments found.</td>
              </tr>
            ) : (
              appointments.map((appt) => (
                <tr key={appt.id} className="hover:bg-slate-50/50">
                  <td className="p-4 font-medium text-slate-900">{appt.pet_name}</td>
                  <td className="p-4 text-slate-600">{appt.vet_name}</td>
                  <td className="p-4 text-slate-600">{appt.appointment_date} @ {appt.time_slot}</td>
                  <td className="p-4 text-slate-600">{appt.reason}</td>
                  <td className="p-4">
                    <span className={`inline-block px-2.5 py-1 text-xs font-semibold rounded-full ${
                      appt.status === 'scheduled' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-slate-100 text-slate-600'
                    }`}>
                      {appt.status}
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    {appt.status === 'scheduled' && (
                      <button
                        onClick={() => handleCancel(appt.id)}
                        className="text-rose-600 hover:text-rose-800 text-xs font-semibold"
                      >
                        Cancel
                      </button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-slate-900/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl">
            <h2 className="text-xl font-bold text-slate-900 mb-4">Book New Appointment</h2>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Select Pet</label>
                <select
                  value={form.pet_id}
                  onChange={(e) => setForm({ ...form, pet_id: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:border-emerald-500"
                >
                  {pets.map(p => <option key={p.id} value={p.id}>{p.name} ({p.species})</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Select Veterinarian</label>
                <select
                  value={form.vet_id}
                  onChange={(e) => setForm({ ...form, vet_id: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:border-emerald-500"
                >
                  {vets.map(v => <option key={v.id} value={v.id}>{v.name}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Date</label>
                  <input
                    type="date"
                    value={form.appointment_date}
                    onChange={(e) => setForm({ ...form, appointment_date: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Time Slot</label>
                  <select
                    value={form.time_slot}
                    onChange={(e) => setForm({ ...form, time_slot: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:border-emerald-500"
                  >
                    {['09:00', '10:00', '11:00', '13:00', '14:00', '15:00', '16:00'].map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Reason for Visit</label>
                <input
                  type="text"
                  value={form.reason}
                  onChange={(e) => setForm({ ...form, reason: e.target.value })}
                  placeholder="e.g. Annual vaccination & checkup"
                  required
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:border-emerald-500"
                />
              </div>
              <div className="flex justify-end space-x-3 mt-6">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 border border-slate-300 rounded-lg text-slate-700 font-medium hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg font-medium shadow"
                >
                  Confirm Booking
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function PetsView({ user }) {
  const [owners, setOwners] = useState([]);
  const [pets, setPets] = useState([]);
  const [showOwnerModal, setShowOwnerModal] = useState(false);
  const [showPetModal, setShowPetModal] = useState(false);
  const [selectedPetHistory, setSelectedPetHistory] = useState(null);

  const [ownerForm, setOwnerForm] = useState({ name: '', phone: '', email: '', address: '' });
  const [petForm, setPetForm] = useState({ owner_id: '', name: '', species: 'Dog', breed: '', age: 1, gender: 'Male', weight: 10 });

  const fetchData = async () => {
    try {
      const [oRes, pRes] = await Promise.all([
        axios.get(`${API_URL}/api/owners`),
        axios.get(`${API_URL}/api/pets`)
      ]);
      setOwners(oRes.data);
      setPets(pRes.data);
      if (oRes.data.length > 0) setPetForm(f => ({ ...f, owner_id: oRes.data[0].id }));
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreateOwner = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API_URL}/api/owners`, ownerForm);
      setShowOwnerModal(false);
      setOwnerForm({ name: '', phone: '', email: '', address: '' });
      fetchData();
    } catch (err) {
      alert(err.response?.data?.detail || 'Failed to create owner');
    }
  };

  const handleCreatePet = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API_URL}/api/pets`, petForm);
      setShowPetModal(false);
      setPetForm({ owner_id: owners[0]?.id || '', name: '', species: 'Dog', breed: '', age: 1, gender: 'Male', weight: 10 });
      fetchData();
    } catch (err) {
      alert(err.response?.data?.detail || 'Failed to register pet');
    }
  };

  const viewHistory = async (petId) => {
    try {
      const res = await axios.get(`${API_URL}/api/pets/${petId}/history`);
      setSelectedPetHistory(res.data);
    } catch (err) {
      alert('Failed to load history');
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Owners & Registered Pets</h1>
          <p className="text-sm text-slate-500">Manage client details and pet demographics</p>
        </div>
        <div className="space-x-3">
          <button
            onClick={() => setShowOwnerModal(true)}
            className="bg-slate-800 hover:bg-slate-700 text-white px-4 py-2 rounded-lg font-medium shadow transition"
          >
            + Add Owner
          </button>
          <button
            onClick={() => setShowPetModal(true)}
            className="bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-lg font-medium shadow transition"
          >
            + Register Pet
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-4 border-b border-slate-200 bg-slate-50 font-semibold text-slate-700">Registered Pets</div>
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-semibold text-slate-600 uppercase">
                <th className="p-4">Pet Name</th>
                <th className="p-4">Species/Breed</th>
                <th className="p-4">Owner</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {pets.map(pet => (
                <tr key={pet.id} className="hover:bg-slate-50/50">
                  <td className="p-4 font-medium text-slate-900">{pet.name}</td>
                  <td className="p-4 text-slate-600">{pet.species} ({pet.breed || 'Mixed'})</td>
                  <td className="p-4 text-slate-600">{pet.owner_name}</td>
                  <td className="p-4 text-right">
                    <button
                      onClick={() => viewHistory(pet.id)}
                      className="text-emerald-600 hover:text-emerald-800 font-semibold text-xs bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-200"
                    >
                      View History
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4">
          <h3 className="font-semibold text-slate-700 mb-3">Registered Owners ({owners.length})</h3>
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {owners.map(o => (
              <div key={o.id} className="p-3 bg-slate-50 rounded-lg border border-slate-100 text-sm">
                <p className="font-bold text-slate-900">{o.name}</p>
                <p className="text-slate-600 text-xs mt-0.5">📞 {o.phone}</p>
                <p className="text-slate-600 text-xs">✉️ {o.email}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Pet History Modal */}
      {selectedPetHistory && (
        <div className="fixed inset-0 bg-slate-900/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h2 className="text-2xl font-bold text-slate-900">{selectedPetHistory.pet.name}'s Medical History</h2>
                <p className="text-sm text-slate-500">Species: {selectedPetHistory.pet.species} | Breed: {selectedPetHistory.pet.breed}</p>
              </div>
              <button onClick={() => setSelectedPetHistory(null)} className="text-slate-400 hover:text-slate-700 font-bold text-lg">✕</button>
            </div>

            <div className="space-y-6">
              <div>
                <h4 className="font-semibold text-slate-800 mb-2 border-b pb-1">Appointments</h4>
                {selectedPetHistory.appointments.length === 0 ? <p className="text-sm text-slate-500">No appointments.</p> : (
                  selectedPetHistory.appointments.map(a => (
                    <div key={a.id} className="text-sm p-2 bg-slate-50 rounded mb-1">
                      📅 {a.appointment_date} @ {a.time_slot} with {a.vet_name} - <span className="font-semibold">{a.reason}</span> ({a.status})
                    </div>
                  ))
                )}
              </div>

              <div>
                <h4 className="font-semibold text-slate-800 mb-2 border-b pb-1">Medical Records & Exam Notes</h4>
                {selectedPetHistory.medical_records.length === 0 ? <p className="text-sm text-slate-500">No medical records.</p> : (
                  selectedPetHistory.medical_records.map(m => (
                    <div key={m.id} className="text-sm p-3 bg-emerald-50/50 rounded mb-2 border border-emerald-100">
                      <p className="font-bold text-emerald-900">Diagnosis: {m.diagnosis}</p>
                      <p className="text-slate-700 text-xs mt-1">Notes: {m.notes}</p>
                    </div>
                  ))
                )}
              </div>

              <div>
                <h4 className="font-semibold text-slate-800 mb-2 border-b pb-1">Prescriptions</h4>
                {selectedPetHistory.prescriptions.length === 0 ? <p className="text-sm text-slate-500">No prescriptions.</p> : (
                  selectedPetHistory.prescriptions.map(p => (
                    <div key={p.id} className="text-sm p-3 bg-blue-50/50 rounded mb-2 border border-blue-100">
                      {p.items.map((item, idx) => (
                        <p key={idx} className="text-slate-800">💊 <b>{item.medication}</b> - {item.dosage} for {item.duration}</p>
                      ))}
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Owner Modal */}
      {showOwnerModal && (
        <div className="fixed inset-0 bg-slate-900/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl">
            <h2 className="text-xl font-bold text-slate-900 mb-4">Register Pet Owner</h2>
            <form onSubmit={handleCreateOwner} className="space-y-4">
              <input type="text" placeholder="Full Name" value={ownerForm.name} onChange={e => setOwnerForm({...ownerForm, name: e.target.value})} required className="w-full px-3 py-2 border rounded-lg" />
              <input type="text" placeholder="Phone Number" value={ownerForm.phone} onChange={e => setOwnerForm({...ownerForm, phone: e.target.value})} required className="w-full px-3 py-2 border rounded-lg" />
              <input type="email" placeholder="Email Address" value={ownerForm.email} onChange={e => setOwnerForm({...ownerForm, email: e.target.value})} required className="w-full px-3 py-2 border rounded-lg" />
              <input type="text" placeholder="Address" value={ownerForm.address} onChange={e => setOwnerForm({...ownerForm, address: e.target.value})} required className="w-full px-3 py-2 border rounded-lg" />
              <div className="flex justify-end space-x-3 mt-6">
                <button type="button" onClick={() => setShowOwnerModal(false)} className="px-4 py-2 border rounded-lg">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-slate-900 text-white rounded-lg">Save Owner</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Pet Modal */}
      {showPetModal && (
        <div className="fixed inset-0 bg-slate-900/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl">
            <h2 className="text-xl font-bold text-slate-900 mb-4">Register Pet</h2>
            <form onSubmit={handleCreatePet} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Owner</label>
                <select value={petForm.owner_id} onChange={e => setPetForm({...petForm, owner_id: e.target.value})} className="w-full px-3 py-2 border rounded-lg">
                  {owners.map(o => <option key={o.id} value={o.id}>{o.name}</option>)}
                </select>
              </div>
              <input type="text" placeholder="Pet Name" value={petForm.name} onChange={e => setPetForm({...petForm, name: e.target.value})} required className="w-full px-3 py-2 border rounded-lg" />
              <select value={petForm.species} onChange={e => setPetForm({...petForm, species: e.target.value})} className="w-full px-3 py-2 border rounded-lg">
                {['Dog', 'Cat', 'Bird', 'Rabbit', 'Reptile', 'Other'].map(s => <option key={s} value={s}>{s}</option>)}
              </select>
              <input type="text" placeholder="Breed (optional)" value={petForm.breed} onChange={e => setPetForm({...petForm, breed: e.target.value})} className="w-full px-3 py-2 border rounded-lg" />
              <div className="grid grid-cols-3 gap-2">
                <input type="number" placeholder="Age" value={petForm.age} onChange={e => setPetForm({...petForm, age: Number(e.target.value)})} className="px-3 py-2 border rounded-lg" />
                <select value={petForm.gender} onChange={e => setPetForm({...petForm, gender: e.target.value})} className="px-3 py-2 border rounded-lg">
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                </select>
                <input type="number" placeholder="Weight (kg)" value={petForm.weight} onChange={e => setPetForm({...petForm, weight: Number(e.target.value)})} className="px-3 py-2 border rounded-lg" />
              </div>
              <div className="flex justify-end space-x-3 mt-6">
                <button type="button" onClick={() => setShowPetModal(false)} className="px-4 py-2 border rounded-lg">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-emerald-600 text-white rounded-lg">Register Pet</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function MedicalRecordsView({ user }) {
  const [pets, setPets] = useState([]);
  const [form, setForm] = useState({
    pet_id: '',
    diagnosis: '',
    notes: '',
    temperature: 38.5,
    heart_rate: 110,
    medication: '',
    dosage: '',
    duration: ''
  });
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    axios.get(`${API_URL}/api/pets`).then(res => {
      setPets(res.data);
      if (res.data.length > 0) setForm(f => ({ ...f, pet_id: res.data[0].id }));
    });
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    if (user.role !== 'veterinarian') {
      setError('Only veterinarians can create medical records and prescriptions.');
      return;
    }

    try {
      const recRes = await axios.post(`${API_URL}/api/medical-records`, {
        pet_id: form.pet_id,
        diagnosis: form.diagnosis,
        notes: form.notes,
        temperature: Number(form.temperature),
        heart_rate: Number(form.heart_rate)
      });

      if (form.medication) {
        await axios.post(`${API_URL}/api/prescriptions`, {
          pet_id: form.pet_id,
          medical_record_id: recRes.data.id,
          items: [{
            medication: form.medication,
            dosage: form.dosage,
            duration: form.duration
          }]
        });
      }

      setSuccess('Medical record & prescription saved successfully!');
      setForm(f => ({ ...f, diagnosis: '', notes: '', medication: '', dosage: '', duration: '' }));
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to save record.');
    }
  };

  return (
    <div className="max-w-2xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Veterinary Examination & Prescriptions</h1>
        <p className="text-sm text-slate-500">Record diagnoses, vital signs, and prescribe medications</p>
      </div>

      {user.role !== 'veterinarian' && (
        <div className="mb-4 p-4 bg-amber-50 text-amber-800 rounded-lg text-sm border border-amber-200">
          ⚠️ You are logged in as a receptionist. Medical record creation is restricted to veterinarians.
        </div>
      )}

      {success && <div className="mb-4 p-3 bg-emerald-50 text-emerald-700 rounded-lg text-sm border border-emerald-200">{success}</div>}
      {error && <div className="mb-4 p-3 bg-rose-50 text-rose-700 rounded-lg text-sm border border-rose-200">{error}</div>}

      <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 space-y-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Patient</label>
          <select
            value={form.pet_id}
            onChange={e => setForm({...form, pet_id: e.target.value})}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:border-emerald-500"
          >
            {pets.map(p => <option key={p.id} value={p.id}>{p.name} ({p.species})</option>)}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Temperature (°C)</label>
            <input type="number" step="0.1" value={form.temperature} onChange={e => setForm({...form, temperature: e.target.value})} className="w-full px-3 py-2 border border-slate-300 rounded-lg" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Heart Rate (BPM)</label>
            <input type="number" value={form.heart_rate} onChange={e => setForm({...form, heart_rate: e.target.value})} className="w-full px-3 py-2 border border-slate-300 rounded-lg" />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Diagnosis</label>
          <input type="text" value={form.diagnosis} onChange={e => setForm({...form, diagnosis: e.target.value})} placeholder="e.g. Otitis Externa (Ear Infection)" required className="w-full px-3 py-2 border border-slate-300 rounded-lg" />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Examination Notes</label>
          <textarea value={form.notes} onChange={e => setForm({...form, notes: e.target.value})} rows="3" placeholder="Detailed physical exam findings..." required className="w-full px-3 py-2 border border-slate-300 rounded-lg"></textarea>
        </div>

        <div className="border-t pt-4">
          <h3 className="font-semibold text-slate-800 mb-3">Prescription (Optional)</h3>
          <div className="grid grid-cols-3 gap-2">
            <input type="text" placeholder="Medication Name" value={form.medication} onChange={e => setForm({...form, medication: e.target.value})} className="px-3 py-2 border rounded-lg" />
            <input type="text" placeholder="Dosage (e.g. 5ml)" value={form.dosage} onChange={e => setForm({...form, dosage: e.target.value})} className="px-3 py-2 border rounded-lg" />
            <input type="text" placeholder="Duration (e.g. 7 days)" value={form.duration} onChange={e => setForm({...form, duration: e.target.value})} className="px-3 py-2 border rounded-lg" />
          </div>
        </div>

        <button type="submit" className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-lg shadow">
          Save Medical Record & Prescription
        </button>
      </form>
    </div>
  );
}

function BillingView({ user }) {
  const [pets, setPets] = useState([]);
  const [form, setForm] = useState({
    pet_id: '',
    desc1: 'Consultation Fee',
    amount1: 75.0,
    desc2: 'Rabies Vaccine',
    amount2: 35.0,
    tax: 5.0
  });
  const [success, setSuccess] = useState('');

  useEffect(() => {
    axios.get(`${API_URL}/api/pets`).then(res => {
      setPets(res.data);
      if (res.data.length > 0) setForm(f => ({ ...f, pet_id: res.data[0].id }));
    });
  }, []);

  const handleGenerateBill = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API_URL}/api/bills`, {
        pet_id: form.pet_id,
        items: [
          { description: form.desc1, amount: Number(form.amount1) },
          { description: form.desc2, amount: Number(form.amount2) }
        ],
        tax: Number(form.tax)
      });
      setSuccess('Itemized bill generated successfully!');
    } catch (err) {
      alert('Failed to generate bill');
    }
  };

  return (
    <div className="max-w-xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Billing & Invoices</h1>
        <p className="text-sm text-slate-500">Generate itemized invoices for services and medications</p>
      </div>

      {success && <div className="mb-4 p-3 bg-emerald-50 text-emerald-700 rounded-lg text-sm border border-emerald-200">{success}</div>}

      <form onSubmit={handleGenerateBill} className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 space-y-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Patient</label>
          <select value={form.pet_id} onChange={e => setForm({...form, pet_id: e.target.value})} className="w-full px-3 py-2 border rounded-lg">
            {pets.map(p => <option key={p.id} value={p.id}>{p.name} ({p.species})</option>)}
          </select>
        </div>

        <div className="space-y-2">
          <label className="block text-xs font-semibold text-slate-700 uppercase">Itemized Charges</label>
          <div className="grid grid-cols-3 gap-2">
            <input type="text" value={form.desc1} onChange={e => setForm({...form, desc1: e.target.value})} className="col-span-2 px-3 py-2 border rounded-lg" />
            <input type="number" value={form.amount1} onChange={e => setForm({...form, amount1: e.target.value})} className="px-3 py-2 border rounded-lg" />
          </div>
          <div className="grid grid-cols-3 gap-2">
            <input type="text" value={form.desc2} onChange={e => setForm({...form, desc2: e.target.value})} className="col-span-2 px-3 py-2 border rounded-lg" />
            <input type="number" value={form.amount2} onChange={e => setForm({...form, amount2: e.target.value})} className="px-3 py-2 border rounded-lg" />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Tax Rate (%)</label>
          <input type="number" value={form.tax} onChange={e => setForm({...form, tax: e.target.value})} className="w-full px-3 py-2 border rounded-lg" />
        </div>

        <button type="submit" className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-lg shadow">
          Generate Itemized Invoice
        </button>
      </form>
    </div>
  );
}
