import React, { useMemo } from 'react';
import { differenceInYears } from 'date-fns';
import { Shield } from 'lucide-react';

export default function ClearancePreview({ resident }) {
  const age = resident.birthday
    ? differenceInYears(new Date(), new Date(resident.birthday))
    : 'N/A';

  // FIX: Use useMemo so control number doesn't regenerate on every re-render
  const controlNumber = useMemo(() => {
    const year = new Date().getFullYear();
    const rand = Math.floor(1000 + Math.random() * 9000);
    return `BRGY-${year}-${rand}`;
  }, [resident.id]);

  const dateIssued = new Date().toLocaleDateString('en-PH', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div className="font-serif bg-white" style={{ minHeight: '900px' }}>
      {/* Header */}
      <div className="text-center border-b-2 border-gray-800 pb-6 mb-8 flex items-center justify-between px-8">
        <Shield size={80} className="text-primary opacity-20 shrink-0" />
        <div className="flex-1 px-4">
          <p className="uppercase text-sm tracking-wide">Republic of the Philippines</p>
          <p className="uppercase text-sm tracking-wide">Province of Surigao del Norte</p>
          <p className="uppercase text-sm tracking-wide">City of Surigao</p>
          <h2 className="uppercase text-2xl font-bold mt-2 text-primary-dark">Barangay Trinidad</h2>
          <p className="text-xs mt-1 font-bold tracking-widest">OFFICE OF THE PUNONG BARANGAY</p>
        </div>
        {/* Spacer to balance Shield icon */}
        <div style={{ width: 80 }} className="shrink-0" />
      </div>

      {/* Title */}
      <div className="text-center mb-10">
        <h1 className="text-3xl font-extrabold uppercase tracking-widest text-gray-900">
          Barangay Clearance
        </h1>
      </div>

      {/* Body */}
      <div className="space-y-6 leading-loose text-justify text-base px-8">
        <p>TO WHOM IT MAY CONCERN:</p>

        <p>
          This is to certify that{' '}
          <span className="font-bold uppercase border-b border-gray-500 px-1">
            {resident.firstName} {resident.lastName}
          </span>
          ,{' '}
          <span className="font-bold border-b border-gray-500 inline-block text-center px-2">
            {age}
          </span>{' '}
          years of age, is a bonafide resident of{' '}
          <span className="font-bold">
            Purok {resident.purok}, {resident.houseAddress}
          </span>
          , Barangay Trinidad, Surigao City, Surigao del Norte.
        </p>

        <p>
          This certifies further that the above-named person has{' '}
          <span className="font-bold">NO DEROGATORY RECORD</span> filed in this
          barangay as of this date.
        </p>

        <p>
          This clearance is being issued upon the request of the interested party
          for whatever legal purpose it may serve.
        </p>

        <p>
          Issued this <span className="font-bold">{dateIssued}</span> at Barangay
          Trinidad, Surigao City.
        </p>
      </div>

      {/* Signatures */}
      <div className="mt-20 flex justify-between px-8">
        <div className="text-center w-52">
          <div className="mt-16 border-b border-gray-800 mb-2" />
          <p className="text-sm font-medium">Signature of Applicant</p>
          <p className="text-xs text-gray-500 mt-1">(Above Printed Name)</p>
        </div>

        <div className="text-center w-64">
          <p className="text-sm text-gray-500 mb-1">Conforme:</p>
          <p className="font-bold uppercase text-base border-b border-gray-800 pb-1 text-primary-dark">
            Juan A. Dela Cruz
          </p>
          <p className="text-sm mt-1 font-medium">Punong Barangay</p>
        </div>
      </div>

      {/* Footer */}
      <div className="mt-20 pt-4 border-t border-gray-300 px-8 flex justify-between text-xs text-gray-500">
        <p>Control No: <span className="font-semibold">{controlNumber}</span></p>
        <p className="italic">Not valid without official dry seal</p>
      </div>
    </div>
  );
}
