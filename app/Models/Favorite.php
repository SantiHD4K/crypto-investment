<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Favorite extends Model
{
    use HasFactory;

    protected $fillable = [
        'cryptocurrency_id',
        'name',
        'symbol'
    ];

    protected $table = 'favorites';

    public function priceHistory()
    {
        return $this->hasMany(PriceHistory::class, 'cryptocurrency_id', 'cryptocurrency_id');
    }
}