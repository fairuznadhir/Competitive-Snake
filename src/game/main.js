import { Boot } from './scenes/Boot';
import { Game as MainGame } from './scenes/Game';
import { GameOver } from './scenes/GameOver';
import { MainMenu } from './scenes/MainMenu';
import { Preloader } from './scenes/Preloader';

// Import komponen inti pembuatan Game dari library Phaser
import { AUTO, Game, Scale } from 'phaser';

// Ini adalah variabel Konfigurasi Utama (Game Config) yang menentukan wujud awal canvas Phaser
// Info lanjut bisa dibaca di: https://docs.phaser.io/api-documentation/typedef/types-core#gameconfig
const config = {
    // AUTO berarti Phaser otomatis memilih apakah menggunakan sistem render WebGL (untuk performa tingkat tinggi)
    // Atau Canvas API standar (bila browser / device tidak mendukung WebGL).
    type: AUTO, 
    
    // Dimensi default virtual dari game
    width: 1024,
    height: 768,
    
    // ID dari sebuah div element pada HTML di mana game canvas akan disuntikkan/diletakkan (bisa dilihat di index.html)
    parent: 'game-container',
    
    // Warna background bawaan awal (biru cerah)
    backgroundColor: '#028af8',
    
    // Konfigurasi Scale (Ukuran Layar) 
    scale: {
        // FIT berarti seluruh kanvas game akan selalu diusahakan muat (fit) di dalam jendela browser tanpa merusak rasio (aspect ratio)
        // Cocok agar game playable dan responsif baik di desktop lanskap maupun smartphone vertikal (meski ada black bar di HP)
        mode: Scale.FIT,
        
        // Memusatkan kanvas tepat di tengah layar baik secara horizontal maupun vertikal
        autoCenter: Scale.CENTER_BOTH
    },
    
    // Daftar file urutan scene (Layar/Kondisi) yang dimuat dalam game.
    // Elemen pertama dalam array ('Boot') akan langsung dijalankan paling awal saat game dimulai.
    scene: [
        Boot,        // Persiapan awal (memuat gambar background minimal)
        Preloader,   // Layar loading yang bertugas menarik semua aset/gambar besar (ular, apel)
        MainMenu,    // Layar mulai permainan
        MainGame,    // Tempat pertempuran Snake sesungguhnya
        GameOver     // Layar skor dan retry
    ]
};

// Fungsi Export utama yang membungkus inisialisasi Object Game Phaser agar bisa dipanggil dari luar (seperti file main.js dari Vue/React/HTML biasa)
const StartGame = (parent) => {
    // Membuat instance Game baru dengan memasukkan konfigurasi yang diracik di atas
    return new Game({ ...config, parent });
}

export default StartGame;
