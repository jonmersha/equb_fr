"use client";

import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import styles from "./dashboard.module.css";
import CreateEqubModal from "@/components/CreateEqubModal";
import EditEqubModal from "@/components/EditEqubModal";
import NavigationDrawer from "@/components/dashboard/NavigationDrawer";
import { Equb } from "@/types/equb";
import { Menu } from "lucide-react";

export default function DashboardPage() {
  const { user, loading: authLoading, logout } = useAuth();
  const router = useRouter();

  const [activeTab, setActiveTab] = useState<'myEqubs' | 'explore'>('myEqubs');
  const [equbs, setEqubs] = useState<Equb[]>([]);
  const [loading, setLoading] = useState(true);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [editingEqub, setEditingEqub] = useState<Equb | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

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
        ? `http://192.168.0.100:3002/api/equbs?userId=${user?.uid}`
        : `http://192.168.0.100:3002/api/equbs`;
        
      const res = await fetch(url);
      let data = await res.json();
      
      // Don't show equbs the user already created or joined in the "Explore" tab
      if (activeTab === 'explore' && user) {
        data = data.filter((equb: Equb) => 
          equb.creatorId !== user.uid && 
          !equb.members?.some(m => m.id === user.uid)
        );
      }
      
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

  const handleEqubUpdated = (updatedEqub: Equb) => {
    setEqubs(equbs.map(eq => eq.id === updatedEqub.id ? updatedEqub : eq));
  };

  const handleDeleteEqub = async (equbId: string) => {
    if (!confirm("Are you sure you want to delete this Equb? This action cannot be undone.")) return;
    
    try {
      const res = await fetch(`http://192.168.0.100:3002/api/equbs/${equbId}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setEqubs(equbs.filter(eq => eq.id !== equbId));
      } else {
        const data = await res.json();
        alert(data.error || "Failed to delete Equb");
      }
    } catch (error) {
      console.error("Failed to delete Equb", error);
      alert("An error occurred while deleting the Equb");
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
          <div className={styles.logoContainer} style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <button 
              onClick={() => setIsDrawerOpen(true)}
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#1e293b' }}
            >
              <Menu size={24} />
            </button>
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
                    <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
                      <button 
                        className={styles.viewBtn}
                        style={{ flex: 1 }}
                        onClick={() => router.push(`/dashboard/${equb.id}`)}
                      >
                        View Dashboard
                      </button>
                      {isCreator && equb.status === 'pending' && (
                        <>
                          <button 
                            style={{ padding: '0.5rem 1rem', background: '#f1f5f9', color: '#334155', border: 'none', borderRadius: '0.375rem', cursor: 'pointer', fontWeight: 500 }}
                            onClick={() => setEditingEqub(equb)}
                          >
                            Edit
                          </button>
                          <button 
                            style={{ padding: '0.5rem 1rem', background: '#fee2e2', color: '#b91c1c', border: 'none', borderRadius: '0.375rem', cursor: 'pointer', fontWeight: 500 }}
                            onClick={() => handleDeleteEqub(equb.id)}
                          >
                            Delete
                          </button>
                        </>
                      )}
                    </div>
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

      {/* Edit Modal */}
      <EditEqubModal 
        isOpen={editingEqub !== null}
        onClose={() => setEditingEqub(null)}
        equb={editingEqub}
        onSuccess={handleEqubUpdated}
      />

      {/* Navigation Drawer */}
      <NavigationDrawer 
        isOpen={isDrawerOpen} 
        onClose={() => setIsDrawerOpen(false)} 
      />
    </div>
  );
}
