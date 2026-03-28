import React, { useState } from 'react';
import './App.css';
import UserList from './pages/UserList';
import UserForm from './pages/UserForm';
import apiService from './services/api';
import type { User } from './services/api';
import axios from 'axios';

const App: React.FC = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(apiService.isAuthenticated());
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [refreshList, setRefreshList] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthLoading(true);
    try {
      await apiService.login(email, password);
      setIsLoggedIn(true);
      setEmail('');
      setPassword('');
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        setAuthError((err.response?.data as { message?: string } | undefined)?.message ?? 'Erreur de login');
      } else {
        setAuthError('Erreur de login');
      }
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    await apiService.logout();
    setIsLoggedIn(false);
  };

  if (!isLoggedIn) {
    return (
      <main className="auth-shell">
        <section className="card card--elevated auth-card">
          <h1 className="auth-card__title">Connexion</h1>
          <p className="muted">Connecte-toi pour gérer les utilisateurs.</p>
          <form onSubmit={handleLogin} className="form-grid">
            <div className="field">
              <label htmlFor="login-email">Email</label>
              <input
                id="login-email"
                type="email"
                placeholder="admin@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="field">
              <label htmlFor="login-password">Mot de passe</label>
              <input
                id="login-password"
                type="password"
                placeholder="Mot de passe"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            {authError ? <p className="form-error">{authError}</p> : null}
            <button type="submit" className="btn-primary" disabled={authLoading}>
              {authLoading ? 'Connexion...' : 'Se connecter'}
            </button>
          </form>
        </section>
      </main>
    );
  }

  return (
    <main className="app-shell">
      <header className="app-header">
        <div className="app-header__brand">
          <h1 className="app-shell__title">Gestion des Utilisateurs</h1>
          <p className="muted app-header__tagline">Créer, consulter et supprimer les comptes.</p>
        </div>
        <button type="button" className="btn-logout" onClick={handleLogout}>
          Déconnexion
        </button>
      </header>

      <section className="app-layout" aria-label="Formulaire et liste">
        <div className="card card--elevated card--form">
          <UserForm
            onSuccess={() => {
              setRefreshList((v) => !v);
              setEditingUser(null);
            }}
            userToEdit={editingUser}
            onCancelEdit={() => setEditingUser(null)}
          />
        </div>
        <div className="card card--elevated card--list">
          <UserList key={refreshList.toString()} onEdit={(u) => setEditingUser(u)} />
        </div>
      </section>
    </main>
  );
};

export default App;
