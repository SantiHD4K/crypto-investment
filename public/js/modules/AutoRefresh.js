class AutoRefresh {
    constructor(app) {
        this.app = app;
        this.intervalId = null;
        this.refreshInterval = 60000;
    }

    start() {        
        this.intervalId = setInterval(() => {
            this.refreshData();
        }, this.refreshInterval);
    }

    stop() {
        if (this.intervalId) {
            clearInterval(this.intervalId);
            this.intervalId = null;
        }
    }

    async refreshData() {
        try {            
            await this.app.cryptoManager.loadFavorites();
            
            if (this.app.selectedCrypto) {
                const crypto = this.app.cryptoManager.favorites.find(
                    f => f.id == this.app.selectedCrypto
                );
                if (crypto) {
                    this.app.chartManager.showChart(this.app.selectedCrypto, crypto.name);
                }
            }
            
            this.app.updateLastUpdateTime();
            
        } catch (error) {
            console.error('❌ Error en auto-refresh:', error);
        }
    }

    setInterval(interval) {
        this.refreshInterval = interval;
        this.stop();
        this.start();
    }
}

export { AutoRefresh };