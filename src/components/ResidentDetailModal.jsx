import React from 'react';
import { X, User, Phone, MapPin, Calendar, Activity, ImageIcon } from 'lucide-react';
import { differenceInYears } from 'date-fns';

export default function ResidentDetailModal({ isOpen, onClose, resident }) {
  if (!isOpen || !resident) return null;

  const age = resident.birthday
    ? differenceInYears(new Date(), new Date(resident.birthday))
    : 'N/A';

  const details = [
    { label: 'Age', value: `${age} years old`, icon: <User size={14} /> },
    { label: 'Birthday', value: resident.birthday || '—', icon: <Calendar size={14} /> },
    { label: 'Contact Number', value: resident.contactNumber || '—', icon: <Phone size={14} /> },
    { label: 'Purok', value: `Purok ${resident.purok}`, icon: <MapPin size={14} /> },
    { label: 'Status', value: resident.status, icon: <Activity size={14} />, isStatus: true },
    { label: 'House Address', value: resident.houseAddress || '—', icon: <MapPin size={14} />, full: true },
  ];

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto" aria-modal="true" role="dialog">
      <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" onClick={onClose} aria-hidden="true" />
        <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>

        <div className="inline-block align-bottom bg-white rounded-xl text-left overflow-hidden shadow-2xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">

          {/* Profile Header */}
          <div className="bg-gradient-to-br from-primary-dark to-primary px-6 py-6 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="h-16 w-16 rounded-full overflow-hidden bg-white/20 border-2 border-white/40 shadow-md flex items-center justify-center shrink-0">
                {resident.photoUrl ? (
                  <img
                    src={resident.photoUrl}
                    alt={`${resident.firstName} ${resident.lastName}`}
                    className="h-full w-full object-cover"
                    onError={(e) => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex'; }}
                  />
                ) : null}
                <div className={`h-full w-full items-center justify-center ${resident.photoUrl ? 'hidden' : 'flex'}`}>
                  <User size={28} className="text-white/80" />
                </div>
              </div>
              <div>
                <h3 className="text-xl font-bold text-white leading-tight">
                  {resident.firstName} {resident.lastName}
                </h3>
                <p className="text-sm text-white/70 mt-0.5">Purok {resident.purok}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="text-white/60 hover:text-white transition-colors rounded-full p-1 hover:bg-white/10"
            >
              <X size={22} />
            </button>
          </div>

          {/* Details Grid */}
          <div className="px-6 py-5">
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {details.map((item) => (
                <div
                  key={item.label}
                  className={`${item.full ? 'sm:col-span-2' : ''} bg-gray-50 rounded-lg px-4 py-3`}
                >
                  <dt className="flex items-center gap-1.5 text-xs font-medium text-gray-400 uppercase tracking-wide mb-1">
                    {item.icon}
                    {item.label}
                  </dt>
                  <dd className="text-sm font-medium text-gray-900">
                    {item.isStatus ? (
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                        item.value === 'Active'
                          ? 'bg-green-100 text-green-800'
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {item.value}
                      </span>
                    ) : item.value}
                  </dd>
                </div>
              ))}
            </dl>

            {/* Photo section — shown only if Cloudinary URL exists */}
            {resident.photoUrl && (
              <div className="mt-4 bg-gray-50 rounded-lg px-4 py-3">
                <dt className="flex items-center gap-1.5 text-xs font-medium text-gray-400 uppercase tracking-wide mb-2">
                  <ImageIcon size={14} />
                  ID Photo
                </dt>
                <img
                  src={resident.photoUrl}
                  alt="Resident ID"
                  className="w-full max-h-52 object-cover rounded-lg border border-gray-200 shadow-sm"
                />
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="bg-gray-50 px-6 py-4 border-t border-gray-200 flex justify-end">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-5 py-2 bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
