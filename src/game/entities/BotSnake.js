import Snake from './Snake';
import Pathfinding from '../utils/Pathfinding';

// Class BotSnake diturunkan (extends) dari base class Snake
export default class BotSnake extends Snake {
    
    constructor(scene, x, y, color, gridWidth, gridHeight, dirX, dirY) {
        // Memanggil inisialisasi class induk
        super(scene, x, y, color, dirX, dirY);
        
        // Bot membutuhkan informasi total lebar dan tinggi grid permainan
        this.gridWidth = gridWidth;
        this.gridHeight = gridHeight;
    }

    // Dipanggil sekali setiap detak interval permainan (setiap tick sebelum bergerak)
    calculateNextMove(food, opponentSnake) {
        if (!this.isAlive) return; // Jika bot mati, jangan lakukan apapun

        const head = this.getHead();
        
        // Array yang akan menampung seluruh koordinat grid yang berbahaya / yang merupakan rintangan
        const obstacles = [];
        
        // 1. Tambahkan badan ular AI ini sendiri sebagai rintangan
        const myLen = this.body.length - (this.growPending > 0 ? 0 : 1);
        for (let i = 0; i < myLen; i++) {
            obstacles.push(this.body[i]);
        }
        
        // 2. Tambahkan badan ular musuh sebagai rintangan
        if (opponentSnake && opponentSnake.isAlive) {
            // hitung juga apakah musuh sedang tumbuh atau tidak.
            const oppLen = opponentSnake.body.length - (opponentSnake.growPending > 0 ? 0 : 1);
            for (let i = 0; i < oppLen; i++) {
                obstacles.push(opponentSnake.body[i]);
            }
        }

        // Panggil utilitas Algoritma A* untuk menemukan jalur terpendek dan teraman
        const path = Pathfinding.findPath(
            head.x, head.y, 
            food.position.x, food.position.y, 
            this.gridWidth, this.gridHeight, 
            obstacles
        );

        // Jika rute/path sukses ditemukan dan tidak kosong
        if (path && path.length > 0) {
            // Kita ambil langkah/node pertama dari rute yang dikembalikan oleh algoritma A*
            const nextNode = path[0];
            
            // Hitung arah gerak (selisih posisi node yang dituju dengan posisi kepala saat ini)
            const dx = nextNode.x - head.x;
            const dy = nextNode.y - head.y;
            
            // Perintahkan bot bergerak ke arah hasil kalkulasi algoritma tersebut
            this.setDirection(dx, dy);
        } else {
            // Jika bot tidak menemukan rute ke makanan
            const dirs = [{x: 0, y: -1}, {x: 1, y: 0}, {x: 0, y: 1}, {x: -1, y: 0}];
            for (const dir of dirs) {
                const nx = head.x + dir.x; // Calon kotak selanjutnya
                const ny = head.y + dir.y;
                
                // Jangan biarkan bot berbalik 180 derajat (bunuh diri)
                if (this.body.length > 1) {
                    if (this.direction.x !== 0 && dir.x === -this.direction.x) continue;
                    if (this.direction.y !== 0 && dir.y === -this.direction.y) continue;
                }
                
                // Pastikan kotak calon tidak menabrak batas batas peta / dinding
                if (nx >= 0 && nx < this.gridWidth && ny >= 0 && ny < this.gridHeight) {
                    // Pastikan kotak tersebut tidak sedang diisi rintangan (badan siapapun)
                    if (!obstacles.some(obs => obs.x === nx && obs.y === ny)) {
                        // Jika ada 1 jalan kosong, langsung belok ke situ
                        this.setDirection(dir.x, dir.y);
                        break;
                    }
                }
            }
        }
    }
}
