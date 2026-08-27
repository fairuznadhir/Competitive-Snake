import Snake from './Snake';
import Pathfinding from '../utils/Pathfinding';

// Class BotSnake diturunkan (extends) dari base class Snake
// Class ini memiliki logika kecerdasan buatan (AI) otonom untuk bergerak otomatis mencari rute makanan dan menghindari tabrakan
export default class BotSnake extends Snake {
    
    constructor(scene, x, y, color, gridWidth, gridHeight, dirX, dirY) {
        // Memanggil inisialisasi class induk
        super(scene, x, y, color, dirX, dirY);
        
        // Bot membutuhkan informasi total lebar dan tinggi grid permainan
        // Agar dalam kalkulasi algoritmanya, si bot tahu batas-batas dinding peta yang tidak boleh dilewati
        this.gridWidth = gridWidth;
        this.gridHeight = gridHeight;
    }

    // Fungsi utama logika AI. Dipanggil sekali setiap detak interval permainan (setiap tick sebelum bergerak)
    // Menerima input:
    // food: Objek apel yang saat ini ada di arena (tujuan)
    // opponentSnake: Objek ular musuh/pemain untuk dijadikan sebagai rintangan
    calculateNextMove(food, opponentSnake) {
        if (!this.isAlive) return; // Jika bot mati, jangan lakukan apapun

        const head = this.getHead();
        
        // Array yang akan menampung seluruh koordinat grid yang berbahaya / yang merupakan rintangan
        const obstacles = [];
        
        // 1. Tambahkan badan ular AI ini sendiri sebagai rintangan
        // Perhatikan variabel myLen: jika bot tidak dalam status sedang tumbuh (growPending = 0), 
        // potongan ekor paling belakangnya akan ikut maju pada langkah berikutnya, 
        // sehingga ekor paling belakang TERSEBUT BUKAN menjadi rintangan (karena sebentar lagi bakal kosong).
        const myLen = this.body.length - (this.growPending > 0 ? 0 : 1);
        for (let i = 0; i < myLen; i++) {
            obstacles.push(this.body[i]);
        }
        
        // 2. Tambahkan badan ular musuh sebagai rintangan
        if (opponentSnake && opponentSnake.isAlive) {
            // Sama halnya seperti dirinya sendiri, hitung juga apakah musuh sedang tumbuh atau tidak.
            const oppLen = opponentSnake.body.length - (opponentSnake.growPending > 0 ? 0 : 1);
            for (let i = 0; i < oppLen; i++) {
                obstacles.push(opponentSnake.body[i]);
            }
        }

        // Panggil utilitas Algoritma A* untuk menemukan jalur terpendek dan teraman
        // Dari: Kepala bot (head.x, head.y)
        // Ke: Makanan (food.position.x, food.position.y)
        // Dengan batasan area grid dan rintangan
        const path = Pathfinding.findPath(
            head.x, head.y, 
            food.position.x, food.position.y, 
            this.gridWidth, this.gridHeight, 
            obstacles
        );

        // Jika rute/path sukses ditemukan dan tidak kosong
        if (path && path.length > 0) {
            // Kita ambil langkah/node pertama (langkah selanjutnya persis di depan kepala) dari rute tersebut
            const nextNode = path[0];
            
            // Hitung arah gerak (selisih posisi node yang dituju dengan posisi kepala saat ini)
            const dx = nextNode.x - head.x;
            const dy = nextNode.y - head.y;
            
            // Perintahkan bot bergerak ke arah hasil kalkulasi algoritma tersebut
            this.setDirection(dx, dy);
        } else {
            // FALLBACK / CADANGAN
            // Jika bot TIDAK MENEMUKAN RUTE SAMA SEKALI ke makanan 
            // (biasanya ini terjadi jika makanan tertutup oleh rintangan yang mengurung, 
            // atau bot terkurung badannya sendiri)
            
            // Jangan hanya menyerah dan berjalan lurus menabrak dinding. 
            // Coba lihat setiap 4 arah mata angin di sekitarnya.
            const dirs = [{x: 0, y: -1}, {x: 1, y: 0}, {x: 0, y: 1}, {x: -1, y: 0}];
            for (const dir of dirs) {
                const nx = head.x + dir.x; // Calon kotak selanjutnya
                const ny = head.y + dir.y;
                
                // Pengecekan 1: Jangan biarkan bot berbalik 180 derajat (bunuh diri)
                if (this.body.length > 1) {
                    if (this.direction.x !== 0 && dir.x === -this.direction.x) continue;
                    if (this.direction.y !== 0 && dir.y === -this.direction.y) continue;
                }
                
                // Pengecekan 2: Pastikan kotak calon tidak menabrak batas batas peta / dinding
                if (nx >= 0 && nx < this.gridWidth && ny >= 0 && ny < this.gridHeight) {
                    // Pengecekan 3: Pastikan kotak tersebut tidak sedang diisi rintangan (badan siapapun)
                    if (!obstacles.some(obs => obs.x === nx && obs.y === ny)) {
                        // Jika ada 1 jalan kosong, langsung belok ke situ untuk bertahan hidup selama mungkin!
                        this.setDirection(dir.x, dir.y);
                        break;
                    }
                }
            }
        }
    }
}
