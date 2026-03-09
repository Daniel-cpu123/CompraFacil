<?php
require 'vendor/autoload.php';
$app = require 'bootstrap/app.php';
$app->make('Illuminate\Contracts\Console\Kernel')->bootstrap();

foreach (Illuminate\Support\Facades\Schema::getColumns('solicitud_compra') as $c) {
    echo $c['name'] . ' | ' . $c['type_name'] . "\n";
}
