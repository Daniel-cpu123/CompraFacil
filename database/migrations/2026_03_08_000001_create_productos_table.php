<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class CreateProductosTable extends Migration
{
    public function up()
    {
        Schema::create('producto', function (Blueprint $table) {
            $table->increments('id_producto');
            $table->string('nombre');
            $table->text('descripcion')->nullable();
            $table->decimal('precio', 10, 2)->default(0);
            $table->unsignedInteger('id_departamento')->nullable();
            $table->timestamps();

            $table->foreign('id_departamento')
                ->references('id_departamento')
                ->on('departamento')
                ->onDelete('set null');
        });
    }

    public function down()
    {
        Schema::dropIfExists('producto');
    }
}
