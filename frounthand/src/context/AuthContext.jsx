import React, { createContext, useState, useContext, useEffect } from 'react';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('aerolaunch_user');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed) {
          if (parsed.username && parsed.username.toLowerCase().includes('pilot')) {
            parsed.username = parsed.username.replace(/pilot/gi, '').trim() || 'Commander';
          }
          if (parsed.email && parsed.email.includes('pilot@')) {
            parsed.email = parsed.email.replace('pilot@', 'commander@');
          }
          if (parsed.rank && parsed.rank.includes('Pilot')) {
            parsed.rank = parsed.rank.replace('Pilot', 'Commander');
          }
          return parsed;
        }
      } catch (e) {
        // ignore parse error
      }
    }
    return {
      id: 'cmd-001',
      username: 'Commander',
      email: 'commander@aerolaunch.com',
      xp: 150,
      rank: 'Flight Commander'
    };
  });

  const login = async (email, password) => {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        throw new Error('offline');
      }
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.msg || 'Authentication failed');
      }
      setUser(data.user);
      localStorage.setItem('aerolaunch_token', data.token);
      localStorage.setItem('aerolaunch_user', JSON.stringify(data.user));
      return { success: true };
    } catch (err) {
      console.warn('Backend auth issue, entering demo fallback:', err.message);
      if (err.message.includes('Failed to fetch') || err.message.includes('offline') || err.message.includes('Load failed')) {
        // Safe developer fallback if backend API is not active
        const rawName = email.includes('@') ? email.split('@')[0] : email;
        const username = rawName.trim() || 'Commander';
        const mockUser = { 
          id: 'mock-cadet', 
          username: username.charAt(0).toUpperCase() + username.slice(1), 
          email: email.includes('@') ? email : `${username.toLowerCase()}@aerolaunch.com`, 
          xp: 150, 
          rank: 'Flight Cadet' 
        };
        setUser(mockUser);
        localStorage.setItem('aerolaunch_user', JSON.stringify(mockUser));
        return { success: true, warning: 'Database offline. Proceeding in Mock Demo mode.' };
      }
      return { success: false, error: err.message };
    }
  };

  const register = async (email, password) => {
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        throw new Error('offline');
      }
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.msg || 'Registration failed');
      }
      setUser(data.user);
      localStorage.setItem('aerolaunch_token', data.token);
      localStorage.setItem('aerolaunch_user', JSON.stringify(data.user));
      return { success: true };
    } catch (err) {
      console.warn('Backend register issue, entering demo fallback:', err.message);
      if (err.message.includes('Failed to fetch') || err.message.includes('offline') || err.message.includes('Load failed')) {
        // Fallback
        const rawName = email.includes('@') ? email.split('@')[0] : email;
        const username = rawName.trim() || 'Cadet';
        const mockUser = { 
          id: 'mock-cadet', 
          username: username.charAt(0).toUpperCase() + username.slice(1), 
          email, 
          xp: 100, 
          rank: 'Flight Cadet' 
        };
        setUser(mockUser);
        localStorage.setItem('aerolaunch_user', JSON.stringify(mockUser));
        return { success: true, warning: 'Database offline. Registered in Mock Demo mode.' };
      }
      return { success: false, error: err.message };
    }
  };

  const updateXP = async (newXP) => {
    if (!user) return;
    try {
      const res = await fetch('/api/auth/update-xp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: user.email, xp: newXP })
      });
      if (res.ok) {
        const data = await res.json();
        const updatedUser = { ...user, xp: data.xp, rank: data.rank };
        setUser(updatedUser);
        localStorage.setItem('aerolaunch_user', JSON.stringify(updatedUser));
      } else {
        // Mock fallback if DB offline
        let rank = 'Flight Cadet';
        if (newXP >= 300) rank = 'Lieutenant Commander';
        else if (newXP >= 200) rank = 'Flight Commander';
        
        const updatedUser = { ...user, xp: newXP, rank };
        setUser(updatedUser);
        localStorage.setItem('aerolaunch_user', JSON.stringify(updatedUser));
      }
    } catch (err) {
      console.warn('Could not sync XP with database, updated locally:', err.message);
      let rank = 'Flight Cadet';
      if (newXP >= 300) rank = 'Lieutenant Commander';
      else if (newXP >= 200) rank = 'Flight Commander';
      
      const updatedUser = { ...user, xp: newXP, rank };
      setUser(updatedUser);
      localStorage.setItem('aerolaunch_user', JSON.stringify(updatedUser));
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('aerolaunch_token');
    localStorage.removeItem('aerolaunch_user');
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout, updateXP }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
