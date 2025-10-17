import React, { useState, useEffect } from 'react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { Dialog } from 'primereact/dialog';
import { Card } from 'primereact/card';
import { ConfirmDialog, confirmDialog } from 'primereact/confirmdialog';
import { Toast } from 'primereact/toast';
import { Dropdown } from 'primereact/dropdown';
import { Calendar } from 'primereact/calendar';
import { loanService } from '../../services/loanService';
import { bookService } from '../../services/bookService';
import { userService } from '../../services/userService';
import { useRef } from 'react';
import Layout from '../Layout';

const LoanList = () => {
  const [loans, setLoans] = useState([]);
  const [books, setBooks] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showDialog, setShowDialog] = useState(false);
  const [editingLoan, setEditingLoan] = useState(null);
  const toast = useRef(null);

  const [loanForm, setLoanForm] = useState({
    dateEmprunt: '',
    dateRetour: '',
    user: null,
    book: null
  });

  useEffect(() => {
    console.log('🔄 LoanList monté - Chargement des données');
    loadData(true);
  }, []);

  const loadData = async (forceRefresh = false) => {
    try {
      setLoading(true);
      console.log('📥 Chargement des données, forceRefresh:', forceRefresh);
      
      const [loansData, booksData, usersData] = await Promise.all([
        loanService.getAllLoans(forceRefresh),
        bookService.getAllBooks(forceRefresh),
        userService.getAllUsers(forceRefresh)
      ]);
      
      console.log('📊 Loans data:', loansData);
      console.log('📚 Books data:', booksData);
      console.log('👥 Users data:', usersData);
      
      setLoans(Array.isArray(loansData) ? loansData : []);
      setBooks(Array.isArray(booksData) ? booksData : []);
      setUsers(Array.isArray(usersData) ? usersData : []);
    } catch (error) {
      console.error('❌ Erreur loadData:', error);
      showError('Erreur lors du chargement des données');
      setLoans([]);
      setBooks([]);
      setUsers([]);
    } finally {
      setLoading(false);
    }
  };

  const showError = (message) => {
    if (toast.current) {
      toast.current.show({
        severity: 'error',
        summary: 'Erreur',
        detail: message,
        life: 5000
      });
    }
  };

  const showSuccess = (message) => {
    if (toast.current) {
      toast.current.show({
        severity: 'success',
        summary: 'Succès',
        detail: message,
        life: 3000
      });
    }
  };

  const handleInputChange = (name, value) => {
    setLoanForm(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const resetForm = () => {
    setLoanForm({
      dateEmprunt: '',
      dateRetour: '',
      user: null,
      book: null
    });
    setEditingLoan(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const loanData = {
        ...loanForm,
        user: { id: loanForm.user.id },
        book: { id: loanForm.book.id }
      };

      let result;
      if (editingLoan) {
        result = await loanService.updateLoan(editingLoan.id, loanData);
        showSuccess('Emprunt modifié avec succès');
        
        setLoans(prevLoans => 
          prevLoans.map(loan => 
            loan.id === editingLoan.id ? result : loan
          )
        );
        
        setTimeout(() => {
          loadData(true);
        }, 100);
        
      } else {
        result = await loanService.createLoan(loanData);
        showSuccess('Emprunt créé avec succès');
        
        setLoans(prevLoans => [...prevLoans, result]);
        
        setTimeout(() => {
          loadData(true);
        }, 100);
      }
      
      setShowDialog(false);
      resetForm();
      
    } catch (error) {
      console.error('❌ Erreur handleSubmit:', error);
      showError('Erreur lors de la sauvegarde: ' + (error.message || 'Erreur inconnue'));
      loadData(true);
    }
  };

  const handleEdit = (loan) => {
    console.log('✏️ Modification de l\'emprunt:', loan);
    setEditingLoan(loan);
    setLoanForm({
      dateEmprunt: loan.dateEmprunt,
      dateRetour: loan.dateRetour,
      user: loan.user,
      book: loan.book
    });
    setShowDialog(true);
  };

  const handleDelete = (loan) => {
    confirmDialog({
      message: `Êtes-vous sûr de vouloir supprimer cet emprunt ?`,
      header: 'Confirmation de suppression',
      icon: 'pi pi-exclamation-triangle',
      accept: async () => {
        try {
          await loanService.deleteLoan(loan.id);
          showSuccess('Emprunt supprimé avec succès');
          
          setLoans(prevLoans => prevLoans.filter(l => l.id !== loan.id));
          
          setTimeout(() => {
            loadData(true);
          }, 100);
          
        } catch (error) {
          console.error('❌ Erreur suppression:', error);
          showError('Erreur lors de la suppression');
          loadData(true);
        }
      }
    });
  };

  const handleRefresh = () => {
    console.log('🔄 Rafraîchissement manuel des emprunts demandé');
    loadData(true);
  };

  const actionBodyTemplate = (rowData) => {
    return (
      <div className="flex flex-col sm:flex-row gap-1 sm:gap-2">
        <Button
          icon="pi pi-pencil"
          className="p-button-rounded p-2 bg-green-500 p-button-success p-button-outlined p-button-sm w-8 h-8 sm:w-auto sm:h-auto"
          onClick={() => handleEdit(rowData)}
      
          tooltipOptions={{ position: 'top' }}
        />
        <Button
          icon="pi pi-trash"
          className="p-button-rounded p-2 bg-red-500 p-button-danger p-button-outlined p-button-sm w-8 h-8 sm:w-auto sm:h-auto"
          onClick={() => handleDelete(rowData)}
          
          tooltipOptions={{ position: 'top' }}
        />
      </div>
    );
  };

  const userBodyTemplate = (rowData) => {
    return (
      <div className="min-w-0">
        <div className="text-gray-600 truncate" title={rowData.user?.username || 'N/A'}>
          {rowData.user?.username || 'N/A'}
        </div>
      </div>
    );
  };

  const bookBodyTemplate = (rowData) => {
    return (
      <div className="min-w-0">
        <div className="font-medium text-gray-900 truncate" title={rowData.book?.titre || 'N/A'}>
          {rowData.book?.titre || 'N/A'}
        </div>
      </div>
    );
  };

  const dateBodyTemplate = (rowData, field) => {
    if (!rowData[field]) return 'N/A';
    try {
      return (
        <div className="min-w-0">
          <div className="text-gray-600 truncate">
            {new Date(rowData[field]).toLocaleDateString('fr-FR')}
          </div>
        </div>
      );
    } catch (error) {
      return 'Date invalide';
    }
  };

  const header = (
    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 sm:gap-0">
      <div className="min-w-0">
        <h2 className="text-xl sm:text-2xl font-bold text-blue-600 truncate">Gestion des Emprunts</h2>
        <p className="text-gray-600 text-sm sm:text-base mt-1">
          {loans.length} emprunt(s) enregistré(s)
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
        <Button
          label="Nouvel Emprunt"
          icon="pi pi-plus"
          className="bg-blue-600 text-white p-3 hover:bg-blue-700 border-blue-600 w-full sm:w-auto justify-center"
          onClick={() => {
            resetForm();
            setShowDialog(true);
          }}
        />
      </div>
    </div>
  );

  return (
    <Layout>
      <div className="space-y-4 sm:space-y-6 p-2 sm:p-0">
        <Toast ref={toast} />
        <ConfirmDialog />

        <Card className="border-0 shadow-lg">
          <DataTable
            value={loans}
            loading={loading}
            header={header}
            paginator
            rows={10}
            rowsPerPageOptions={[5, 10, 25, 50]}
            emptyMessage="Aucun emprunt trouvé. Cliquez sur 'Nouvel Emprunt' pour en ajouter un."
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
              field="book.titre" 
              header="Livre" 
              body={bookBodyTemplate} 
              sortable 
              style={{ minWidth: '120px' }}
              bodyStyle={{ fontSize: '0.875rem' }}
            />
            <Column 
              field="user.username" 
              header="Utilisateur" 
              body={userBodyTemplate} 
              sortable 
              style={{ minWidth: '100px' }}
              bodyStyle={{ fontSize: '0.875rem' }}
            />
            <Column 
              field="dateEmprunt" 
              header="Date d'emprunt" 
              body={(rowData) => dateBodyTemplate(rowData, 'dateEmprunt')}
              sortable
              style={{ minWidth: '110px', maxWidth: '130px' }}
              bodyStyle={{ fontSize: '0.875rem' }}
            />
            <Column 
              field="dateRetour" 
              header="Date de retour" 
              body={(rowData) => dateBodyTemplate(rowData, 'dateRetour')}
              sortable
              style={{ minWidth: '110px', maxWidth: '130px' }}
              bodyStyle={{ fontSize: '0.875rem' }}
            />
            <Column 
              body={actionBodyTemplate}
              style={{ minWidth: '80px', maxWidth: '100px' }}
              bodyStyle={{ fontSize: '0.875rem' }}
              header="Actions"
            />
          </DataTable>
        </Card>

        <Dialog
          header={editingLoan ? "Modifier l'Emprunt" : "Nouvel Emprunt"}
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
              <label htmlFor="user" className="block text-sm font-medium text-gray-700">
                Utilisateur *
              </label>
              <Dropdown
                id="user"
                value={loanForm.user}
                onChange={(e) => handleInputChange('user', e.value)}
                options={users}
                optionLabel="username"
                placeholder="Sélectionnez un utilisateur"
                className="w-full border text-sm sm:text-base"
                required
                filter
                showClear
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="book" className="block text-sm font-medium text-gray-700">
                Livre *
              </label>
              <Dropdown
                id="book"
                value={loanForm.book}
                onChange={(e) => handleInputChange('book', e.value)}
                options={books}
                optionLabel="titre"
                placeholder="Sélectionnez un livre"
                className="w-full border text-sm sm:text-base"
                required
                filter
                showClear
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="dateEmprunt" className="block text-sm font-medium text-gray-700">
                Date d'emprunt *
              </label>
              <Calendar
                id="dateEmprunt"
                value={loanForm.dateEmprunt ? new Date(loanForm.dateEmprunt) : null}
                onChange={(e) => handleInputChange('dateEmprunt', e.value)}
                dateFormat="dd/mm/yy"
                className="w-full text-sm sm:text-base"
                showIcon
                required
                readOnlyInput
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="dateRetour" className="block text-sm font-medium text-gray-700">
                Date de retour prévue
              </label>
              <Calendar
                id="dateRetour"
                value={loanForm.dateRetour ? new Date(loanForm.dateRetour) : null}
                onChange={(e) => handleInputChange('dateRetour', e.value)}
                dateFormat="dd/mm/yy"
                className="w-full text-sm sm:text-base"
                showIcon
                readOnlyInput
              />
            </div>

            <div className="flex flex-col sm:flex-row justify-end gap-2 sm:gap-3 pt-4 border-t border-gray-200">
              <Button
                type="button"
                label="Annuler"
                icon="pi pi-times"
                className="p-button-outlined text-white bg-red-500 p-2 p-button-secondary w-full sm:w-auto justify-center"
                onClick={() => {
                  setShowDialog(false);
                  resetForm();
                }}
              />
              <Button
                type="submit"
                label={editingLoan ? "Modifier" : "Ajouter"}
                icon="pi pi-check"
                className="bg-blue-600 text-white p-3 hover:bg-blue-700 border-blue-600 w-full sm:w-auto justify-center"
              />
            </div>
          </form>
        </Dialog>
      </div>
    </Layout>
  );
};

export default LoanList;