<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>CryptoInvestment Tracker</title>
    <link rel="stylesheet" href="{{ asset('css/crypto-dashboard.css') }}">
    <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
    <script src="https://cdn.jsdelivr.net/npm/axios/dist/axios.min.js"></script>
</head>
<body>
    @include('crypto.partials.header')
    
    <div class="container">
        @include('crypto.components.search')
        
        <div id="favoritesGrid" class="crypto-grid">
        </div>

        @include('crypto.components.price-chart')
    </div>

    <script type="module" src="{{ asset('js/crypto-dashboard.js') }}"></script>
</body>
</html>