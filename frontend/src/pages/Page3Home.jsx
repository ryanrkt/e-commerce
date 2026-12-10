import { Link } from 'react-router-dom';

export default function Page3Home() {
  return (
    <div className="flex flex-col min-h-[calc(100vh-70px)]">
      {/* Bannière Principale */}
      <section className="flex-1 relative bg-slate-800 flex items-center justify-center text-center px-4 overflow-hidden">
        {/* Un simple motif de fond pour faire "pro" */}
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(#ffffff 1px, transparent 1px)', backgroundSize: '20px 20px' }}></div>
        
        <div className="relative z-10 max-w-3xl">
          <h1 className="text-5xl md:text-6xl font-black text-white leading-tight">
            Transformez votre <br />
            <span className="text-secondary">expérience d'achat</span>
          </h1>
          <p className="mt-6 text-lg text-slate-300 max-w-xl mx-auto">
            SHOPGO est votre plateforme e-commerce simple et rapide. Gérez vos produits, passez des commandes et suivez vos ventes en toute simplicité.
          </p>
          <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/catalogue" className="bg-accent text-white px-8 py-3 rounded-md font-bold text-lg hover:bg-red-700 transition">
              Découvrir le catalogue
            </Link>
            <Link to="/auth" className="border-2 border-secondary text-secondary px-8 py-3 rounded-md font-bold text-lg hover:bg-secondary hover:text-brand-600 transition">
              Créer un compte
            </Link>
          </div>
        </div>
      </section>

      {/* Petite section de chiffres en bas */}
      <section className="bg-brand-500 text-white py-8">
        <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          <div>
            <div className="text-3xl font-black text-secondary">+50</div>
            <div className="text-sm font-semibold text-slate-300 mt-1">Produits</div>
          </div>
          <div>
            <div className="text-3xl font-black text-secondary">12</div>
            <div className="text-sm font-semibold text-slate-300 mt-1">Catégories</div>
          </div>
          <div>
            <div className="text-3xl font-black text-secondary">24/7</div>
            <div className="text-sm font-semibold text-slate-300 mt-1">Support</div>
          </div>
          <div>
            <div className="text-3xl font-black text-secondary">100%</div>
            <div className="text-sm font-semibold text-slate-300 mt-1">Paiement simulé</div>
          </div>
        </div>
      </section>
    </div>
  );
}