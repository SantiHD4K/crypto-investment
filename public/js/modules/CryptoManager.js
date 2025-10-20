class CryptoManager {
    constructor(app) {
        this.app = app;
        this.favorites = [];
    }

    async loadFavorites() {
        try {
            const response = await axios.get('/crypto/favorites');
            this.favorites = response.data;
            this.renderFavorites();
            this.app.onFavoritesUpdate(this.favorites);
        } catch (error) {
            console.error('Error loading favorites:', error);
            this.showError('Error al cargar favoritos');
        }
    }

    renderFavorites() {
        const grid = document.getElementById('favoritesGrid');

        if (this.favorites.length === 0) {
            grid.innerHTML = `
                <div class="crypto-card" style="grid-column: 1 / -1; text-align: center;">
                    <h3>No hay criptomonedas favoritas</h3>
                    <p>Busca y agrega algunas criptomonedas para comenzar a seguir sus precios.</p>
                </div>
            `;
            return;
        }

        grid.innerHTML = this.favorites.map(crypto => `
            <div class="crypto-card" onclick="app.cryptoManager.selectCrypto(${crypto.id})">
                <div class="crypto-header">
                    <div class="crypto-name">${crypto.name} (${crypto.symbol})</div>
                    <button class="btn btn-danger" onclick="event.stopPropagation(); app.cryptoManager.removeFavorite(${crypto.id})">
                        Eliminar
                    </button>
                </div>
                <div class="crypto-price">$${this.formatPrice(crypto.price)} USD</div>
                <div>
                    <span class="crypto-change ${crypto.percent_change_24h >= 0 ? 'positive' : 'negative'}">
                        ${crypto.percent_change_24h >= 0 ? '+' : ''}${crypto.percent_change_24h?.toFixed(2)}%
                    </span>
                    <div style="margin-top: 10px; font-size: 14px;">
                        Volumen 24h: $${this.formatNumber(crypto.volume_24h)}
                    </div>
                </div>
            </div>
        `).join('');
    }

    selectCrypto(cryptoId) {
        const crypto = this.favorites.find(f => f.id == cryptoId);
        if (crypto) {
            this.app.onCryptoSelect(crypto);
        }
    }

    async removeFavorite(id) {
        if (!confirm('¿Estás seguro de que quieres eliminar esta criptomoneda de tus favoritos?')) {
            return;
        }

        try {
            await axios.delete(`/crypto/favorite/${id}`);
            await this.loadFavorites();
        } catch (error) {
            console.error('Error removing favorite:', error);
        }
    }

    formatPrice(price) {
        if (price === null || price === undefined) return '0.00';
        const roundedPrice = Math.round(price * 100) / 100;
        return new Intl.NumberFormat('en-US', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
            useGrouping: true
        }).format(roundedPrice);
    }

    formatNumber(number) {
        if (number === null || number === undefined) return '0';
        if (number >= 1000000000) {
            return (number / 1000000000).toFixed(2) + 'B';
        } else if (number >= 1000000) {
            return (number / 1000000).toFixed(2) + 'M';
        } else if (number >= 1000) {
            return (number / 1000).toFixed(2) + 'K';
        }
        return new Intl.NumberFormat('en-US').format(number);
    }

    showError(message) {
        const grid = document.getElementById('favoritesGrid');
        grid.innerHTML = `
            <div class="crypto-card" style="grid-column: 1 / -1; text-align: center; background: #fee;">
                <h3 style="color: #e74c3c;">Error</h3>
                <p>${message}</p>
                <button class="btn btn-primary" onclick="app.cryptoManager.loadFavorites()">
                    Reintentar
                </button>
            </div>
        `;
    }
}

export { CryptoManager };