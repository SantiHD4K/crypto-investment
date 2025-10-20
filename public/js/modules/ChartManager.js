class ChartManager {
    constructor(app) {
        this.app = app;
        this.currentChart = null;
        this.currentTimeframe = 7;
        this.chartType = 'price';
        this.init();
    }

    init() {
        this.setupTimeframeSelector();
        this.setupChartTypeSelector();
    }

    setupTimeframeSelector() {
        const selector = document.getElementById('timeframeSelector');
        if (!selector) return;

        selector.addEventListener('click', (e) => {
            if (e.target.classList.contains('timeframe-btn')) {
                document.querySelectorAll('.timeframe-btn').forEach(btn => {
                    btn.classList.remove('active');
                });
                e.target.classList.add('active');

                const days = parseInt(e.target.dataset.days);
                this.currentTimeframe = days;
                
                if (this.app.selectedCrypto) {
                    const crypto = this.app.cryptoManager.favorites.find(
                        f => f.id == this.app.selectedCrypto
                    );
                    if (crypto) {
                        this.showChart(this.app.selectedCrypto, crypto.name);
                    }
                }
            }
        });
    }

    setupChartTypeSelector() {
        const chartHeader = document.querySelector('.chart-header');
        if (!chartHeader) return;

        const typeSelector = document.createElement('div');
        typeSelector.className = 'chart-type-selector';
        typeSelector.innerHTML = `
            <button class="chart-type-btn active" data-type="price">Precio (USD)</button>
            <button class="chart-type-btn" data-type="market_cap">Capitalización</button>
            <button class="chart-type-btn" data-type="volume">Volumen 24h</button>
        `;
        
        chartHeader.appendChild(typeSelector);

        typeSelector.addEventListener('click', (e) => {
            if (e.target.classList.contains('chart-type-btn')) {
                document.querySelectorAll('.chart-type-btn').forEach(btn => {
                    btn.classList.remove('active');
                });
                e.target.classList.add('active');

                this.chartType = e.target.dataset.type;
                
                if (this.app.selectedCrypto) {
                    const crypto = this.app.cryptoManager.favorites.find(
                        f => f.id == this.app.selectedCrypto
                    );
                    if (crypto) {
                        this.showChart(this.app.selectedCrypto, crypto.name);
                    }
                }
            }
        });
    }

    async showChart(cryptoId, cryptoName) {
        console.log('Intentando mostrar gráfico para:', cryptoId, cryptoName);
        
        const selector = document.getElementById('timeframeSelector');
        const chartTitle = document.getElementById('chartTitle');
        const canvas = document.getElementById('priceChart');
        
        if (!canvas) {
            console.error('No se encontró el elemento canvas');
            return;
        }

        if (selector) selector.style.display = 'flex';
        
        const typeLabels = {
            'price': 'Precio',
            'market_cap': 'Capitalización de Mercado',
            'volume': 'Volumen 24h'
        };
        
        if (chartTitle) {
            chartTitle.textContent = 
                `${typeLabels[this.chartType]} - ${cryptoName} (Últimos ${this.getTimeframeLabel()})`;
        }

        try {
            const response = await axios.get(`/crypto/history/${cryptoId}`, {
                params: { days: this.currentTimeframe }
            });

            console.log('Datos históricos recibidos:', response.data);
            this.renderChart(response.data, cryptoName);
            
        } catch (error) {
            console.error('Error loading chart data:', error);
            this.showError('Error al cargar datos del gráfico');
        }
    }

    renderChart(historyData, cryptoName) {
        const ctx = document.getElementById('priceChart').getContext('2d');
        
        if (this.currentChart) {
            this.currentChart.destroy();
        }

        const labels = historyData.map(item => item.label || 
            new Date(item.timestamp).toLocaleDateString());
        
        const data = historyData.map(item => {
            switch(this.chartType) {
                case 'market_cap':
                    return parseFloat(item.market_cap);
                case 'volume':
                    return parseFloat(item.volume_24h);
                default:
                    return parseFloat(item.price);
            }
        });

        const colors = {
            'price': { border: '#3498db', background: 'rgba(52, 152, 219, 0.1)' },
            'market_cap': { border: '#9b59b6', background: 'rgba(155, 89, 182, 0.1)' },
            'volume': { border: '#e67e22', background: 'rgba(230, 126, 34, 0.1)' }
        };

        const currentColor = colors[this.chartType];

        this.currentChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [{
                    label: `${cryptoName} - ${this.getChartLabel()}`,
                    data: data,
                    borderColor: currentColor.border,
                    backgroundColor: currentColor.background,
                    borderWidth: 2,
                    fill: true,
                    tension: 0.4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: false,
                        ticks: {
                            callback: (value) => this.formatValue(value)
                        }
                    }
                },
                plugins: {
                    tooltip: {
                        callbacks: {
                            label: (context) => {
                                return `${this.getChartLabel()}: ${this.formatValue(context.parsed.y)}`;
                            }
                        }
                    }
                }
            }
        });
    }

    getChartLabel() {
        const labels = {
            'price': 'Precio (USD)',
            'market_cap': 'Market Cap (USD)',
            'volume': 'Volumen 24h (USD)'
        };
        return labels[this.chartType];
    }

    getTimeframeLabel() {
        const labels = {
            1: '24 Horas',
            7: '7 Días',
            30: '30 Días',
            90: '90 Días'
        };
        return labels[this.currentTimeframe] || `${this.currentTimeframe} Días`;
    }

    formatValue(value) {
        if (this.chartType === 'market_cap' || this.chartType === 'volume') {
            if (value >= 1e12) return '$' + (value / 1e12).toFixed(2) + 'T';
            if (value >= 1e9) return '$' + (value / 1e9).toFixed(2) + 'B';
            if (value >= 1e6) return '$' + (value / 1e6).toFixed(2) + 'M';
            if (value >= 1e3) return '$' + (value / 1e3).toFixed(2) + 'K';
        }
        return '$' + value.toLocaleString('en-US', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });
    }

    clearChart() {
        if (this.currentChart) {
            this.currentChart.destroy();
            this.currentChart = null;
        }
        
        const selector = document.getElementById('timeframeSelector');
        if (selector) selector.style.display = 'none';

        const chartTitle = document.getElementById('chartTitle');
        if (chartTitle) chartTitle.textContent = 'Selecciona una criptomoneda para ver el gráfico';
    }

    showError(message) {
        const ctx = document.getElementById('priceChart').getContext('2d');
        ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
        ctx.font = '16px Arial';
        ctx.fillStyle = '#999';
        ctx.textAlign = 'center';
        ctx.fillText(message, ctx.canvas.width / 2, ctx.canvas.height / 2);
    }
}

export { ChartManager };