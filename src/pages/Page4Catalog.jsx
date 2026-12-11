import { useEffect, useMemo, useState } from 'react';
import { listProductsApi } from '../services/productService.js';
import { listCategoriesApi } from '../services/categoryService.js';
import { createOrderApi, myOrdersApi } from '../services/orderService.js';
import ProductCard from '../components/ProductCard.jsx';
import Spinner from '../components/Spinner.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function Page4Catalog() {
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [q, setQ] = useState('');
  const [categorieId, setCategorieId] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [cart, setCart] = useState([]);
  const [adresse, setAdresse] = useState(user?.adresse || '');
  const [modePaiement, setModePaiement] = useState('CARTE');
  const [orderMsg, setOrderMsg] = useState('');
  const [orders, setOrders] = useState([]);

  const loadProducts = async () => {
    setLoading(true);
    try {
      const res = await listProductsApi({
        q: q || undefined,
        categorie_id: categorieId || undefined,
      });
      setProducts(res.data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur chargement produits.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    listCategoriesApi({ onlyActive: true })
      .then((r) => setCategories(r.data.data))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const t = setTimeout(loadProducts, 300);
    return () => clearTimeout(t);
  }, [q, categorieId]);

  useEffect(() => {
    if (user) {
      myOrdersApi()
        .then((r) => setOrders(r.data.data))
        .catch(() => {});
    }
  }, [user, orderMsg]);

  const addToCart = (product) => {
    setCart((prev) => {
      const found = prev.find((i) => i.produit_id === product.id);
      if (found) {
        return prev.map((i) =>
          i.produit_id === product.id
            ? { ...i, quantite: Math.min(i.quantite + 1, product.stock) }
            : i
        );
      }
      return [
        ...prev,
        {
          produit_id: product.id,
          nom: product.nom,
          prix: Number(product.prix),
          stock: product.stock,
          quantite: 1,
        },
      ];
    });
  };

  const updateQty = (id, qty) => {
    setCart((prev) =>
      prev
        .map((i) => (i.produit_id === id ? { ...i, quantite: Number(qty) } : i))
        .filter((i) => i.quantite > 0)
    );
  };

  const total = useMemo(
    () => cart.reduce((s, i) => s + i.prix * i.quantite, 0),
    [cart]
  );

  const checkout = async () => {
    setError('');
    setOrderMsg('');
    if (!user) {
      setError('Connectez-vous pour commander.');
      return;
    }
    if (cart.length === 0) {
      setError('Votre panier est vide.');
      return;
    }
    if (!adresse.trim()) {
      setError('Adresse de livraison obligatoire.');
      return;
    }
    try {
      await createOrderApi({
        adresse_livraison: adresse,
        mode_paiement: modePaiement,
        items: cart.map((i) => ({ produit_id: i.produit_id, quantite: i.quantite })),
      });
      setCart([]);
      setOrderMsg('Commande confirmée et payée avec succès.');
      await loadProducts();
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors de la commande.');
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="text-2xl font-bold text-slate-900">Catalogue</h1>
      <p className="text-sm text-slate-500">
        Recherchez, filtrez et ajoutez des produits à votre panier.
      </p>

      <div className="mt-6 grid md:grid-cols-3 gap-3">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Rechercher un produit..."
          className="rounded-md border border-slate-300 px-3 py-2 md:col-span-2"
        />
        <select
          value={categorieId}
          onChange={(e) => setCategorieId(e.target.value)}
          className="rounded-md border border-slate-300 px-3 py-2"
        >
          <option value="">Toutes les catégories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.nom}
            </option>
          ))}
        </select>
      </div>

      {error && (
        <div className="mt-4 rounded-md bg-red-50 text-red-700 px-3 py-2 text-sm">
          {error}
        </div>
      )}
      {orderMsg && (
        <div className="mt-4 rounded-md bg-green-50 text-green-700 px-3 py-2 text-sm">
          {orderMsg}
        </div>
      )}

      <div className="mt-6 grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          {loading ? (
            <Spinner />
          ) : products.length === 0 ? (
            <p className="text-slate-500">Aucun produit trouvé.</p>
          ) : (
            <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
              {products.map((p) => (
                <ProductCard key={p.id} product={p} onAdd={addToCart} />
              ))}
            </div>
          )}
        </div>

        <aside className="bg-white rounded-xl shadow-sm p-5 h-fit sticky top-20">
          <h2 className="font-semibold text-slate-900">Panier</h2>
          {cart.length === 0 ? (
            <p className="text-sm text-slate-500 mt-2">Panier vide.</p>
          ) : (
            <ul className="mt-3 space-y-3">
              {cart.map((i) => (
                <li key={i.produit_id} className="flex items-center gap-2 text-sm">
                  <span className="flex-1">{i.nom}</span>
                  <input
                    type="number"
                    min="1"
                    max={i.stock}
                    value={i.quantite}
                    onChange={(e) => updateQty(i.produit_id, e.target.value)}
                    className="w-16 rounded border border-slate-300 px-2 py-1"
                  />
                  <span className="w-16 text-right">
                    {(i.prix * i.quantite).toFixed(2)} €
                  </span>
                </li>
              ))}
            </ul>
          )}

          <div className="mt-4 border-t pt-3 flex justify-between font-semibold">
            <span>Total</span>
            <span>{total.toFixed(2)} €</span>
          </div>

          <div className="mt-3 space-y-2">
            <input
              value={adresse}
              onChange={(e) => setAdresse(e.target.value)}
              placeholder="Adresse de livraison"
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
            />
            <select
              value={modePaiement}
              onChange={(e) => setModePaiement(e.target.value)}
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
            >
              <option value="CARTE">Carte bancaire</option>
              <option value="MOBILE_MONEY">Mobile Money</option>
              <option value="VIREMENT">Virement</option>
              <option value="LIVRAISON">Paiement à la livraison</option>
            </select>
            <button
              onClick={checkout}
              className="w-full rounded-md bg-brand-600 py-2 text-sm font-medium text-white hover:bg-brand-700"
            >
              Payer (simulation)
            </button>
          </div>
        </aside>
      </div>

      {user && orders.length > 0 && (
        <div className="mt-10 bg-white rounded-xl shadow-sm overflow-hidden">
          <div className="p-4 border-b">
            <h2 className="font-semibold text-slate-900">Mes commandes</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="bg-slate-100 text-slate-600">
                <tr>
                  <th className="text-left px-4 py-2">Numéro</th>
                  <th className="text-left px-4 py-2">Date</th>
                  <th className="text-left px-4 py-2">Statut</th>
                  <th className="text-left px-4 py-2">Paiement</th>
                  <th className="text-right px-4 py-2">Montant</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o.id} className="border-t">
                    <td className="px-4 py-2 font-medium">{o.numero}</td>
                    <td className="px-4 py-2">
                      {new Date(o.created_at).toLocaleString('fr-FR')}
                    </td>
                    <td className="px-4 py-2">{o.statut}</td>
                    <td className="px-4 py-2">
                      {o.mode_paiement} – {o.paiement_statut}
                    </td>
                    <td className="px-4 py-2 text-right">
                      {Number(o.montant_total).toFixed(2)} €
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}