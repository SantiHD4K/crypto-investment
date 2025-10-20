<div class="chart-container">
    <div class="chart-header">
        <h3 id="chartTitle">Selecciona una criptomoneda para ver el gráfico</h3>
        <div class="chart-controls">
            <div class="timeframe-selector" id="timeframeSelector" style="display: none;">
                <button class="timeframe-btn active" data-days="1">24H</button>
                <button class="timeframe-btn" data-days="7">7D</button>
                <button class="timeframe-btn" data-days="30">30D</button>
                <button class="timeframe-btn" data-days="90">90D</button>
            </div>
            <div class="chart-type-selector" id="chartTypeSelector" style="display: none;">
                <button class="chart-type-btn active" data-type="price">Precio</button>
                <button class="chart-type-btn" data-type="market_cap">Capitalización</button>
                <button class="chart-type-btn" data-type="volume">Volumen</button>
            </div>
        </div>
    </div>
    <canvas id="priceChart"></canvas>
</div>