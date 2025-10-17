import React, { useState, useEffect } from 'react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Card } from 'primereact/card';
import { Button } from 'primereact/button';
import { Tag } from 'primereact/tag';
import { Dialog } from 'primereact/dialog';
import { InputText } from 'primereact/inputtext';
import { Dropdown } from 'primereact/dropdown';
import { ConfirmDialog, confirmDialog } from 'primereact/confirmdialog';
import { Toast } from 'primereact/toast';
import { userService } from '../../services/userService';
import { useAuth } from '../../contexts/AuthContext';
import { useRef } from 'react';
import Layout from '../Layout';

const UserList = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showDialog, setShowDialog] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const { user: currentUser } = useAuth();
  const toast = useRef(null);

  const [userForm, setUserForm] = useState({
    username: '',
    password: '',
    role: 'USER'
  });

  const roleOptions = [
    { label: '👤 Utilisateur', value: 'USER' },
    { label: '👑 Administrateur', value: 'ADMIN' }
  ];

  useEffect(() => {
    console.log('🔄 UserList monté - Chargement des utilisateurs');
    loadUsers(true);
  }, []);

  const loadUsers = async (forceRefresh = false) => {
    try {
      setLoading(true);
      const data = await userService.getAllUsers(forceRefresh);
      setUsers(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('❌ Erreur loadUsers:', error);
      setUsers([]);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = () => {
    console.log('🔄 Rafraîchissement manuel des utilisateurs demandé');
    loadUsers(true);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setUserForm(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleRoleChange = (e) => {
    setUserForm(prev => ({
      ...prev,
      role: e.value
    }));
  };

  const resetForm = () => {
    setUserForm({
      username: '',
      password: '',
      role: 'USER'
    });
    setEditingUser(null);
  };

  const handleCreateUser = () => {
    resetForm();
    setShowDialog(true);
  };

  const handleEdit = (user) => {
    console.log('✏️ Modification de l\'utilisateur:', user);
    setEditingUser(user);
    setUserForm({
      username: user.username,
      password: '', // Mot de passe vide pour l'édition
      role: user.role
    });
    setShowDialog(true);
  };

  const handleDelete = (user) => {
    // ✅ Empêcher la suppression de soi-même
    if (user.id === currentUser.id) {
      toast.current.show({
        severity: 'error',
        summary: 'Erreur',
        detail: 'Vous ne pouvez pas supprimer votre propre compte',
        life: 5000
      });
      return;
    }

    confirmDialog({
      message: `Êtes-vous sûr de vouloir supprimer l'utilisateur "${user.username}" ?`,
      header: 'Confirmation de suppression',
      icon: 'pi pi-exclamation-triangle',
      accept: async () => {
        try {
          // Ici vous appelleriez votre API pour supprimer l'utilisateur
          // await userService.deleteUser(user.id);
          
          // Pour l'instant, simulation de suppression
          setUsers(prevUsers => prevUsers.filter(u => u.id !== user.id));
          
          toast.current.show({
            severity: 'success',
            summary: 'Succès',
            detail: 'Utilisateur supprimé avec succès',
            life: 3000
          });
          
        } catch (error) {
          console.error('❌ Erreur suppression:', error);
          toast.current.show({
            severity: 'error',
            summary: 'Erreur',
            detail: 'Erreur lors de la suppression',
            life: 5000
          });
        }
      }
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!userForm.username.trim()) {
      toast.current.show({
        severity: 'error',
        summary: 'Erreur',
        detail: 'Le nom d\'utilisateur est obligatoire',
        life: 5000
      });
      return;
    }

    try {
      if (editingUser) {
        // Modification d'utilisateur existant
        // await userService.updateUser(editingUser.id, userForm);
        
        // Simulation de modification
        setUsers(prevUsers => 
          prevUsers.map(u => 
            u.id === editingUser.id 
              ? { ...u, username: userForm.username, role: userForm.role }
              : u
          )
        );
        
        toast.current.show({
          severity: 'success',
          summary: 'Succès',
          detail: 'Utilisateur modifié avec succès',
          life: 3000
        });
      } else {
        // Création d'un nouvel utilisateur
        // await userService.createUser(userForm);
        
        // Simulation de création
        const newUser = {
          id: Math.max(...users.map(u => u.id), 0) + 1,
          username: userForm.username,
          role: userForm.role
        };
        
        setUsers(prevUsers => [...prevUsers, newUser]);
        
        toast.current.show({
          severity: 'success',
          summary: 'Succès',
          detail: 'Utilisateur créé avec succès',
          life: 3000
        });
      }
      
      setShowDialog(false);
      resetForm();
      
    } catch (error) {
      console.error('❌ Erreur sauvegarde:', error);
      toast.current.show({
        severity: 'error',
        summary: 'Erreur',
        detail: 'Erreur lors de la sauvegarde',
        life: 5000
      });
    }
  };

  // ✅ Vérifier si l'utilisateur courant est admin
  const isAdmin = currentUser?.role === 'ADMIN';

  const roleBodyTemplate = (rowData) => {
    const severity = rowData.role === 'ADMIN' ? 'danger' : 'info';
    return <Tag value={rowData.role} severity={severity} className="text-xs" />;
  };

  const usernameBodyTemplate = (rowData) => {
    return (
      <div className="min-w-0">
        <div className="font-medium text-gray-900 truncate" title={rowData.username}>
          {rowData.username}
          {rowData.id === currentUser?.id && (
            <span className="ml-2 text-xs text-blue-600 font-normal">(Vous)</span>
          )}
        </div>
      </div>
    );
  };

  const actionBodyTemplate = (rowData) => {
    // ✅ Masquer les actions si pas admin ou si c'est son propre compte
    if (!isAdmin) return null;

    return (
      <div className="flex flex-col sm:flex-row gap-1 sm:gap-2">
        <Button
          icon="pi pi-pencil"
          className="p-button-rounded bg-green-500 p-button-success p-button-outlined p-button-sm w-8 h-8 sm:w-auto sm:h-auto"
          onClick={() => handleEdit(rowData)}
          tooltip="Modifier"
          tooltipOptions={{ position: 'top' }}
          disabled={rowData.id === currentUser?.id} // Désactiver l'édition de soi-même
        />
        <Button
          icon="pi pi-trash"
          className="p-button-rounded bg-red-500 p-button-danger p-button-outlined p-button-sm w-8 h-8 sm:w-auto sm:h-auto"
          onClick={() => handleDelete(rowData)}
          tooltip="Supprimer"
          tooltipOptions={{ position: 'top' }}
          disabled={rowData.id === currentUser?.id} // Empêcher la suppression de soi-même
        />
      </div>
    );
  };

  const header = (
    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 sm:gap-0">
      <div className="min-w-0">
        <h2 className="text-xl sm:text-2xl font-bold text-blue-600 truncate">
          Gestion des Utilisateurs
          {!isAdmin && (
            <span className="text-sm font-normal text-gray-600 ml-2">(Consultation seule)</span>
          )}
        </h2>
        <p className="text-gray-600 text-sm sm:text-base mt-1">
          {users.length} utilisateur(s) inscrit(s)
        </p>
      </div>
      <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 w-full sm:w-auto">
        <Button
          label="Rafraîchir"
          icon="pi pi-refresh"
          className="p-button-outlined p-button-secondary w-full sm:w-auto justify-center"
          onClick={handleRefresh}
          loading={loading}
        />
        {/* ✅ Afficher le bouton "Nouvel Utilisateur" seulement pour les admins */}
        {isAdmin && (
          <Button
            label="Nouvel Utilisateur"
            icon="pi pi-plus"
            className="bg-blue-600 text-white hover:bg-blue-700 border-blue-600 w-full sm:w-auto justify-center"
            onClick={handleCreateUser}
          />
        )}
      </div>
    </div>
  );

  return (
    <Layout>
      <div className="space-y-4 sm:space-y-6 p-2 sm:p-0">
        <Toast ref={toast} />
        <ConfirmDialog />

        {/* ✅ Message d'information pour les non-admins */}
        {!isAdmin && (
          <Card className="border-0 bg-yellow-50 shadow-sm">
            <div className="flex items-center space-x-3 p-4">
              <i className="pi pi-info-circle text-yellow-600 text-xl"></i>
              <div>
                <p className="text-sm font-medium text-yellow-800">
                  Mode consultation seulement
                </p>
                <p className="text-xs text-yellow-600">
                  Seuls les administrateurs peuvent modifier les utilisateurs
                </p>
              </div>
            </div>
          </Card>
        )}

        <Card className="border-0 shadow-lg">
          <DataTable
            value={users}
            loading={loading}
            header={header}
            paginator
            rows={10}
            rowsPerPageOptions={[5, 10, 25, 50]}
            emptyMessage="Aucun utilisateur trouvé"
            size="small"
            showGridlines
            stripedRows
            responsiveLayout="stack"
            breakpoint="960px"
            scrollable
            scrollHeight="flex"
            className="text-sm sm:text-base"
          >
            <Column 
              field="id" 
              header="ID" 
              sortable 
              style={{ minWidth: '60px', maxWidth: '80px' }}
              bodyStyle={{ fontSize: '0.875rem' }}
            />
            <Column 
              field="username" 
              header="Nom d'utilisateur" 
              body={usernameBodyTemplate}
              sortable 
              style={{ minWidth: '120px' }}
              bodyStyle={{ fontSize: '0.875rem' }}
            />
            <Column 
              field="role" 
              header="Rôle" 
              body={roleBodyTemplate} 
              style={{ minWidth: '90px', maxWidth: '110px' }}
              bodyStyle={{ fontSize: '0.875rem' }}
              sortable 
            />
            {/* ✅ Colonne Actions seulement pour les admins */}
            {isAdmin && (
              <Column 
                body={actionBodyTemplate}
                style={{ minWidth: '80px', maxWidth: '100px' }}
                bodyStyle={{ fontSize: '0.875rem' }}
                header="Actions"
              />
            )}
          </DataTable>
        </Card>

        {/* ✅ Dialog de création/modification seulement pour les admins */}
        {isAdmin && (
          <Dialog
            header={editingUser ? `Modifier "${editingUser.username}"` : "Nouvel Utilisateur"}
            visible={showDialog}
            style={{ width: '90vw', maxWidth: '500px' }}
            onHide={() => {
              setShowDialog(false);
              resetForm();
            }}
            modal
            className="max-h-[90vh] overflow-auto"
          >
            <form onSubmit={handleSubmit} className="space-y-4 p-1 sm:p-2">
              <div className="space-y-2">
                <label htmlFor="username" className="block text-sm font-medium text-gray-700">
                  Nom d'utilisateur *
                </label>
                <InputText
                  id="username"
                  name="username"
                  value={userForm.username}
                  onChange={handleInputChange}
                  className="w-full p-2 sm:p-3 border text-sm sm:text-base"
                  placeholder="Nom d'utilisateur"
                  required
                  autoFocus
                />
              </div>

              {!editingUser && (
                <div className="space-y-2">
                  <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                    Mot de passe *
                  </label>
                  <InputText
                    id="password"
                    name="password"
                    type="password"
                    value={userForm.password}
                    onChange={handleInputChange}
                    className="w-full p-2 sm:p-3 border text-sm sm:text-base"
                    placeholder="Mot de passe"
                    required
                  />
                </div>
              )}

              <div className="space-y-2">
                <label htmlFor="role" className="block text-sm font-medium text-gray-700">
                  Rôle *
                </label>
                <Dropdown
                  id="role"
                  value={userForm.role}
                  onChange={handleRoleChange}
                  options={roleOptions}
                  optionLabel="label"
                  placeholder="Sélectionnez un rôle"
                  className="w-full border text-sm sm:text-base"
                  required
                />
              </div>

              <div className="flex flex-col sm:flex-row justify-end gap-2 sm:gap-3 pt-4 border-t border-gray-200">
                <Button
                  type="button"
                  label="Annuler"
                  icon="pi pi-times"
                  className="p-button-outlined p-button-secondary w-full sm:w-auto justify-center"
                  onClick={() => {
                    setShowDialog(false);
                    resetForm();
                  }}
                />
                <Button
                  type="submit"
                  label={editingUser ? "Modifier" : "Créer"}
                  icon="pi pi-check"
                  className="bg-blue-600 text-white hover:bg-blue-700 border-blue-600 w-full sm:w-auto justify-center"
                />
              </div>
            </form>
          </Dialog>
        )}
      </div>
    </Layout>
  );
};

export default UserList;