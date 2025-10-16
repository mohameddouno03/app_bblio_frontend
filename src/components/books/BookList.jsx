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
  const [loading, setLoading] = useState(true);
  const [showDialog, setShowDialog] = useState(false);
  const [editingBook, setEditingBook] = useState(null);
  const toast = useRef(null);

  const [bookForm, setBookForm] = useState({
    titre: '',
    auteur: '',
    disponible: true
  });

  // Charger les livres au montage du composant
  useEffect(() => {
    console.log('🔄 BookList monté - Chargement des livres');
    loadBooks(true); // Force refresh à l'initialisation
  }, []);

  const loadBooks = async (forceRefresh = false) => {
    try {
      setLoading(true);
      console.log('📥 Chargement des livres, forceRefresh:', forceRefresh);
      
      const data = await bookService.getAllBooks(forceRefresh);
      console.log('📚 Données reçues:', data);
      
      setBooks(Array.isArray(data) ? data : []);
      
    } catch (error) {
      console.error('❌ Erreur loadBooks:', error);
      showError('Erreur lors du chargement des livres');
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
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      let result;
      
      if (editingBook) {
        // Modification
        result = await bookService.updateBook(editingBook.id, bookForm);
        showSuccess('Livre modifié avec succès');
        
        // Option 1: Mettre à jour localement ET recharger depuis l'API
        setBooks(prevBooks => 
          prevBooks.map(book => 
            book.id === editingBook.id ? result : book
          )
        );
        
        // Recharger depuis l'API après un délai pour s'assurer des données fraîches
        setTimeout(() => {
          loadBooks(true);
        }, 100);
        
      } else {
        // Création
        result = await bookService.createBook(bookForm);
        showSuccess('Livre créé avec succès');
        
        // Option 1: Ajouter localement ET recharger depuis l'API
        setBooks(prevBooks => [...prevBooks, result]);
        
        // Recharger depuis l'API après un délai
        setTimeout(() => {
          loadBooks(true);
        }, 100);
      }
      
      setShowDialog(false);
      resetForm();
      
    } catch (error) {
      console.error('❌ Erreur handleSubmit:', error);
      showError('Erreur lors de la sauvegarde: ' + (error.message || 'Erreur inconnue'));
      // Forcer le rechargement en cas d'erreur
      loadBooks(true);
    }
  };

  const handleEdit = (book) => {
    console.log('✏️ Modification du livre:', book);
    setEditingBook(book);
    setBookForm({
      titre: book.titre,
      auteur: book.auteur,
      disponible: book.disponible
    });
    setShowDialog(true);
  };

  const handleDelete = (book) => {
    confirmDialog({
      message: `Êtes-vous sûr de vouloir supprimer "${book.titre}" ?`,
      header: 'Confirmation de suppression',
      icon: 'pi pi-exclamation-triangle',
      accept: async () => {
        try {
          await bookService.deleteBook(book.id);
          showSuccess('Livre supprimé avec succès');
          
          // Mettre à jour localement ET recharger
          setBooks(prevBooks => prevBooks.filter(b => b.id !== book.id));
          
          // Recharger depuis l'API après un délai
          setTimeout(() => {
            loadBooks(true);
          }, 100);
          
        } catch (error) {
          console.error('❌ Erreur suppression:', error);
          showError('Erreur lors de la suppression');
          loadBooks(true); // Recharger en cas d'erreur
        }
      }
    });
  };

  // Ajouter un bouton de rafraîchissement manuel
  const handleRefresh = () => {
    console.log('🔄 Rafraîchissement manuel demandé');
    loadBooks(true);
  };

  const actionBodyTemplate = (rowData) => {
    return (
      <div className="flex space-x-2">
        <Button
          icon="pi pi-pencil"
          className="p-button-rounded p-button-success p-button-outlined p-button-sm"
          onClick={() => handleEdit(rowData)}
          tooltip="Modifier"
          tooltipOptions={{ position: 'top' }}
        />
        <Button
          icon="pi pi-trash"
          className="p-button-rounded p-button-danger p-button-outlined p-button-sm"
          onClick={() => handleDelete(rowData)}
          tooltip="Supprimer"
          tooltipOptions={{ position: 'top' }}
        />
      </div>
    );
  };

  const disponibiliteBodyTemplate = (rowData) => {
    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
        rowData.disponible 
          ? 'bg-green-100 text-green-800' 
          : 'bg-red-100 text-red-800'
      }`}>
        {rowData.disponible ? 'Disponible' : 'Emprunté'}
      </span>
    );
  };

  const header = (
    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-3 sm:space-y-0">
      <div>
        <h2 className="text-2xl font-bold text-gray-800">Gestion des Livres</h2>
        <p className="text-gray-600 mt-1">
          {books.length} livre(s) dans la bibliothèque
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
        <Button
          label="Nouveau Livre"
          icon="pi pi-plus"
          className="bg-blue-600 hover:bg-blue-700 border-blue-600"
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
      <div className="space-y-6">
        <Toast ref={toast} />
        <ConfirmDialog />

        <Card>
          <DataTable
            value={books}
            loading={loading}
            header={header}
            paginator
            rows={10}
            rowsPerPageOptions={[5, 10, 25, 50]}
            className="p-datatable-sm"
            emptyMessage="Aucun livre trouvé. Cliquez sur 'Nouveau Livre' pour en ajouter un."
            removableSort
          >
            <Column 
              field="id" 
              header="ID" 
              sortable 
              style={{ minWidth: '80px' }} 
            />
            <Column 
              field="titre" 
              header="Titre" 
              sortable 
              style={{ minWidth: '200px' }} 
            />
            <Column 
              field="auteur" 
              header="Auteur" 
              sortable 
              style={{ minWidth: '200px' }} 
            />
            <Column 
              field="disponible" 
              header="Disponibilité" 
              body={disponibiliteBodyTemplate}
              style={{ minWidth: '120px' }}
              sortable
            />
            <Column 
              body={actionBodyTemplate}
              style={{ width: '120px', textAlign: 'center' }}
              header="Actions"
            />
          </DataTable>
        </Card>

        <Dialog
          header={editingBook ? "Modifier le Livre" : "Nouveau Livre"}
          visible={showDialog}
          style={{ width: '500px' }}
          onHide={() => {
            setShowDialog(false);
            resetForm();
          }}
          modal
        >
          <form onSubmit={handleSubmit} className="space-y-4 p-2">
            <div className="space-y-2">
              <label htmlFor="titre" className="block text-sm font-medium text-gray-700">
                Titre *
              </label>
              <InputText
                id="titre"
                name="titre"
                value={bookForm.titre}
                onChange={handleInputChange}
                className="w-full p-3"
                placeholder="Titre du livre"
                required
                autoFocus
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
                className="w-full p-3"
                placeholder="Nom de l'auteur"
                required
              />
            </div>

            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="disponible"
                name="disponible"
                checked={bookForm.disponible}
                onChange={handleInputChange}
                className="h-4 w-4 text-blue-600 rounded focus:ring-blue-500"
              />
              <label htmlFor="disponible" className="text-sm font-medium text-gray-700">
                Disponible à l'emprunt
              </label>
            </div>

            <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
              <Button
                type="button"
                label="Annuler"
                icon="pi pi-times"
                className="p-button-outlined p-button-secondary"
                onClick={() => {
                  setShowDialog(false);
                  resetForm();
                }}
              />
              <Button
                type="submit"
                label={editingBook ? "Modifier" : "Créer"}
                icon="pi pi-check"
                className="bg-blue-600 hover:bg-blue-700 border-blue-600"
              />
            </div>
          </form>
        </Dialog>
      </div>
    </Layout>
  );
};

export default BookList;