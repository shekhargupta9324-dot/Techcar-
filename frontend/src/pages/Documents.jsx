import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import { FileText, Upload, Calendar, Bell, X, Loader2 } from 'lucide-react';
import { toast } from 'react-toastify';

const STATUS_STYLE = {
  valid: 'border-emerald-400/25 bg-emerald-500/10 text-emerald-300',
  expiring_soon: 'border-amber-400/25 bg-amber-500/10 text-amber-300',
  expired: 'border-red-400/25 bg-red-500/10 text-red-300',
};

const Documents = () => {
  const [cars, setCars] = useState([]);
  const [selectedCar, setSelectedCar] = useState('');
  const [documents, setDocuments] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [file, setFile] = useState(null);
  const [docType, setDocType] = useState('RC');
  const [viewDoc, setViewDoc] = useState(null);
  const [reminderDoc, setReminderDoc] = useState(null);
  const [reminderDate, setReminderDate] = useState('');
  const [reminding, setReminding] = useState(false);
  const [reminders, setReminders] = useState([]);

  useEffect(() => {
    Promise.all([fetchCars(), fetchReminders()]).finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!viewDoc && !reminderDoc) return;
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setViewDoc(null);
        setReminderDoc(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [viewDoc, reminderDoc]);

  const fetchReminders = async () => {
    try {
      const res = await api.get('/reminders');
      setReminders(res.data.data || []);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchCars = async () => {
    try {
      const res = await api.get('/cars');
      const list = res.data.data || [];
      setCars(list);
      if (list.length > 0) setSelectedCar(list[0]._id);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (selectedCar) fetchDocuments(selectedCar);
  }, [selectedCar]);

  const fetchDocuments = async (carId) => {
    try {
      const res = await api.get(`/documents/${carId}`);
      setDocuments(res.data.data || []);
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file || !selectedCar) return;

    setUploading(true);
    const formData = new FormData();
    formData.append('file', file);
    formData.append('docType', docType);

    try {
      await api.post(`/documents/${selectedCar}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setFile(null);
      toast.success('Document uploaded and scanned.');
      fetchDocuments(selectedCar);
    } catch {
      toast.error('Error uploading document. Check server logs.');
    } finally {
      setUploading(false);
    }
  };

  const getFullDocUrl = (url) => {
    if (!url) return '';
    if (url.startsWith('http')) return url;
    const baseUrl = api.defaults.baseURL ? api.defaults.baseURL.replace('/api', '') : 'http://localhost:5000';
    return `${baseUrl}${url.startsWith('/') ? '' : '/'}${url}`;
  };

  const handleSetReminder = async (e) => {
    e.preventDefault();
    if (!reminderDoc || !reminderDate) return;

    setReminding(true);
    try {
      await api.post('/reminders', {
        documentId: reminderDoc._id,
        carId: selectedCar,
        title: `${reminderDoc.docType} Expiry Alert`,
        description: `Manual reminder for your vehicle's ${reminderDoc.docType}.`,
        dueDate: reminderDate,
      });
      setReminderDoc(null);
      fetchReminders();
      toast.success('Reminder scheduled.');
    } catch {
      toast.error('Error scheduling reminder.');
    } finally {
      setReminding(false);
    }
  };

  const openReminderModal = (doc) => {
    const expiry = new Date(doc.expiryDate);
    expiry.setDate(expiry.getDate() - 15);
    setReminderDate(expiry.toISOString().split('T')[0]);
    setReminderDoc(doc);
  };

  if (loading) {
    return (
      <div className="page-container">
        <div className="h-14 w-64 rounded-xl bg-surface-container animate-pulse mb-8" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="h-80 rounded-xl bg-surface-container animate-pulse" />
          <div className="lg:col-span-2 h-80 rounded-xl bg-surface-container animate-pulse" />
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="text-3xl font-heading font-bold text-ink">Document Vault</h1>
          <p className="mt-1 text-sm text-secondary">
            Upload, preview, and schedule expiry alerts for every vehicle record.
          </p>
        </div>
      </div>

      {cars.length === 0 ? (
        <div className="glass-card p-12 text-center flex flex-col items-center">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-surface-container-high text-muted">
            <FileText size={22} />
          </div>
          <h2 className="font-heading text-lg font-semibold text-ink">Add a vehicle first</h2>
          <p className="mt-1 text-sm text-secondary mb-5 max-w-sm">
            Register a vehicle in My Cars before uploading RC, insurance, or PUC documents.
          </p>
          <Link to="/my-cars" className="btn-primary">
            Go to My Cars
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Upload panel */}
          <div className="glass-card p-6 lg:col-span-4 h-fit">
            <h2 className="font-heading text-lg font-semibold text-ink mb-5">Upload document</h2>
            <form onSubmit={handleUpload} className="space-y-4">
              <div>
                <label htmlFor="doc-car" className="field-label">Vehicle</label>
                <select
                  id="doc-car"
                  className="input-field"
                  value={selectedCar}
                  onChange={(e) => setSelectedCar(e.target.value)}
                >
                  {cars.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.brand} {c.model} ({c.registrationNumber})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="doc-type" className="field-label">Document type</label>
                <select
                  id="doc-type"
                  className="input-field"
                  value={docType}
                  onChange={(e) => setDocType(e.target.value)}
                >
                  <option value="RC">Vehicle RC</option>
                  <option value="Insurance">Insurance</option>
                  <option value="PUC">PUC (Pollution)</option>
                  <option value="License">Driving License</option>
                  <option value="RoadTax">Road Tax Receipt</option>
                  <option value="Challan">Traffic Challan</option>
                  <option value="PurchaseInvoice">Purchase Invoice</option>
                  <option value="ServiceRecord">Service Record</option>
                  <option value="Warranty">Warranty Document</option>
                  <option value="Other">Other Document</option>
                </select>
              </div>

              <div>
                <label htmlFor="doc-file" className="field-label">File (Image or PDF)</label>
                <input
                  id="doc-file"
                  type="file"
                  className="block w-full text-sm text-secondary file:mr-3 file:rounded-lg file:border file:border-outline-variant/25 file:bg-surface-container-high file:px-3.5 file:py-2 file:text-xs file:font-semibold file:text-ink hover:file:bg-surface-container-highest file:cursor-pointer"
                  onChange={(e) => setFile(e.target.files?.[0] || null)}
                />
              </div>

              <button type="submit" disabled={!file || uploading} className="btn-primary w-full mt-2">
                {uploading ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />}
                {uploading ? 'Scanning with OCR...' : 'Upload & scan'}
              </button>
            </form>
          </div>

          {/* Records */}
          <div className="lg:col-span-8 space-y-4">
            <h2 className="font-heading text-lg font-semibold text-ink">Vault records</h2>
            {documents.length === 0 ? (
              <div className="glass-card p-10 text-center">
                <p className="text-sm text-secondary">No documents uploaded for this vehicle yet.</p>
              </div>
            ) : (
              documents.map((doc) => {
                const docReminder = reminders.find(
                  (r) => r.document === doc._id || r.document?._id === doc._id
                );
                const statusStyle = STATUS_STYLE[doc.status] || STATUS_STYLE.expired;
                return (
                  <div
                    key={doc._id}
                    className="glass-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-outline-variant/35"
                  >
                    <div className="flex items-start gap-4">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-primary/25 bg-primary/10 text-primary">
                        <FileText size={20} />
                      </div>
                      <div>
                        <h3 className="font-heading text-base font-semibold text-ink">{doc.docType}</h3>
                        <p className="mt-1 flex items-center gap-1.5 text-xs text-secondary tabular-nums">
                          <Calendar size={13} className="text-muted" />
                          Expires {new Date(doc.expiryDate).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })}
                        </p>
                        {docReminder && (
                          <p className="mt-2 inline-flex items-center gap-1 rounded-md border border-primary/20 bg-primary/10 px-2 py-0.5 text-[11px] font-medium text-primary tabular-nums">
                            <Bell size={11} />
                            Alert set: {new Date(docReminder.dueDate).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                      <span className={`rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize ${statusStyle}`}>
                        {doc.status.replace('_', ' ')}
                      </span>
                      <button
                        type="button"
                        onClick={() => setViewDoc(doc.fileUrl)}
                        className="btn-secondary py-1.5 px-3 text-xs"
                      >
                        View
                      </button>
                      <button
                        type="button"
                        onClick={() => openReminderModal(doc)}
                        className="btn-secondary py-1.5 px-3 text-xs"
                      >
                        <Bell size={13} />
                        {docReminder ? 'Update alert' : 'Remind'}
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {viewDoc && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Document preview"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
          onClick={() => setViewDoc(null)}
        >
          <div
            className="relative glass-card w-full max-w-4xl h-[80vh] flex flex-col p-3 shadow-panel"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-2 pb-3">
              <span className="font-heading text-sm font-semibold text-ink">Document preview</span>
              <button
                type="button"
                aria-label="Close preview"
                onClick={() => setViewDoc(null)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-outline-variant/20 text-secondary hover:bg-surface-container-high hover:text-ink"
              >
                <X size={16} />
              </button>
            </div>
            <div className="flex-1 rounded-lg bg-surface-container-low overflow-hidden flex items-center justify-center">
              {viewDoc.toLowerCase().match(/\.(jpeg|jpg|png|gif|webp)(\?.*)?$/) || viewDoc.includes('placehold.co') ? (
                <img src={getFullDocUrl(viewDoc)} alt="Uploaded document preview" className="max-h-full max-w-full object-contain" />
              ) : (
                <iframe src={getFullDocUrl(viewDoc)} className="h-full w-full bg-white" title="Document preview" />
              )}
            </div>
          </div>
        </div>
      )}

      {reminderDoc && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="reminder-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
          onClick={() => setReminderDoc(null)}
        >
          <div
            className="glass-card p-6 sm:p-7 w-full max-w-md shadow-panel"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 id="reminder-modal-title" className="font-heading text-xl font-bold text-ink mb-2">
              Set reminder: {reminderDoc.docType}
            </h2>
            <p className="text-sm text-secondary mb-5">
              Choose when to be alerted before expiry on {new Date(reminderDoc.expiryDate).toLocaleDateString()}.
            </p>
            <form onSubmit={handleSetReminder} className="space-y-4">
              <div>
                <label htmlFor="reminder-date" className="field-label">Reminder date</label>
                <input
                  id="reminder-date"
                  type="date"
                  className="input-field"
                  value={reminderDate}
                  onChange={(e) => setReminderDate(e.target.value)}
                  required
                />
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setReminderDoc(null)} className="btn-secondary">
                  Cancel
                </button>
                <button type="submit" disabled={reminding} className="btn-primary">
                  {reminding ? 'Saving...' : 'Set reminder'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Documents;
