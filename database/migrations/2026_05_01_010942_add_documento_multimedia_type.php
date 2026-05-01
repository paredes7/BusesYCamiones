<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        DB::table('multimedia_type')->insertOrIgnore([
            ['id' => 7, 'name' => 'Documento'],
        ]);
    }

    public function down(): void
    {
        DB::table('multimedia_type')->where('id', 7)->delete();
    }
};
