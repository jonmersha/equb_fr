"use client";

import { useState, useEffect } from "react";
import styles from "./modal.module.css";
import { Equb } from "@/types/equb";

interface EditEqubModalProps {
  isOpen: boolean;
  onClose: () => void;
  equb: Equb | null;
  onSuccess: (updatedEqub: Equb) => void;
}

export default function EditEqubModal({ isOpen, onClose, equb, onSuccess }: EditEqubModalProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: "",
    paymentAmount: "",
    frequency: "weekly",
    poolSize: "",
    isPrivate: false,
  });

  useEffect(() => {
    if (equb) {
      setFormData({
        name: equb.name || "",
        paymentAmount: equb.paymentAmount ? String(equb.paymentAmount) : "",
        frequency: equb.frequency || "weekly",
        poolSize: equb.poolSize ? String(equb.poolSize) : "",
        isPrivate: !!equb.isPrivate,
      });
    }
  }, [equb]);

  if (!isOpen || !equb) return null;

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
      const res = await fetch(`http://192.168.0.100:3002/api/equbs/${equb.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.name,
          paymentAmount: Number(formData.paymentAmount),
          frequency: formData.frequency,
          poolSize: formData.poolSize ? Number(formData.poolSize) : 0,
          isPrivate: formData.isPrivate
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to update Equb");
      }

      const updatedEqub = await res.json();
      onSuccess(updatedEqub);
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
          <h2 className={styles.modalTitle}>Edit Equb</h2>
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
                value={formData.poolSize}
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
              {loading ? "Updating..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
