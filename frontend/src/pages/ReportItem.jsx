import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import API from '../services/api';
import { Upload, AlertCircle, CheckCircle2, Tag, MapPin, Calendar, FileText, Sparkles, Image as ImageIcon } from 'lucide-react';

export default function ReportItem() {
  const [searchParams] = useSearchParams();
  const initialType = searchParams.get('type') === 'found' ? 'FOUND' : 'LOST';

  const [itemType, setItemType] = useState(initialType);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Electronics');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [dateLostFound, setDateLostFound] = useState(new Date().toISOString().split('T')[0]);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const navigate = useNavigate();

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setLoading(true);

    try {
      const formData = new FormData();
      formData.append('title', title);
      formData.append('description', description);
      formData.append('category', category);
      formData.append('item_type', itemType);
      formData.append('location', location);
      formData.append('date_lost_found', dateLostFound);
      if (imageFile) {
        formData.append('image', imageFile);
      }

      await API.post('/items/report', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      setSuccessMsg('Report submitted successfully! AI search is running in the background for potential matches.');
      setTimeout(() => {
        navigate('/dashboard');
      }, 1500);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to submit report. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <div className="glass-card p-8 rounded-2xl border border-slate-800 shadow-2xl space-y-6">
        
        <div className="text-center space-y-2">
          <div className="inline-flex p-3 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 mb-1">
            <Sparkles className="w-6 h-6" />
          </div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">Report an Item</h1>
          <p className="text-slate-400 text-sm">Provide details and photos for AI multimodal matching</p>
        </div>

        {/* Item Type Switcher */}
        <div className="flex bg-slate-900/80 p-1.5 rounded-xl border border-slate-800">
          <button
            type="button"
            onClick={() => setItemType('LOST')}
            className={`flex-1 py-2.5 rounded-lg text-sm font-semibold transition-all ${
              itemType === 'LOST'
                ? 'bg-red-500 text-white shadow-lg shadow-red-500/25'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            I Lost an Item
          </button>
          <button
            type="button"
            onClick={() => setItemType('FOUND')}
            className={`flex-1 py-2.5 rounded-lg text-sm font-semibold transition-all ${
              itemType === 'FOUND'
                ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/25'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            I Found an Item
          </button>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-3 text-red-400 text-sm flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {successMsg && (
          <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-xl p-3 text-emerald-400 text-sm flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Title */}
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                Item Title / Name *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Black Leather Wallet, iPhone 14 Pro, Blue Backpack"
                className="w-full bg-slate-900/80 border border-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-slate-100 placeholder-slate-500 rounded-xl py-2.5 px-4 text-sm outline-none"
              />
            </div>

            {/* Category */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                Category *
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-slate-900/80 border border-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-slate-100 rounded-xl py-2.5 px-4 text-sm outline-none"
              >
                <option value="Electronics">Electronics (Phones, Laptops)</option>
                <option value="Wallets & Cards">Wallets, Bags & Cards</option>
                <option value="Keys & ID Cards">Keys & Official IDs</option>
                <option value="Jewelry & Watches">Jewelry & Watches</option>
                <option value="Clothing & Accessories">Clothing & Glasses</option>
                <option value="Books & Documents">Books & Documents</option>
                <option value="Others">Others</option>
              </select>
            </div>

            {/* Date */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                Date {itemType === 'LOST' ? 'Lost' : 'Found'} *
              </label>
              <input
                type="date"
                required
                value={dateLostFound}
                onChange={(e) => setDateLostFound(e.target.value)}
                className="w-full bg-slate-900/80 border border-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-slate-100 rounded-xl py-2.5 px-4 text-sm outline-none"
              />
            </div>

            {/* Location */}
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                Location / Campus Building *
              </label>
              <input
                type="text"
                required
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. Science Library 2nd Floor, Main Cafeteria Table 4"
                className="w-full bg-slate-900/80 border border-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-slate-100 placeholder-slate-500 rounded-xl py-2.5 px-4 text-sm outline-none"
              />
            </div>

            {/* Description */}
            <div className="md:col-span-2">
              <div className="flex justify-between items-center mb-2">
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">
                  Detailed Description *
                </label>
                <button
                  type="button"
                  onClick={async () => {
                    if (!title || !description) {
                      setError('Please enter a title and raw description first to enhance with AI.');
                      return;
                    }
                    setError('');
                    setLoading(true);
                    try {
                      const res = await API.post('/ai/enrich', { title, category, description });
                      setDescription(res.data.enriched_description);
                    } catch (err) {
                      console.error('Enhancement error:', err);
                    } finally {
                      setLoading(false);
                    }
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-400 hover:text-indigo-300 bg-indigo-500/10 border border-indigo-500/20 px-3 py-1 rounded-lg transition-all hover:scale-105"
                >
                  <Sparkles className="w-3.5 h-3.5" /> Enhance with Groq AI
                </button>
              </div>
              <textarea
                required
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Include unique marks, brand names, colors, scratches, keychains, or contents to improve AI matching accuracy..."
                className="w-full bg-slate-900/80 border border-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-slate-100 placeholder-slate-500 rounded-xl py-2.5 px-4 text-sm outline-none resize-none"
              />
            </div>

            {/* Image Upload */}
            <div className="md:col-span-2 space-y-2">
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">
                Upload Photo (Used by OpenCLIP Visual AI)
              </label>
              
              <div className="flex items-center justify-center w-full">
                <label className="flex flex-col items-center justify-center w-full h-40 border-2 border-dashed border-slate-700 hover:border-indigo-500 rounded-2xl cursor-pointer bg-slate-900/50 hover:bg-slate-900/80 transition-all overflow-hidden relative">
                  {imagePreview ? (
                    <img src={imagePreview} alt="Preview" className="w-full h-full object-cover rounded-2xl" />
                  ) : (
                    <div className="flex flex-col items-center justify-center pt-5 pb-6 text-center px-4">
                      <ImageIcon className="w-8 h-8 text-slate-500 mb-2" />
                      <p className="mb-1 text-sm text-slate-400 font-medium">Click to upload photo</p>
                      <p className="text-xs text-slate-500">PNG, JPG or WEBP (Max 10MB)</p>
                    </div>
                  )}
                  <input type="file" accept="image/*" onChange={handleImageChange} className="hidden" />
                </label>
              </div>
            </div>

          </div>

          <button
            type="submit"
            disabled={loading}
            className={`w-full font-semibold py-3.5 px-4 rounded-xl shadow-xl transition-all flex items-center justify-center gap-2 text-sm text-white ${
              itemType === 'LOST'
                ? 'bg-gradient-to-r from-red-500 to-rose-600 hover:from-red-600 hover:to-rose-700 shadow-red-500/25'
                : 'bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 shadow-emerald-500/25'
            } disabled:opacity-50`}
          >
            {loading ? (
              <span className="animate-pulse">Processing Embeddings & Matching...</span>
            ) : (
              <>
                <Upload className="w-4 h-4" />
                Submit {itemType === 'LOST' ? 'Lost' : 'Found'} Report
              </>
            )}
          </button>
        </form>

      </div>
    </div>
  );
}
