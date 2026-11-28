import React, { useState, useEffect } from 'react';

export default function App() {
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [activeTab, setActiveTab] = useState('books');
  const [username, setUsername] = useState('librarian1');
  const [password, setPassword] = useState('password123');
  const [loginError, setLoginError] = useState('');

  // Data states
  const [books, setBooks] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [members, setMembers] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [overdues, setOverdues] = useState([]);

  // Form states
  const [newBook, setNewBook] = useState({ title: '', author: '', isbn: '', total_copies: 1 });
  const [bookError, setBookError] = useState('');
  const [newMember, setNewMember] = useState({ name: '', email: '', phone: '' });
  const [memberError, setMemberError] = useState('');
  const [issueData, setIssueData] = useState({ book_id: '', member_id: '' });
  const [issueError, setIssueError] = useState('');

  useEffect(() => {
    if (token) {
      localStorage.setItem('token', token);
      fetchBooks();
      fetchMembers();
      fetchTransactions();
      fetchOverdues();
    } else {
      localStorage.removeItem('token');
    }
  }, [token]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    try {
      const formData = new URLSearchParams();
      formData.append('username', username);
      formData.append('password', password);

      const res = await fetch('/api/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: formData
      });
      if (!res.ok) throw new Error('Invalid credentials');
      const data = await res.json();
      setToken(data.access_token);
    } catch (err) {
      setLoginError(err.message);
    }
  };

  const handleLogout = () => {
    setToken('');
  };

  const authHeaders = {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  };

  const fetchBooks = async (query = '') => {
    const url = query ? `/api/books/search?query=${encodeURIComponent(query)}` : '/api/books';
    const res = await fetch(url, { headers: authHeaders });
    if (res.ok) setBooks(await res.json());
  };

  const fetchMembers = async () => {
    const res = await fetch('/api/members', { headers: authHeaders });
    if (res.ok) setMembers(await res.json());
  };

  const fetchTransactions = async () => {
    const res = await fetch('/api/transactions', { headers: authHeaders });
    if (res.ok) setTransactions(await res.json());
  };

  const fetchOverdues = async () => {
    const res = await fetch('/api/transactions/overdue', { headers: authHeaders });
    if (res.ok) setOverdues(await res.json());
  };

  const handleAddBook = async (e) => {
    e.preventDefault();
    setBookError('');
    const res = await fetch('/api/books', {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({ ...newBook, total_copies: parseInt(newBook.total_copies) })
    });
    if (!res.ok) {
      const err = await res.json();
      setBookError(err.detail || 'Failed to add book');
    } else {
      setNewBook({ title: '', author: '', isbn: '', total_copies: 1 });
      fetchBooks();
    }
  };

  const handleAddMember = async (e) => {
    e.preventDefault();
    setMemberError('');
    const res = await fetch('/api/members', {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify(newMember)
    });
    if (!res.ok) {
      const err = await res.json();
      setMemberError(err.detail || 'Failed to register member');
    } else {
      setNewMember({ name: '', email: '', phone: '' });
      fetchMembers();
    }
  };

  const handleIssueBook = async (e) => {
    e.preventDefault();
    setIssueError('');
    const res = await fetch('/api/transactions/issue', {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify(issueData)
    });
    if (!res.ok) {
      const err = await res.json();
      setIssueError(err.detail || 'Failed to issue book');
    } else {
      setIssueData({ book_id: '', member_id: '' });
      fetchBooks();
      fetchTransactions();
      fetchOverdues();
    }
  };

  const handleReturnBook = async (txId) => {
    const res = await fetch(`/api/transactions/return/${txId}`, {
      method: 'POST',
      headers: authHeaders
    });
    if (res.ok) {
      fetchBooks();
      fetchTransactions();
      fetchOverdues();
    }
  };

  if (!token) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="bg-white p-8 rounded-lg shadow-md w-96">
          <h1 className="text-2xl font-bold mb-6 text-center text-indigo-600">Library Login</h1>
          {loginError && <div className="mb-4 p-2 bg-red-100 text-red-700 text-sm rounded">{loginError}</div>}
          <form onSubmit={handleLogin}>
            <div className="mb-4">
              <label className="block text-gray-700 text-sm font-bold mb-2">Username</label>
              <input 
                type="text" 
                value={username} 
                onChange={(e) => setUsername(e.target.value)} 
                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                required
              />
            </div>
            <div className="mb-6">
              <label className="block text-gray-700 text-sm font-bold mb-2">Password</label>
              <input 
                type="password" 
                value={password} 
                onChange={(e) => setPassword(e.target.value)} 
                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                required
              />
            </div>
            <button type="submit" className="w-full bg-indigo-600 text-white py-2 rounded-lg hover:bg-indigo-700 transition">
              Login as Librarian
            </button>
          </form>
          <div className="mt-4 text-xs text-gray-500 text-center">
            Default credentials: librarian1 / password123
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-indigo-600 text-white shadow">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-xl font-bold">Library Management Portal</h1>
          <button onClick={handleLogout} className="bg-indigo-700 px-3 py-1 rounded hover:bg-indigo-800 text-sm">
            Logout
          </button>
        </div>
      </header>

      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 flex space-x-8">
          {['books', 'members', 'issue', 'transactions', 'overdues'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`py-4 px-1 border-b-2 font-medium text-sm capitalize ${
                activeTab === tab 
                  ? 'border-indigo-500 text-indigo-600' 
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              {tab === 'overdues' ? `Overdue Books (${overdues.length})` : tab}
            </button>
          ))}
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 py-6">
        {activeTab === 'books' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-lg shadow-sm md:col-span-1 h-fit">
              <h2 className="text-lg font-bold mb-4">Add New Book</h2>
              {bookError && <div className="mb-4 p-2 bg-red-100 text-red-700 text-sm rounded">{bookError}</div>}
              <form onSubmit={handleAddBook} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Title</label>
                  <input type="text" value={newBook.title} onChange={e => setNewBook({...newBook, title: e.target.value})} className="mt-1 w-full p-2 border rounded" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Author</label>
                  <input type="text" value={newBook.author} onChange={e => setNewBook({...newBook, author: e.target.value})} className="mt-1 w-full p-2 border rounded" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">ISBN (e.g. 978-3-16-148410-0)</label>
                  <input type="text" value={newBook.isbn} onChange={e => setNewBook({...newBook, isbn: e.target.value})} className="mt-1 w-full p-2 border rounded" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Total Copies</label>
                  <input type="number" min="1" value={newBook.total_copies} onChange={e => setNewBook({...newBook, total_copies: e.target.value})} className="mt-1 w-full p-2 border rounded" required />
                </div>
                <button type="submit" className="w-full bg-indigo-600 text-white py-2 rounded hover:bg-indigo-700">Add Book</button>
              </form>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-sm md:col-span-2">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-bold">Book Catalog</h2>
                <div className="flex space-x-2">
                  <input 
                    type="text" 
                    placeholder="Search title, author, isbn..."
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    className="p-2 border rounded text-sm w-64"
                  />
                  <button onClick={() => fetchBooks(searchQuery)} className="bg-gray-800 text-white px-4 py-2 rounded text-sm">Search</button>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200 text-sm">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left font-medium text-gray-500">Title</th>
                      <th className="px-4 py-3 text-left font-medium text-gray-500">Author</th>
                      <th className="px-4 py-3 text-left font-medium text-gray-500">ISBN</th>
                      <th className="px-4 py-3 text-left font-medium text-gray-500">Available / Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {books.map(b => (
                      <tr key={b.id}>
                        <td className="px-4 py-3 font-medium">{b.title}</td>
                        <td className="px-4 py-3 text-gray-600">{b.author}</td>
                        <td className="px-4 py-3 text-gray-600">{b.isbn}</td>
                        <td className="px-4 py-3">
                          <span className={`px-2 py-1 rounded text-xs ${b.available_copies > 0 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                            {b.available_copies} / {b.total_copies}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'members' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-lg shadow-sm md:col-span-1 h-fit">
              <h2 className="text-lg font-bold mb-4">Register Member</h2>
              {memberError && <div className="mb-4 p-2 bg-red-100 text-red-700 text-sm rounded">{memberError}</div>}
              <form onSubmit={handleAddMember} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Name</label>
                  <input type="text" value={newMember.name} onChange={e => setNewMember({...newMember, name: e.target.value})} className="mt-1 w-full p-2 border rounded" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Email</label>
                  <input type="email" value={newMember.email} onChange={e => setNewMember({...newMember, email: e.target.value})} className="mt-1 w-full p-2 border rounded" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Phone</label>
                  <input type="text" value={newMember.phone} onChange={e => setNewMember({...newMember, phone: e.target.value})} className="mt-1 w-full p-2 border rounded" required />
                </div>
                <button type="submit" className="w-full bg-indigo-600 text-white py-2 rounded hover:bg-indigo-700">Register Member</button>
              </form>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-sm md:col-span-2">
              <h2 className="text-lg font-bold mb-4">Library Members</h2>
              <table className="min-w-full divide-y divide-gray-200 text-sm">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left font-medium text-gray-500">Name</th>
                    <th className="px-4 py-3 text-left font-medium text-gray-500">Email</th>
                    <th className="px-4 py-3 text-left font-medium text-gray-500">Phone</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {members.map(m => (
                    <tr key={m.id}>
                      <td className="px-4 py-3 font-medium">{m.name}</td>
                      <td className="px-4 py-3 text-gray-600">{m.email}</td>
                      <td className="px-4 py-3 text-gray-600">{m.phone}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'issue' && (
          <div className="bg-white p-6 rounded-lg shadow-sm max-w-lg mx-auto">
            <h2 className="text-lg font-bold mb-4">Issue Book to Member</h2>
            {issueError && <div className="mb-4 p-2 bg-red-100 text-red-700 text-sm rounded">{issueError}</div>}
            <form onSubmit={handleIssueBook} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Select Book</label>
                <select 
                  value={issueData.book_id} 
                  onChange={e => setIssueData({...issueData, book_id: e.target.value})} 
                  className="mt-1 w-full p-2 border rounded"
                  required
                >
                  <option value="">-- Select Book --</option>
                  {books.map(b => (
                    <option key={b.id} value={b.id}>
                      {b.title} (Available: {b.available_copies})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Select Member</label>
                <select 
                  value={issueData.member_id} 
                  onChange={e => setIssueData({...issueData, member_id: e.target.value})} 
                  className="mt-1 w-full p-2 border rounded"
                  required
                >
                  <option value="">-- Select Member --</option>
                  {members.map(m => (
                    <option key={m.id} value={m.id}>
                      {m.name} ({m.email})
                    </option>
                  ))}
                </select>
              </div>
              <button type="submit" className="w-full bg-indigo-600 text-white py-2 rounded hover:bg-indigo-700">Issue Book</button>
            </form>
          </div>
        )}

        {activeTab === 'transactions' && (
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <h2 className="text-lg font-bold mb-4">All Transactions</h2>
            <table className="min-w-full divide-y divide-gray-200 text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left font-medium text-gray-500">Book ID</th>
                  <th className="px-4 py-3 text-left font-medium text-gray-500">Member ID</th>
                  <th className="px-4 py-3 text-left font-medium text-gray-500">Issue Date</th>
                  <th className="px-4 py-3 text-left font-medium text-gray-500">Due Date</th>
                  <th className="px-4 py-3 text-left font-medium text-gray-500">Status</th>
                  <th className="px-4 py-3 text-left font-medium text-gray-500">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {transactions.map(tx => (
                  <tr key={tx.id}>
                    <td className="px-4 py-3 font-mono text-xs">{tx.book_id}</td>
                    <td className="px-4 py-3 font-mono text-xs">{tx.member_id}</td>
                    <td className="px-4 py-3 text-gray-600">{new Date(tx.issue_date).toLocaleDateString()}</td>
                    <td className="px-4 py-3 text-gray-600">{new Date(tx.due_date).toLocaleDateString()}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded text-xs ${tx.status === 'issued' ? 'bg-yellow-100 text-yellow-800' : 'bg-gray-100 text-gray-800'}`}>
                        {tx.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {tx.status === 'issued' && (
                        <button onClick={() => handleReturnBook(tx.id)} className="bg-green-600 text-white px-3 py-1 rounded text-xs hover:bg-green-700">
                          Return
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'overdues' && (
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <h2 className="text-lg font-bold mb-4">Overdue Books</h2>
            {overdues.length === 0 ? (
              <p className="text-gray-500 text-sm">No overdue books currently.</p>
            ) : (
              <table className="min-w-full divide-y divide-gray-200 text-sm">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left font-medium text-gray-500">Book ID</th>
                    <th className="px-4 py-3 text-left font-medium text-gray-500">Member ID</th>
                    <th className="px-4 py-3 text-left font-medium text-gray-500">Due Date</th>
                    <th className="px-4 py-3 text-left font-medium text-gray-500">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {overdues.map(tx => (
                    <tr key={tx.id}>
                      <td className="px-4 py-3 font-mono text-xs">{tx.book_id}</td>
                      <td className="px-4 py-3 font-mono text-xs">{tx.member_id}</td>
                      <td className="px-4 py-3 text-red-600 font-semibold">{new Date(tx.due_date).toLocaleDateString()}</td>
                      <td className="px-4 py-3">
                        <button onClick={() => handleReturnBook(tx.id)} className="bg-green-600 text-white px-3 py-1 rounded text-xs hover:bg-green-700">
                          Return
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
