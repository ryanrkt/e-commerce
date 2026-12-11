const UPLOADS_URL = import.meta.env.VITE_UPLOADS_URL || 'http://localhost:5000';

export default function ProductCard({ product, onAdd }) {
  const img = product.image_url ? `${UPLOADS_URL}${product.image_url}` : null;
  return (
    <div className="bg-white rounded-xl shadow-sm overflow-hidden flex flex-col">
      <div className="h-40 bg-slate-100 grid place-items-center">
        {img ? (
          <img src={img} alt={product.nom} className="h-full w-full object-cover" />
        ) : (
          <span className="text-slate-400 text-sm">Pas d'image</span>
        )}
      </div>
      <div className="p-4 flex-1 flex flex-col">
        <span className="text-xs uppercase text-brand-600 font-semibold">
          {product.categorie_nom}
        </span>
        <h3 className="font-bold text-slate-900 mt-1">{product.nom}</h3>
        <p className="text-sm text-slate-500 line-clamp-2 flex-1">
          {product.description || 'Aucune description'}
        </p>
        <div className="mt-3 flex items-center justify-between">
          <span className="text-lg font-bold text-slate-900">
            {Number(product.prix).toFixed(2)} €
          </span>
          <span
            className={`text-xs px-2 py-1 rounded-full ${
              product.stock > 0
                ? 'bg-green-100 text-green-700'
                : 'bg-red-100 text-red-700'
            }`}
          >
            Stock : {product.stock}
          </span>
        </div>
        {onAdd && (
          <button
            onClick={() => onAdd(product)}
            disabled={product.stock <= 0}
            className="mt-3 w-full rounded-md bg-brand-600 py-2 text-sm font-medium text-white hover:bg-brand-700 disabled:bg-slate-300"
          >
            Ajouter au panier
          </button>
        )}
      </div>
    </div>
  );
}