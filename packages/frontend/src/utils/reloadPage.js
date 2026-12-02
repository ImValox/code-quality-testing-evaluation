// Isolé dans son propre module pour pouvoir être simulé dans les tests (jsdom ne permet pas de recharger la page).
const reloadPage = () => window.location.reload();

export default reloadPage;
