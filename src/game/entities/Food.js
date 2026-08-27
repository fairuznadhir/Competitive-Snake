// Kelas ini bertanggung jawab atas apel (makanan) yang muncul secara acak
export default class Food {
    // scene: scene game saat ini
    // gridWidth & gridHeight: batasan ukuran arena tempat makanan boleh diciptakan
    constructor(scene, gridWidth, gridHeight) {
        this.scene = scene;
        this.gridWidth = gridWidth;
        this.gridHeight = gridHeight;
        
        // Objek posisi awal
        this.position = { x: 0, y: 0 };
        
        // Memunculkan gambar apel dan meletakkan origin ukurannya di pojok kiri (0,0)
        this.sprite = scene.add.sprite(0, 0, 'apple');
        this.sprite.setOrigin(0, 0);
        
        // setDepth(5) berarti kedalaman gambar ini di bawah ular (ular punya depth 10) 
        // sehingga jika ular melewatinya, apel akan berada di bawah ular tersebut, tidak menutupi.
        this.sprite.setDepth(5);
    }

    // Fungsi ini dipanggil untuk memunculkan (spawn) makanan baru 
    // Parameter `snakes` berupa kumpulan/array dari ular yang aktif
    spawn(snakes) {
        let validPosition = false;
        let x, y;

        // Looping tanpa henti untuk mencari titik kosong
        while (!validPosition) {
            // Mencari angka koordinat grid X dan Y yang benar-benar acak dalam rentang arena menggunakan matematika dasar bawaan javascript
            x = Math.floor(Math.random() * this.gridWidth);
            y = Math.floor(Math.random() * this.gridHeight);
            
            // Asumsi awal posisinya boleh diletakkan (valid)
            validPosition = true;
            
            // Kemudian kita periksa koordinat seluruh ular di peta
            for (const snake of snakes) {
                // Periksa tiap titik tubuhnya (segmen)
                for (const segment of snake.body) {
                    // Jika koordinat acak tadi kebetulan menimpa posisi segmen salah satu ular
                    if (segment.x === x && segment.y === y) {
                        validPosition = false; // Batalkan
                        break; // Hentikan pemeriksaan tubuh bagian dalamnya
                    }
                }
                // Jika posisi sudah terlanjur dibatalkan (validPosition = false), hentikan juga loop untuk ular selanjutnya.
                // Kita harus kembali merandom koordinat X dan Y yang baru
                if (!validPosition) break;
            }
        }

        // Posisi yang 100% aman (tidak berada di tubuh siapapun) sudah berhasil didapat
        this.position = { x, y };
        this.draw(); // Gambar (posisikan) sprite apel pada layar
    }

    // Fungsi visual: Sinkronisasi posisi grid matematis menjadi posisi piksel nyata di layar
    draw(cellSize = 32) {
        this.sprite.x = this.position.x * cellSize;
        this.sprite.y = this.position.y * cellSize;
        this.sprite.displayWidth = cellSize;
        this.sprite.displayHeight = cellSize;
    }
}
