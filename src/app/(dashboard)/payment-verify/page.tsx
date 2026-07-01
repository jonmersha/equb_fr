"use client";

import { useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

function PaymentVerifyContent() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  
  const [status, setStatus] = useState<'verifying' | 'success' | 'error'>('verifying');
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.push("/login");
      return;
    }

    verifyPayment();
  }, [user, authLoading]);

  const verifyPayment = async () => {
    // If returning from Chapa, tx_ref might be in URL if we append it, 
    // or we can just read it from localStorage.
    let tx_ref = searchParams.get('tx_ref') || localStorage.getItem('pending_tx_ref');
    const equbId = localStorage.getItem('pending_equb_id');

    if (!tx_ref) {
      setStatus('error');
      setErrorMessage("Transaction reference not found.");
      return;
    }

    try {
      const res = await fetch("http://192.168.0.100:3002/api/equbs/pay/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tx_ref })
      });

      const data = await res.json();
      
      if (res.ok && data.status === "success") {
        setStatus('success');
        // Clear pending items
        localStorage.removeItem('pending_tx_ref');
        localStorage.removeItem('pending_equb_id');
        
        // Redirect back to dashboard after 3 seconds
        setTimeout(() => {
          if (equbId) {
            router.push(`/dashboard/${equbId}`);
          } else {
            router.push('/dashboard');
          }
        }, 3000);
      } else {
        throw new Error(data.error || "Payment verification failed");
      }
    } catch (error: any) {
      setStatus('error');
      setErrorMessage(error.message);
    }
  };

  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", backgroundColor: "#f9fafb" }}>
      <div style={{ backgroundColor: "white", padding: "2rem", borderRadius: "0.75rem", boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)", textAlign: "center", maxWidth: "24rem", width: "100%" }}>
        {status === 'verifying' && (
          <>
            <div style={{ width: "3rem", height: "3rem", border: "4px solid rgba(59, 130, 246, 0.2)", borderTopColor: "#3b82f6", borderRadius: "50%", animation: "spin 1s linear infinite", margin: "0 auto 1.5rem" }}></div>
            <h2 style={{ fontSize: "1.25rem", fontWeight: 700, marginBottom: "0.5rem" }}>Verifying Payment...</h2>
            <p style={{ color: "#6b7280", fontSize: "0.875rem" }}>Please wait while we confirm your transaction with Chapa.</p>
          </>
        )}
        
        {status === 'success' && (
          <>
            <div style={{ width: "3rem", height: "3rem", backgroundColor: "#dcfce7", color: "#16a34a", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 1.5rem" }}>
              <svg width="24" height="24" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
            </div>
            <h2 style={{ fontSize: "1.25rem", fontWeight: 700, marginBottom: "0.5rem", color: "#16a34a" }}>Payment Successful!</h2>
            <p style={{ color: "#6b7280", fontSize: "0.875rem", marginBottom: "1.5rem" }}>Your contribution has been recorded. Redirecting you back...</p>
            <button onClick={() => router.push('/dashboard')} style={{ width: "100%", padding: "0.75rem", backgroundColor: "#f3f4f6", border: "none", borderRadius: "0.5rem", fontWeight: 600, cursor: "pointer" }}>
              Return to Dashboard
            </button>
          </>
        )}
        
        {status === 'error' && (
          <>
             <div style={{ width: "3rem", height: "3rem", backgroundColor: "#fee2e2", color: "#dc2626", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 1.5rem" }}>
              <svg width="24" height="24" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
            </div>
            <h2 style={{ fontSize: "1.25rem", fontWeight: 700, marginBottom: "0.5rem", color: "#dc2626" }}>Verification Failed</h2>
            <p style={{ color: "#6b7280", fontSize: "0.875rem", marginBottom: "1.5rem" }}>{errorMessage}</p>
            <button onClick={() => router.push('/dashboard')} style={{ width: "100%", padding: "0.75rem", backgroundColor: "#f3f4f6", border: "none", borderRadius: "0.5rem", fontWeight: 600, cursor: "pointer" }}>
              Return to Dashboard
            </button>
          </>
        )}

        <style>{`
          @keyframes spin {
            to { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    </div>
  );
}

export default function PaymentVerifyPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <PaymentVerifyContent />
    </Suspense>
  );
}
