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
    type: AUTO, 
    width: 1024,
    height: 768,
    
    parent: 'game-container',
    
    // Warna background bawaan awal (biru cerah)
    backgroundColor: '#028af8',
    
    // Konfigurasi Scale (Ukuran Layar) 
    scale: {
        mode: Scale.FIT,
        autoCenter: Scale.CENTER_BOTH
    },
    
    // Daftar file urutan scene (Layar/Kondisi) yang dimuat dalam game.
    scene: [
        Boot,        // Persiapan awal (memuat gambar background minimal)
        Preloader,   // Layar loading yang bertugas menarik semua aset/gambar besar (ular, apel)
        MainMenu,    // Layar mulai permainan
        MainGame,    // Tempat pertempuran Snake sesungguhnya
        GameOver     // Layar skor dan retry
    ]
};

const StartGame = (parent) => {
    // Membuat instance Game baru dengan memasukkan konfigurasi yang diracik di atas
    return new Game({ ...config, parent });
}

export default StartGame;
