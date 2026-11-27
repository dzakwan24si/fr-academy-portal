<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('mandor', function (Blueprint $table) {
            if (!Schema::hasColumn('mandor', 'wilayah')) {
                $table->string('wilayah', 100)->nullable()->after('asal_rekrut')->index();
            }
        });
    }

    public function down(): void
    {
        Schema::table('mandor', function (Blueprint $table) {
            if (Schema::hasColumn('mandor', 'wilayah')) {
                $table->dropColumn('wilayah');
            }
        });
    }
};
