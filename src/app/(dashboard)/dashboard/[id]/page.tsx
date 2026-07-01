"use client";

import { useAuth } from "@/context/AuthContext";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import styles from "./detail.module.css";
import { Equb } from "@/types/equb";
import UserSearch from "@/components/UserSearch";

export default function EqubDetailPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;

  const [equb, setEqub] = useState<Equb | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login");
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (user && id) {
      fetchEqub();
    }
  }, [user, id]);

  const fetchEqub = async () => {
    setLoading(true);
    try {
      const res = await fetch(`http://192.168.0.100:3002/api/equbs/${id}`);
      if (res.ok) {
        const data = await res.json();
        setEqub(data);
      }
    } catch (error) {
      console.error("Failed to fetch Equb details", error);
    } finally {
      setLoading(false);
    }
  };

  const handleCopyLink = () => {
    if (equb?.inviteCode) {
      const link = `${window.location.origin}/join/${equb.inviteCode}`;
      navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handlePayment = async () => {
    if (!equb || !user) return;
    
    try {
      const res = await fetch(`http://192.168.0.100:3002/api/equbs/${equb.id}/pay/initialize`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          memberId: user.uid,
          email: user.email,
          name: user.displayName || user.email?.split('@')[0],
          returnUrl: `${window.location.origin}/payment-verify?tx_ref=`, // We will append tx_ref on the backend or use a fixed return route
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to initialize payment");
      
      // We append tx_ref manually to return URL since backend generates it
      // Actually backend return_url can be just /payment-verify, but we want tx_ref
      // Since Chapa doesn't append tx_ref to return_url automatically, we can store it in localStorage
      localStorage.setItem('pending_tx_ref', data.tx_ref);
      localStorage.setItem('pending_equb_id', equb.id);
      
      // Redirect to Chapa checkout
      window.location.href = data.checkout_url;
    } catch (error: any) {
      alert("Payment Error: " + error.message);
    }
  };

  if (authLoading || loading) {
    return (
      <div className={styles.loaderContainer}>
        <div className={styles.spinner}></div>
      </div>
    );
  }

  if (!equb) {
    return <div className={styles.container}><div className={styles.mainContent}>Equb not found</div></div>;
  }

  const isCreator = user?.uid === equb.creatorId;
  const isMember = equb.members.some(m => m.id === user?.uid);
  
  // Check payment status for current round
  const userPayment = equb.payments?.find(p => p.memberId === user?.uid && p.round === equb.currentRound);
  const hasPaid = userPayment?.status === 'approved';
  const isPending = userPayment?.status === 'pending';

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div className={styles.headerContent}>
          <button onClick={() => router.push('/dashboard')} className={styles.backBtn}>
            <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Back to Dashboard
          </button>
        </div>
      </header>

      <main className={styles.mainContent}>
        <div className={styles.pageHeader}>
          <div className={styles.titleWrapper}>
            <h1 className={styles.title}>{equb.name}</h1>
            <span className={`${styles.badge} ${equb.status === 'active' ? styles.badgeActive : styles.badgePending}`}>
              {equb.status.toUpperCase()}
            </span>
          </div>
        </div>

        <div className={styles.grid}>
          {/* Left Column */}
          <div className={styles.card}>
            <h2 className={styles.cardTitle}>Equb Overview</h2>
            <div className={styles.statsGrid}>
              <div className={styles.statItem}>
                <span className={styles.statLabel}>Contribution Amount</span>
                <span className={styles.statValue}>{equb.paymentAmount.toLocaleString()} ETB</span>
              </div>
              <div className={styles.statItem}>
                <span className={styles.statLabel}>Frequency</span>
                <span className={styles.statValue} style={{ textTransform: 'capitalize' }}>{equb.frequency}</span>
              </div>
              <div className={styles.statItem}>
                <span className={styles.statLabel}>Current Round</span>
                <span className={styles.statValue}>Round {equb.currentRound}</span>
              </div>
              <div className={styles.statItem}>
                <span className={styles.statLabel}>Next Draw Date</span>
                <span className={styles.statValue}>
                  {equb.nextDrawDate ? new Date(equb.nextDrawDate).toLocaleDateString() : 'TBD'}
                </span>
              </div>
            </div>

            {/* Payment Section */}
            {isMember && equb.status === 'active' && (
              <div style={{ marginTop: '2rem', padding: '1.5rem', backgroundColor: hasPaid ? '#f0fdf4' : '#fffbeb', border: `1px solid ${hasPaid ? '#bbf7d0' : '#fde68a'}`, borderRadius: '0.75rem' }}>
                <h3 style={{ fontSize: '1rem', fontWeight: 600, color: hasPaid ? '#166534' : '#92400e', marginBottom: '0.5rem' }}>
                  Round {equb.currentRound} Payment
                </h3>
                {hasPaid ? (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#15803d' }}>
                    <svg width="20" height="20" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>
                    <span>You have successfully paid for this round.</span>
                  </div>
                ) : isPending ? (
                   <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#b45309' }}>
                    <div className={styles.spinner} style={{ width: '1rem', height: '1rem', borderWidth: '2px', borderColor: 'rgba(180, 83, 9, 0.2)', borderTopColor: '#b45309' }}></div>
                    <span>Payment is processing. Click verify if you already paid.</span>
                    <button 
                      onClick={() => window.location.href = `/payment-verify`}
                      style={{ marginLeft: 'auto', padding: '0.375rem 0.75rem', backgroundColor: '#f59e0b', color: 'white', borderRadius: '0.375rem', border: 'none', cursor: 'pointer', fontSize: '0.75rem', fontWeight: 600 }}
                    >
                      Verify
                    </button>
                  </div>
                ) : (
                  <div>
                    <p style={{ color: '#b45309', marginBottom: '1rem', fontSize: '0.875rem' }}>
                      You need to contribute <strong>{equb.paymentAmount.toLocaleString()} ETB</strong> before the next draw.
                    </p>
                    <button 
                      onClick={handlePayment}
                      style={{ width: '100%', padding: '0.75rem', backgroundColor: '#f59e0b', color: 'white', border: 'none', borderRadius: '0.5rem', fontWeight: 600, fontSize: '0.875rem', cursor: 'pointer' }}
                    >
                      Pay with Chapa
                    </button>
                  </div>
                )}
              </div>
            )}

            {isCreator && (
              <div className={styles.shareBox}>
                <div className={styles.shareTitle}>Invite Link (Referral Code: {equb.inviteCode})</div>
                <div className={styles.shareLinkContainer}>
                  <input 
                    type="text" 
                    readOnly 
                    value={`${window.location.origin}/join/${equb.inviteCode}`} 
                    className={styles.shareInput}
                  />
                  <button onClick={handleCopyLink} className={styles.copyBtn}>
                    {copied ? "Copied!" : "Copy Link"}
                  </button>
                </div>
              </div>
            )}

            {isCreator && (
              <UserSearch equbId={equb.id} onUserAdded={fetchEqub} />
            )}
          </div>

          {/* Right Column */}
          <div className={styles.card}>
            <h2 className={styles.cardTitle}>Members ({equb.members.length}{equb.poolSize > 0 ? `/${equb.poolSize}` : ''})</h2>
            <div className={styles.membersList}>
              {equb.members.map(member => (
                <div key={member.id} className={styles.memberRow}>
                  <div>
                    <div className={styles.memberName}>{member.name} {member.id === equb.creatorId && "(Manager)"}</div>
                  </div>
                  <div>
                    {member.isDrawn ? (
                      <span className={styles.winnerBadge}>Won Round {member.drawnRound}</span>
                    ) : (
                      <span className={styles.memberStatus}>Waiting</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
