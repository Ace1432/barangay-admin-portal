import React, { useState, useEffect } from 'react';
import { collection, addDoc, doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase/config';
import { uploadImage, validateImage } from '../cloudinary/config';
import { X, UploadCloud, CheckCircle, AlertCircle, ImageIcon } from 'lucide-react';

const emptyForm = {
  firstName: '',
  lastName: '',
  birthday: '',
  contactNumber: '',
  purok: '1',
  houseAddress: '',
  status: 'Active',
};

export default function ResidentModal({ isOpen, onClose, resident }) {
  const [formData, setFormData] = useState(emptyForm);
  const [photo, setPhoto] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadStatus, setUploadStatus] = useState('idle'); // idle | uploading | success | error
  const [uploadError, setUploadError] = useState('');
  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState('');

  // Reset form when modal opens or switches between Add/Edit
  useEffect(() => {
    if (resident) {
      setFormData({
        firstName: resident.firstName || '',
        lastName: resident.lastName || '',
        birthday: resident.birthday || '',
        contactNumber: resident.contactNumber || '',
        purok: resident.purok || '1',
        houseAddress: resident.houseAddress || '',
        status: resident.status || 'Active',
      });
      setPhotoPreview(resident.photoUrl || null);
    } else {
      setFormData(emptyForm);
      setPhotoPreview(null);
    }
    setPhoto(null);
    setUploadProgress(0);
    setUploadStatus('idle');
    setUploadError('');
    setFormError('');
  }, [resident, isOpen]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const { valid, error } = validateImage(file);
    if (!valid) {
      setUploadError(error);
      setUploadStatus('error');
      return;
    }

    setPhoto(file);
    setPhotoPreview(URL.createObjectURL(file));
    setUploadStatus('idle');
    setUploadError('');
    setUploadProgress(0);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (!file) return;

    const { valid, error } = validateImage(file);
    if (!valid) {
      setUploadError(error);
      setUploadStatus('error');
      return;
    }

    setPhoto(file);
    setPhotoPreview(URL.createObjectURL(file));
    setUploadStatus('idle');
    setUploadError('');
    setUploadProgress(0);
  };

  const handleDragOver = (e) => e.preventDefault();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setFormError('');

    try {
      let photoUrl = resident?.photoUrl || null;

      // Upload new photo to Cloudinary if one was selected
      if (photo) {
        setUploadStatus('uploading');
        setUploadProgress(0);
        try {
          photoUrl = await uploadImage(photo, (percent) => {
            setUploadProgress(percent);
          });
          setUploadStatus('success');
        } catch (uploadErr) {
          setUploadStatus('error');
          setUploadError(uploadErr.message || 'Photo upload failed.');
          setLoading(false);
          return; // Stop submission if upload fails
        }
      }

      const residentData = {
        ...formData,
        photoUrl,
        updatedAt: serverTimestamp(),
      };

      if (resident) {
        await updateDoc(doc(db, 'residents', resident.id), residentData);
      } else {
        residentData.createdAt = serverTimestamp();
        await addDoc(collection(db, 'residents'), residentData);
      }

      onClose();
    } catch (err) {
      console.error("Error saving resident:", err);
      setFormError("Failed to save resident. Please check your Firebase configuration.");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  const inputClass = "mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm transition-colors";

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto" aria-modal="true" role="dialog">
      <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        {/* Backdrop */}
        <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" onClick={onClose} aria-hidden="true" />
        <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>

        <div className="inline-block align-bottom bg-white rounded-xl text-left overflow-hidden shadow-2xl transform transition-all sm:my-8 sm:align-middle sm:max-w-2xl sm:w-full">
          <form onSubmit={handleSubmit}>
            {/* Header */}
            <div className="bg-white px-6 pt-5 pb-4 border-b border-gray-200 flex justify-between items-center">
              <h3 className="text-lg font-semibold text-gray-900">
                {resident ? 'Edit Resident' : 'Add New Resident'}
              </h3>
              <button type="button" onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors rounded-full p-1 hover:bg-gray-100">
                <X size={22} />
              </button>
            </div>

            {/* Body */}
            <div className="bg-white px-6 py-5 space-y-5 max-h-[70vh] overflow-y-auto">
              {formError && (
                <div className="bg-red-50 border-l-4 border-red-500 p-3 rounded flex items-start gap-2">
                  <AlertCircle size={16} className="text-red-500 mt-0.5 shrink-0" />
                  <p className="text-sm text-red-700">{formError}</p>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-medium text-gray-700">First Name <span className="text-red-500">*</span></label>
                  <input type="text" required name="firstName" value={formData.firstName} onChange={handleChange} className={inputClass} placeholder="e.g. Juan" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Last Name <span className="text-red-500">*</span></label>
                  <input type="text" required name="lastName" value={formData.lastName} onChange={handleChange} className={inputClass} placeholder="e.g. Dela Cruz" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Birthday <span className="text-red-500">*</span></label>
                  <input type="date" required name="birthday" value={formData.birthday} onChange={handleChange} className={inputClass} max={new Date().toISOString().split('T')[0]} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Contact Number <span className="text-red-500">*</span></label>
                  <input type="tel" required name="contactNumber" value={formData.contactNumber} onChange={handleChange} className={inputClass} placeholder="e.g. 09123456789" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Purok</label>
                  <select name="purok" value={formData.purok} onChange={handleChange} className={inputClass}>
                    {[1, 2, 3, 4, 5].map(p => <option key={p} value={String(p)}>Purok {p}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Status</label>
                  <select name="status" value={formData.status} onChange={handleChange} className={inputClass}>
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700">House Address <span className="text-red-500">*</span></label>
                  <input type="text" required name="houseAddress" value={formData.houseAddress} onChange={handleChange} className={inputClass} placeholder="e.g. 123 Mabini St." />
                </div>

                {/* --- Cloudinary Photo Upload --- */}
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    ID Photo <span className="text-xs text-gray-400">(JPG, PNG, WebP · max 2MB)</span>
                  </label>

                  <div
                    onDrop={handleDrop}
                    onDragOver={handleDragOver}
                    className={`relative border-2 border-dashed rounded-lg p-4 text-center transition-colors cursor-pointer hover:border-primary/60 hover:bg-primary/5 ${
                      uploadStatus === 'error' ? 'border-red-400 bg-red-50' :
                      uploadStatus === 'success' ? 'border-green-400 bg-green-50' :
                      'border-gray-300 bg-gray-50'
                    }`}
                    onClick={() => document.getElementById('photo-input').click()}
                  >
                    <input
                      id="photo-input"
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handlePhotoChange}
                      className="hidden"
                    />

                    {photoPreview ? (
                      <div className="flex items-center justify-center gap-4">
                        <img
                          src={photoPreview}
                          alt="Preview"
                          className="h-20 w-20 rounded-full object-cover border-2 border-white shadow-md"
                        />
                        <div className="text-left">
                          <p className="text-sm font-medium text-gray-700">
                            {photo ? photo.name : 'Current photo'}
                          </p>
                          <p className="text-xs text-gray-400 mt-0.5">Click to change</p>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center gap-2 py-2">
                        <UploadCloud size={32} className="text-gray-400" />
                        <p className="text-sm text-gray-500">
                          <span className="font-medium text-primary">Click to upload</span> or drag and drop
                        </p>
                        <p className="text-xs text-gray-400">JPG, PNG, WebP up to 2MB</p>
                      </div>
                    )}
                  </div>

                  {/* Upload Progress Bar */}
                  {uploadStatus === 'uploading' && (
                    <div className="mt-2">
                      <div className="flex justify-between text-xs text-gray-500 mb-1">
                        <span>Uploading to Cloudinary...</span>
                        <span>{uploadProgress}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-1.5 overflow-hidden">
                        <div
                          className="bg-primary h-1.5 rounded-full transition-all duration-200"
                          style={{ width: `${uploadProgress}%` }}
                        />
                      </div>
                    </div>
                  )}

                  {/* Upload Success */}
                  {uploadStatus === 'success' && (
                    <div className="mt-2 flex items-center gap-1.5 text-xs text-green-600">
                      <CheckCircle size={14} />
                      <span>Photo uploaded successfully!</span>
                    </div>
                  )}

                  {/* Upload Error */}
                  {uploadStatus === 'error' && uploadError && (
                    <div className="mt-2 flex items-center gap-1.5 text-xs text-red-600">
                      <AlertCircle size={14} />
                      <span>{uploadError}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="bg-gray-50 px-6 py-4 flex flex-row-reverse gap-3 border-t border-gray-200">
              <button
                disabled={loading || uploadStatus === 'uploading'}
                type="submit"
                className="inline-flex justify-center items-center gap-2 rounded-md border border-transparent shadow-sm px-5 py-2 bg-primary text-sm font-medium text-white hover:bg-primary-dark focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary disabled:opacity-50 transition-colors"
              >
                {loading ? (
                  <>
                    <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path>
                    </svg>
                    Saving...
                  </>
                ) : 'Save Resident'}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-5 py-2 bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none transition-colors"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
