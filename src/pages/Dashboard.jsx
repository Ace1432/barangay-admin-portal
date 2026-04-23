import React, { useEffect, useState } from 'react';
import { collection, query, onSnapshot, orderBy } from 'firebase/firestore';
import { db } from '../firebase/config';
import { Users, UserX, UserCheck, Map } from 'lucide-react';
import { seedDummyData } from '../utils/seeder';

export default function Dashboard() {
  const [stats, setStats] = useState({ total: 0, active: 0, inactive: 0, puroks: 0 });
  const [recentResidents, setRecentResidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);

  useEffect(() => {
    const q = query(collection(db, 'residents'), orderBy('createdAt', 'desc'));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      let activeCount = 0;
      let inactiveCount = 0;
      const puroksSet = new Set();
      const recent = [];

      snapshot.forEach((doc) => {
        const data = doc.data();
        if (data.status === 'Active') activeCount++;
        else inactiveCount++;
        if (data.purok) puroksSet.add(data.purok);
        if (recent.length < 5) {
          recent.push({ id: doc.id, ...data });
        }
      });

      setStats({
        total: snapshot.size,
        active: activeCount,
        inactive: inactiveCount,
        puroks: puroksSet.size,
      });
      setRecentResidents(recent);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching dashboard stats:", error);
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const handleSeedData = async () => {
    setSeeding(true);
    await seedDummyData();
    setSeeding(false);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64 gap-2 text-gray-500">
        <svg className="animate-spin h-6 w-6 text-primary" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path>
        </svg>
        <span>Loading dashboard...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard Overview</h1>
        {stats.total === 0 && (
          <button
            onClick={handleSeedData}
            disabled={seeding}
            className="bg-primary text-white px-4 py-2 rounded-md shadow-sm hover:bg-primary-dark transition-colors disabled:opacity-50 text-sm font-medium"
          >
            {seeding ? 'Adding sample data...' : '+ Add Sample Data'}
          </button>
        )}
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard title="Total Residents" value={stats.total} icon={<Users size={22} className="text-blue-500" />} color="blue" />
        <StatCard title="Active Residents" value={stats.active} icon={<UserCheck size={22} className="text-emerald-500" />} color="emerald" />
        <StatCard title="Inactive Residents" value={stats.inactive} icon={<UserX size={22} className="text-red-500" />} color="red" />
        <StatCard title="Total Puroks" value={stats.puroks} icon={<Map size={22} className="text-purple-500" />} color="purple" />
      </div>

      {/* Recent Residents */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
          <h2 className="font-semibold text-gray-800">Recently Added Residents</h2>
          <span className="text-xs text-gray-400">Last 5 entries</span>
        </div>
        <div className="divide-y divide-gray-100">
          {recentResidents.length === 0 ? (
            <div className="p-10 text-center text-gray-400">
              <Users size={32} className="mx-auto mb-2 opacity-30" />
              <p className="text-sm">No residents yet. Add your first resident or use sample data above.</p>
            </div>
          ) : (
            recentResidents.map((resident) => (
              <div key={resident.id} className="px-6 py-4 flex items-center justify-between hover:bg-gray-50 transition-colors">
                <div className="flex items-center gap-4">
                  {/* FIX: Safe access with || '?' fallback in case firstName/lastName is missing */}
                  <div className="h-10 w-10 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-sm uppercase shrink-0">
                    {(resident.firstName || '?')[0]}{(resident.lastName || '?')[0]}
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-gray-900">
                      {resident.firstName} {resident.lastName}
                    </h3>
                    <p className="text-xs text-gray-500">Purok {resident.purok}</p>
                  </div>
                </div>
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                  resident.status === 'Active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                }`}>
                  {resident.status}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, icon }) {
  return (
    <div className="bg-white rounded-lg shadow-sm p-5 border border-gray-200 flex items-center gap-4 hover:shadow-md transition-shadow">
      <div className="p-3 bg-gray-50 rounded-full shrink-0">
        {icon}
      </div>
      <div>
        <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">{title}</p>
        <p className="text-2xl font-bold text-gray-900 mt-0.5">{value}</p>
      </div>
    </div>
  );
}
