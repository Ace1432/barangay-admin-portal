import React, { useState } from 'react';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../firebase/config';
import { Search, Printer, ArrowLeft } from 'lucide-react';
import ClearancePreview from '../components/ClearancePreview';

export default function Clearance() {
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [selectedResident, setSelectedResident] = useState(null);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchTerm.trim()) return;

    setLoading(true);
    setSearched(true);
    setSelectedResident(null);
    try {
      const q = query(collection(db, 'residents'), where('status', '==', 'Active'));
      const snapshot = await getDocs(q);

      const term = searchTerm.toLowerCase();
      const results = [];
      snapshot.forEach(doc => {
        const data = doc.data();
        const fullName = `${data.firstName || ''} ${data.lastName || ''}`.toLowerCase();
        if (fullName.includes(term)) {
          results.push({ id: doc.id, ...data });
        }
      });

      setSearchResults(results);
    } catch (error) {
      console.error("Error searching residents:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    setSelectedResident(null);
  };

  return (
    <div className="space-y-6">
      {/* Search Section - Hidden during print */}
      <div className="print:hidden space-y-6">
        <h1 className="text-2xl font-bold text-gray-900">Issue Barangay Clearance</h1>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
          <form onSubmit={handleSearch} className="flex gap-3">
            <div className="flex-1 relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="text"
                className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary sm:text-sm"
                placeholder="Search active resident by name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            {/* FIX: Print button color now uses brand primary green, not indigo */}
            <button
              type="submit"
              disabled={loading}
              className="bg-primary text-white px-6 py-2 rounded-md hover:bg-primary-dark transition-colors disabled:opacity-50 text-sm font-medium"
            >
              {loading ? 'Searching...' : 'Search'}
            </button>
          </form>

          {/* Search results */}
          {searched && !loading && searchResults.length === 0 && (
            <p className="mt-4 text-sm text-gray-500 text-center py-4">
              No active residents found matching "<strong>{searchTerm}</strong>".
            </p>
          )}

          {searchResults.length > 0 && !selectedResident && (
            <div className="mt-5 border border-gray-200 rounded-md divide-y divide-gray-100 overflow-hidden">
              {searchResults.map(resident => (
                <div key={resident.id} className="p-4 flex justify-between items-center hover:bg-gray-50 transition-colors gap-4">
                  <div>
                    <h3 className="font-semibold text-gray-900 text-sm">
                      {resident.firstName} {resident.lastName}
                    </h3>
                    <p className="text-xs text-gray-500 mt-0.5">Purok {resident.purok} · {resident.houseAddress}</p>
                  </div>
                  <button
                    onClick={() => setSelectedResident(resident)}
                    className="shrink-0 text-sm text-primary hover:text-primary-dark font-medium px-4 py-1.5 border border-primary rounded-md hover:bg-primary/5 transition-colors"
                  >
                    Select
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Clearance Preview */}
      {selectedResident && (
        <div className="space-y-4">
          <div className="print:hidden flex justify-between items-center bg-gray-100 px-5 py-3 rounded-md">
            <button
              onClick={handleBack}
              className="flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900 transition-colors"
            >
              <ArrowLeft size={16} />
              Back to search
            </button>
            <button
              onClick={() => window.print()}
              className="flex items-center gap-2 bg-primary text-white px-5 py-2 rounded-md hover:bg-primary-dark transition-colors shadow-sm text-sm font-medium"
            >
              <Printer size={16} />
              Print Clearance
            </button>
          </div>

          <div
            id="printable-content"
            className="bg-white p-8 sm:p-14 shadow-sm border border-gray-200 rounded-lg mx-auto max-w-4xl text-gray-900"
          >
            <ClearancePreview resident={selectedResident} />
          </div>
        </div>
      )}
    </div>
  );
}
