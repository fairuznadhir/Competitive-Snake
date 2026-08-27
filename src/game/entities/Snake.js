export default class Snake {
    // Konstruktor ini dipanggil saat kita membuat objek ular baru
    // scene: mereferensikan Phaser scene yang sedang aktif
    // x, y: posisi awal (dalam grid koordinat, bukan piksel)
    // tintColor: warna dasar untuk ular (bisa dibiarkan putih / 0xffffff)
    // dirX, dirY: arah pergerakan awal ular
    constructor(scene, x, y, tintColor, dirX = 1, dirY = 0) {
        this.scene = scene;
        
        // this.body menyimpan array dari posisi tiap bagian tubuh ular {x, y}
        // Indeks 0 selalu merupakan posisi KEPALA ular.
        this.body = []; 
        
        // this.sprites menyimpan gambar/sprite Phaser untuk setiap bagian tubuh
        // Jumlahnya akan selalu sama dengan panjang this.body
        this.sprites = []; 
        
        this.tintColor = tintColor; 
        
        // Menyimpan arah pergerakan saat ini dan arah pergerakan selanjutnya
        // Dipisah agar ular tidak bisa berbalik arah 180 derajat dalam satu langkah/tick
        this.direction = { x: dirX, y: dirY };
        this.nextDirection = { x: dirX, y: dirY };
        
        // Status apakah ular masih hidup atau sudah mati
        this.isAlive = true;
        
        // Jumlah antrean pertumbuhan ular (bertambah jika makan apel)
        this.growPending = 0;
        
        // Menambahkan kepala ular ke dalam array body pada posisi awal (x,y)
        this.body.push({ x, y });
        this.addSprite();

        // Menambahkan ekor awal (satu kotak di belakang kepala berdasarkan arah pergerakan awal)
        this.body.push({ x: x - dirX, y: y - dirY });
        this.addSprite();
    }

    // Fungsi untuk membuat sprite/gambar baru setiap kali ular bertambah panjang
    addSprite() {
        const sprite = this.scene.add.sprite(0, 0, 'head_right');
        sprite.setOrigin(0, 0); // Menjadikan titik patokan kordinat di pojok kiri atas
        sprite.setDepth(10); // Menjadikan ular berada di lapisan depan menutupi background
        
        // Jika ada warna spesifik, maka sprite akan diwarnai
        if (this.tintColor) {
            sprite.setTint(this.tintColor);
        }
        
        // Masukkan sprite baru ke array sprites
        this.sprites.push(sprite);
    }

    // Fungsi untuk mensinkronisasi arah pergerakan pada setiap langkah (tick)
    updateDirection() {
        this.direction = { ...this.nextDirection };
    }

    // Fungsi untuk mengubah arah pergerakan ular (dipanggil oleh kontrol pemain atau bot AI)
    setDirection(x, y) {
        // Mencegah ular berbalik arah 180 derajat (misal dari kanan langsung ke kiri)
        // Karena jika berbalik 180 derajat, ular akan langsung menabrak lehernya sendiri
        if (this.body.length > 1) {
            // Jika sedang bergerak vertikal (x !== 0), tidak boleh langsung bergerak ke arah horizontal lawannya (x === -direction.x)
            if (this.direction.x !== 0 && x === -this.direction.x) return;
            if (this.direction.y !== 0 && y === -this.direction.y) return;
        }
        
        // Simpan input arah ke variabel nextDirection yang akan diterapkan di langkah berikutnya
        this.nextDirection = { x, y };
    }

    // Fungsi utama yang dipanggil secara berulang untuk menggerakkan ular maju 1 kotak
    move() {
        if (!this.isAlive) return; // Jika ular mati, hentikan pergerakan

        this.updateDirection(); // Terapkan arah pergerakan terbaru

        const head = this.body[0]; // Ambil posisi kepala ular saat ini
        
        // Hitung posisi kepala yang baru (posisi lama + arah)
        const newHead = {
            x: head.x + this.direction.x,
            y: head.y + this.direction.y
        };

        // Masukkan kepala baru ke bagian paling depan array body (unshift)
        this.body.unshift(newHead);
        
        // Pastikan jumlah sprite kita cukup untuk menggambar panjang ular saat ini
        if (this.sprites.length < this.body.length) {
            this.addSprite();
        }

        // Jika ular memakan makanan (ada sisa growPending)
        if (this.growPending > 0) {
            this.growPending--; // Kurangi jatah tumbuh
            // Kita tidak menghapus ekor (pop), sehingga panjang ular bertambah
        } else {
            // Jika tidak sedang tumbuh, hapus posisi paling belakang (ekor) dari array
            // Sehingga ular terlihat bergerak maju
            this.body.pop();
        }
    }

    // Menambah jatah tumbuh ular saat makan
    grow(amount = 1) {
        this.growPending += amount;
    }

    // Mengambil posisi grid kepala ular
    getHead() {
        return this.body[0];
    }

    // Mengambil panjang ular, dihitung berdasarkan jumlah segmentasi badan ditambah calon segmentasi yang belum tumbuh
    getLength() {
        return this.body.length + this.growPending;
    }

    // Dipanggil saat ular kalah/mati
    die() {
        this.isAlive = false;
        // Mengubah warna sprite ular menjadi agak abu-abu gelap
        this.sprites.forEach(s => s.setTint(0x555555));
    }

    // Dipanggil saat ingin menghapus ular sepenuhnya dari memori / layar
    destroy() {
        this.sprites.forEach(s => s.destroy());
        this.sprites = [];
    }

    // Logika kalkulasi tekstur / sprite mana yang harus ditampilkan untuk setiap potongan tubuh
    getSegmentTexture(i) {
        const seg = this.body[i];
        
        // 1. Logika untuk KEPALA (Indeks 0)
        if (i === 0) {
            let next = this.body[1]; // Potongan leher
            if (!next) {
                // Jika hanya ada 1 segment (meskipun di game kita minimal ada 2)
                if (this.direction.x === 1) return 'head_right';
                if (this.direction.x === -1) return 'head_left';
                if (this.direction.y === -1) return 'head_up';
                if (this.direction.y === 1) return 'head_down';
                return 'head_right';
            }
            // Tentukan arah hadap kepala berdasarkan selisih posisi kepala dengan leher
            const dx = seg.x - next.x;
            const dy = seg.y - next.y;
            if (dx === 1) return 'head_right';
            if (dx === -1) return 'head_left';
            if (dy === -1) return 'head_up';
            if (dy === 1) return 'head_down';
            return 'head_right';
        }
        
        // 2. Logika untuk EKOR (Indeks paling belakang)
        if (i === this.body.length - 1) {
            const prev = this.body[i - 1]; // Potongan badan di depan ekor
            
            // Hitung selisih posisi badan di depan ekor dengan ekor itu sendiri
            const dx = prev.x - seg.x;
            const dy = prev.y - seg.y;
            
            // Misal: Jika badan di depan ekor berada di sebelah kanan (dx=1),
            // itu berarti ular sedang bergerak/menghadap ke kanan, 
            // sehingga ujung ekor harus menghadap ke kiri (menjauhi badan).
            if (dx === 1) return 'tail_left';
            if (dx === -1) return 'tail_right';
            if (dy === -1) return 'tail_down';
            if (dy === 1) return 'tail_up';
            return 'tail_left';
        }
        
        // 3. Logika untuk BADAN (berada di antara kepala dan ekor)
        const prev = this.body[i - 1]; // Bagian badan di depannya (lebih dekat ke kepala)
        const next = this.body[i + 1]; // Bagian badan di belakangnya (lebih dekat ke ekor)
        
        // Hitung jarak relatif bagian depan dan belakang terhadap potongan badan saat ini
        const px = prev.x - seg.x;
        const py = prev.y - seg.y;
        const nx = next.x - seg.x;
        const ny = next.y - seg.y;
        
        // Jika depan dan belakang berada pada garis lurus horizontal / vertikal
        if ((px === -1 && nx === 1) || (px === 1 && nx === -1)) return 'body_horizontal';
        if ((py === -1 && ny === 1) || (py === 1 && ny === -1)) return 'body_vertical';
        
        // Jika depan dan belakang membentuk sudut / tikungan (pojok)
        if ((px === -1 && ny === -1) || (nx === -1 && py === -1)) return 'body_topleft';
        if ((px === 1 && ny === -1) || (nx === 1 && py === -1)) return 'body_topright';
        if ((px === -1 && ny === 1) || (nx === -1 && py === 1)) return 'body_bottomleft';
        if ((px === 1 && ny === 1) || (nx === 1 && py === 1)) return 'body_bottomright';
        
        return 'body_horizontal'; // Fallback / default
    }

    // Fungsi untuk menggambar pembaruan posisi dan tekstur ular ke layar
    draw(cellSize = 32) {
        // Sembunyikan sprite sisa yang tidak terpakai jika array sprites lebih panjang dari panjang tubuh sebenarnya
        for (let i = this.body.length; i < this.sprites.length; i++) {
            this.sprites[i].setVisible(false);
        }

        // Loop setiap bagian tubuh ular
        for (let i = 0; i < this.body.length; i++) {
            const segment = this.body[i];
            const sprite = this.sprites[i];
            
            sprite.setVisible(true); // Pastikan sprite tampil
            
            // Ubah tekstur gambar (kepala/badan/ekor/belokan) memanggil logika getSegmentTexture di atas
            sprite.setTexture(this.getSegmentTexture(i));
            
            // Konversikan kordinat grid menjadi koordinat piksel Phaser
            // Misalnya grid x=5, dengan cellSize 32, maka x piksel menjadi 160
            sprite.x = segment.x * cellSize;
            sprite.y = segment.y * cellSize;
            
            // Sesuaikan ukuran sprite dengan ukuran grid
            sprite.displayWidth = cellSize;
            sprite.displayHeight = cellSize;
        }
    }
}
