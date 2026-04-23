import React, { useState, useEffect } from 'react';
import { collection, query, onSnapshot, orderBy, doc, deleteDoc } from 'firebase/firestore';
import { db } from '../firebase/config';
import { Search, Plus, Edit2, Trash2, Eye } from 'lucide-react';
import ResidentModal from '../components/ResidentModal';
import ResidentDetailModal from '../components/ResidentDetailModal';

export default function Residents() {
  const [residents, setResidents] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [selectedResident, setSelectedResident] = useState(null);

  useEffect(() => {
    const q = query(collection(db, 'residents'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const resData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setResidents(resData);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching residents:", error);
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const handleDelete = async (id, name) => {
    if (window.confirm(`Are you sure you want to remove ${name} from the records?`)) {
      try {
        await deleteDoc(doc(db, 'residents', id));
      } catch (error) {
        console.error("Error deleting resident: ", error);
        alert('Failed to delete resident.');
      }
    }
  };

  const handleEdit = (resident) => {
    setSelectedResident(resident);
    setIsModalOpen(true);
  };

  const handleView = (resident) => {
    setSelectedResident(resident);
    setIsDetailOpen(true);
  };

  const handleAdd = () => {
    setSelectedResident(null);
    setIsModalOpen(true);
  };

  // FIX: Guard against undefined firstName/lastName/contactNumber/purok before calling string methods
  const filteredResidents = residents.filter(r => {
    const term = searchTerm.toLowerCase();
    const fullName = `${r.firstName || ''} ${r.lastName || ''}`.toLowerCase();
    const purok = (r.purok || '').toLowerCase();
    const contact = (r.contactNumber || '').toLowerCase();
    return fullName.includes(term) || purok.includes(term) || contact.includes(term);
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-4 rounded-lg shadow-sm border border-gray-100">
        <div className="relative w-full sm:max-w-md">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-gray-400" />
          </div>
          <input
            type="text"
            className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-gray-50 placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-primary focus:border-primary sm:text-sm transition-colors"
            placeholder="Search by name, purok, or contact..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <button
          onClick={handleAdd}
          className="flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-md hover:bg-primary-dark transition-colors shadow-sm whitespace-nowrap"
        >
          <Plus size={18} />
          <span>Add Resident</span>
        </button>
      </div>

      <div className="bg-white shadow-sm border border-gray-200 rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Resident
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Contact
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Purok &amp; Address
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {loading ? (
                <tr>
                  <td colSpan="5" className="px-6 py-10 text-center">
                    <div className="flex justify-center items-center gap-2 text-gray-500">
                      <svg className="animate-spin h-5 w-5 text-primary" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path>
                      </svg>
                      <span>Loading residents...</span>
                    </div>
                  </td>
                </tr>
              ) : filteredResidents.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-6 py-10 text-center text-sm text-gray-500">
                    {searchTerm ? `No residents matching "${searchTerm}".` : 'No residents found. Add your first resident!'}
                  </td>
                </tr>
              ) : (
                filteredResidents.map((person) => (
                  <tr key={person.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-10 w-10">
                          {person.photoUrl ? (
                            <img className="h-10 w-10 rounded-full object-cover border border-gray-200" src={person.photoUrl} alt="" />
                          ) : (
                            <div className="h-10 w-10 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-sm uppercase">
                              {(person.firstName || '?')[0]}{(person.lastName || '?')[0]}
                            </div>
                          )}
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">
                            {person.firstName} {person.lastName}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{person.contactNumber || '—'}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">Purok {person.purok}</div>
                      <div className="text-xs text-gray-500 truncate max-w-[200px]">{person.houseAddress}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                        person.status === 'Active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                      }`}>
                        {person.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex justify-end gap-3 text-gray-400">
                        <button onClick={() => handleView(person)} className="hover:text-primary transition-colors" title="View Details">
                          <Eye size={18} />
                        </button>
                        <button onClick={() => handleEdit(person)} className="hover:text-blue-500 transition-colors" title="Edit">
                          <Edit2 size={18} />
                        </button>
                        <button onClick={() => handleDelete(person.id, `${person.firstName} ${person.lastName}`)} className="hover:text-red-500 transition-colors" title="Delete">
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        {/* Row count footer */}
        {!loading && filteredResidents.length > 0 && (
          <div className="px-6 py-3 bg-gray-50 border-t border-gray-200 text-xs text-gray-500">
            Showing {filteredResidents.length} of {residents.length} resident{residents.length !== 1 ? 's' : ''}
          </div>
        )}
      </div>

      {/* Modals */}
      {isModalOpen && (
        <ResidentModal
          isOpen={isModalOpen}
          onClose={() => { setIsModalOpen(false); setSelectedResident(null); }}
          resident={selectedResident}
        />
      )}

      {isDetailOpen && (
        <ResidentDetailModal
          isOpen={isDetailOpen}
          onClose={() => { setIsDetailOpen(false); setSelectedResident(null); }}
          resident={selectedResident}
        />
      )}
    </div>
  );
}
