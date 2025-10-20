import { SearchManager } from './modules/SearchManager.js';
import { CryptoManager } from './modules/CryptoManager.js';
import { ChartManager } from './modules/ChartManager.js';
import { AutoRefresh } from './modules/AutoRefresh.js';

class CryptoDashboard {
    constructor() {
        this.selectedCrypto = null;
        this.init();
    }

    init() {
        this.cryptoManager = new CryptoManager(this);
        this.searchManager = new SearchManager(this);
        this.chartManager = new ChartManager(this);
        this.autoRefresh = new AutoRefresh(this);

        this.cryptoManager.loadFavorites();
        this.autoRefresh.start();

    }

    onCryptoSelect(crypto) {
        this.selectedCrypto = crypto.id;
        this.chartManager.showChart(crypto.id, crypto.name);
    }

    onFavoritesUpdate(favorites) {
        if (this.selectedCrypto && !favorites.find(f => f.id === this.selectedCrypto)) {
            this.selectedCrypto = null;
            this.chartManager.clearChart();
        }
    }

    formatPrice(price) {
        if (price === null || price === undefined) return '0.00';
        return new Intl.NumberFormat('en-US', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        }).format(price);
    }

    updateLastUpdateTime() {
        const now = new Date();
        document.getElementById('updateTime').textContent = 
            now.toLocaleTimeString('es-ES');
    }
}

document.addEventListener('DOMContentLoaded', () => {
    window.app = new CryptoDashboard();
});