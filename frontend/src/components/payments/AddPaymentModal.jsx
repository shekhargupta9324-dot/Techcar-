import { Plus, X, Loader2 } from 'lucide-react';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import dayjs from 'dayjs';
import ModalPortal from '../ModalPortal';

const AddPaymentModal = ({
  types,
  cars,
  formData,
  setFormData,
  formLoading,
  isDark,
  onSubmit,
  onClose,
}) => (
  <ModalPortal>
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-payment-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/45 backdrop-blur-sm p-4 animate-backdrop"
      onClick={onClose}
    >
      <div
        className="sheet w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-lift animate-modal"
        onClick={(e) => e.stopPropagation()}
      >
      <div className="flex items-center justify-between border-b border-line px-6 py-4 bg-paper-muted/50">
        <div>
          <h2 id="add-payment-title" className="font-heading text-lg font-bold text-ink">
            New payment
          </h2>
          <p className="text-xs text-ink-secondary">Record a vehicle expense</p>
        </div>
        <button
          type="button"
          aria-label="Close modal"
          onClick={onClose}
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-ink-muted hover:bg-paper-muted hover:text-ink"
        >
          <X size={18} />
        </button>
      </div>

      <form onSubmit={onSubmit} className="p-6 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="pay-type" className="field-label">Type</label>
            <select
              id="pay-type"
              className="input-field"
              value={formData.paymentType}
              onChange={(e) => setFormData({ ...formData, paymentType: e.target.value })}
            >
              {types.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="pay-amount" className="field-label">Amount (₹)</label>
            <input
              id="pay-amount"
              type="number"
              min="0"
              className="input-field tabular-nums"
              placeholder="0"
              value={formData.amount}
              onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="pay-car" className="field-label">
              Vehicle <span className="text-ink-muted font-normal">(optional)</span>
            </label>
            <select
              id="pay-car"
              className="input-field"
              value={formData.carId}
              onChange={(e) => setFormData({ ...formData, carId: e.target.value })}
            >
              <option value="">No vehicle</option>
              {cars.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.brand || c.make} {c.model} {c.registrationNumber ? `(${c.registrationNumber})` : ''}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="pay-status" className="field-label">Status</label>
            <select
              id="pay-status"
              className="input-field"
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value })}
            >
              <option value="completed">Completed</option>
              <option value="pending">Pending</option>
              <option value="failed">Failed</option>
            </select>
          </div>
        </div>

        <div>
          <p className="field-label">
            Date <span className="text-ink-muted font-normal">(defaults to today)</span>
          </p>
          <LocalizationProvider dateAdapter={AdapterDayjs}>
            <DatePicker
              value={formData.date ? dayjs(formData.date) : null}
              onChange={(newValue) => setFormData({ ...formData, date: newValue ? newValue.toDate() : null })}
              sx={{
                width: '100%',
                '& .MuiInputBase-root': {
                  color: isDark ? '#edf2ef' : '#141918',
                  fontFamily: 'Public Sans, sans-serif',
                  fontSize: '14px',
                  backgroundColor: isDark ? '#161f1c' : '#ffffff',
                  border: isDark ? '1px solid #3e544b' : '1px solid #b8c5c0',
                  borderRadius: '8px',
                  '&:hover': { borderColor: isDark ? '#72d6ab' : '#0f3d2e' },
                  '&.Mui-focused': { borderColor: isDark ? '#72d6ab' : '#0f3d2e' },
                },
                '& .MuiOutlinedInput-notchedOutline': { border: 'none' },
                '& .MuiInputBase-input': { padding: '10px 14px' },
                '& .MuiSvgIcon-root': { color: isDark ? '#8a9c95' : '#60706b' },
              }}
            />
          </LocalizationProvider>
        </div>

        <div>
          <label htmlFor="pay-note" className="field-label">
            Note <span className="text-ink-muted font-normal">(optional)</span>
          </label>
          <input
            id="pay-note"
            type="text"
            className="input-field"
            placeholder="e.g. Oil change, brake pad service"
            value={formData.note}
            onChange={(e) => setFormData({ ...formData, note: e.target.value })}
          />
        </div>

        <div className="flex justify-end gap-2.5 pt-2">
          <button type="button" onClick={onClose} className="btn-secondary">
            Cancel
          </button>
          <button type="submit" disabled={formLoading || !formData.amount} className="btn-primary">
            {formLoading ? <Loader2 size={16} className="animate-spin" /> : <Plus size={16} />}
            {formLoading ? 'Saving...' : 'Add payment'}
          </button>
        </div>
      </form>
    </div>
  </div>
  </ModalPortal>
);

export default AddPaymentModal;
