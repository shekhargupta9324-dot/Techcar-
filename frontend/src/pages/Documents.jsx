import { useState, useEffect, useMemo, useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import api from '../api';
import { FileText, Upload, Calendar, Bell, X, Loader2 } from 'lucide-react';
import { toast } from 'react-toastify';
import { validateDocumentFile } from '../utils/validation';
import ModalPortal from '../components/ModalPortal';

const STATUS_STYLE = {
  valid: 'bg-ok-soft text-ok',
  expiring_soon: 'bg-amber-soft text-amber-signal',
  expired: 'bg-danger-soft text-danger',
};

const formatFileSize = (bytes) => {
  if (!bytes) return '';
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const Documents = () => {
  const [searchParams] = useSearchParams();
  const requestedCarId = searchParams.get('car');
  const [cars, setCars] = useState([]);
  const [selectedCar, setSelectedCar] = useState('');
  const [documents, setDocuments] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [file, setFile] = useState(null);
  const fileInputRef = useRef(null);
  const [docType, setDocType] = useState('RC');
  const [viewDoc, setViewDoc] = useState(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [reminderDoc, setReminderDoc] = useState(null);
  const [reminderDate, setReminderDate] = useState('');
  const [reminding, setReminding] = useState(false);
  const [reminders, setReminders] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');

  const statusCounts = useMemo(() => {
    const counts = { all: documents.length, valid: 0, expiring_soon: 0, expired: 0 };
    documents.forEach((doc) => {
      if (doc.status === 'valid') counts.valid += 1;
      else if (doc.status === 'expiring_soon') counts.expiring_soon += 1;
      else if (doc.status === 'expired') counts.expired += 1;
    });
    return counts;
  }, [documents]);

  const filteredDocuments = useMemo(() => {
    if (statusFilter === 'all') return documents;
    return documents.filter((doc) => doc.status === statusFilter);
  }, [documents, statusFilter]);

  useEffect(() => {
    const loadInitial = async () => {
      try {
        const [carsRes, remRes] = await Promise.all([
          api.get('/cars'),
          api.get('/reminders'),
        ]);
        const list = carsRes.data.data || [];
        setCars(list);
        setReminders(remRes.data.data || []);
        if (list.length > 0) {
          const matched = requestedCarId && list.find((c) => c._id === requestedCarId);
          setSelectedCar(matched ? matched._id : list[0]._id);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    loadInitial();
  }, [requestedCarId]);

  const closePreview = () => {
    setViewDoc((prev) => {
      if (prev?.isBlob && prev.src) URL.revokeObjectURL(prev.src);
      return null;
    });
  };

  useEffect(() => {
    if (!viewDoc && !reminderDoc) return;
    const onKey = (e) => {
      if (e.key === 'Escape') {
        closePreview();
        setReminderDoc(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [viewDoc, reminderDoc]);

  useEffect(() => {
    return () => {
      if (viewDoc?.isBlob && viewDoc.src) URL.revokeObjectURL(viewDoc.src);
    };
  }, [viewDoc]);

  const fetchReminders = async () => {
    try {
      const res = await api.get('/reminders');
      setReminders(res.data.data || []);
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
    if (!selectedCar) return;
    const validationError = validateDocumentFile(file);
    if (validationError) {
      toast.error(validationError);
      return;
    }

    setUploading(true);
    const formData = new FormData();
    formData.append('file', file);
    formData.append('docType', docType);

    try {
      await api.post(`/documents/${selectedCar}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
      toast.success('Document uploaded and scanned.');
      fetchDocuments(selectedCar);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error uploading document. Check server logs.');
    } finally {
      setUploading(false);
    }
  };

  const handleOpenPreview = async (url) => {
    if (!url) return;
    if (url.startsWith('http://') || url.startsWith('https://')) {
      const isImage =
        Boolean(url.toLowerCase().match(/\.(jpeg|jpg|png|gif|webp)(\?.*)?$/)) ||
        url.includes('placehold.co');
      setViewDoc({ src: url, isImage, isBlob: false });
      return;
    }

    const filePath = url.startsWith('/uploads/')
      ? `/documents/file/${url.split('/').pop()}`
      : url.replace(/^\/api/, '');

    setPreviewLoading(true);
    try {
      const res = await api.get(filePath, { responseType: 'blob' });
      const blobUrl = URL.createObjectURL(res.data);
      const isImage =
        res.data.type.startsWith('image/') ||
        Boolean(url.toLowerCase().match(/\.(jpeg|jpg|png|gif|webp)(\?.*)?$/));
      setViewDoc({ src: blobUrl, isImage, isBlob: true });
    } catch {
      toast.error('Could not load document preview.');
    } finally {
      setPreviewLoading(false);
    }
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
        <div className="h-14 w-64 rounded-xl bg-paper-muted animate-pulse mb-7" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4 h-80 rounded-xl bg-paper border border-line animate-pulse" />
          <div className="lg:col-span-8 h-80 rounded-xl bg-paper border border-line animate-pulse" />
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="text-3xl font-heading font-extrabold text-ink">Document Vault</h1>
          <p className="mt-1 text-sm text-ink-secondary">
            Upload, preview, and schedule expiry alerts for every vehicle record.
          </p>
        </div>
      </div>

      {cars.length === 0 ? (
        <div className="sheet p-12 text-center flex flex-col items-center">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-racing-soft text-racing">
            <FileText size={22} />
          </div>
          <h2 className="font-heading text-lg font-bold text-ink">Add a vehicle first</h2>
          <p className="mt-1 text-sm text-ink-secondary mb-5 max-w-sm">
            Register a vehicle in My Cars before uploading RC, insurance, or PUC documents.
          </p>
          <Link to="/my-cars" className="btn-primary">
            Go to My Cars
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="sheet p-6 lg:col-span-4 h-fit">
            <h2 className="font-heading text-lg font-bold text-ink mb-5">Upload document</h2>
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
                <label htmlFor="doc-file" className="field-label">File (JPG, PNG, or PDF · max 5 MB)</label>
                <input
                  ref={fileInputRef}
                  id="doc-file"
                  type="file"
                  accept=".jpg,.jpeg,.png,.pdf,image/jpeg,image/png,application/pdf"
                  className="block w-full text-sm text-ink-secondary file:mr-3 file:rounded-lg file:border file:border-line-strong file:bg-canvas file:px-3.5 file:py-2 file:text-xs file:font-semibold file:text-ink hover:file:bg-paper-muted file:cursor-pointer"
                  onChange={(e) => {
                    const picked = e.target.files?.[0] || null;
                    if (picked) {
                      const err = validateDocumentFile(picked);
                      if (err) {
                        toast.error(err);
                        e.target.value = '';
                        setFile(null);
                        return;
                      }
                    }
                    setFile(picked);
                  }}
                />
                {file && (
                  <div className="mt-2.5 flex items-center justify-between gap-2 rounded-lg border border-line bg-canvas px-3 py-2 text-xs animate-rise">
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-ink">{file.name}</p>
                      <p className="text-ink-muted tabular-nums">{formatFileSize(file.size)}</p>
                    </div>
                    <button
                      type="button"
                      aria-label="Remove selected file"
                      onClick={() => {
                        setFile(null);
                        if (fileInputRef.current) fileInputRef.current.value = '';
                      }}
                      className="rounded p-1 text-ink-muted hover:bg-paper-muted hover:text-ink"
                    >
                      <X size={14} />
                    </button>
                  </div>
                )}
              </div>

              <button type="submit" disabled={!file || uploading} className="btn-primary w-full mt-2">
                {uploading ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />}
                {uploading ? 'Scanning with OCR...' : 'Upload & scan'}
              </button>
            </form>
          </div>

          <div className="lg:col-span-8 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h2 className="font-heading text-lg font-bold text-ink">Vault records</h2>
              {documents.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter documents by status">
                  {[
                    { key: 'all', label: 'All' },
                    { key: 'valid', label: 'Valid' },
                    { key: 'expiring_soon', label: 'Expiring soon' },
                    { key: 'expired', label: 'Expired' },
                  ].map((pill) => {
                    const active = statusFilter === pill.key;
                    return (
                      <button
                        key={pill.key}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setStatusFilter(pill.key)}
                        className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors tabular-nums ${
                          active
                            ? 'border-racing bg-racing text-white'
                            : 'border-line bg-paper text-ink-secondary hover:text-ink'
                        }`}
                      >
                        {pill.label}
                        <span className={active ? 'text-white/80' : 'text-ink-muted'}>
                          {statusCounts[pill.key]}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
            {documents.length === 0 ? (
              <div className="sheet p-10 text-center text-sm text-ink-secondary">
                No documents uploaded for this vehicle yet.
              </div>
            ) : filteredDocuments.length === 0 ? (
              <div className="sheet p-10 text-center text-sm text-ink-secondary space-y-2">
                <p>No documents match this status.</p>
                <button
                  type="button"
                  onClick={() => setStatusFilter('all')}
                  className="text-sm font-semibold text-racing hover:underline underline-offset-4"
                >
                  Show all records
                </button>
              </div>
            ) : (
              filteredDocuments.map((doc) => {
                const docReminder = reminders.find(
                  (r) => r.document === doc._id || r.document?._id === doc._id
                );
                const statusStyle = STATUS_STYLE[doc.status] || STATUS_STYLE.expired;
                return (
                  <div
                    key={doc._id}
                    className="sheet card-interactive p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-start gap-4">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-racing-soft text-racing">
                        <FileText size={20} />
                      </div>
                      <div>
                        <h3 className="font-heading text-base font-bold text-ink">{doc.docType}</h3>
                        <p className="mt-1 flex items-center gap-1.5 text-xs text-ink-secondary tabular-nums">
                          <Calendar size={13} className="text-ink-muted" />
                          Expires {new Date(doc.expiryDate).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })}
                        </p>
                        {docReminder && (
                          <p className="mt-2 inline-flex items-center gap-1 rounded-md bg-racing-soft px-2 py-0.5 text-[11px] font-semibold text-racing tabular-nums">
                            <Bell size={11} />
                            Alert set: {new Date(docReminder.dueDate).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                      <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${statusStyle}`}>
                        {doc.status.replace('_', ' ')}
                      </span>
                      <button
                        type="button"
                        disabled={previewLoading}
                        onClick={() => handleOpenPreview(doc.fileUrl)}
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
        <ModalPortal>
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Document preview"
            className="fixed inset-0 z-50 flex items-center justify-center bg-ink/55 backdrop-blur-sm p-4 animate-backdrop"
            onClick={closePreview}
          >
            <div
              className="sheet w-full max-w-4xl h-[85vh] flex flex-col p-3 shadow-lift animate-modal"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between px-2 pb-3 border-b border-line mb-3">
                <span className="font-heading text-sm font-bold text-ink">Document preview</span>
                <button
                  type="button"
                  aria-label="Close preview"
                  onClick={closePreview}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-line text-ink-secondary hover:bg-paper-muted hover:text-ink"
                >
                  <X size={16} />
                </button>
              </div>
              <div className="flex-1 rounded-lg bg-canvas overflow-hidden flex items-center justify-center">
                {viewDoc.isImage ? (
                  <img src={viewDoc.src} alt="Uploaded document preview" className="max-h-full max-w-full object-contain" />
                ) : (
                  <iframe src={viewDoc.src} className="h-full w-full bg-white" title="Document preview" />
                )}
              </div>
            </div>
          </div>
        </ModalPortal>
      )}

      {reminderDoc && (
        <ModalPortal>
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="reminder-modal-title"
            className="fixed inset-0 z-50 flex items-center justify-center bg-ink/45 backdrop-blur-sm p-4 animate-backdrop"
            onClick={() => setReminderDoc(null)}
          >
            <div
              className="sheet p-6 sm:p-7 w-full max-w-md max-h-[90vh] overflow-y-auto shadow-lift animate-modal"
              onClick={(e) => e.stopPropagation()}
            >
              <h2 id="reminder-modal-title" className="font-heading text-xl font-bold text-ink mb-2">
                Set reminder: {reminderDoc.docType}
              </h2>
              <p className="text-sm text-ink-secondary mb-5">
                Choose when to be alerted before expiry on {new Date(reminderDoc.expiryDate).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })}.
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
                <div className="flex justify-end gap-2.5 pt-2">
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
        </ModalPortal>
      )}
    </div>
  );
};

export default Documents;
