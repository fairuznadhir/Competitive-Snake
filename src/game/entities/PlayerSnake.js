import Snake from './Snake';

// Class PlayerSnake diturunkan (extends) dari base class Snake
// Class ini mengelola sistem khusus untuk ular yang dimainkan pengguna, yaitu mendengarkan input keyboard
export default class PlayerSnake extends Snake {
    
    constructor(scene, x, y, color, dirX, dirY) {
        // Panggil konstruktor dari class induk (Snake) untuk melakukan inisiasi dasar
        super(scene, x, y, color, dirX, dirY);

        // Inisialisasi sistem input dari Phaser
        // createCursorKeys() akan langsung merekam input dari 4 tombol panah keyboard (Atas, Bawah, Kanan, Kiri)
        this.cursors = scene.input.keyboard.createCursorKeys();
        
        // Kita juga menginisiasi input dari tombol WASD dengan addKey('HURUF')
        this.wasd = {
            up: scene.input.keyboard.addKey('W'),
            down: scene.input.keyboard.addKey('S'),
            left: scene.input.keyboard.addKey('A'),
            right: scene.input.keyboard.addKey('D')
        };
    }

    // Fungsi handleInput() ini akan terus dipanggil oleh fungsi `update` utama dari Scene setiap frame
    handleInput() {
        // Jika ular sudah mati, hiraukan / jangan terima input apa pun
        if (!this.isAlive) return;

        // Mengecek apakah pemain menekan tombol panah kiri ATAU tombol 'A'
        if (this.cursors.left.isDown || this.wasd.left.isDown) {
            this.setDirection(-1, 0); // x:-1 (Ke kiri), y:0 (Tidak atas/bawah)
        } 
        // Mengecek apakah pemain menekan tombol panah kanan ATAU tombol 'D'
        else if (this.cursors.right.isDown || this.wasd.right.isDown) {
            this.setDirection(1, 0);  // x:1 (Ke kanan), y:0 (Tidak atas/bawah)
        } 
        // Mengecek apakah pemain menekan tombol panah atas ATAU tombol 'W'
        else if (this.cursors.up.isDown || this.wasd.up.isDown) {
            this.setDirection(0, -1); // x:0 (Tidak kiri/kanan), y:-1 (Ke atas, koordinat Y berkurang ke atas)
        } 
        // Mengecek apakah pemain menekan tombol panah bawah ATAU tombol 'S'
        else if (this.cursors.down.isDown || this.wasd.down.isDown) {
            this.setDirection(0, 1);  // x:0 (Tidak kiri/kanan), y:1 (Ke bawah, koordinat Y bertambah ke bawah)
        }
    }
}
