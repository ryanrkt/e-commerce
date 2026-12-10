export default function Footer() {
  return (
    <footer className="bg-brand-600 text-slate-300 py-6 border-t border-slate-700">
      <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-4">
        <p className="text-sm">&copy; {new Date().getFullYear()} SHOPFLOW - Projet Laboratoire 5.</p>
        <div className="flex gap-4 text-sm">
          <span className="hover:text-white cursor-pointer">Contact</span>
          <span className="hover:text-white cursor-pointer">Mentions légales</span>
        </div>
      </div>
    </footer>
  );
}