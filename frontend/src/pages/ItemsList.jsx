import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import API from '../services/api';
import { Search, MapPin, Calendar, Tag, Filter, Sparkles, Image as ImageIcon } from 'lucide-react';

export default function ItemsList() {
  const [searchParams] = useSearchParams();
  const defaultType = searchParams.get('type') === 'found' ? 'FOUND' : searchParams.get('type') === 'lost' ? 'LOST' : '';

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [itemType, setItemType] = useState(defaultType);
  const [category, setCategory] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchItems();
  }, [itemType, category]);

  const fetchItems = async () => {
    setLoading(true);
    try {
      const params = {};
      if (itemType) params.item_type = itemType;
      if (category) params.category = category;
      if (searchTerm) params.search = searchTerm;

      const res = await API.get('/items/', { params });
      setItems(res.data);
    } catch (err) {
      console.error('Failed to fetch items:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchItems();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight flex items-center gap-3">
            <span>Browse Reported Items</span>
            <span className="text-xs px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 font-semibold">
              {items.length} Active
            </span>
          </h1>
          <p className="text-slate-400 text-sm mt-1">Explore all reported lost and found objects</p>
        </div>

        {/* Filter Pill Tabs */}
        <div className="flex items-center gap-2 bg-slate-900/80 p-1 rounded-xl border border-slate-800 self-start">
          <button
            onClick={() => setItemType('')}
            className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              itemType === '' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:text-white'
            }`}
          >
            All
          </button>
          <button
            onClick={() => setItemType('LOST')}
            className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              itemType === 'LOST' ? 'bg-red-500 text-white shadow-md' : 'text-slate-400 hover:text-white'
            }`}
          >
            Lost
          </button>
          <button
            onClick={() => setItemType('FOUND')}
            className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              itemType === 'FOUND' ? 'bg-emerald-500 text-white shadow-md' : 'text-slate-400 hover:text-white'
            }`}
          >
            Found
          </button>
        </div>
      </div>

      {/* Search & Category Filter Controls */}
      <div className="glass-card p-4 rounded-2xl border border-slate-800 flex flex-col md:flex-row gap-4">
        <form onSubmit={handleSearchSubmit} className="flex-1 flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-500" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by keywords, title, or description..."
              className="w-full bg-slate-900/90 border border-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-slate-100 text-xs rounded-xl py-2.5 pl-10 pr-4 outline-none"
            />
          </div>
          <button
            type="submit"
            className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-xl transition-all"
          >
            Search
          </button>
        </form>

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="bg-slate-900/90 border border-slate-800 focus:border-indigo-500 text-slate-300 text-xs rounded-xl py-2.5 px-4 outline-none md:w-56"
        >
          <option value="">All Categories</option>
          <option value="Electronics">Electronics</option>
          <option value="Wallets & Cards">Wallets & Cards</option>
          <option value="Keys & ID Cards">Keys & ID Cards</option>
          <option value="Jewelry & Watches">Jewelry & Watches</option>
          <option value="Clothing & Accessories">Clothing & Glasses</option>
          <option value="Books & Documents">Books & Documents</option>
          <option value="Others">Others</option>
        </select>
      </div>

      {/* Grid of Items */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="glass-card h-80 rounded-2xl animate-pulse bg-slate-900/50"></div>
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="glass-card p-12 rounded-2xl text-center space-y-4 border border-slate-800">
          <div className="w-12 h-12 rounded-2xl bg-slate-800 flex items-center justify-center mx-auto text-slate-500">
            <Search className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-white">No items found</h3>
          <p className="text-slate-400 text-sm max-w-sm mx-auto">
            No matching lost or found items reported yet under this criteria.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((item) => (
            <div
              key={item.id}
              className="glass-card rounded-2xl border border-slate-800/80 overflow-hidden hover:border-slate-700 transition-all flex flex-col group"
            >
              {/* Image Preview */}
              <div className="h-48 bg-slate-950 relative overflow-hidden flex items-center justify-center">
                {item.image_url ? (
                  <img
                    src={item.image_url}
                    alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                ) : (
                  <div className="flex flex-col items-center text-slate-600 space-y-1">
                    <ImageIcon className="w-8 h-8" />
                    <span className="text-xs">No image provided</span>
                  </div>
                )}
                
                {/* Badge */}
                <div className="absolute top-3 left-3">
                  <span
                    className={`text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full shadow-lg ${
                      item.item_type === 'LOST'
                        ? 'bg-red-500/90 text-white border border-red-400/30'
                        : 'bg-emerald-500/90 text-white border border-emerald-400/30'
                    }`}
                  >
                    {item.item_type}
                  </span>
                </div>

                <div className="absolute top-3 right-3 bg-slate-900/80 backdrop-blur-md px-2.5 py-1 rounded-full text-[10px] text-slate-300 font-medium border border-slate-700">
                  {item.category}
                </div>
              </div>

              {/* Content */}
              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <h3 className="font-bold text-lg text-white group-hover:text-indigo-400 transition-colors line-clamp-1">
                    {item.title}
                  </h3>
                  <p className="text-slate-400 text-xs line-clamp-2 leading-relaxed">
                    {item.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-800/80 text-xs text-slate-400 space-y-1.5">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                    <span className="truncate">{item.location}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                    <span>{item.date_lost_found}</span>
                  </div>
                </div>

              </div>
            </div>
          ))}
        </div>
      )}

    </div>
  );
}
