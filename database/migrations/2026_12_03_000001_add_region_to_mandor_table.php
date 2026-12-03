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
        Schema::table('mandor', function (Blueprint $table) {
            if (! Schema::hasColumn('mandor', 'region')) {
                $table->string('region')->nullable()->after('wilayah');
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('mandor', function (Blueprint $table) {
            if (Schema::hasColumn('mandor', 'region')) {
                $table->dropColumn('region');
            }
        });
    }
};
