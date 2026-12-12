import { useEffect, useState } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { PlacesContext } from './PlacesContext';
import Header from './components/Header';
import RequestStatus from './components/RequestStatus';
import Footer from './components/Footer';
import Home from './pages/Home';
import Details from './pages/Details';
import Favorites from './pages/Favorites';
import Map from './pages/Map';
import Preferences from './pages/Preferences';
import NotFound from './pages/NotFound';
import { getLocation } from './location';
import { FAVORITES_KEY, THEME_KEY, getFavorites, getDarkMode } from './storage';

export default function App() {
  const [favorites, setFavorites] = useState(getFavorites);
  const [coordinates, setCoordinates] = useState(getLocation);
  const [darkMode, setDarkMode] = useState(getDarkMode);
  const { pathname } = useLocation();
  const [places, setPlaces] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadPlaces();
  }, []);

  async function loadPlaces() {
    setLoading(true);
    setError('');
    try {
      const response = await fetch('/api/lugares');
      if (!response.ok) {
        throw new Error('Não foi possível buscar os lugares.');
      }
      const data = await response.json();
      setPlaces(data);
    }
    catch {
      setError('Não foi possível buscar os lugares. Tente novamente.');
    }
    finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    document.body.classList.toggle('dark-mode', darkMode);
  }, [darkMode]);

  useEffect(() => {
    window.scrollTo(0, 0);
    const titles = {
      '/': 'Descobrir',
      '/favoritos': 'Favoritos',
      '/mapa': 'Mapa',
      '/preferencias': 'Preferências'
    };
    if (!pathname.startsWith('/detalhes/')) {
      document.title = `${titles[pathname] || 'Página não encontrada'} - Bora`;
    }
  }, [pathname]);

  function toggleFavorite(id) {
    let next;

    if (favorites.includes(id)) {
      next = favorites.filter(favorite => favorite !== id);
    }
    else {
      next = [...favorites, id];
    }

    try {
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(next));
      setFavorites(next);
      return '';
    }
    catch {
      return 'Não foi possível salvar os favoritos neste navegador.';
    }
  }

  function updateLocation(position) {
    const next = { latitude: position.coords.latitude, longitude: position.coords.longitude };
    setCoordinates(next);

    try {
      sessionStorage.setItem('bora-localizacao', JSON.stringify(next));
    }
    catch {
      // a localização continua disponível na aplicação se o armazenamento estiver bloqueado
    }
  }

  function changeTheme(enabled) {
    setDarkMode(enabled);
    try {
      localStorage.setItem(THEME_KEY, enabled ? 'escuro' : 'claro');
      return '';
    }
    catch {
      return 'O tema foi aplicado, mas não foi possível salvar a escolha neste navegador.';
    }
  }

  return (
    <PlacesContext.Provider value={places}>
      <Header />
      <Routes>
        <Route
          path="/"
          element={loading || error ? (
            <RequestStatus loading={loading} error={error} onRetry={loadPlaces} />
          ) : (
            <Home
              coordinates={coordinates}
              onLocation={updateLocation}
              favorites={favorites}
              onFavorite={toggleFavorite}
            />
          )}
        />
        <Route
          path="/detalhes/:id"
          element={
            <Details
              coordinates={coordinates}
              favorites={favorites}
              onFavorite={toggleFavorite}
              onReviewSaved={loadPlaces}
            />
          }
        />
        <Route
          path="/favoritos"
          element={loading || error ? (
            <RequestStatus loading={loading} error={error} onRetry={loadPlaces} />
          ) : (
            <Favorites
              coordinates={coordinates}
              favorites={favorites}
              onFavorite={toggleFavorite}
            />
          )}
        />
        <Route
          path="/mapa"
          element={loading || error ? (
            <RequestStatus loading={loading} error={error} onRetry={loadPlaces} />
          ) : (
            <Map coordinates={coordinates} onLocation={updateLocation} />
          )}
        />
        <Route
          path="/preferencias"
          element={<Preferences darkMode={darkMode} onTheme={changeTheme} />}
        />
        <Route path="*" element={<NotFound />} />
      </Routes>
      <Footer />
    </PlacesContext.Provider>
  );
}
