// Class / Util untuk logika pathfinding (pencarian rute)
export default class Pathfinding {
    
    // Ini adalah implementasi standar algoritma A-Star (A*).
    // Algoritma ini mencari rute "terpendek" pada sistem grid berdasarkan nilai probabilitas jarak dari titik A ke titik B.
    static findPath(startX, startY, targetX, targetY, gridWidth, gridHeight, obstacles) {
        
        // Fungsi Heuristik: "Manhattan Distance".
        // Menghitung berapa jarak langkah kotak secara horizontal dan vertikal yang ditempuh 
        // dengan asumsi tidak ada rintangan sama sekali. (jarak ideal terpendek).
        const manhattan = (p1, p2) => Math.abs(p1.x - p2.x) + Math.abs(p1.y - p2.y);
        
        // Array openSet berisi daftar node/kotak yang sedang dievaluasi dan antre untuk diperiksa.
        const openSet = [];
        
        // Set closedSet berisi daftar node/kotak yang sudah selesai dievaluasi, sehingga tidak perlu dicek ulang (menghindari proses looping abadi).
        const closedSet = new Set();
        
        // Map cameFrom berguna untuk melacak jejak rute. 
        // Jika kotak C ditemukan melalui kotak B, dan B ditemukan melalui A, cameFrom akan merekam jejak baliknya (C->B, B->A).
        const cameFrom = new Map();
        
        // gScore merekam "biaya total nyata" dari kotak awal hingga mencapai kotak X
        const gScore = new Map();
        
        // fScore merupakan hasil akhir: gScore + Heuristik (Jarak perkiraan ke target). 
        // Algoritma A* akan memprioritaskan node dengan nilai fScore terendah (karena probabilitasnya paling dekat dengan tujuan)
        const fScore = new Map();

        // Helper untuk mengubah kordinat x,y menjadi bentuk kunci string (misal: "5,12") agar bisa disimpan di Map / Set.
        const nodeToString = (x, y) => `${x},${y}`;
        const startStr = nodeToString(startX, startY);
        const targetStr = nodeToString(targetX, targetY);

        // Memulai algoritma dari posisi awal kita
        openSet.push({ x: startX, y: startY });
        gScore.set(startStr, 0); // Di awal, biaya melangkah adalah 0
        fScore.set(startStr, manhattan({ x: startX, y: startY }, { x: targetX, y: targetY })); // Jarak awalnya hanyalah jarak ideal ke tujuan

        // Fungsi kecil pembantu untuk mencek apakah sebuah kotak diisi oleh rintangan
        const isObstacle = (x, y) => {
            return obstacles.some(obs => obs.x === x && obs.y === y);
        };

        // Fungsi yang mengembalikan daftar kotak valid yang bertetanggan (atas, bawah, kiri, kanan) dengan suatu kotak
        const getNeighbors = (node) => {
            const neighbors = [];
            const dirs = [{x: 0, y: -1}, {x: 1, y: 0}, {x: 0, y: 1}, {x: -1, y: 0}];
            
            for (const dir of dirs) {
                const nx = node.x + dir.x;
                const ny = node.y + dir.y;
                
                // Pastikan kotaknya ada di dalam peta/arena
                if (nx >= 0 && nx < gridWidth && ny >= 0 && ny < gridHeight) {
                    // Pastikan kotaknya tidak berisi rintangan
                    if (!isObstacle(nx, ny)) {
                        neighbors.push({ x: nx, y: ny });
                    }
                }
            }
            return neighbors;
        };

        // LOOP UTAMA ALGORITMA
        // Selama masih ada kotak yang perlu diperiksa
        while (openSet.length > 0) {
            // Kita cari node / kotak dengan fScore yang PALING RENDAH di antara daftar antrean openSet
            let currentIndex = 0;
            for (let i = 1; i < openSet.length; i++) {
                const currentStr = nodeToString(openSet[i].x, openSet[i].y);
                const bestStr = nodeToString(openSet[currentIndex].x, openSet[currentIndex].y);
                if ((fScore.get(currentStr) || Infinity) < (fScore.get(bestStr) || Infinity)) {
                    currentIndex = i; // Ini kotak yang probabilitasnya paling dekat dengan tujuan!
                }
            }

            const current = openSet[currentIndex];
            const currentStr = nodeToString(current.x, current.y);

            // Jika node yang sedang dicek ternyata adalah TARGETNYA (kita sudah sampai!)
            if (currentStr === targetStr) {
                // Proses rekontruksi rute dari titik akhir mundur ke awal
                const path = [];
                let curr = currentStr;
                // Telusuri rekaman cameFrom (jejak memori) tadi...
                while (cameFrom.has(curr)) {
                    const nodeStr = curr.split(',');
                    // Masukkan ke posisi pertama array (unshift) sehingga hasilnya terurut maju.
                    path.unshift({ x: parseInt(nodeStr[0]), y: parseInt(nodeStr[1]) });
                    curr = cameFrom.get(curr);
                }
                return path; // Kembalikan list jalurnya
            }

            // Jika belum sampai, pindahkan node ini dari openSet (antre periksa) ke closedSet (sudah beres diperiksa)
            openSet.splice(currentIndex, 1);
            closedSet.add(currentStr);

            // Ambil dan cek seluruh tetangganya
            const neighbors = getNeighbors(current);
            for (const neighbor of neighbors) {
                const neighborStr = nodeToString(neighbor.x, neighbor.y);
                
                // Jika tetangga sudah ada di closedSet, lompati, tidak perlu dicek ulang.
                if (closedSet.has(neighborStr)) continue;

                // Hitung kemungkinan gScore (biaya melangkah nyata = jarak nyata sejauh ini + 1 langkah)
                const tentativeGScore = (gScore.get(currentStr) || Infinity) + 1;

                // Cek apakah kotak tetangga ini belum ada di antrean
                const isNotInOpenSet = !openSet.some(n => n.x === neighbor.x && n.y === neighbor.y);

                // Jika kotak tetangga ini benar-benar baru bagi kita
                if (isNotInOpenSet) {
                    openSet.push(neighbor); // Masukkan ke dalam antrean (openSet) untuk dicek di loop berikutnya
                } 
                // Atau Jika ternyata tetangga ini sudah masuk di openSet dari penelusuran sebelumnya, 
                // TETAPI rute yang kita lalui ini ternyata biayanya LEBIH BESAR dari biaya lamanya, 
                // abaikan (kita nggak butuh rute jelek yang lebih muter-muter)
                else if (tentativeGScore >= (gScore.get(neighborStr) || Infinity)) {
                    continue; 
                }

                // Jika sampai sini, berarti rute ini adalah jalur TERBAIK untuk mencapai kotak tersebut (atau baru pertama kali)
                // Jadi, kita catat kotak tetangga ini didapat dari (currentStr).
                cameFrom.set(neighborStr, currentStr);
                gScore.set(neighborStr, tentativeGScore); // Update nilai G
                // Nilai F = G + Heuristik.
                fScore.set(neighborStr, tentativeGScore + manhattan(neighbor, { x: targetX, y: targetY }));
            }
        }

        // Jika array openSet sudah habis dan kita keluar loop, berarti target tak pernah ditemukan (jalan ditutup total oleh rintangan)
        return null; 
    }
}
