"use client";

import { useAuth } from "@/context/AuthContext";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import styles from "./join.module.css";
import { Equb } from "@/types/equb";

export default function JoinEqubPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const params = useParams();
  const inviteCode = params.code as string;

  const [equb, setEqub] = useState<Equb | null>(null);
  const [loading, setLoading] = useState(true);
  const [joining, setJoining] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // We do NOT redirect immediately if not logged in.
    // We let them see the equb first, and if they click join, we redirect to login.
    if (inviteCode) {
      fetchEqubPreview();
    }
  }, [inviteCode]);

  const fetchEqubPreview = async () => {
    setLoading(true);
    try {
      const res = await fetch(`http://192.168.0.100:3002/api/equbs/by-code/${inviteCode}`);
      if (res.ok) {
        const data = await res.json();
        setEqub(data);
      } else {
        const err = await res.json();
        setError(err.error || "Equb not found or invalid invite code.");
      }
    } catch (error) {
      setError("Failed to load Equb details. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  const handleJoin = async () => {
    if (!user) {
      // Redirect to login, then come back here
      sessionStorage.setItem('redirectAfterLogin', `/join/${inviteCode}`);
      router.push("/login");
      return;
    }

    if (!equb) return;

    setJoining(true);
    setError(null);

    try {
      const res = await fetch(`http://192.168.0.100:3002/api/equbs/join-by-code`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          inviteCode,
          userId: user.uid,
          name: user.displayName || user.email?.split('@')[0] || "User",
        })
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Failed to join Equb");
      }

      // Successfully joined, navigate to the Equb dashboard
      router.push(`/dashboard/${equb.id}`);
    } catch (err: any) {
      setError(err.message);
      setJoining(false);
    }
  };

  if (loading || authLoading) {
    return (
      <div className={styles.loaderContainer}>
        <div className={styles.spinner}></div>
      </div>
    );
  }

  if (error || !equb) {
    return (
      <div className={styles.container}>
        <div className={styles.card}>
          <div className={styles.logoBox}>?</div>
          <h1 className={styles.title}>Oops!</h1>
          <p className={styles.errorText}>{error}</p>
          <button onClick={() => router.push('/')} className={styles.homeBtn}>
            Return Home
          </button>
        </div>
      </div>
    );
  }

  const isAlreadyMember = user && equb.members.some(m => m.id === user.uid);
  const isCreator = user && equb.creatorId === user.uid;

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <div className={styles.logoBox}>E</div>
        <h1 className={styles.title}>You've been invited!</h1>
        <p className={styles.subtitle}>Join {equb.name} and start saving together.</p>

        <div className={styles.equbDetails}>
          <div className={styles.detailRow}>
            <span className={styles.detailLabel}>Equb Name</span>
            <span className={styles.detailValue}>{equb.name}</span>
          </div>
          <div className={styles.detailRow}>
            <span className={styles.detailLabel}>Contribution</span>
            <span className={styles.detailValue}>{equb.paymentAmount.toLocaleString()} ETB</span>
          </div>
          <div className={styles.detailRow}>
            <span className={styles.detailLabel}>Frequency</span>
            <span className={styles.detailValue} style={{ textTransform: 'capitalize' }}>{equb.frequency}</span>
          </div>
          <div className={styles.detailRow}>
            <span className={styles.detailLabel}>Current Members</span>
            <span className={styles.detailValue}>
              {equb.members.length} {equb.poolSize > 0 ? `/ ${equb.poolSize}` : ''}
            </span>
          </div>
        </div>

        {error && <p className={styles.errorText} style={{ marginBottom: '1rem', fontSize: '0.875rem' }}>{error}</p>}

        {(isAlreadyMember || isCreator) ? (
          <button onClick={() => router.push(`/dashboard/${equb.id}`)} className={styles.joinBtn}>
            Go to Dashboard
          </button>
        ) : (
          <button 
            onClick={handleJoin} 
            className={styles.joinBtn}
            disabled={joining || (equb.poolSize > 0 && equb.members.length >= equb.poolSize)}
          >
            {joining ? (
              <>
                <div className={styles.spinner} style={{ width: '1.25rem', height: '1.25rem', borderWidth: '2px', marginRight: '0.5rem' }}></div>
                Joining...
              </>
            ) : equb.poolSize > 0 && equb.members.length >= equb.poolSize ? (
              "Equb is Full"
            ) : user ? (
              "Confirm & Join"
            ) : (
              "Sign in to Join"
            )}
          </button>
        )}
      </div>
    </div>
  );
}
