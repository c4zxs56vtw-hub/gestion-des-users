import React, { useState, useEffect } from 'react';
import axios from 'axios';
import apiService from '../services/api';
import type { User } from '../services/api';

type Role = 'user' | 'admin';
type ValidationErrors = Record<string, string[]>;

function normalizeRole(role: User['role']): Role {
  return role === 'admin' ? 'admin' : 'user';
}

export interface UserFormProps {
  onSuccess: () => void;
  userToEdit?: User | null;
  onCancelEdit?: () => void;
}

const UserForm: React.FC<UserFormProps> = ({ onSuccess, userToEdit, onCancelEdit }) => {
  const isEdit = Boolean(userToEdit);

  const [formData, setFormData] = useState<{
    name: string;
    email: string;
    password: string;
    role: Role;
  }>({
    name: '',
    email: '',
    password: '',
    role: 'user',
  });
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (userToEdit) {
      setFormData({
        name: userToEdit.name,
        email: userToEdit.email,
        password: '',
        role: normalizeRole(userToEdit.role),
      });
      setErrors({});
    } else {
      setFormData({ name: '', email: '', password: '', role: 'user' });
      setErrors({});
    }
  }, [userToEdit]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === 'role' ? (value as Role) : value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (userToEdit) {
        const payload: Partial<{
          name: string;
          email: string;
          password: string;
          role: 'admin' | 'user';
        }> = {
          name: formData.name,
          email: formData.email,
          role: formData.role,
        };
        if (formData.password.trim()) {
          payload.password = formData.password;
        }
        await apiService.updateUser(userToEdit.id, payload);
      } else {
        await apiService.createUser(formData);
        setFormData({ name: '', email: '', password: '', role: 'user' });
      }
      setErrors({});
      onSuccess();
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        const ve = (err.response?.data as { errors?: ValidationErrors } | undefined)?.errors;
        setErrors(ve ?? { form: ['Erreur'] });
      } else {
        setErrors({ form: ['Erreur'] });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="user-form">
      <h2 className="user-form__title">
        {isEdit ? "Modifier l'utilisateur" : 'Créer un utilisateur'}
      </h2>
      <form onSubmit={handleSubmit} className="form-grid">
        <div className="field">
          <label htmlFor="user-name">Nom</label>
          <input
            type="text"
            id="user-name"
            name="name"
            value={formData.name}
            onChange={handleChange}
            required
            autoComplete="name"
            aria-describedby={errors.name?.[0] ? 'user-name-error' : undefined}
          />
          {errors.name?.[0] && (
            <span id="user-name-error" className="field-error">
              {errors.name[0]}
            </span>
          )}
        </div>

        <div className="field">
          <label htmlFor="user-email">Email</label>
          <input
            type="email"
            id="user-email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            required
            autoComplete="email"
            aria-describedby={errors.email?.[0] ? 'user-email-error' : undefined}
          />
          {errors.email?.[0] && (
            <span id="user-email-error" className="field-error">
              {errors.email[0]}
            </span>
          )}
        </div>

        <div className="field">
          <label htmlFor="user-password">Mot de passe</label>
          <input
            type="password"
            id="user-password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            required={!isEdit}
            minLength={formData.password ? 8 : undefined}
            autoComplete="new-password"
            placeholder={isEdit ? 'Laisser vide pour ne pas changer' : undefined}
            aria-describedby={errors.password?.[0] ? 'user-password-error' : undefined}
          />
          {errors.password?.[0] && (
            <span id="user-password-error" className="field-error">
              {errors.password[0]}
            </span>
          )}
        </div>

        <div className="field">
          <label htmlFor="user-role">Rôle</label>
          <select
            id="user-role"
            name="role"
            value={formData.role}
            onChange={handleChange}
            aria-describedby={errors.role?.[0] ? 'user-role-error' : undefined}
          >
            <option value="user">User</option>
            <option value="admin">Admin</option>
          </select>
          {errors.role?.[0] && (
            <span id="user-role-error" className="field-error">
              {errors.role[0]}
            </span>
          )}
        </div>

        {errors.form?.[0] && (
          <div className="form-error-block">
            <span className="field-error">{errors.form[0]}</span>
          </div>
        )}

        <div className="form-actions">
          <button type="submit" disabled={loading}>
            {loading
              ? isEdit
                ? 'Mise à jour...'
                : 'Création...'
              : isEdit
                ? 'Mettre à jour'
                : 'Créer'}
          </button>
          {isEdit && onCancelEdit ? (
            <button type="button" className="btn-muted" onClick={onCancelEdit}>
              Annuler
            </button>
          ) : null}
        </div>
      </form>
    </div>
  );
};

export default UserForm;
