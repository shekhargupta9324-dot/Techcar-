import { useState } from 'react';
import api from '../api';
import { MapPin, Search, Navigation, Loader2, Star, Copy, Check, RotateCcw } from 'lucide-react';
import { toast } from 'react-toastify';

const LocationFinder = () => {
  const [params, setParams] = useState({ type: 'RTO', pincode: '' });
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [copiedKey, setCopiedKey] = useState(null);

  const handleCopyAddress = async (key, text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      toast.success('Address copied.');
      setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 1800);
    } catch {
      toast.error('Could not copy address.');
    }
  };

  const handleReset = () => {
    setParams((prev) => ({ ...prev, pincode: '' }));
    setResults([]);
    setHasSearched(false);
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!params.pincode.trim()) {
      toast.info('Enter a pincode or area to search.');
      return;
    }
    setLoading(true);
    setHasSearched(true);
    try {
      const res = await api.get(`/location?type=${encodeURIComponent(params.type)}&pincode=${encodeURIComponent(params.pincode.trim())}`);
      setResults(res.data.data || []);
    } catch (err) {
      console.error(err);
      toast.error('Error finding nearby locations.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="text-3xl font-heading font-extrabold text-ink">Service Locator</h1>
          <p className="mt-1 text-sm text-ink-secondary">
            Find nearby RTO offices, PUC centers, authorized garages, and car washes.
          </p>
        </div>
      </div>

      <form
        onSubmit={handleSearch}
        className="sheet p-5 sm:p-6 mb-7 grid grid-cols-1 md:grid-cols-12 gap-4 items-end"
      >
        <div className="md:col-span-4">
          <label htmlFor="loc-type" className="field-label">Service type</label>
          <select
            id="loc-type"
            className="input-field"
            value={params.type}
            onChange={(e) => setParams({ ...params, type: e.target.value })}
          >
            <option value="RTO">RTO Office</option>
            <option value="PUC Center">PUC Center</option>
            <option value="Car Service Center">Service Center</option>
            <option value="Car Wash">Car Wash</option>
          </select>
        </div>

        <div className="md:col-span-5">
          <label htmlFor="loc-pincode" className="field-label">Pincode or area</label>
          <input
            id="loc-pincode"
            type="text"
            className="input-field"
            placeholder="e.g. 400058 or Andheri"
            value={params.pincode}
            onChange={(e) => setParams({ ...params, pincode: e.target.value })}
          />
        </div>

        <div className="md:col-span-3">
          <button type="submit" disabled={loading} className="btn-primary w-full py-2.5">
            {loading ? <Loader2 size={16} className="animate-spin" /> : <Search size={16} />}
            {loading ? 'Searching...' : 'Locate'}
          </button>
        </div>
      </form>

      {results.length === 0 && !loading && hasSearched && (
        <div className="sheet p-12 text-center border-dashed flex flex-col items-center">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-racing-soft text-racing">
            <MapPin size={22} />
          </div>
          <h2 className="font-heading text-lg font-bold text-ink">
            No exact matches via OpenStreetMap
          </h2>
          <p className="mt-1.5 mb-6 max-w-md text-sm text-ink-secondary leading-relaxed">
            OpenStreetMap may not index every &ldquo;{params.type}&rdquo; near &ldquo;{params.pincode}&rdquo;. Try opening the same search on Google Maps.
          </p>
          <a
            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${params.type} near ${params.pincode}`)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary"
          >
            <Search size={16} /> Search on Google Maps
          </a>
        </div>
      )}

      {results.length === 0 && !loading && !hasSearched && (
        <div className="sheet p-12 text-center border-dashed flex flex-col items-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-racing-soft text-racing">
            <MapPin size={22} />
          </div>
          <p className="text-sm text-ink-secondary">
            Enter a pincode or neighborhood above to list nearby service hubs.
          </p>
        </div>
      )}

      {results.length > 0 && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-ink-secondary tabular-nums">
              Showing <span className="font-semibold text-ink">{results.length}</span> result{results.length !== 1 ? 's' : ''} for{' '}
              <span className="font-semibold text-ink">{params.type}</span> near{' '}
              <span className="font-semibold text-ink">&ldquo;{params.pincode.trim()}&rdquo;</span>
            </p>
            <div className="flex items-center gap-2">
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${params.type} near ${params.pincode}`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary py-1.5 px-3 text-xs"
              >
                <Search size={13} /> Open in Maps
              </a>
              <button type="button" onClick={handleReset} className="btn-secondary py-1.5 px-3 text-xs">
                <RotateCcw size={13} /> Clear
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {results.map((loc, idx) => {
              const key = `${loc.name}-${idx}`;
              const isCopied = copiedKey === key;
              return (
                <div
                  key={key}
                  style={{ '--delay': `${Math.min(idx, 6) * 45}ms` }}
                  className="sheet card-interactive p-6 flex flex-col justify-between gap-5 animate-rise"
                >
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-racing-soft text-racing">
                      <MapPin size={17} />
                    </div>
                    <div className="min-w-0">
                      <h2 className="font-heading text-base font-bold text-ink">{loc.name}</h2>
                      <p className="mt-1 text-sm text-ink-secondary leading-relaxed">{loc.address}</p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-4">
                    {loc.rating ? (
                      <span className="inline-flex items-center gap-1 rounded-md bg-amber-soft px-2.5 py-1 text-xs font-semibold text-amber-signal tabular-nums">
                        <Star size={12} className="fill-amber-signal text-amber-signal" />
                        {loc.rating} ({loc.user_ratings_total || 0})
                      </span>
                    ) : (
                      <span className="text-xs font-medium text-ink-muted">OpenStreetMap listing</span>
                    )}
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleCopyAddress(key, `${loc.name}, ${loc.address}`)}
                        aria-label={`Copy address for ${loc.name}`}
                        className="btn-secondary py-1.5 px-2.5 text-xs"
                      >
                        {isCopied ? <Check size={13} className="text-ok" /> : <Copy size={13} />}
                        {isCopied ? 'Copied' : 'Copy'}
                      </button>
                      <a
                        href={loc.maps_link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-secondary py-1.5 px-3 text-xs"
                      >
                        <Navigation size={13} /> Navigate
                      </a>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default LocationFinder;
