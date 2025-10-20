<?php

namespace App\Http\Controllers;

use App\Models\Favorite;
use App\Models\PriceHistory;
use App\Services\CoinMarketCapService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Validator;

class CryptoController extends Controller
{
    private $coinMarketCapService;

    public function __construct(CoinMarketCapService $coinMarketCapService)
    {
        $this->coinMarketCapService = $coinMarketCapService;
    }

    public function index()
    {
        return view('crypto.dashboard');
    }

    public function getFavorites()
    {
        try {
            $favorites = Favorite::all();

            if ($favorites->isEmpty()) {
                return response()->json([]);
            }

            $favoriteIds = $favorites->pluck('cryptocurrency_id')->toArray();
            $cryptoData = $this->coinMarketCapService->getMultipleCryptocurrencies($favoriteIds);

            if (!$cryptoData) {
                throw new \Exception('No se pudieron obtener datos de la API');
            }

            $results = [];
            foreach ($favorites as $favorite) {
                if (isset($cryptoData[$favorite->cryptocurrency_id])) {
                    $crypto = $cryptoData[$favorite->cryptocurrency_id];
                    $quote = $crypto['quote']['USD'];

                    $results[] = [
                        'id' => $favorite->cryptocurrency_id,
                        'name' => $crypto['name'],
                        'symbol' => $crypto['symbol'],
                        'price' => $quote['price'],
                        'percent_change_24h' => $quote['percent_change_24h'],
                        'volume_24h' => $quote['volume_24h'],
                        'market_cap' => $quote['market_cap'],
                        'is_favorite' => true
                    ];

                    $this->savePriceHistory($favorite->cryptocurrency_id, $crypto['name'], $quote);
                }
            }

            return response()->json($results);
        } catch (\Exception $e) {
            Log::error('Error in getFavorites: ' . $e->getMessage());
            return response()->json(['error' => 'Error loading favorites'], 500);
        }
    }

    public function search(Request $request)
    {
        try {
            $validator = Validator::make($request->all(), [
                'query' => 'required|string|min:1'
            ]);

            if ($validator->fails()) {
                return response()->json([]);
            }

            $query = $request->get('query');
            $apiResults = $this->coinMarketCapService->searchCryptocurrencies($query);

            return response()->json($apiResults ?? []);
        } catch (\Exception $e) {
            Log::error('Search error: ' . $e->getMessage());
            return response()->json([]);
        }
    }

    public function addFavorite(Request $request)
    {
        try {
            $validator = Validator::make($request->all(), [
                'cryptocurrency_id' => 'required',
                'name' => 'required',
                'symbol' => 'required'
            ]);

            if ($validator->fails()) {
                return response()->json(['success' => false, 'error' => 'Datos inválidos'], 422);
            }

            $existing = Favorite::where('cryptocurrency_id', $request->cryptocurrency_id)->first();
            if ($existing) {
                return response()->json(['success' => false, 'error' => 'Ya está en favoritos'], 409);
            }

            $favorite = Favorite::create([
                'cryptocurrency_id' => $request->cryptocurrency_id,
                'name' => $request->name,
                'symbol' => $request->symbol
            ]);

            return response()->json(['success' => true, 'favorite' => $favorite]);
        } catch (\Exception $e) {
            Log::error('Error adding favorite: ' . $e->getMessage());
            return response()->json(['success' => false, 'error' => 'Error interno'], 500);
        }
    }

    public function removeFavorite($id)
    {
        try {
            $favorite = Favorite::where('cryptocurrency_id', $id)->first();

            if (!$favorite) {
                return response()->json(['success' => false, 'error' => 'No encontrado'], 404);
            }

            $favorite->delete();
            return response()->json(['success' => true]);
        } catch (\Exception $e) {
            Log::error('Error removing favorite: ' . $e->getMessage());
            return response()->json(['success' => false, 'error' => 'Error interno'], 500);
        }
    }

    public function getPriceHistory($cryptoId, Request $request)
    {
        try {
            $days = $request->get('days', 7);

            Log::info("Solicitando historial para crypto: $cryptoId, días: $days");

            $favorite = Favorite::where('cryptocurrency_id', $cryptoId)->first();
            if (!$favorite) {
                Log::warning("Criptomoneda $cryptoId no encontrada en favoritos");
                return response()->json(['error' => 'Criptomoneda no encontrada'], 404);
            }

            $historicalData = $this->coinMarketCapService->getPriceHistory($cryptoId, $days);

            if (!$historicalData || empty($historicalData)) {
                Log::warning("No se pudieron obtener datos históricos para $cryptoId");
                return response()->json(['error' => 'No se pudieron cargar los datos históricos'], 500);
            }

            Log::info("Datos históricos obtenidos: " . count($historicalData) . " registros");

            return response()->json($historicalData);
        } catch (\Exception $e) {
            Log::error('Error getting price history: ' . $e->getMessage());
            Log::error('Trace: ' . $e->getTraceAsString());
            return response()->json(['error' => 'Error interno del servidor'], 500);
        }
    }

    private function savePriceHistory($cryptoId, $cryptoName, $quote)
    {
        try {
            PriceHistory::create([
                'cryptocurrency_id' => $cryptoId,
                'name' => $cryptoName,
                'price' => $quote['price'],
                'volume_24h' => $quote['volume_24h'],
                'percent_change_24h' => $quote['percent_change_24h'],
                'market_cap' => $quote['market_cap'],
                'timestamp' => now()
            ]);
        } catch (\Exception $e) {
            Log::error('Error saving price history: ' . $e->getMessage());
        }
    }
}
