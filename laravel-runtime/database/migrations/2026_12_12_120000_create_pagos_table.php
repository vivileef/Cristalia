<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('pagos', function (Blueprint $table): void {
            $table->id();
            $table->string('trabajo_id');
            $table->foreignId('usuario_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('referencia')->unique();
            $table->decimal('monto', 12, 2);
            $table->string('metodo', 64);
            $table->timestamps();

            $table->foreign('trabajo_id')->references('id')->on('trabajos')->cascadeOnDelete();
            $table->index(['trabajo_id', 'created_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('pagos');
    }
};
