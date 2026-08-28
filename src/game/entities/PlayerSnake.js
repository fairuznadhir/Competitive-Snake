import Snake from './Snake';

// Class PlayerSnake diturunkan (extends) dari base class Snake
export default class PlayerSnake extends Snake {
    
    constructor(scene, x, y, color, dirX, dirY) {
        // Panggil konstruktor dari class induk (Snake) untuk melakukan inisiasi dasar
        super(scene, x, y, color, dirX, dirY);

        // Inisialisasi sistem input dari Phaser
        this.cursors = scene.input.keyboard.createCursorKeys();
        
        // inisiasi input dari tombol WASD dengan addKey('HURUF')
        this.wasd = {
            up: scene.input.keyboard.addKey('W'),
            down: scene.input.keyboard.addKey('S'),
            left: scene.input.keyboard.addKey('A'),
            right: scene.input.keyboard.addKey('D')
        };
    }

    handleInput() {
        // Jika ular sudah mati, jangan terima input apa pun
        if (!this.isAlive) return;

        // Mengecek apakah pemain menekan tombol panah kiri ATAU tombol 'A'
        if (this.cursors.left.isDown || this.wasd.left.isDown) {
            this.setDirection(-1, 0); 
        } 
        // Mengecek apakah pemain menekan tombol panah kanan ATAU tombol 'D'
        else if (this.cursors.right.isDown || this.wasd.right.isDown) {
            this.setDirection(1, 0);  
        } 
        // Mengecek apakah pemain menekan tombol panah atas ATAU tombol 'W'
        else if (this.cursors.up.isDown || this.wasd.up.isDown) {
            this.setDirection(0, -1); 
        } 
        // Mengecek apakah pemain menekan tombol panah bawah ATAU tombol 'S'
        else if (this.cursors.down.isDown || this.wasd.down.isDown) {
            this.setDirection(0, 1);  
        }
    }
}
