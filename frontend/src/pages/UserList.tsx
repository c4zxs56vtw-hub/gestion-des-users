import React, { useEffect, useState } from 'react';
import apiService from '../services/api';
import type { User } from '../services/api';

type UserListProps = {
  onEdit?: (user: User) => void;
};

const UserList: React.FC<UserListProps> = ({ onEdit }) => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const response = await apiService.getUsers();
      setUsers(response.data);
    } catch {
      setError('Erreur lors du chargement');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (confirm('Confirmer la suppression?')) {
      try {
        await apiService.deleteUser(id);
        setUsers(users.filter(u => u.id !== id));
      } catch {
        setError('Erreur lors de la suppression');
      }
    }
  };

  if (loading) {
    return (
      <div className="state state--loading" role="status">
        <span className="state__spinner" aria-hidden />
        Chargement…
      </div>
    );
  }
  if (error) {
    return (
      <div className="state state--error" role="alert">
        {error}
      </div>
    );
  }

  return (
    <div className="user-list">
      <h2 className="user-list__title">Liste des utilisateurs</h2>
      {!users.length ? <p className="muted user-list__empty">Aucun utilisateur trouvé.</p> : null}
      <div className="table-scroll">
        <table className="user-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Nom</th>
            <th>Email</th>
            <th>Rôle</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {users.map((user) => (
            <tr key={user.id}>
              <td>{user.id}</td>
              <td>{user.name}</td>
              <td>{user.email}</td>
              <td>{user.role ?? ''}</td>
              <td className="user-table-actions">
                {onEdit ? (
                  <button type="button" onClick={() => onEdit(user)}>
                    Modifier
                  </button>
                ) : null}
                <button className="danger" type="button" onClick={() => handleDelete(user.id)}>
                  Supprimer
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      </div>
    </div>
  );
};
export default UserList;
