<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('materiales', function (Blueprint $table): void {
            $table->id();
            $table->string('descripcion', 120)->unique();
            $table->decimal('precio_m2', 10, 2);
            $table->timestamps();
        });

        $ahora = now();
        DB::table('materiales')->insert([
            [
                'descripcion' => 'Templado 8 mm',
                'precio_m2' => 28,
                'created_at' => $ahora,
                'updated_at' => $ahora,
            ],
            [
                'descripcion' => 'Perfil ventana 140',
                'precio_m2' => 18,
                'created_at' => $ahora,
                'updated_at' => $ahora,
            ],
        ]);
    }

    public function down(): void
    {
        Schema::dropIfExists('materiales');
    }
};
