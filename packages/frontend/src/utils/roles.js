// Le rôle vient de l'utilisateur stocké à la connexion ; le backend reste seul juge des droits.
export const getStoredUser = () => JSON.parse(localStorage.getItem('user') || '{}');

export const isAdmin = () => {
  try {
    return getStoredUser().role === 'admin';
  } catch {
    return false;
  }
};
