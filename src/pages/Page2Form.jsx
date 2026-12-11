import { useEffect, useState } from 'react';
import {
  listProductsApi,
  createProductApi,
  updateProductApi,
  deleteProductApi,
} from '../services/productService.js';
import {
  listCategoriesApi,
  createCategoryApi,
  deleteCategoryApi,
} from '../services/categoryService.js';
import Spinner from '../components/Spinner.jsx';

const UPLOADS_URL = import.meta.env.VITE_UPLOADS_URL || 'http://localhost:5000';

const emptyForm = {
  id: null,
  categorie_id: '',
  reference: '',
  nom: '',
  description: '',
  prix: '',
  stock: '',
  en_vedette: false,
  actif: true,
};

export default function Page2Form() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [imageFile, setImageFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [newCategory, setNewCategory] = useState('');

  const loadAll = async () => {
    setLoading(true);
    try {
      const [prodRes, catRes] = await Promise.all([
        listProductsApi({ includeInactive: true }),
        listCategoriesApi(),
      ]);
      setProducts(prodRes.data.data);
      setCategories(catRes.data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur de chargement.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const onChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({ ...form, [name]: type === 'checkbox' ? checked : value });
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    if (!form.categorie_id || !form.reference || !form.nom || form.prix === '') {
      setError('Catégorie, référence, nom et prix sont obligatoires.');
      return;
    }
    const fd = new FormData();
    fd.append('categorie_id', form.categorie_id);
    fd.append('reference', form.reference);
    fd.append('nom', form.nom);
    fd.append('description', form.description);
    fd.append('prix', form.prix);
    fd.append('stock', form.stock || 0);
    fd.append('en_vedette', form.en_vedette);
    fd.append('actif', form.actif);
    if (imageFile) fd.append('image', imageFile);

    try {
      if (form.id) {
        await updateProductApi(form.id, fd);
        setSuccess('Produit mis à jour.');
      } else {
        await createProductApi(fd);
        setSuccess('Produit créé.');
      }
      setForm(emptyForm);
      setImageFile(null);
      await loadAll();
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors de l’enregistrement.');
    }
  };

  const onEdit = (p) => {
    setForm({
      id: p.id,
      categorie_id: p.categorie_id,
      reference: p.reference,
      nom: p.nom,
      description: p.description || '',
      prix: p.prix,
      stock: p.stock,
      en_vedette: !!p.en_vedette,
      actif: !!p.actif,
    });
    setImageFile(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const onDelete = async (id) => {
    if (!confirm('Archiver ce produit ?')) return;
    try {
      await deleteProductApi(id);
      setSuccess('Produit archivé.');
      await loadAll();
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur suppression.');
    }
  };

  const onAddCategory = async (e) => {
    e.preventDefault();
    if (!newCategory.trim()) return;
    try {
      await createCategoryApi({ nom: newCategory.trim() });
      setNewCategory('');
      await loadAll();
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur catégorie.');
    }
  };

  const onDeleteCategory = async (id) => {
    if (!confirm('Supprimer cette catégorie ?')) return;
    try {
      await deleteCategoryApi(id);
      await loadAll();
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur suppression catégorie.');
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="text-2xl font-bold text-slate-900">Gestion des produits</h1>
      <p className="text-sm text-slate-500">
        Ajoutez, modifiez et archivez les produits. Gérez aussi les catégories.
      </p>

      {error && (
        <div className="mt-4 rounded-md bg-red-50 text-red-700 px-3 py-2 text-sm">
          {error}
        </div>
      )}
      {success && (
        <div className="mt-4 rounded-md bg-green-50 text-green-700 px-3 py-2 text-sm">
          {success}
        </div>
      )}

      <div className="mt-6 grid lg:grid-cols-3 gap-6">
        <form
          onSubmit={onSubmit}
          className="bg-white rounded-xl shadow-sm p-5 space-y-3 lg:col-span-2"
        >
          <h2 className="font-semibold text-slate-900">
            {form.id ? `Modifier le produit #${form.id}` : 'Nouveau produit'}
          </h2>

          <div className="grid md:grid-cols-2 gap-3">
            <div>
              <label className="text-sm font-medium">Catégorie</label>
              <select
                name="categorie_id"
                value={form.categorie_id}
                onChange={onChange}
                className="w-full rounded-md border border-slate-300 px-3 py-2"
              >
                <option value="">-- Choisir --</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nom}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-sm font-medium">Référence</label>
              <input
                name="reference"
                value={form.reference}
                onChange={onChange}
                className="w-full rounded-md border border-slate-300 px-3 py-2"
                placeholder="REF-001"
              />
            </div>
            <div>
              <label className="text-sm font-medium">Nom</label>
              <input
                name="nom"
                value={form.nom}
                onChange={onChange}
                className="w-full rounded-md border border-slate-300 px-3 py-2"
              />
            </div>
            <div>
              <label className="text-sm font-medium">Prix (€)</label>
              <input
                name="prix"
                type="number"
                step="0.01"
                min="0"
                value={form.prix}
                onChange={onChange}
                className="w-full rounded-md border border-slate-300 px-3 py-2"
              />
            </div>
            <div>
              <label className="text-sm font-medium">Stock</label>
              <input
                name="stock"
                type="number"
                min="0"
                value={form.stock}
                onChange={onChange}
                className="w-full rounded-md border border-slate-300 px-3 py-2"
              />
            </div>
            <div>
              <label className="text-sm font-medium">Image</label>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={(e) => setImageFile(e.target.files[0])}
                className="w-full text-sm"
              />
            </div>
          </div>

          <div>
            <label className="text-sm font-medium">Description</label>
            <textarea
              name="description"
              value={form.description}
              onChange={onChange}
              rows={3}
              className="w-full rounded-md border border-slate-300 px-3 py-2"
            />
          </div>

          <div className="flex flex-wrap gap-4">
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                name="en_vedette"
                checked={form.en_vedette}
                onChange={onChange}
              />
              Mettre en vedette
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                name="actif"
                checked={form.actif}
                onChange={onChange}
              />
              Actif
            </label>
          </div>

          <div className="flex gap-2">
            <button
              type="submit"
              className="rounded-md bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700"
            >
              {form.id ? 'Enregistrer les modifications' : 'Créer le produit'}
            </button>
            {form.id && (
              <button
                type="button"
                onClick={() => {
                  setForm(emptyForm);
                  setImageFile(null);
                }}
                className="rounded-md bg-slate-200 px-4 py-2 text-sm font-medium"
              >
                Annuler
              </button>
            )}
          </div>
        </form>

        <div className="bg-white rounded-xl shadow-sm p-5">
          <h2 className="font-semibold text-slate-900">Catégories</h2>
          <form onSubmit={onAddCategory} className="mt-3 flex gap-2">
            <input
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              placeholder="Nouvelle catégorie"
              className="flex-1 rounded-md border border-slate-300 px-3 py-2 text-sm"
            />
            <button className="rounded-md bg-brand-600 px-3 py-2 text-sm text-white">
              +
            </button>
          </form>
          <ul className="mt-3 divide-y">
            {categories.map((c) => (
              <li key={c.id} className="py-2 flex items-center justify-between text-sm">
                <span>{c.nom}</span>
                <button
                  onClick={() => onDeleteCategory(c.id)}
                  className="text-red-600 hover:underline"
                >
                  Supprimer
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mt-8 bg-white rounded-xl shadow-sm overflow-hidden">
        <div className="p-4 border-b">
          <h2 className="font-semibold text-slate-900">Produits ({products.length})</h2>
        </div>
        {loading ? (
          <Spinner />
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="bg-slate-100 text-slate-600">
                <tr>
                  <th className="text-left px-4 py-2">Image</th>
                  <th className="text-left px-4 py-2">Réf.</th>
                  <th className="text-left px-4 py-2">Nom</th>
                  <th className="text-left px-4 py-2">Catégorie</th>
                  <th className="text-right px-4 py-2">Prix</th>
                  <th className="text-right px-4 py-2">Stock</th>
                  <th className="text-center px-4 py-2">Statut</th>
                  <th className="text-right px-4 py-2">Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p.id} className="border-t">
                    <td className="px-4 py-2">
                      {p.image_url ? (
                        <img
                          src={`${UPLOADS_URL}${p.image_url}`}
                          alt={p.nom}
                          className="h-10 w-10 rounded object-cover"
                        />
                      ) : (
                        <div className="h-10 w-10 rounded bg-slate-200" />
                      )}
                    </td>
                    <td className="px-4 py-2">{p.reference}</td>
                    <td className="px-4 py-2 font-medium">{p.nom}</td>
                    <td className="px-4 py-2">{p.categorie_nom}</td>
                    <td className="px-4 py-2 text-right">
                      {Number(p.prix).toFixed(2)} €
                    </td>
                    <td className="px-4 py-2 text-right">{p.stock}</td>
                    <td className="px-4 py-2 text-center">
                      <span
                        className={`text-xs px-2 py-1 rounded-full ${
                          p.actif
                            ? 'bg-green-100 text-green-700'
                            : 'bg-slate-200 text-slate-600'
                        }`}
                      >
                        {p.actif ? 'Actif' : 'Archivé'}
                      </span>
                    </td>
                    <td className="px-4 py-2 text-right space-x-2">
                      <button
                        onClick={() => onEdit(p)}
                        className="text-brand-600 hover:underline"
                      >
                        Modifier
                      </button>
                      <button
                        onClick={() => onDelete(p.id)}
                        className="text-red-600 hover:underline"
                      >
                        Archiver
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}