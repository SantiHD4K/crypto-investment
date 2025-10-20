<?php

use Illuminate\Support\Facades\DB;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up()
    {
        Schema::create('price_history', function (Blueprint $table) {
            $table->id();
            $table->string('cryptocurrency_id');
            $table->decimal('price', 20, 8);
            $table->decimal('volume_24h', 30, 2);
            $table->decimal('percent_change_24h', 10, 2);
            $table->timestamp('timestamp');
            $table->timestamps();
            
            $table->index(['cryptocurrency_id', 'timestamp']);
        });

        // Insertar datos de historial de ejemplo
        $this->seedSamplePriceHistory();
    }

    /**
     * Reverse the migrations.
     */
    public function down()
    {
        Schema::dropIfExists('favorites');
    }

    private function seedSamplePriceHistory()
    {
        $cryptos = [
            ['id' => 1, 'base_price' => 45000],
            ['id' => 2, 'base_price' => 3200],
            ['id' => 3, 'base_price' => 0.85],
            ['id' => 4, 'base_price' => 420],
            ['id' => 5, 'base_price' => 95],
            ['id' => 6, 'base_price' => 0.62],
        ];

        foreach ($cryptos as $crypto) {
            for ($i = 7; $i >= 0; $i--) {
                $date = now()->subDays($i);
                $variation = rand(-100, 100) / 1000;
                $price = $crypto['base_price'] * (1 + $variation);
                
                DB::table('price_history')->insert([
                    'cryptocurrency_id' => $crypto['id'],
                    'price' => $price,
                    'volume_24h' => rand(1000000, 50000000),
                    'percent_change_24h' => rand(-1000, 1000) / 100,
                    'timestamp' => $date,
                    'created_at' => now(),
                    'updated_at' => now()
                ]);
            }
        }
    }
};
