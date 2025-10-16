import React, { useState, useEffect } from 'react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Card } from 'primereact/card';
import { Button } from 'primereact/button';
import { Tag } from 'primereact/tag';
import { userService } from '../../services/userService';
import Layout from '../Layout';

const UserList = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    console.log('🔄 UserList monté - Chargement des utilisateurs');
    loadUsers(true);
  }, []);

  const loadUsers = async (forceRefresh = false) => {
    try {
      setLoading(true);
      console.log('📥 Chargement des utilisateurs, forceRefresh:', forceRefresh);
      
      const data = await userService.getAllUsers(forceRefresh);
      console.log('👥 Données utilisateurs reçues:', data);
      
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

  const roleBodyTemplate = (rowData) => {
    const severity = rowData.role === 'ADMIN' ? 'danger' : 'info';
    return <Tag value={rowData.role} severity={severity} />;
  };

  const header = (
    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-3 sm:space-y-0">
      <div>
        <h2 className="text-2xl font-bold text-gray-800">Gestion des Utilisateurs</h2>
        <p className="text-gray-600 mt-1">
          {users.length} utilisateur(s) inscrit(s)
        </p>
      </div>
      <div className="flex space-x-3">
        <Button
          label="Rafraîchir"
          icon="pi pi-refresh"
          className="p-button-outlined p-button-secondary"
          onClick={handleRefresh}
          tooltip="Recharger depuis le serveur"
          loading={loading}
        />
      </div>
    </div>
  );

  return (
    <Layout>
      <div className="space-y-6">
        <Card>
          <DataTable
            value={users}
            loading={loading}
            header={header}
            paginator
            rows={10}
            rowsPerPageOptions={[5, 10, 25, 50]}
            className="p-datatable-sm"
            emptyMessage="Aucun utilisateur trouvé"
            removableSort
          >
            <Column field="id" header="ID" sortable style={{ minWidth: '80px' }} />
            <Column field="username" header="Nom d'utilisateur" sortable style={{ minWidth: '200px' }} />
            <Column field="role" header="Rôle" body={roleBodyTemplate} style={{ minWidth: '120px' }} sortable />
          </DataTable>
        </Card>
      </div>
    </Layout>
  );
};

export default UserList;