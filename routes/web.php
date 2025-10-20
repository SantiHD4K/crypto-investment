<?php

use App\Http\Controllers\CryptoController;
use Illuminate\Support\Facades\Route;

Route::get('/', [CryptoController::class, 'index'])->name('dashboard');
Route::get('/crypto/favorites', [CryptoController::class, 'getFavorites'])->name('crypto.favorites');
Route::get('/crypto/search', [CryptoController::class, 'search'])->name('crypto.search');
Route::post('/crypto/favorite', [CryptoController::class, 'addFavorite'])->name('crypto.addFavorite');
Route::delete('/crypto/favorite/{id}', [CryptoController::class, 'removeFavorite'])->name('crypto.removeFavorite');
Route::get('/crypto/history/{cryptoId}', [CryptoController::class, 'getPriceHistory'])->name('crypto.history');