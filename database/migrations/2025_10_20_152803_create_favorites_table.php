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
        Schema::create('favorites', function (Blueprint $table) {
            $table->id();
            $table->string('cryptocurrency_id');
            $table->string('name');
            $table->string('symbol');
            $table->timestamps();
            
            $table->unique(['cryptocurrency_id']);
        });

        // Insertar algunos favoritos de ejemplo
        DB::table('favorites')->insert([
            [
                'cryptocurrency_id' => 1,
                'name' => 'Bitcoin',
                'symbol' => 'BTC',
                'created_at' => now(),
                'updated_at' => now()
            ],
            [
                'cryptocurrency_id' => 2,
                'name' => 'Ethereum',
                'symbol' => 'ETH',
                'created_at' => now(),
                'updated_at' => now()
            ]
        ]);
    }


    /**
     * Reverse the migrations.
     */
    public function down()
    {
        Schema::dropIfExists('favorites');
    }
};
