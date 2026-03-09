<?php
require 'vendor/autoload.php';
$app = require 'bootstrap/app.php';
$app->make('Illuminate\Contracts\Console\Kernel')->bootstrap();

$type = Illuminate\Support\Facades\DB::select("SHOW COLUMNS FROM solicitud_compra WHERE Field = 'estado'");
echo $type[0]->Type . "\n";
