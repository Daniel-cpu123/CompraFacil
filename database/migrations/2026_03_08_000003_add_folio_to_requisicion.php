<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        Schema::table('requisicion', function (Blueprint $table) {
            $table->string('folio', 20)->nullable()->unique()->after('id_requisicion');
        });
    }

    public function down()
    {
        Schema::table('requisicion', function (Blueprint $table) {
            $table->dropColumn('folio');
        });
    }
};
