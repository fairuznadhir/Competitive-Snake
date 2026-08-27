import { Scene } from 'phaser';

// Scene ini digunakan untuk menampilkan layar akhir setelah permainan selesai (Game Over)
export class GameOver extends Scene
{
    constructor ()
    {
        // Mendefinisikan id scene sebagai 'GameOver'
        super('GameOver');
    }

    // Fungsi bawaan Phaser yang akan dipanggil PERTAMA KALI sebelum create() setiap kali scene ini dimulai
    // Parameternya (data) berisi objek yang dikirim dari scene sebelumnya (`this.scene.start('GameOver', data)`)
    init(data) {
        // Menerima hasil pertandingan (Contoh: "Player Wins!", "Bot Wins!", "Draw!")
        // Atau jadikan "Game Over" sebagai fallback/nilai bawaan jika kosong.
        this.result = data.result || "Game Over";
        
        // Menerima stat panjang akhir pemain
        this.playerLength = data.playerLength || 0;
        
        // Menerima stat panjang akhir bot
        this.botLength = data.botLength || 0;
    }

    // Menggambarkan wujud elemen-elemen UI ke layar
    create ()
    {
        // Ubah latar belakang menjadi merah untuk memberi kesan dramatis Game Over
        this.cameras.main.setBackgroundColor('#ff0000');

        // Menampilkan teks besar di tengah atas yang menunjukkan status (Menang/Kalah/Seri)
        this.add.text(512, 300, this.result, {
            fontFamily: 'Arial Black', fontSize: 64, color: '#ffffff',
            stroke: '#000000', strokeThickness: 8,
            align: 'center'
        }).setOrigin(0.5); // Posisi origin di tengah agar teks benar-benar di kordinat 512, 300 secara presisi rata tengah

        // Menampilkan teks informasi rincian skor panjang kedua ular di tengah layar
        this.add.text(512, 400, `Player Length: ${this.playerLength} | Bot Length: ${this.botLength}`, {
            fontFamily: 'Arial', fontSize: 32, color: '#ffffff',
            align: 'center'
        }).setOrigin(0.5);

        // Menampilkan teks panduan kecil bagi pemain untuk mengulang permainan
        this.add.text(512, 500, 'Click to Restart', {
            fontFamily: 'Arial', fontSize: 24, color: '#ffff00', // Warna kuning
            align: 'center'
        }).setOrigin(0.5);

        // Menunggu/Mendengarkan ('once' berarti hanya aktif sekali) aksi klik/tap di sembarang tempat pada layar
        this.input.once('pointerdown', () => {
            // Memulai ulang/pindah kembali ke scene arena permainan (Game.js)
            this.scene.start('Game');
        });
    }
}
