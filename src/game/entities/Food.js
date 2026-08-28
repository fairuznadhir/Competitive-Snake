
export default class Food {
    // batasan ukuran arena tempat makanan 
    constructor(scene, gridWidth, gridHeight) {
        this.scene = scene;
        this.gridWidth = gridWidth;
        this.gridHeight = gridHeight;
        
        // Objek posisi awal
        this.position = { x: 0, y: 0 };
        
        // Memunculkan gambar apel dan meletakkan origin ukurannya di pojok kiri (0,0)
        this.sprite = scene.add.sprite(0, 0, 'apple');
        this.sprite.setOrigin(0, 0);
        
        // kedalaman gambar ini di bawah ular
        this.sprite.setDepth(5);
    }

    // memunculkan (spawn) makanan baru 
    spawn(snakes) {
        let validPosition = false;
        let x, y;

        // Looping tanpa henti untuk mencari titik kosong
        while (!validPosition) {
            // Mencari angka koordinat grid X dan Y yang benar-benar acak dalam rentang arena 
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
                // Jika posisi sudah terlanjur dibatalkan, hentikan juga loop untuk ular selanjutnya.
                if (!validPosition) break;
            }
        }

        // Posisi yang aman (tidak berada di tubuh siapapun) 
        this.position = { x, y };
        this.draw(); // posisikan sprite apel pada layar
    }

    // Fungsi visual: Sinkronisasi posisi grid matematis menjadi posisi piksel nyata di layar
    draw(cellSize = 32) {
        this.sprite.x = this.position.x * cellSize;
        this.sprite.y = this.position.y * cellSize;
        this.sprite.displayWidth = cellSize;
        this.sprite.displayHeight = cellSize;
    }
}
