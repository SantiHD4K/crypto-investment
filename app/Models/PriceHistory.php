<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class PriceHistory extends Model
{
    use HasFactory;

    protected $fillable = [
        'cryptocurrency_id',
        'price',
        'volume_24h',
        'percent_change_24h',
        'timestamp'
    ];

    protected $casts = [
        'timestamp' => 'datetime',
        'price' => 'decimal:8',
        'volume_24h' => 'decimal:2',
        'percent_change_24h' => 'decimal:2'
    ];
}