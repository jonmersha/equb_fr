"use client";

import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import styles from "./dashboard.module.css";
import CreateEqubModal from "@/components/CreateEqubModal";
import { Equb } from "@/types/equb";

export default function DashboardPage() {
  const { user, loading: authLoading, logout } = useAuth();
  const router = useRouter();

  const [activeTab, setActiveTab] = useState<'myEqubs' | 'explore'>('myEqubs');
  const [equbs, setEqubs] = useState<Equb[]>([]);
  const [loading, setLoading] = useState(true);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login");
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (!user) return;
    fetchEqubs();
  }, [user, activeTab]);

  const fetchEqubs = async () => {
    setLoading(true);
    try {
      // If 'myEqubs', pass userId to fetch user's equbs
      // If 'explore', fetch all public equbs
      const url = activeTab === 'myEqubs' 
        ? `http://localhost:3002/api/equbs?userId=${user?.uid}`
        : `http://localhost:3002/api/equbs`;
        
      const res = await fetch(url);
      const data = await res.json();
      setEqubs(data);
    } catch (error) {
      console.error("Failed to fetch Equbs", error);
    } finally {
      setLoading(false);
    }
  };

  const handleEqubCreated = (newEqub: Equb) => {
    if (activeTab === 'myEqubs') {
      setEqubs([newEqub, ...equbs]);
    } else {
      setActiveTab('myEqubs');
    }
  };

  if (authLoading || !user) {
    return (
      <div className={styles.loaderContainer}>
        <div className={styles.spinner}></div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      {/* Top Navigation Bar */}
      <header className={styles.header}>
        <div className={styles.headerContent}>
          <div className={styles.logoContainer}>
            <div className={styles.logoBox}>E</div>
            <h1 className={styles.logoText}>Equb Digital</h1>
          </div>
          
          <div className={styles.userSection}>
            <div className={styles.userInfo}>
              {user.photoURL ? (
                <img src={user.photoURL} alt="Profile" className={styles.userAvatar} />
              ) : (
                <div className={styles.userAvatar}>
                  {user.displayName?.charAt(0) || user.email?.charAt(0) || "U"}
                </div>
              )}
              <span className={styles.userName}>
                {user.displayName || user.email}
              </span>
            </div>
            <button onClick={logout} className={styles.signOutBtn}>
              Sign out
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className={styles.mainContent}>
        <div className={styles.pageHeader}>
          <h2 className={styles.welcomeTitle}>Welcome, {user.displayName?.split(' ')[0] || 'User'}!</h2>
          <button onClick={() => setIsCreateModalOpen(true)} className={styles.createBtn}>
            <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Create Equb
          </button>
        </div>

        <div className={styles.tabs}>
          <button 
            className={`${styles.tabBtn} ${activeTab === 'myEqubs' ? styles.tabBtnActive : ''}`}
            onClick={() => setActiveTab('myEqubs')}
          >
            My Equbs
          </button>
          <button 
            className={`${styles.tabBtn} ${activeTab === 'explore' ? styles.tabBtnActive : ''}`}
            onClick={() => setActiveTab('explore')}
          >
            Explore Public Equbs
          </button>
        </div>

        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}>
            <div className={styles.spinner}></div>
          </div>
        ) : equbs.length === 0 ? (
          <div className={styles.emptyState}>
            <h3 className={styles.emptyTitle}>No Equbs found</h3>
            <p className={styles.emptyText}>
              {activeTab === 'myEqubs' 
                ? "You haven't joined or created any Equbs yet." 
                : "There are no public Equbs available right now."}
            </p>
          </div>
        ) : (
          <div className={styles.equbGrid}>
            {equbs.map((equb) => {
              const isMember = equb.members?.some(m => m.id === user.uid);
              const isCreator = equb.creatorId === user.uid;

              return (
                <div key={equb.id} className={styles.equbCard}>
                  <div className={styles.equbHeader}>
                    <h3 className={styles.equbTitle}>{equb.name}</h3>
                    <div>
                      <span className={`${styles.badge} ${equb.status === 'active' ? styles.badgeActive : styles.badgePending}`}>
                        {equb.status.charAt(0).toUpperCase() + equb.status.slice(1)}
                      </span>
                      {equb.isPrivate && (
                        <span className={`${styles.badge} ${styles.badgePrivate}`}>Private</span>
                      )}
                    </div>
                  </div>
                  
                  <div className={styles.equbDetails}>
                    <div className={styles.detailRow}>
                      <span className={styles.detailLabel}>Contribution:</span>
                      <span className={styles.detailValue}>{equb.paymentAmount.toLocaleString()} ETB</span>
                    </div>
                    <div className={styles.detailRow}>
                      <span className={styles.detailLabel}>Frequency:</span>
                      <span className={styles.detailValue} style={{ textTransform: 'capitalize' }}>{equb.frequency}</span>
                    </div>
                    <div className={styles.detailRow}>
                      <span className={styles.detailLabel}>Members:</span>
                      <span className={styles.detailValue}>
                        {equb.members?.length || 0} {equb.poolSize > 0 ? `/ ${equb.poolSize}` : ''}
                      </span>
                    </div>
                    <div className={styles.detailRow}>
                      <span className={styles.detailLabel}>Next Draw:</span>
                      <span className={styles.detailValue}>
                        {equb.nextDrawDate ? new Date(equb.nextDrawDate).toLocaleDateString() : 'TBD'}
                      </span>
                    </div>
                  </div>

                  {(isMember || isCreator) ? (
                    <button className={styles.viewBtn}>View Dashboard</button>
                  ) : (
                    <button className={styles.joinBtn}>Join Equb</button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* Create Modal */}
      <CreateEqubModal 
        isOpen={isCreateModalOpen} 
        onClose={() => setIsCreateModalOpen(false)} 
        userId={user.uid}
        onSuccess={handleEqubCreated}
      />
    </div>
  );
}
