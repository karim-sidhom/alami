// Sources d'actualité ajoutées au fil.
// Ajoute ou retire des lignes ici : { id, name, url, color }.
//
// Reuters ne publie plus de flux RSS public : la ligne Reuters passe par
// la recherche Google News limitée au site reuters.com (titres + lien vers l'article Reuters).
module.exports = [
  { id: 'aljazeera', name: 'Al Jazeera', color: '#c8932c',
    url: 'https://www.aljazeera.com/xml/rss/all.xml' },
  { id: 'reuters', name: 'Reuters', color: '#e8590c',
    url: 'https://news.google.com/rss/search?q=site:reuters.com+when:1d&hl=en-US&gl=US&ceid=US:en' },
  { id: 'bbc', name: 'BBC News', color: '#b80000',
    url: 'https://feeds.bbci.co.uk/news/world/rss.xml' },
  { id: 'france24', name: 'France 24', color: '#1c7ed6',
    url: 'https://www.france24.com/fr/rss' },
];
