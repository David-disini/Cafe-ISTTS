<?php

use App\Http\Controllers\AuthController;
use Inertia\Inertia;
use Illuminate\Support\Facades\Route;

Route::inertia('/', 'index')->name('index');
// Route::inertia('/login', 'auth')->name('login');
Route::inertia('/404', 'error')->name('error');

Route::get('/login', [AuthController::class, 'login'])->name('login');
Route::post('/login', [AuthController::class, 'prosesLogin'])->name('login.store');
Route::get('/register', [AuthController::class, 'register'])->name('register');
Route::post('/register', [AuthController::class, 'prosesRegister'])->name('register.store');

Route::fallback(fn() => Inertia::render('error')
    ->toResponse(request())
    ->setStatusCode(404));
