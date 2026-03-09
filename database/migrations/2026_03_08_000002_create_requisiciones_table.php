<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class CreateRequisicionesTable extends Migration
{
    public function up()
    {
        Schema::create('requisicion', function (Blueprint $table) {
            $table->increments('id_requisicion');
            $table->string('titulo');
            $table->text('descripcion')->nullable();
            $table->integer('id_usuario');         // solicitante
            $table->integer('id_departamento')->nullable();
            $table->enum('estado', ['pendiente', 'aprobada', 'rechazada', 'completada'])->default('pendiente');
            $table->date('fecha_solicitud')->nullable();
            $table->date('fecha_respuesta')->nullable();
            $table->text('observaciones')->nullable();
            $table->timestamps();

            $table->foreign('id_usuario')
                ->references('id_usuario')
                ->on('usuario')
                ->onDelete('cascade');

            $table->foreign('id_departamento')
                ->references('id_departamento')
                ->on('departamento')
                ->onDelete('set null');
        });

        Schema::create('requisicion_detalle', function (Blueprint $table) {
            $table->increments('id_detalle');
            $table->unsignedInteger('id_requisicion');
            $table->integer('id_producto')->nullable();
            $table->string('descripcion_item')->nullable();
            $table->integer('cantidad')->default(1);
            $table->decimal('precio_estimado', 10, 2)->nullable();

            $table->foreign('id_requisicion')
                ->references('id_requisicion')
                ->on('requisicion')
                ->onDelete('cascade');

            $table->foreign('id_producto')
                ->references('id_producto')
                ->on('producto')
                ->onDelete('set null');
        });
    }

    public function down()
    {
        Schema::dropIfExists('requisicion_detalle');
        Schema::dropIfExists('requisicion');
    }
}
