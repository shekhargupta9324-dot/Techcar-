import { useState, useEffect } from 'react';
import api from '../api';
import { Loader2, Plus, Trash2, Car, X } from 'lucide-react';
import { toast } from 'react-toastify';

const MyCars = () => {
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    brand: '',
    model: '',
    year: '',
    registrationNumber: '',
  });
  const [vehicleToDelete, setVehicleToDelete] = useState(null);

  useEffect(() => {
    fetchCars();
  }, []);

  useEffect(() => {
    if (!vehicleToDelete) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setVehicleToDelete(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [vehicleToDelete]);

  const fetchCars = async () => {
    try {
      const res = await api.get('/cars');
      setCars(res.data.data || []);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load vehicles.');
    } finally {
      setLoading(false);
    }
  };

  const handleAddCar = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/cars', formData);
      setShowForm(false);
      setFormData({ brand: '', model: '', year: '', registrationNumber: '' });
      fetchCars();
      toast.success('Vehicle added successfully.');
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Error adding vehicle.');
    } finally {
      setSubmitting(false);
    }
  };

  const confirmDelete = async () => {
    if (!vehicleToDelete) return;
    try {
      await api.delete(`/cars/${vehicleToDelete._id}`);
      setVehicleToDelete(null);
      fetchCars();
      toast.success('Vehicle removed.');
    } catch {
      toast.error('Failed to delete vehicle.');
    }
  };

  if (loading) {
    return (
      <div className="page-container">
        <div className="h-14 w-56 rounded-xl bg-surface-container animate-pulse mb-8" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {[1, 2].map((i) => (
            <div key={i} className="h-32 rounded-xl bg-surface-container animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="text-3xl font-heading font-bold text-ink">My Cars</h1>
          <p className="mt-1 text-sm text-secondary">
            Manage registered vehicles linked to your document vault and expense log.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowForm((prev) => !prev)}
          className={showForm ? 'btn-secondary' : 'btn-primary'}
        >
          {showForm ? (
            <>
              <X size={16} /> Cancel
            </>
          ) : (
            <>
              <Plus size={16} /> Add vehicle
            </>
          )}
        </button>
      </div>

      {showForm && (
        <div className="glass-card p-6 mb-8 max-w-2xl">
          <h2 className="font-heading text-lg font-semibold text-ink mb-5">Register a vehicle</h2>
          <form onSubmit={handleAddCar} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="car-brand" className="field-label">Brand</label>
              <input
                id="car-brand"
                className="input-field"
                placeholder="e.g. Hyundai"
                required
                value={formData.brand}
                onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
              />
            </div>
            <div>
              <label htmlFor="car-model" className="field-label">Model</label>
              <input
                id="car-model"
                className="input-field"
                placeholder="e.g. Creta SX(O)"
                required
                value={formData.model}
                onChange={(e) => setFormData({ ...formData, model: e.target.value })}
              />
            </div>
            <div>
              <label htmlFor="car-year" className="field-label">Year</label>
              <input
                id="car-year"
                className="input-field tabular-nums"
                type="number"
                min="1950"
                max={new Date().getFullYear() + 1}
                placeholder="2024"
                required
                value={formData.year}
                onChange={(e) => setFormData({ ...formData, year: e.target.value })}
              />
            </div>
            <div>
              <label htmlFor="car-reg" className="field-label">Registration number</label>
              <input
                id="car-reg"
                className="input-field font-mono uppercase tracking-wider"
                placeholder="MH01AB1234"
                required
                value={formData.registrationNumber}
                onChange={(e) => setFormData({ ...formData, registrationNumber: e.target.value.toUpperCase() })}
              />
            </div>
            <div className="sm:col-span-2 flex justify-end gap-3 pt-2">
              <button type="button" onClick={() => setShowForm(false)} className="btn-secondary">
                Cancel
              </button>
              <button type="submit" disabled={submitting} className="btn-primary">
                {submitting ? <Loader2 size={16} className="animate-spin" /> : null}
                {submitting ? 'Saving...' : 'Save vehicle'}
              </button>
            </div>
          </form>
        </div>
      )}

      {cars.length === 0 ? (
        <div className="glass-card p-12 text-center flex flex-col items-center">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-surface-container-high text-muted">
            <Car size={22} />
          </div>
          <h2 className="font-heading text-lg font-semibold text-ink">No vehicles yet</h2>
          <p className="mt-1 text-sm text-secondary mb-5 max-w-sm">
            Register your first car to start uploading documents and tracking expenses.
          </p>
          {!showForm && (
            <button type="button" onClick={() => setShowForm(true)} className="btn-primary">
              <Plus size={16} /> Add your first vehicle
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {cars.map((car) => (
            <div
              key={car._id}
              className="glass-card p-6 flex items-start justify-between gap-4 hover:border-outline-variant/35"
            >
              <div className="flex items-start gap-4 min-w-0">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-primary/25 bg-primary/10 text-primary">
                  <Car size={20} />
                </div>
                <div className="min-w-0">
                  <h2 className="font-heading text-xl font-bold text-ink truncate">
                    {car.brand} {car.model}
                  </h2>
                  <p className="mt-0.5 text-sm text-secondary tabular-nums">{car.year}</p>
                  <span className="mt-3 inline-block rounded-md border border-outline-variant/20 bg-surface-container-low px-2.5 py-1 font-mono text-xs font-medium tracking-wider text-primary">
                    {car.registrationNumber}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setVehicleToDelete(car)}
                aria-label={`Remove ${car.brand} ${car.model}`}
                title="Remove vehicle"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-outline-variant/15 bg-surface-container-low text-muted transition-colors hover:border-red-400/40 hover:bg-red-500/10 hover:text-red-300"
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>
      )}

      {vehicleToDelete && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-car-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
          onClick={() => setVehicleToDelete(null)}
        >
          <div
            className="glass-card p-6 sm:p-7 w-full max-w-md shadow-panel"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 id="delete-car-title" className="font-heading text-xl font-bold text-ink mb-2">
              Delete vehicle?
            </h2>
            <p className="text-sm text-secondary leading-relaxed mb-6">
              Are you sure you want to remove{' '}
              <strong className="text-ink">
                {vehicleToDelete.brand} {vehicleToDelete.model}
              </strong>{' '}
              ({vehicleToDelete.registrationNumber})? This will also delete its stored documents.
            </p>
            <div className="flex justify-end gap-3">
              <button type="button" onClick={() => setVehicleToDelete(null)} className="btn-secondary">
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                className="inline-flex items-center justify-center rounded-lg bg-red-600 px-4 py-2 font-heading text-sm font-semibold text-white transition-colors hover:bg-red-500"
              >
                Delete vehicle
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyCars;
