<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Bring an existing Laravel users table in line with database/cafe_db.sql
     * (phone, role + CHECK, deleted_at, and the shorter name/email lengths).
     */
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            if (! Schema::hasColumn('users', 'phone')) {
                $table->string('phone', 20)->nullable();
            }
            if (! Schema::hasColumn('users', 'role')) {
                $table->string('role')->default('customer');
            }
            if (! Schema::hasColumn('users', 'deleted_at')) {
                $table->softDeletes();
            }
        });

        DB::statement('alter table "users" alter column "name" type varchar(100)');
        DB::statement('alter table "users" alter column "email" type varchar(150)');

        $hasCheck = DB::selectOne(
            "select 1 from pg_constraint where conname = 'users_role_check' and conrelid = 'users'::regclass",
        );

        if (! $hasCheck) {
            DB::statement(
                "alter table \"users\" add constraint \"users_role_check\" check (\"role\" in ('admin', 'customer'))",
            );
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        DB::statement('alter table "users" drop constraint if exists "users_role_check"');

        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn(['phone', 'role', 'deleted_at']);
        });

        DB::statement('alter table "users" alter column "name" type varchar(255)');
        DB::statement('alter table "users" alter column "email" type varchar(255)');
    }
};
