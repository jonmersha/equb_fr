"use client";

import { useState } from "react";
import styles from "./modal.module.css";
import { Equb } from "@/types/equb";

interface CreateEqubModalProps {
  isOpen: boolean;
  onClose: () => void;
  userId: string;
  onSuccess: (newEqub: Equb) => void;
}

export default function CreateEqubModal({ isOpen, onClose, userId, onSuccess }: CreateEqubModalProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: "",
    paymentAmount: "",
    frequency: "weekly",
    poolSize: "",
    startDate: new Date().toISOString().split('T')[0],
    isPrivate: false,
  });

  if (!isOpen) return null;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData(prev => ({ ...prev, [name]: checked }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("http://192.168.0.100:3002/api/equbs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          creatorId: userId,
          name: formData.name,
          paymentAmount: Number(formData.paymentAmount),
          frequency: formData.frequency,
          poolSize: formData.poolSize ? Number(formData.poolSize) : 0,
          startDate: formData.startDate,
          nextDrawDate: null, // Let backend calculate this based on frequency
          isPrivate: formData.isPrivate
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to create Equb");
      }

      const newEqub = await res.json();
      onSuccess(newEqub);
      onClose();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.modalOverlay}>
      <div className={styles.modalContent}>
        <div className={styles.modalHeader}>
          <h2 className={styles.modalTitle}>Create a New Equb</h2>
          <button onClick={onClose} className={styles.closeBtn}>
            <svg width="24" height="24" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className={styles.modalBody}>
            {error && (
              <div style={{ padding: '0.75rem', backgroundColor: '#fee2e2', color: '#b91c1c', borderRadius: '0.5rem', marginBottom: '1rem', fontSize: '0.875rem' }}>
                {error}
              </div>
            )}

            <div className={styles.formGroup}>
              <label className={styles.label}>Equb Name</label>
              <input 
                type="text" 
                name="name"
                required
                className={styles.input} 
                placeholder="e.g., Summer Vacation Fund"
                value={formData.name}
                onChange={handleChange}
              />
            </div>

            <div className={styles.formGroup}>
              <label className={styles.label}>Contribution Amount (ETB)</label>
              <input 
                type="number" 
                name="paymentAmount"
                required
                min="100"
                className={styles.input} 
                placeholder="e.g., 500"
                value={formData.paymentAmount}
                onChange={handleChange}
              />
            </div>

            <div className={styles.formGroup}>
              <label className={styles.label}>Frequency</label>
              <select 
                name="frequency" 
                className={styles.select}
                value={formData.frequency}
                onChange={handleChange}
              >
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
              </select>
            </div>

            <div className={styles.formGroup}>
              <label className={styles.label}>Pool Size (Members)</label>
              <input 
                type="number" 
                name="poolSize"
                min="2"
                className={styles.input} 
                placeholder="Leave empty for unlimited"
                value={formData.poolSize}
                onChange={handleChange}
              />
            </div>

            <div className={styles.formGroup}>
              <label className={styles.label}>Start Date</label>
              <input 
                type="date" 
                name="startDate"
                required
                className={styles.input} 
                value={formData.startDate}
                onChange={handleChange}
              />
            </div>

            <div className={styles.formGroup}>
              <label className={styles.checkboxContainer}>
                <input 
                  type="checkbox" 
                  name="isPrivate" 
                  className={styles.checkbox}
                  checked={formData.isPrivate}
                  onChange={handleChange}
                />
                <span className={styles.checkboxLabel}>Make this Equb Private (Invite Only)</span>
              </label>
            </div>
          </div>

          <div className={styles.modalFooter}>
            <button type="button" onClick={onClose} className={styles.cancelBtn} disabled={loading}>
              Cancel
            </button>
            <button type="submit" className={styles.submitBtn} disabled={loading}>
              {loading ? (
                <>
                  <svg className="animate-spin h-4 w-4" style={{ animation: "spin 1s linear infinite" }} viewBox="0 0 24 24" fill="none">
                    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" strokeOpacity="0.25"></circle>
                    <path fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Creating...
                </>
              ) : "Create Equb"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
