import { Scene } from 'phaser';
import PlayerSnake from '../entities/PlayerSnake';
import BotSnake from '../entities/BotSnake';
import Food from '../entities/Food';

// Game class diturunkan dari Phaser Scene
// Ini adalah tempat logika inti gameplay berjalan (detak interval waktu, tabrakan, kontrol kamera)
export class Game extends Scene
{
    constructor ()
    {
        // Memanggil induk dengan ID scene 'Game' yang unik, agar bisa dialihkan nanti
        super('Game');
    }

    // `create()` adalah fungsi bawaan Phaser yang akan dijalankan satu kali saat scene ini dimulai
    create ()
    {
        // 1. INisialisasi Grid dan Ukuran Peta (Board)
        this.cellSize = 32; // 1 Kotak adalah 32x32 piksel
        
        // Peta/layar berukuran 1024x768, kita hitung ada berapa kolom (Width) dan baris (Height)
        this.gridWidth = 1024 / this.cellSize; 
        this.gridHeight = 768 / this.cellSize;

        // 2. Menggambar Latar Belakang Kotak-kotak Hijau
        // Membuat object graphics untuk menggambar kotak manual
        const graphics = this.add.graphics();
        // Definisi 2 warna hijau klasik untuk kotak selang seling
        const color1 = 0xaad751; // Hijau muda (light)
        const color2 = 0xa2d149; // Hijau agak gelap

        // Melakukan nested looping untuk mengisi setiap baris dan kolom dengan kotak warna
        for (let row = 0; row < this.gridHeight; row++) {
            for (let col = 0; col < this.gridWidth; col++) {
                // Logika catur: jika jumlah indeks (baris+kolom) genap = warna1, ganjil = warna2
                graphics.fillStyle((row + col) % 2 === 0 ? color1 : color2);
                
                // Gambar isi perseginya (x, y, width, height)
                graphics.fillRect(col * this.cellSize, row * this.cellSize, this.cellSize, this.cellSize);
            }
        }
        // Letakkan papan grafik ini di layer urutan 0 (paling bawah di belakang segalanya)
        graphics.setDepth(0);

        // 3. Inisiasi Entitas Karakter dalam Game (Player, Bot, Makanan)
        
        // Player diletakkan di koordinat x:5, y:12 dan diberikan warna natural tanpa tint (0xffffff)
        // serta diinisialisasi bergerak dan ekornya searah sumbu x positif (ke kanan)
        this.player = new PlayerSnake(this, 5, 12, 0xffffff, 1, 0);

        // Bot diletakkan di koordinat x:26, y:12 dan diberi tint abu-abu gelap agar sedikit terbedakan warnanya (0xaaaaaa)
        // Diinisialisasikan kebalikan pemain, yaitu bergerak ke arah kiri (-1)
        this.bot = new BotSnake(this, 26, 12, 0xaaaaaa, this.gridWidth, this.gridHeight, -1, 0);

        // Buat apel lalu jalankan fungsi `spawn` dengan menyertakan posisi semua ular agar tak bertabrakan
        this.food = new Food(this, this.gridWidth, this.gridHeight);
        this.food.spawn([this.player, this.bot]);

        // 4. Inisiasi UI Timer / Waktu Main
        this.timeLeft = 60; // Game berjalan 60 detik
        
        // Buat Teks timer di atas layar, di tengah atas.
        this.timerText = this.add.text(512, 20, `Time: ${this.timeLeft}`, {
            fontFamily: 'Arial', fontSize: 28, color: '#ffffff',
            stroke: '#000000', strokeThickness: 4
        }).setOrigin(0.5).setDepth(20);

        // Pasang Event Timer Phaser yang akan meletup setiap 1 detik (1000 delay ms)
        this.time.addEvent({
            delay: 1000,
            callback: this.updateTimer,
            callbackScope: this,
            loop: true
        });

        // 5. Inisiasi Teks UI Skor (Panjang)
        this.scoreText = this.add.text(512, 60, `Player: ${this.player.getLength()} | Bot: ${this.bot.getLength()}`, {
            fontFamily: 'Arial', fontSize: 24, color: '#ffffff',
            stroke: '#000000', strokeThickness: 4
        }).setOrigin(0.5).setDepth(20);

        // 6. Inisiasi Sistem Gerak Berbasis Jeda Waktu (TICK SYSTEM)
        // Pada game snake klasik, ular meloncat tiap selang beberapa milidetik. Semakin kecil angkanya, game makin ngebut.
        this.tickTimer = this.time.addEvent({
            delay: 150, // Setiap 150 milidetik panggil fungsi `gameTick`
            callback: this.gameTick,
            callbackScope: this,
            loop: true
        });

        this.isGameOver = false;

        // 7. Buat UI D-Pad di layar khusus untuk pemain Mobile / Smartphone
        this.createMobileControls();
        
        // 8. Gambarkan wujud ular (posisi awal) ke layar sebelum tick dimulai
        this.player.draw(this.cellSize);
        this.bot.draw(this.cellSize);
    }

    // Fungsi tambahan pencipta D-Pad kontrol sentuh
    createMobileControls() {
        const padX = 150; // Kordinat X dasar panah pad
        const padY = 600; // Koordinat Y dasar panah pad
        const btnSize = 64; // Besaran ukuran tombol

        // Fungsi helper pembuat 1 tombol (bisa dipanggil berulang 4 kali untuk tiap panah)
        const createBtn = (x, y, text, dirX, dirY) => {
            // Kotak background warna hitam pekat dengan opacity hanya 0.4
            const btn = this.add.rectangle(x, y, btnSize, btnSize, 0x000000, 0.4).setInteractive();
            btn.setStrokeStyle(3, 0xffffff, 0.8); // Garis outline bingkai warna putih
            btn.setDepth(30);
            
            // Teks label pada tombol panahnya (↑, ↓, dsb)
            const label = this.add.text(x, y, text, { 
                fontSize: '40px', 
                color: '#ffffff',
                stroke: '#000000',
                strokeThickness: 4
            }).setOrigin(0.5).setDepth(31);
            
            // Pasang event pendengar input layar hp: saat disentuh
            btn.on('pointerdown', () => {
                btn.fillAlpha = 0.7; // Brighter when pressed (Buat agak pekat)
                if (!this.isGameOver) this.player.setDirection(dirX, dirY); // Ganti arah ular pemain
            });
            // Saat jari dilepas atau keluar tombol, kembalikan warna aslinya
            btn.on('pointerup', () => { btn.fillAlpha = 0.4; });
            btn.on('pointerout', () => { btn.fillAlpha = 0.4; });
        };

        // Buat 4 tombol berdasarkan arah x dan y gridnya
        createBtn(padX, padY - btnSize - 10, '↑', 0, -1);
        createBtn(padX, padY + btnSize + 10, '↓', 0, 1);
        createBtn(padX - btnSize - 10, padY, '←', -1, 0);
        createBtn(padX + btnSize + 10, padY, '→', 1, 0);
    }

    // Mengurangi waktu setiap detik berlalu
    updateTimer() {
        if (this.isGameOver) return;

        this.timeLeft--;
        this.timerText.setText(`Time: ${this.timeLeft}`);

        // Jika waktu 60 detik sudah habis, hentikan permainan dan tentukan menang-kalah berdasarkan panjang
        if (this.timeLeft <= 0) {
            this.handleTimeOut();
        }
    }

    // `update()` adalah metode dari Phaser yang berjalan SECARA CONTINUOUS, secepat render FPS layar.
    // Di sinilah tempat tepat mengecek respons input dari keyboard secara instan (real-time).
    update(time, delta) {
        if (!this.isGameOver) {
            // Akan segera meneruskan tekanan tombol keyboard untuk mereset "NextDirection" dari player.
            this.player.handleInput(); 
        }
    }

    // Inilah letak utama seluruh pergerakan mekanik logika game Snake. 
    // Berjalan patah-patah per 150 ms (karena ditaruh di event timer tick)
    gameTick() {
        if (this.isGameOver) return;

        // 1. Perintahkan otak AI Bot untuk menentukan langkah berikutnya
        this.bot.calculateNextMove(this.food, this.player);

        // 2. Eksekusi pergerakan ular satu langkah maju (grid)
        this.player.move();
        this.bot.move();

        // 3. Lakukan pengawasan / pengecekan tabrakan di seluruh arena
        this.checkCollisions();

        // 4. Jika masih hidup sesudah pergerakan dan cek tabrakan, re-render wujud grafis dan update angka skor panjang
        if (!this.isGameOver) {
            this.player.draw(this.cellSize);
            this.bot.draw(this.cellSize);
            this.scoreText.setText(`Player: ${this.player.getLength()} | Bot: ${this.bot.getLength()}`);
        }
    }

    // Fungsi pengawasan seluruh macam tabrakan (dengan makanan, tembok, teman, dll)
    checkCollisions() {
        // Cek kematian bunuh diri (Numbur tembok atau nabrak badan sendiri)
        let playerDied = this.checkWallCollision(this.player) || this.checkSelfCollision(this.player);
        let botDied = this.checkWallCollision(this.bot) || this.checkSelfCollision(this.bot);

        const playerHead = this.player.getHead();
        const botHead = this.bot.getHead();

        // Cek tabrakan adu kepala (Head to Head)
        let headToHead = false;
        if (playerHead.x === botHead.x && playerHead.y === botHead.y) {
            headToHead = true; // Langsung true
            // Keduanya langsung tewas di tempat
            playerDied = true;
            botDied = true;
        }

        // Jika bukan Head to Head, cek apakah nabrak badan samping musuh
        // (Misal: kepala pemain menabrak sembarang titik badan/ekor si bot)
        if (!headToHead && this.checkBodyCollision(this.player, this.bot)) {
            playerDied = true;
        }

        // Sebaliknya
        if (!headToHead && this.checkBodyCollision(this.bot, this.player)) {
            botDied = true;
        }

        // Jika ada KEMATIAN, game harus berakhir
        if (playerDied || botDied) {
            if (playerDied) this.player.die(); // Matikan pemain
            if (botDied) this.bot.die(); // Matikan bot
            
            // Re-render karena warna grafis akan diubah menjadi buram saat fungsi die() terpanggil
            this.player.draw(this.cellSize);
            this.bot.draw(this.cellSize);

            // Logika Penentuan Pemenang
            if (playerDied && botDied) {
                // Jika mati bareng (adu kepala, atau numbur tembok bebarengan tick yang sama), cek panjang
                this.determineWinnerByLength();
            } else if (playerDied) {
                // Pemain mati duluan
                this.endGame("Bot Wins!");
            } else if (botDied) {
                // Bot mati duluan
                this.endGame("Player Wins!");
            }
            return; // Karena GameOver, proses eksekusi terputus, hiraukan kode bawah (makanan)
        }

        // Cek apakah ada yang memakan makanan (Posisi kepalanya tepat berada di atas koordinat apel)
        this.checkFoodCollision(this.player);
        this.checkFoodCollision(this.bot);
    }

    // Cek menabrak dinding (koordinat diluar grid)
    checkWallCollision(snake) {
        const head = snake.getHead();
        return head.x < 0 || head.x >= this.gridWidth || head.y < 0 || head.y >= this.gridHeight;
    }

    // Cek menabrak bagian badannya sendiri (dari urutan segmen/indeks 1 ke ujung)
    checkSelfCollision(snake) {
        const head = snake.getHead();
        for (let i = 1; i < snake.body.length; i++) {
            if (head.x === snake.body[i].x && head.y === snake.body[i].y) {
                return true;
            }
        }
        return false;
    }

    // Cek menabrak badan entitas lain (misal Attacker=Pemain, Defender=Bot)
    checkBodyCollision(attacker, defender) {
        const head = attacker.getHead();
        for (let i = 0; i < defender.body.length; i++) {
            if (head.x === defender.body[i].x && head.y === defender.body[i].y) {
                return true;
            }
        }
        return false;
    }

    // Cek pemakanan apel
    checkFoodCollision(snake) {
        const head = snake.getHead();
        if (head.x === this.food.position.x && head.y === this.food.position.y) {
            // Minta ular bersangkutan untuk tumbuh ukuran ke belakang 1 kotak
            snake.grow(1);
            // Spawning apel kembali di area baru secara merata
            this.food.spawn([this.player, this.bot]);
        }
    }

    // Dipanggil saat waktu habis
    handleTimeOut() {
        this.determineWinnerByLength(); // Hitung kemenangan berdasar panjang
    }

    // Penilaian pemenang berdasar skor/panjang murni
    determineWinnerByLength() {
        const pLen = this.player.getLength();
        const bLen = this.bot.getLength();

        if (pLen > bLen) {
            this.endGame("Player Wins! (Longer)");
        } else if (bLen > pLen) {
            this.endGame("Bot Wins! (Longer)");
        } else {
            this.endGame("Draw!"); // Panjang Seri/Sama
        }
    }

    // Proses penghujung permainan
    endGame(message) {
        this.isGameOver = true;
        this.tickTimer.remove(); // Hancurkan Timer Tick GameLoop! Semuanya langsung berhenti.
        
        // Kita beri jeda efek diam "tercengang" sekitar 1.5 detik (1500 ms) sebelum ganti scene ke tulisan Game Over
        this.time.delayedCall(1500, () => {
            // Hapus semua object grafis buatan mereka untuk bersihkan memori scene
            this.player.destroy();
            this.bot.destroy();
            this.food.sprite.destroy();
            
            // Panggil file scene selanjutnya dan kirimkan parameter data historis permainan!
            this.scene.start('GameOver', { 
                result: message,
                playerLength: this.player.getLength(),
                botLength: this.bot.getLength()
            });
        });
    }
}
