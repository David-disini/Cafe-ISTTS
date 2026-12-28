<?php

use App\Http\Controllers\AdminController;
use App\Http\Controllers\AuthController;
use Inertia\Inertia;
use Illuminate\Support\Facades\Route;

Route::inertia('/', 'index')->name('index');
// Route::inertia('/login', 'auth')->name('login');
Route::inertia('/404', 'error')->name('error');

Route::get('/login', [AuthController::class, 'login']);
Route::post('/login', [AuthController::class, 'prosesLogin']);
Route::get('/register', [AuthController::class, 'register']);
Route::post('/register', [AuthController::class, 'prosesRegister']);
Route::get('/logout', [AuthController::class, 'logout']);

// Admin
Route::get('/admin', [AdminController::class, 'homepage']);
Route::get('/hapus/{id}', [AdminController::class, 'hapus']);
Route::get('/edit/{id}', [AdminController::class, 'edit']);

Route::fallback(fn() => Inertia::render('error')
    ->toResponse(request())
    ->setStatusCode(404));
