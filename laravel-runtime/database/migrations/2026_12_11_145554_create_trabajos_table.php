<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('trabajos', function (Blueprint $table) {
            $table->string('id')->primary();
            $table->unsignedInteger('posicion')->default(0);
            $table->string('referencia')->nullable();
            $table->string('cliente');
            $table->string('descripcion');
            $table->string('material')->nullable();
            $table->decimal('total', 12, 2);
            $table->decimal('pagado', 12, 2)->default(0);
            $table->string('estado', 32);
            $table->date('fecha')->nullable();
            $table->json('detalles');
            $table->timestamps();

            $table->index(['estado', 'posicion']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('trabajos');
    }
};
