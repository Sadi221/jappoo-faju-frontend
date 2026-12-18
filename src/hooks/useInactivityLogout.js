import { useEffect, useRef } from 'react';

const ACTIVITY_KEY = 'lastActivity';

/**
 * Déconnecte automatiquement après `timeoutMinutes` d'inactivité.
 * - Réinitialise le minuteur à chaque interaction (souris, clavier, scroll, tactile).
 * - Déconnecte IMMÉDIATEMENT au montage si la dernière activité est trop ancienne
 *   (cas « ordinateur fermé puis rouvert plus tard »).
 */
export function useInactivityLogout(timeoutMinutes, onLogout) {
  const cbRef = useRef(onLogout);
  cbRef.current = onLogout;
  const timer = useRef(null);

  useEffect(() => {
    const limitMs = timeoutMinutes * 60 * 1000;
    const doLogout = () => { if (cbRef.current) cbRef.current(); };

    const reset = () => {
      localStorage.setItem(ACTIVITY_KEY, Date.now().toString());
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(doLogout, limitMs);
    };

    // Inactif depuis trop longtemps (ordi fermé/rouvert) → déconnexion immédiate
    const last = parseInt(localStorage.getItem(ACTIVITY_KEY) || '0', 10);
    if (last && Date.now() - last > limitMs) {
      doLogout();
      return;
    }

    const events = ['mousemove', 'mousedown', 'keydown', 'scroll', 'touchstart', 'click'];
    events.forEach((e) => window.addEventListener(e, reset, { passive: true }));
    reset();

    return () => {
      events.forEach((e) => window.removeEventListener(e, reset));
      if (timer.current) clearTimeout(timer.current);
    };
  }, [timeoutMinutes]);
}
