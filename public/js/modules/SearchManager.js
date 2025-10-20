class SearchManager {
    constructor(app) {
        this.app = app;
        this.init();
    }

    init() {
        this.setupEventListeners();
    }

    setupEventListeners() {
        const searchInput = document.getElementById('searchInput');
        searchInput.addEventListener('input', this.debounce(this.searchCryptos.bind(this), 300));

        document.addEventListener('click', (e) => {
            if (!e.target.closest('#searchInput') && !e.target.closest('#searchResults')) {
                this.hideResults();
            }
        });
    }

    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }

    async searchCryptos(e) {
        const query = e.target.value.trim();
        const resultsContainer = document.getElementById('searchResults');

        if (query.length < 2) {
            this.hideResults();
            return;
        }

        try {
            const response = await axios.get('/crypto/search', {
                params: { query }
            });

            this.displaySearchResults(response.data);
        } catch (error) {
            console.error('Error searching cryptos:', error);
            this.displaySearchResults([]);
        }
    }

    displaySearchResults(results) {
        const resultsContainer = document.getElementById('searchResults');
        
        if (results.length === 0) {
            resultsContainer.innerHTML = '<div class="search-result-item">No se encontraron resultados</div>';
        } else {
            resultsContainer.innerHTML = results.map(crypto => `
                <div class="search-result-item" onclick="app.searchManager.handleCryptoSelect(${crypto.id}, '${crypto.name}', '${crypto.symbol}')">
                    <div>
                        <strong>${crypto.name}</strong> (${crypto.symbol})
                    </div>
                    <div>
                        $${this.app.formatPrice(crypto.price)} 
                        <span class="crypto-change ${crypto.percent_change_24h >= 0 ? 'positive' : 'negative'}">
                            ${crypto.percent_change_24h >= 0 ? '+' : ''}${crypto.percent_change_24h?.toFixed(2)}%
                        </span>
                    </div>
                </div>
            `).join('');
        }
        
        resultsContainer.style.display = 'block';
    }

    hideResults() {
        document.getElementById('searchResults').style.display = 'none';
    }

    async handleCryptoSelect(id, name, symbol) {
        try {
            await axios.post('/crypto/favorite', {
                cryptocurrency_id: id,
                name: name,
                symbol: symbol
            });

            document.getElementById('searchInput').value = '';
            this.hideResults();
            
            await this.app.cryptoManager.loadFavorites();
            
            this.showNotification(`${name} agregada correctamente`, 'success');
        } catch (error) {
            console.error('Error adding favorite:', error);
            this.showNotification('Error al agregar criptomoneda', 'error');
        }
    }

    showNotification(message, type = 'info') {
        console.log(`${type.toUpperCase()}: ${message}`);
    }
}

export { SearchManager };