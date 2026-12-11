import { useEffect, useMemo, useState } from 'react';
import {
  Chart as ChartJS,
  ArcElement,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';
import { getDashboardApi } from '../services/dashboardService.js';
import {
  listOrdersApi,
  updateOrderStatusApi,
} from '../services/orderService.js';
import KpiCard from '../components/KpiCard.jsx';
import Spinner from '../components/Spinner.jsx';

ChartJS.register(ArcElement, BarElement, CategoryScale, LinearScale, Tooltip, Legend);

export default function Page5Dashboard() {
  const [data, setData] = useState(null);
  const [orders, setOrders] = useState([]);
  const [filterStatut, setFilterStatut] = useState('');
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const loadDashboard = async () => {
    setLoading(true);
    try {
      const res = await getDashboardApi();
      setData(res.data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur dashboard.');
    } finally {
      setLoading(false);
    }
  };

  const loadOrders = async () => {
    try {
      const res = await listOrdersApi({
        statut: filterStatut || undefined,
        q: q || undefined,
      });
      setOrders(res.data.data);
    } catch {
      // silencieux
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  useEffect(() => {
    const t = setTimeout(loadOrders, 300);
    return () => clearTimeout(t);
  }, [filterStatut, q]);

  const changeStatus = async (id, statut) => {
    if (!confirm(`Passer la commande en ${statut} ?`)) return;
    try {
      await updateOrderStatusApi(id, statut);
      await loadOrders();
      await loadDashboard();
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur statut.');
    }
  };

  const ventesChart = useMemo(() => {
    if (!data) return null;
    return {
      labels: data.ventesParCategorie.map((c) => c.categorie_nom),
      datasets: [
        {
          label: 'Ventes (€)',
          data: data.ventesParCategorie.map((c) => Number(c.total_ventes)),
          backgroundColor: '#6366f1',
          borderRadius: 6,
        },
      ],
    };
  }, [data]);

  const stockChart = useMemo(() => {
    if (!data) return null;
    return {
      labels: ['Produits actifs', 'Stock bas (≤5)', 'Commandes valides', 'Commandes totales'],
      datasets: [
        {
          data: [
            data.kpis.total_produits,
            data.kpis.stock_bas,
            data.kpis.total_commandes_valides,
            data.kpis.total_commandes,
          ],
          backgroundColor: ['#6366f1', '#f97316', '#22c55e', '#94a3b8'],
        },
      ],
    };
  }, [data]);

  if (loading && !data) return <Spinner label="Chargement du dashboard..." />;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Tableau de bord</h1>
          <p className="text-sm text-slate-500">
            KPI, graphiques et historique des activités.
          </p>
        </div>
        <button
          onClick={loadDashboard}
          className="rounded-md bg-slate-800 px-4 py-2 text-sm font-medium text-white hover:bg-slate-900"
        >
          Rafraîchir
        </button>
      </div>

      {error && (
        <div className="mt-4 rounded-md bg-red-50 text-red-700 px-3 py-2 text-sm">
          {error}
        </div>
      )}

      {data && (
        <>
          <div className="mt-6 grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <KpiCard
              label="Chiffre d'affaires"
              value={`${data.kpis.chiffre_affaires.toFixed(2)} €`}
              accent="green"
            />
            <KpiCard
              label="Commandes valides"
              value={data.kpis.total_commandes_valides}
              accent="brand"
            />
            <KpiCard
              label="Panier moyen"
              value={`${data.kpis.panier_moyen.toFixed(2)} €`}
              accent="orange"
            />
            <KpiCard
              label="Stock bas (≤5)"
              value={data.kpis.stock_bas}
              accent="red"
            />
          </div>

          <div className="mt-8 grid lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl shadow-sm p-5">
              <h2 className="font-semibold text-slate-900">Ventes par catégorie</h2>
              <div className="mt-4 h-72">
                {ventesChart && (
                  <Bar
                    data={ventesChart}
                    options={{
                      responsive: true,
                      maintainAspectRatio: false,
                      plugins: { legend: { display: false } },
                      scales: { y: { beginAtZero: true } },
                    }}
                  />
                )}
              </div>
            </div>
            <div className="bg-white rounded-xl shadow-sm p-5">
              <h2 className="font-semibold text-slate-900">Répartition globale</h2>
              <div className="mt-4 h-72">
                {stockChart && (
                  <Doughnut
                    data={stockChart}
                    options={{ responsive: true, maintainAspectRatio: false }}
                  />
                )}
              </div>
            </div>
          </div>

          <div className="mt-8 grid lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl shadow-sm p-5">
              <h2 className="font-semibold text-slate-900">Paiements récents</h2>
              <div className="overflow-x-auto mt-3">
                <table className="min-w-full text-sm">
                  <thead className="bg-slate-100 text-slate-600">
                    <tr>
                      <th className="text-left px-3 py-2">Référence</th>
                      <th className="text-left px-3 py-2">Client</th>
                      <th className="text-left px-3 py-2">Mode</th>
                      <th className="text-right px-3 py-2">Montant</th>
                      <th className="text-left px-3 py-2">Statut</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.paiementsRecents.map((p) => (
                      <tr key={p.id} className="border-t">
                        <td className="px-3 py-2">{p.reference}</td>
                        <td className="px-3 py-2">
                          {p.client_prenom} {p.client_nom}
                        </td>
                        <td className="px-3 py-2">{p.mode_paiement}</td>
                        <td className="px-3 py-2 text-right">
                          {Number(p.montant).toFixed(2)} €
                        </td>
                        <td className="px-3 py-2">{p.statut}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm p-5">
              <h2 className="font-semibold text-slate-900">Activités récentes</h2>
              <ul className="mt-3 space-y-2 text-sm max-h-72 overflow-y-auto">
                {data.activitesRecentes.map((a) => (
                  <li key={a.id} className="border-b pb-2">
                    <p className="font-medium text-slate-800">{a.action}</p>
                    <p className="text-slate-600">{a.details}</p>
                    <p className="text-xs text-slate-400">
                      {a.utilisateur_prenom
                        ? `${a.utilisateur_prenom} ${a.utilisateur_nom} – `
                        : ''}
                      {new Date(a.created_at).toLocaleString('fr-FR')}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </>
      )}

      <div className="mt-10 bg-white rounded-xl shadow-sm overflow-hidden">
        <div className="p-4 border-b flex flex-wrap gap-3 items-center">
          <h2 className="font-semibold text-slate-900 flex-1">
            Toutes les commandes
          </h2>
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Rechercher (n° ou client)"
            className="rounded-md border border-slate-300 px-3 py-2 text-sm"
          />
          <select
            value={filterStatut}
            onChange={(e) => setFilterStatut(e.target.value)}
            className="rounded-md border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="">Tous les statuts</option>
            <option value="EN_ATTENTE">EN_ATTENTE</option>
            <option value="CONFIRME">CONFIRME</option>
            <option value="ANNULEE">ANNULEE</option>
          </select>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-100 text-slate-600">
              <tr>
                <th className="text-left px-4 py-2">N°</th>
                <th className="text-left px-4 py-2">Client</th>
                <th className="text-left px-4 py-2">Date</th>
                <th className="text-left px-4 py-2">Statut</th>
                <th className="text-right px-4 py-2">Montant</th>
                <th className="text-right px-4 py-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id} className="border-t">
                  <td className="px-4 py-2 font-medium">{o.numero}</td>
                  <td className="px-4 py-2">
                    {o.client_prenom} {o.client_nom}
                  </td>
                  <td className="px-4 py-2">
                    {new Date(o.created_at).toLocaleString('fr-FR')}
                  </td>
                  <td className="px-4 py-2">{o.statut}</td>
                  <td className="px-4 py-2 text-right">
                    {Number(o.montant_total).toFixed(2)} €
                  </td>
                  <td className="px-4 py-2 text-right space-x-2">
                    <button
                      onClick={() => changeStatus(o.id, 'CONFIRME')}
                      className="text-green-600 hover:underline"
                    >
                      Confirmer
                    </button>
                    <button
                      onClick={() => changeStatus(o.id, 'ANNULEE')}
                      className="text-red-600 hover:underline"
                    >
                      Annuler
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}