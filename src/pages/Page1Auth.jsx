import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Page1Auth() {
  const { login, register, loading } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({
    nom: '',
    prenom: '',
    email: '',
    mot_de_passe: '',
    telephone: '',
    adresse: '',
    confirm: '',
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');

  const onChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: '' });
    setServerError('');
  };

  const validate = () => {
    const e = {};
    if (!form.email.trim()) e.email = 'E-mail obligatoire.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
      e.email = 'E-mail invalide.';
    if (!form.mot_de_passe) e.mot_de_passe = 'Mot de passe obligatoire.';
    else if (form.mot_de_passe.length < 6)
      e.mot_de_passe = 'Au moins 6 caractères.';
    if (mode === 'register') {
      if (!form.nom.trim()) e.nom = 'Nom obligatoire.';
      if (!form.prenom.trim()) e.prenom = 'Prénom obligatoire.';
      if (form.mot_de_passe !== form.confirm)
        e.confirm = 'Les mots de passe ne correspondent pas.';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    if (!validate()) return;

    try {
      if (mode === 'login') {
        await login({ email: form.email, mot_de_passe: form.mot_de_passe });
        navigate('/catalogue');
      } else {
        await register({
          nom: form.nom,
          prenom: form.prenom,
          email: form.email,
          mot_de_passe: form.mot_de_passe,
          telephone: form.telephone,
          adresse: form.adresse,
        });
        navigate('/catalogue');
      }
    } catch (err) {
      setServerError(err.response?.data?.message || 'Une erreur est survenue.');
    }
  };

  const inputClass = (field) =>
    `w-full rounded-md border px-3 py-2 outline-none focus:ring-2 ${
      errors[field]
        ? 'border-red-400 focus:ring-red-200'
        : 'border-slate-300 focus:ring-brand-200'
    }`;

  return (
    <div className="mx-auto max-w-md px-4 py-10">
      <div className="bg-white rounded-xl shadow-sm p-6">
        <h1 className="text-2xl font-bold text-slate-900">
          {mode === 'login' ? 'Connexion' : 'Créer un compte'}
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          {mode === 'login'
            ? 'Accédez à votre espace ShopFlow.'
            : 'Inscrivez-vous pour commander en ligne.'}
        </p>

        <div className="mt-4 grid grid-cols-2 gap-2 bg-slate-100 p-1 rounded-lg">
          <button
            type="button"
            onClick={() => setMode('login')}
            className={`py-2 rounded-md text-sm font-medium ${
              mode === 'login' ? 'bg-white shadow text-brand-700' : 'text-slate-600'
            }`}
          >
            Connexion
          </button>
          <button
            type="button"
            onClick={() => setMode('register')}
            className={`py-2 rounded-md text-sm font-medium ${
              mode === 'register' ? 'bg-white shadow text-brand-700' : 'text-slate-600'
            }`}
          >
            Inscription
          </button>
        </div>

        {serverError && (
          <div className="mt-4 rounded-md bg-red-50 text-red-700 px-3 py-2 text-sm">
            {serverError}
          </div>
        )}

        <form onSubmit={onSubmit} className="mt-4 space-y-3">
          {mode === 'register' && (
            <>
              <div>
                <label className="text-sm font-medium">Nom</label>
                <input
                  name="nom"
                  value={form.nom}
                  onChange={onChange}
                  className={inputClass('nom')}
                  placeholder="Rakoto"
                />
                {errors.nom && <p className="text-xs text-red-600 mt-1">{errors.nom}</p>}
              </div>
              <div>
                <label className="text-sm font-medium">Prénom</label>
                <input
                  name="prenom"
                  value={form.prenom}
                  onChange={onChange}
                  className={inputClass('prenom')}
                  placeholder="Ryan"
                />
                {errors.prenom && (
                  <p className="text-xs text-red-600 mt-1">{errors.prenom}</p>
                )}
              </div>
              <div>
                <label className="text-sm font-medium">Téléphone</label>
                <input
                  name="telephone"
                  value={form.telephone}
                  onChange={onChange}
                  className={inputClass('telephone')}
                  placeholder="034 00 000 00"
                />
              </div>
              <div>
                <label className="text-sm font-medium">Adresse</label>
                <input
                  name="adresse"
                  value={form.adresse}
                  onChange={onChange}
                  className={inputClass('adresse')}
                  placeholder="Antananarivo"
                />
              </div>
            </>
          )}

          <div>
            <label className="text-sm font-medium">E-mail</label>
            <input
              name="email"
              type="email"
              value={form.email}
              onChange={onChange}
              className={inputClass('email')}
              placeholder="vous@exemple.com"
            />
            {errors.email && <p className="text-xs text-red-600 mt-1">{errors.email}</p>}
          </div>

          <div>
            <label className="text-sm font-medium">Mot de passe</label>
            <input
              name="mot_de_passe"
              type="password"
              value={form.mot_de_passe}
              onChange={onChange}
              className={inputClass('mot_de_passe')}
              placeholder="••••••"
            />
            {errors.mot_de_passe && (
              <p className="text-xs text-red-600 mt-1">{errors.mot_de_passe}</p>
            )}
          </div>

          {mode === 'register' && (
            <div>
              <label className="text-sm font-medium">Confirmer le mot de passe</label>
              <input
                name="confirm"
                type="password"
                value={form.confirm}
                onChange={onChange}
                className={inputClass('confirm')}
                placeholder="••••••"
              />
              {errors.confirm && (
                <p className="text-xs text-red-600 mt-1">{errors.confirm}</p>
              )}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-md bg-brand-600 py-2 font-medium text-white hover:bg-brand-700 disabled:bg-slate-300"
          >
            {loading ? 'Veuillez patienter...' : mode === 'login' ? 'Se connecter' : "S'inscrire"}
          </button>
        </form>
      </div>
    </div>
  );
}