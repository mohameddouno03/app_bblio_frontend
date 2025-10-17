import React, { useState, useEffect } from 'react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { Dialog } from 'primereact/dialog';
import { InputText } from 'primereact/inputtext';
import { ConfirmDialog, confirmDialog } from 'primereact/confirmdialog';
import { Card } from 'primereact/card';
import { Toast } from 'primereact/toast';
import { bookService } from '../../services/bookService';
import { useRef } from 'react';
import Layout from '../Layout';

const BookList = () => {
  const [books, setBooks] = useState([]);
  const [filteredBooks, setFilteredBooks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showDialog, setShowDialog] = useState(false);
  const [editingBook, setEditingBook] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const toast = useRef(null);

  const [bookForm, setBookForm] = useState({ 
    titre: '',
    auteur: '',
    disponible: true
  });

  // Charger les livres au montage et gérer la recherche depuis l'URL
  useEffect(() => {
    loadBooks();
    handleUrlSearch();
  }, []);

  // Gérer la recherche depuis l'URL
  const handleUrlSearch = () => {
    const urlParams = new URLSearchParams(window.location.search);
    const searchParam = urlParams.get('search');
    if (searchParam) {
      setSearchTerm(searchParam);
      console.log('🔍 Recherche depuis URL:', searchParam);
    }
  };

  // Filtrer les livres quand le terme de recherche change
  useEffect(() => {
    filterBooks();
  }, [searchTerm, books]);

  const filterBooks = () => {
    if (!searchTerm.trim()) {
      setFilteredBooks(books);
    } else {
      const filtered = books.filter(book => 
        book.titre?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        book.auteur?.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredBooks(filtered);
      console.log(`🔍 ${filtered.length} livre(s) trouvé(s) pour "${searchTerm}"`);
    }
  };

  const loadBooks = async () => {
    try {
      setLoading(true);
      console.log('🔄 Début du chargement des livres...');
      const data = await bookService.getAllBooks();
      console.log('📚 Données reçues du serveur:', data);
      
      if (Array.isArray(data)) {
        setBooks(data);
        console.log(`✅ ${data.length} livres chargés avec succès`);
      } else {
        console.error('❌ Les données reçues ne sont pas un tableau:', data);
        setBooks([]);
      }
    } catch (error) {
      console.error('❌ Erreur critique lors du chargement:', error);
      showError(`Erreur: ${error.message}`);
      setBooks([]);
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

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setBookForm(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const resetForm = () => {
    setBookForm({
      titre: '',
      auteur: '',
      disponible: true
    });
    setEditingBook(null);
    setSubmitting(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (submitting) return;
    
    setSubmitting(true);
    
    try {
      console.log('📤 Envoi des données du livre...');
      
      if (editingBook) {
        await bookService.updateBook(editingBook.id, bookForm);
        showSuccess('Livre modifié avec succès');
      } else {
        await bookService.createBook(bookForm);
        showSuccess('Livre créé avec succès');
      }
      
      setShowDialog(false);
      resetForm();
      
      // Recharger les données après un délai
      console.log('🔄 Rechargement des livres après opération...');
      setTimeout(() => {
        loadBooks();
      }, 500);
      
    } catch (error) {
      console.error('❌ Erreur lors de la sauvegarde:', error);
      showError(error.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (book) => {
    console.log('✏️ Modification du livre:', book);
    setEditingBook(book);
    setBookForm({
      titre: book.titre || '',
      auteur: book.auteur || '',
      disponible: book.disponible !== undefined ? book.disponible : true
    });
    setShowDialog(true);
  };

  const handleDelete = async (book) => {
    confirmDialog({
      message: `Êtes-vous sûr de vouloir supprimer "${book.titre}" ?`,
      header: 'Confirmation de suppression',
      icon: 'pi pi-exclamation-triangle',
      accept: async () => {
        try {
          await bookService.deleteBook(book.id);
          showSuccess('Livre supprimé avec succès');
          
          // Recharger les données
          setTimeout(() => {
            loadBooks();
          }, 500);
          
        } catch (error) {
          console.error('❌ Erreur lors de la suppression:', error);
          showError(error.message);
        }
      },
      reject: () => {
        // L'utilisateur a annulé
      }
    });
  };

  const handleRefresh = () => {
    console.log('🔃 Rafraîchissement manuel demandé');
    setSearchTerm(''); // Réinitialiser la recherche
    loadBooks();
  };

  const handleClearSearch = () => {
    setSearchTerm('');
    // Nettoyer aussi l'URL si nécessaire
    if (window.location.search) {
      window.history.replaceState({}, '', window.location.pathname);
    }
  };

  const actionBodyTemplate = (rowData) => {
    return (
      <div className="flex flex-col sm:flex-row gap-1 sm:gap-2">
        <Button
          icon="pi pi-pencil"
          className="p-button-rounded bg-green-500 p-2 border p-button-success p-button-outlined p-button-sm w-8 h-8 sm:w-auto sm:h-auto"
          onClick={() => handleEdit(rowData)}
          tooltip="Modifier"
          tooltipOptions={{ position: 'top' }}
        />
        <Button
          icon="pi pi-trash"
          className="p-button-rounded bg-red-500 p-2 border p-button-danger p-button-outlined p-button-sm w-8 h-8 sm:w-auto sm:h-auto"
          onClick={() => handleDelete(rowData)}
          tooltip="Supprimer"
          tooltipOptions={{ position: 'top' }}
        />
      </div>
    );
  };

  const disponibiliteBodyTemplate = (rowData) => {
    const isAvailable = rowData.disponible !== undefined ? rowData.disponible : true;
    return (
      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
        isAvailable 
          ? 'bg-green-100 text-green-800' 
          : 'bg-red-100 text-red-800'
      }`}>
        {isAvailable ? 'Disponible' : 'Emprunté'}
      </span>
    );
  };

  const titleBodyTemplate = (rowData) => {
    return (
      <div className="min-w-0">
        <div className="font-medium text-gray-900 truncate" title={rowData.titre}>
          {rowData.titre}
        </div>
      </div>
    );
  };

  const authorBodyTemplate = (rowData) => {
    return (
      <div className="min-w-0">
        <div className="text-gray-600 truncate" title={rowData.auteur}>
          {rowData.auteur}
        </div>
      </div>
    );
  };

  const header = (
    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 sm:gap-0">
      <div className="min-w-0">
        <h2 className="text-xl sm:text-2xl font-bold text-blue-600 truncate">
          Gestion des Livres
          {searchTerm && (
            <span className="text-sm font-normal text-gray-600 ml-2">
              - Recherche: "{searchTerm}"
            </span>
          )}
        </h2>
        <p className="text-gray-600 text-sm sm:text-base mt-1">
          {filteredBooks.length} livre(s) {searchTerm ? 'trouvé(s)' : 'dans la bibliothèque'}
          {searchTerm && (
            <button
              onClick={handleClearSearch}
              className="ml-2 text-blue-600 hover:text-blue-800 text-xs underline"
            >
              Effacer la recherche
            </button>
          )}
        </p>
      </div>
      <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 w-full sm:w-auto">
        <Button
          label="Rafraîchir"
          icon="pi pi-refresh"
          className="p-button-outlined p-button-secondary w-full sm:w-auto justify-center"
          onClick={handleRefresh}
          loading={loading}
          disabled={loading}
        />
        <Button
          label="Nouveau Livre"
          icon="pi pi-plus"
          className="bg-blue-600 text-white p-3 hover:bg-blue-700 border-blue-600 w-full sm:w-auto justify-center"
          onClick={() => {
            resetForm();
            setShowDialog(true);
          }}
          disabled={loading}
        />
      </div>
    </div>
  );

  return (
    <Layout>
      <div className="space-y-4 sm:space-y-6 p-2 sm:p-0">
        <Toast ref={toast} />
        <ConfirmDialog />

        {/* Barre de recherche locale optionnelle */}
        {searchTerm && (
          <Card className="border-0 bg-blue-50 shadow-sm">
            <div className="flex items-center justify-between p-3">
              <div className="flex items-center space-x-2">
                <i className="pi pi-search text-blue-600"></i>
                <span className="text-sm text-blue-800">
                  Recherche active: <strong>"{searchTerm}"</strong> - {filteredBooks.length} résultat(s)
                </span>
              </div>
              <Button
                icon="pi pi-times"
                className="p-button-text p-button-sm text-blue-600"
                onClick={handleClearSearch}
                
              />
            </div>
          </Card>
        )}

        <Card className="shadow-lg border-0">
          <DataTable
            value={filteredBooks}
            loading={loading}
            header={header}
            paginator
            rows={10}
            rowsPerPageOptions={[5, 10, 25, 50]}
            emptyMessage={
              searchTerm 
                ? `Aucun livre trouvé pour "${searchTerm}". Essayez avec d'autres termes.`
                : "Aucun livre trouvé. Cliquez sur 'Nouveau Livre' pour ajouter le premier livre."
            }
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
              field="titre" 
              header="Titre" 
              sortable 
              body={titleBodyTemplate}
              style={{ minWidth: '120px' }}
              bodyStyle={{ fontSize: '0.875rem' }}
              filter
              filterPlaceholder="Titre..."
            />
            <Column 
              field="auteur" 
              header="Auteur" 
              sortable 
              body={authorBodyTemplate}
              style={{ minWidth: '120px' }}
              bodyStyle={{ fontSize: '0.875rem' }}
              filter
              filterPlaceholder="Auteur..."
            />
            <Column 
              field="disponible" 
              header="Disponibilité" 
              body={disponibiliteBodyTemplate}
              style={{ minWidth: '100px', maxWidth: '120px' }}
              bodyStyle={{ fontSize: '0.875rem' }}
              sortable
            />
            <Column 
              body={actionBodyTemplate}
              style={{ minWidth: '80px', maxWidth: '100px' }}
              bodyStyle={{ fontSize: '0.875rem' }}
              header="Actions"
              exportable={false}
            />
          </DataTable>
        </Card>

        <Dialog
          header={editingBook ? `Modifier "${editingBook.titre}"` : "Nouveau Livre"}
          visible={showDialog}
          style={{ width: '90vw', maxWidth: '500px' }}
          onHide={() => {
            if (!submitting) {
              setShowDialog(false);
              resetForm();
            }
          }}
          modal
          closable={!submitting}
          className="max-h-[90vh] overflow-auto"
        >
          <form onSubmit={handleSubmit} className="space-y-4 p-1 sm:p-2">
            <div className="space-y-2">
              <label htmlFor="titre" className="block text-sm font-medium text-gray-700">
                Titre *
              </label>
              <InputText
                id="titre"
                name="titre"
                value={bookForm.titre}
                onChange={handleInputChange}
                className="w-full p-2 sm:p-3 border text-sm sm:text-base"
                placeholder="Titre du livre"
                required
                autoFocus
                disabled={submitting}
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="auteur" className="block text-sm font-medium text-gray-700">
                Auteur *
              </label>
              <InputText
                id="auteur"
                name="auteur"
                value={bookForm.auteur}
                onChange={handleInputChange}
                className="w-full p-2 sm:p-3 border text-sm sm:text-base"
                placeholder="Nom de l'auteur"
                required
                disabled={submitting}
              />
            </div>

            <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
              <input
                type="checkbox"
                id="disponible"
                name="disponible"
                checked={bookForm.disponible}
                onChange={handleInputChange}
                className="h-4 w-4 text-blue-600 rounded focus:ring-blue-500"
                disabled={submitting}
              />
              <label htmlFor="disponible" className="text-sm font-medium text-gray-700">
                Disponible à l'emprunt
              </label>
            </div>

            <div className="flex flex-col sm:flex-row justify-end gap-2 sm:gap-3 pt-4 border-t border-gray-200">
              <Button
                type="button"
                label="Annuler"
                icon="pi pi-times"
                className="p-button-outlined bg-red-500 p-2 text-white p-button-secondary w-full sm:w-auto justify-center"
                onClick={() => {
                  setShowDialog(false);
                  resetForm();
                }}
                disabled={submitting}
              />
              <Button
                type="submit"
                label={editingBook ? "Modifier" : "Ajouter"}
                icon="pi pi-check"
                className="bg-blue-600 hover:bg-blue-700 p-2 text-white border-blue-600 w-full sm:w-auto justify-center"
                loading={submitting}
                disabled={submitting}
              />
            </div>
          </form>
        </Dialog>
      </div>
    </Layout>
  );
};

export default BookList;