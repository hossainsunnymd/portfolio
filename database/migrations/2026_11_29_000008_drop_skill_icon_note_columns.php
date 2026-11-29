<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('skills', function (Blueprint $table) {
            if (Schema::hasColumn('skills', 'icon')) {
                $table->dropColumn('icon');
            }
            if (Schema::hasColumn('skills', 'note')) {
                $table->dropColumn('note');
            }
        });
    }

    public function down(): void
    {
        Schema::table('skills', function (Blueprint $table) {
            if (!Schema::hasColumn('skills', 'icon')) {
                $table->string('icon', 48)->nullable();
            }
            if (!Schema::hasColumn('skills', 'note')) {
                $table->string('note')->nullable();
            }
        });
    }
};
