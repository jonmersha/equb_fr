"use client";

import { useState } from "react";
import styles from "./search.module.css";

interface User {
  uid: string;
  displayName: string;
  email: string;
  photoUrl: string | null;
}

interface UserSearchProps {
  equbId: string;
  onUserAdded: () => void;
}

export default function UserSearch({ equbId, onUserAdded }: UserSearchProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<User[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [addingId, setAddingId] = useState<string | null>(null);

  const handleSearch = async () => {
    if (query.length < 2) return;
    
    setIsSearching(true);
    try {
      const res = await fetch(`http://192.168.0.100:3002/api/users/search?q=${encodeURIComponent(query)}`);
      const data = await res.json();
      setResults(data);
    } catch (error) {
      console.error("Search failed", error);
    } finally {
      setIsSearching(false);
    }
  };

  const handleAddUser = async (user: User) => {
    setAddingId(user.uid);
    try {
      const res = await fetch(`http://192.168.0.100:3002/api/equbs/${equbId}/join`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user.uid,
          name: user.displayName || user.email?.split('@')[0] || "User",
        })
      });
      
      if (!res.ok) {
        const err = await res.json();
        alert(err.error || "Failed to add user");
      } else {
        alert(`${user.displayName || "User"} added successfully!`);
        onUserAdded();
      }
    } catch (error) {
      console.error("Failed to add user", error);
    } finally {
      setAddingId(null);
    }
  };

  return (
    <div className={styles.container}>
      <h3 className={styles.title}>Add Member to Equb</h3>
      <p className={styles.description}>Search the directory by name or email to directly invite members to this Equb.</p>
      
      <div className={styles.searchWrapper}>
        <input 
          type="text" 
          placeholder="Search by name or email..." 
          className={styles.input}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
        />
        <button className={styles.searchBtn} onClick={handleSearch} disabled={isSearching}>
          {isSearching ? "Searching..." : "Search"}
        </button>
      </div>

      {results.length > 0 && (
        <div className={styles.resultsContainer}>
          {results.map(user => (
            <div key={user.uid} className={styles.resultItem}>
              <div className={styles.userInfo}>
                {user.photoUrl ? (
                  <img src={user.photoUrl} alt="Avatar" className={styles.avatar} style={{ objectFit: 'cover' }} />
                ) : (
                  <div className={styles.avatar}>
                    {(user.displayName || user.email || 'U').charAt(0).toUpperCase()}
                  </div>
                )}
                <div>
                  <div className={styles.name}>{user.displayName || "Unknown User"}</div>
                  <div className={styles.email}>{user.email}</div>
                </div>
              </div>
              <button 
                className={styles.addBtn} 
                onClick={() => handleAddUser(user)}
                disabled={addingId === user.uid}
              >
                {addingId === user.uid ? "Adding..." : "Add to Equb"}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
