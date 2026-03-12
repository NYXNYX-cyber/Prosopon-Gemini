import Phaser from 'phaser';

const TILE_SIZE = 16;
const SCALE = 2; // We scale the tiles by 2x effectively making them 32x32
const EFFECTIVE_TILE_SIZE = TILE_SIZE * SCALE;

const MAP_COLS = 50;  // 1600px wide
const MAP_ROWS = 28;  // 896px high
const WORLD_WIDTH = MAP_COLS * EFFECTIVE_TILE_SIZE;
const WORLD_HEIGHT = MAP_ROWS * EFFECTIVE_TILE_SIZE;

const GAME_W = 800;
const GAME_H = 450;

// Tile dictionary based on the grid screenshot
const TILE = {
  TOP_L: 0, TOP_M: 2, TOP_R: 5,
  WAL_L: 10, WAL_M: 12, WAL_R: 15,
  FLR_L: 20, FLR_M: 22, FLR_VAR: 23, FLR_R: 25,
  BOT_L: 30, BOT_M: 32, BOT_R: 35,
  TORCH: 91,
  EMPTY: 100
};

const CHAR_MAP = {
  ' ': 100,
  '[': TILE.TOP_L, 'T': TILE.TOP_M, ']': TILE.TOP_R,
  '{': TILE.WAL_L, 'W': TILE.WAL_M, '}': TILE.WAL_R,
  'L': TILE.FLR_L, '.': TILE.FLR_M, ',': TILE.FLR_VAR, 'R': TILE.FLR_R,
  '<': TILE.BOT_L, 'B': TILE.BOT_M, '>': TILE.BOT_R,
  '*': TILE.TORCH
};

const LAY_CROSS = [
  "                                                  ",
  "                    [TTTTTTTT]                    ", 
  "                    {WW*WWWWW}                    ", 
  "                    {WWWWWW*W}                    ", 
  "                    L........R                    ", 
  "                    L........R                    ", 
  "                    L...,....R                    ", 
  "                    L........R                    ", 
  "         [TTTTTTTTTT]........[TTTTTTTTTT]         ", 
  "         {WW*WWWWWWW}........{WWWWWWW*WW}         ", 
  "         {WWWWWW*WWW}........{WW*WWWWWWW}         ", 
  "         L..............................R         ", 
  "         L..............................R         ", 
  "         L......,.................,.....R         ", 
  "         L..............................R         ", 
  "         L..............................R         ", 
  "         <BBBBBBBBBB>........<BBBBBBBBBB>         ", 
  "                    L........R                    ", 
  "                    L........R                    ", 
  "                    L...,....R                    ", 
  "                    L........R                    ", 
  "                    L........R                    ", 
  "                    L........R                    ", 
  "                    L........R                    ", 
  "                    L......,.R                    ", 
  "                    <BBBBBBBB>                    ", 
  "                                                  ",
  "                                                  ",
];

const LAY_H = [
  "                                                  ",
  "   [TTTTTTTT]                      [TTTTTTTT]     ", 
  "   {WW*WWWWW}                      {WWWWWW*W}     ", 
  "   {WWWWWW*W}                      {WW*WWWWW}     ", 
  "   L........R                      L........R     ", 
  "   L........R                      L........R     ", 
  "   L...,....R                      L....,...R     ", 
  "   L........R                      L........R     ", 
  "   L........[TTTTTTTTTTTTTTTTTTTTTT]........R     ", 
  "   L........{WW*WWWWWWWWWWWWWWWWWW*}........R     ", 
  "   L........{WWWWWWWWWWW*WWWWWWWWWW}........R     ", 
  "   L........................................R     ", 
  "   L........................................R     ", 
  "   L........................................R     ", 
  "   L........................................R     ", 
  "   L........................................R     ", 
  "   L........<BBBBBBBBBBBBBBBBBBBBBB>........R     ", 
  "   L........R                      L........R     ", 
  "   L........R                      L........R     ", 
  "   L...,....R                      L....,...R     ", 
  "   L........R                      L........R     ", 
  "   L........R                      L........R     ", 
  "   L........R                      L........R     ", 
  "   L........R                      L........R     ", 
  "   L......,.R                      L.,......R     ", 
  "   <BBBBBBBB>                      <BBBBBBBB>     ", 
  "                                                  ",
  "                                                  ",
];

const LAY_RING = [
  "                                                  ",
  "        [TTTTTTTTTTTTTTTTTTTTTTTTTTTTTT]          ", 
  "        {WW*WWWWWWWWWWWW*WWWWWWWWWWWW*W}          ", 
  "        {WWWWWWWW*WWWWWWWWWWWW*WWWWWWWW}          ", 
  "        L..............................R          ", 
  "        L..............................R          ", 
  "        L......<BBBBBBBBBBBBBBBB>......R          ", 
  "        L......R                L......R          ", 
  "        L......R                L......R          ", 
  "        L......R                L......R          ", 
  "        L......R                L......R          ", 
  "        L......R                L......R          ", 
  "        L......R                L......R          ", 
  "        L......R                L......R          ", 
  "        L......R                L......R          ", 
  "        L......R                L......R          ", 
  "        L......R                L......R          ", 
  "        L......R                L......R          ", 
  "        L......R                L......R          ", 
  "        L......R                L......R          ", 
  "        L......[TTTTTTTTTTTTTTTT]......R          ", 
  "        L......{WWWWWWW*WWWWWWWW}......R          ", 
  "        L..............................R          ", 
  "        L..............................R          ", 
  "        L..............................R          ", 
  "        <BBBBBBBBBBBBBBBBBBBBBBBBBBBBBB>          ", 
  "                                                  ",
  "                                                  ",
];

const LAY_BOSS = [
  "                                                  ",
  "     [TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT]     ", 
  "     {WWWWWWWW*WWWWWWWWWW*WWWWWWWWWW*WWWWWWW}     ", 
  "     {WWWWWWWWWWWWWWWWW*WWWWWWWWWW*WWWWWWWWW}     ", 
  "     {WW*WWWWWWW*WWWWWW*WWWWWW*WWWWWWW*WWWWW}     ", 
  "     L......................................R     ", 
  "     L......................................R     ", 
  "     L......................................R     ", 
  "     L......................................R     ", 
  "     L......................................R     ", 
  "     L......................................R     ", 
  "     L......................................R     ", 
  "     L......................................R     ", 
  "     L......................................R     ", 
  "     L......................................R     ", 
  "     L......................................R     ", 
  "     L......................................R     ", 
  "     L......................................R     ", 
  "     L......................................R     ", 
  "     L......................................R     ", 
  "     L......................................R     ", 
  "     L......................................R     ", 
  "     L......................................R     ", 
  "     L......................................R     ", 
  "     L......................................R     ", 
  "     L......................................R     ", 
  "     <BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB>     ", 
  "                                                  ",
];

export class DungeonScene extends Phaser.Scene {
  constructor() {
    super('DungeonScene');
  }

  init(data) {
    this.dungeonLevel = (data && data.level) ? data.level : 1;
    this.persistedHp = data ? data.hp : undefined;
    this.persistedCoins = data ? data.coins : undefined;
  }

  create() {
    this.isDungeonCleared = false;
    this.physics.world.gravity.y = 0;
    this.cameras.main.setBackgroundColor('#1c1117');

    // Audio: Stop all Shop BGM
    this.sound.getAll('bgm_shop').forEach(snd => snd.stop());

    // Play Dungeon BGM only if not already playing
    let isDungPlaying = false;
    this.sound.getAll('bgm_dungeon').forEach(snd => {
        if (snd.isPlaying) isDungPlaying = true;
    });

    if (!isDungPlaying && this.cache.audio.exists('bgm_dungeon')) {
        this.sound.play('bgm_dungeon', { loop: true, volume: 0.5 });
    }

    this.potionsGroup = this.physics.add.staticGroup();
    this.breakablesGroup = this.physics.add.group();
    this.enemiesGroup = this.physics.add.group(); 
    this.enemies = [];

    this.createDungeon();
    this.createPlayer();

    this.physics.add.overlap(this.player, this.potionsGroup, (player, item) => {
      if (item.isKey) {
          this.player.hasKey = true;
      } else if (item.isPotion) {
          
      } else if (item.isCoin) {
          this.player.coins += 1;
          this.game.events.emit('update-coins', this.player.coins);
          this.player.hp = Math.min(this.player.maxHp, this.player.hp + 1);
          this.game.events.emit('update-hp', this.player.hp, this.player.maxHp);
      }
      item.destroy();
    });

    this.populateProps(); // Spawns animated decorations
    this.createEnemies();

    // Start UI Overlay
    this.scene.launch('UIScene');

    this.cameras.main.setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
    // Center the camera quickly on spawn
    this.cameras.main.startFollow(this.player, true, 0.1, 0.1);
    this.cameras.main.roundPixels = true;

    this.cursors = this.input.keyboard.createCursorKeys();
    this.attackKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
    this.isAttacking = false;
    this.cameras.main.fadeIn(500);
  }

  
  generateProceduralLayout() {
    const cols = 50;
    const rows = 28;
    // Fill initially with ' ' (Void)
    const map = Array(28).fill(null).map(() => Array(50).fill(' '));
    const rooms = [];

    const carve = (r, c) => {
        if (r >= 2 && r < rows - 2 && c >= 2 && c < cols - 2) {
            map[r][c] = '.'; // Floor
        }
    };

    if (this.dungeonLevel % 4 === 0) {
        this.activeLayoutType = 'BOSS';
        const bossW = 30, bossH = 16;
        const startX = Math.floor((cols - bossW) / 2);
        const startY = Math.floor((rows - bossH) / 2);
        rooms.push({ x: startX, y: startY, w: bossW, h: bossH });
        this.playerSpawn = { x: 25, y: startY + bossH - 4 };
    } else {
        this.activeLayoutType = 'PROCEDURAL';
        const numRooms = 4 + Math.floor(Math.random() * 3);
        
        for (let i = 0; i < 30 && rooms.length < numRooms; i++) {
            const w = 7 + Math.floor(Math.random() * 5);
            const h = 7 + Math.floor(Math.random() * 4);
            const x = 3 + Math.floor(Math.random() * (cols - w - 6));
            const y = 3 + Math.floor(Math.random() * (rows - h - 6));
            
            let overlap = false;
            for (let r of rooms) {
                if (x < r.x + r.w + 3 && x + w + 3 > r.x &&
                    y < r.y + r.h + 3 && y + h + 3 > r.y) {
                    overlap = true;
                    break;
                }
            }
            if (!overlap) rooms.push({x, y, w, h});
        }
    }

    // Carve Rooms
    for (const room of rooms) {
        for (let r = room.y; r < room.y + room.h; r++) {
            for (let c = room.x; c < room.x + room.w; c++) {
                carve(r, c);
            }
        }
    }

    // Carve Corridors (Always 2 tiles wide)
    for (let i = 1; i < rooms.length; i++) {
        const r1 = rooms[i - 1];
        const r2 = rooms[i];
        let cX = Math.floor(r1.x + r1.w / 2);
        let cY = Math.floor(r1.y + r1.h / 2);
        const tX = Math.floor(r2.x + r2.w / 2);
        const tY = Math.floor(r2.y + r2.h / 2);
        
        while (cX !== tX) { 
            carve(cY, cX); carve(cY + 1, cX); 
            cX += Math.sign(tX - cX); 
        }
        while (cY !== tY) { 
            carve(cY, cX); carve(cY, cX + 1); 
            cY += Math.sign(tY - cY); 
        }
    }

    // Advanced Wall Pass: Create 2-tile high walls for perspective
    // If [r][c] is floor, then [r-1][c] is Wall Face, [r-2][c] is Wall Top
    for (let r = 2; r < rows - 1; r++) {
        for (let c = 1; c < cols - 1; c++) {
            if (map[r][c] === '.') {
                // Back Wall Pass
                if (map[r-1][c] === ' ') map[r-1][c] = 'W'; 
                if (map[r-1][c] === 'W' && map[r-2][c] === ' ') map[r-2][c] = 'T';
                
                // Side Wall Pass (Optional edges for better definition)
                if (map[r][c-1] === ' ') map[r][c-1] = '{'; // Left wall
                if (map[r][c+1] === ' ') map[r][c+1] = '}'; // Right wall
            }
        }
    }

    this.activeLayoutMap = map.map(row => row.join(''));
    this.rooms = rooms;
    
    if (this.activeLayoutType !== 'BOSS' && rooms.length > 0) {
        const firstRoom = rooms[0];
        this.playerSpawn = { 
            x: Math.floor(firstRoom.x + firstRoom.w / 2), 
            y: Math.floor(firstRoom.y + firstRoom.h / 2) 
        };
    } else if (this.activeLayoutType !== 'BOSS') {
        this.playerSpawn = { x: 25, y: 13 };
    }
  }

  createDungeon() {
    this.generateProceduralLayout();

    const levelData = Array(MAP_ROWS).fill(null).map(() => Array(MAP_COLS).fill(TILE.EMPTY));

    for (let r = 0; r < MAP_ROWS; r++) {
      const rowStr = (this.activeLayoutMap[r] || "").padEnd(MAP_COLS, " ");
      for (let c = 0; c < MAP_COLS; c++) {
        let char = rowStr[c];
        
        // Randomize floor tiles visually
        if (char === '.' && Math.random() > 0.8) char = ',';
        
        if (char === '*') {
          levelData[r][c] = TILE.WAL_M;
        } else {
          levelData[r][c] = CHAR_MAP[char] !== undefined ? CHAR_MAP[char] : TILE.EMPTY;
        }
      }
    }

    const map = this.make.tilemap({ data: levelData, tileWidth: TILE_SIZE, tileHeight: TILE_SIZE });
    const tileset = map.addTilesetImage('Dungeon_Tileset', 'Dungeon_Tileset');
    this.groundLayer = map.createLayer(0, tileset, 0, 0);
    this.groundLayer.setScale(SCALE);
    
    this.physics.world.setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

    // Only boundary tiles and walls are solid (Player walks freely on the central floor)
    // Solid-by-Default: Make EVERYTHING solid, then carve out floors
    this.groundLayer.setCollisionBetween(0, 1000); 
    this.groundLayer.setCollision([20, 21, 22, 23, 24, 25, 26, 27, 28], false);
  }

  populateProps() {
    // Shared: Torches on walls
    for (let r = 0; r < 28; r++) {
      for (let c = 0; c < 50; c++) {
        if (this.activeLayoutMap[r][c] === '*') {
           const fx = c * 32 + 16;
           const fy = r * 32 + 16;
           this.spawnBreakable(fx, fy - 16, 'torch_anim', 0).setDepth(fy - 32); 
        }
      }
    }

    if (this.activeLayoutType === 'BOSS') {
        const center = { x: 25 * 32, y: 13 * 32 };
        this.spawnPotion(center.x - 200, center.y + 100, 'flasks_1_anim'); 
        this.spawnPotion(center.x + 200, center.y + 100, 'flasks_1_anim'); 
        this.spawnKey(center.x, center.y - 200);
        return;
    }

    // Procedural distribution
    const rooms = this.rooms;
    if (!rooms || rooms.length < 1) return;

    // Room 0: Player Spawn
    const r0 = rooms[0];
    this.spawnPotion(r0.x * 32 + 32, r0.y * 32 + 32, 'flasks_1_anim');

    // Room 1: Contains the Key + enemies
    if (rooms.length > 1) {
        const r1 = rooms[1];
        this.spawnKey(r1.x * 32 + r1.w * 16, r1.y * 32 + r1.h * 16);
    } else {
        // Fallback: spawn key in the only room
        this.spawnKey(r0.x * 32 + r0.w * 16, r0.y * 32 + r0.h * 16);
    }

    // Other Rooms: Chests and Breakables
    for (let i = 2; i < rooms.length; i++) {
        const room = rooms[i];
        const cx = room.x * 32 + room.w * 16;
        const cy = room.y * 32 + room.h * 16;
        
        if (Math.random() > 0.5) {
            this.spawnChest(cx, cy, 'chest_anim', 'chest_open_anim', 10);
        } else {
            this.spawnBreakable(cx - 32, cy, 'box_1_anim', 2);
            this.spawnBreakable(cx + 32, cy, 'mini_box_2_anim', 2);
            if (Math.random() > 0.5) this.spawnPotion(cx, cy + 32, 'flasks_1_anim');
        }
    }
  }

  createPlayer() {

    const spawnX = (this.playerSpawn ? this.playerSpawn.x : 25) * EFFECTIVE_TILE_SIZE;
    const spawnY = (this.playerSpawn ? this.playerSpawn.y : 13) * EFFECTIVE_TILE_SIZE;
    this.player = this.physics.add.sprite(spawnX, spawnY, 'char_blue');
    this.player.setScale(2); 

    this.player.body.setAllowGravity(false);
    this.player.body.setSize(14, 14);
    this.player.body.setOffset(21, 38);
    this.player.body.setCollideWorldBounds(true);

    this.physics.add.collider(this.player, this.groundLayer);

    this.player.anims.play('idle', true);

    // Combat Stats
    this.player.maxHp = 5;
    this.player.hp = this.persistedHp !== undefined ? this.persistedHp : 5;
    this.player.isInvulnerable = false;
    this.player.isDead = false;
    this.player.coins = this.persistedCoins !== undefined ? this.persistedCoins : 0;
    this.player.hasKey = false;

    // Emit initial stats once UI starts
    this.time.delayedCall(50, () => {
        this.game.events.emit('update-coins', this.player.coins);
        this.game.events.emit('update-hp', this.player.hp, this.player.maxHp);
    });

    this.player.on('animationcomplete-attack', () => {
      this.isAttacking = false;
    });
  }

  damagePlayer(amount, knockbackX = 0, knockbackY = 0) {
    if (this.player.isInvulnerable || this.player.isDead) return;

    this.player.hp -= amount;
    this.game.events.emit('update-hp', this.player.hp, this.player.maxHp);

    if (this.player.hp <= 0) {
      this.player.isDead = true;
      this.player.anims.play('death', true);
      this.player.body.enable = false;
      this.physics.pause();
      
      this.game.events.emit('game-over');
      // Game Over state
      this.time.delayedCall(500, () => {
        const restartAction = () => {
          this.scene.stop('UIScene');
          this.scene.start('GameScene');
        };
        this.input.keyboard.once('keydown-ENTER', restartAction);
        if (this.input.gamepad) {
            this.input.gamepad.once('down', restartAction);
        }
      });return;
    }

    // Hit reaction
    this.player.isInvulnerable = true;
    this.player.setTint(0xff0000);
    this.cameras.main.shake(150, 0.01);
    
    // Knockback
    this.player.setVelocity(knockbackX, knockbackY);
    this.isAttacking = false;

    this.time.delayedCall(1000, () => {
      this.player.isInvulnerable = false;
      this.player.clearTint();
    });
  }

  damageEnemy(enemy, amount, dirX) {
    // If invulnerable from a previous hit, skip
    if (!enemy.active || enemy.isInvuln) return;

    enemy.hp -= amount;
    
    // Add small invulnerability window to enemies to prevent instant multi-hits from one swing
    enemy.isInvuln = true;
    this.time.delayedCall(200, () => { if (enemy.active) enemy.isInvuln = false; });
    
    if (enemy.isBoss && enemy.hpBarFg) {
        enemy.hpBarFg.clear();
        enemy.hpBarFg.fillStyle(0xff0000, 1);
        const ratio = Math.max(0, enemy.hp / enemy.maxHp);
        enemy.hpBarFg.fillRect(-48, -68, 96 * ratio, 8);
    }
    
    enemy.setTint(0xff0000);
    this.time.delayedCall(150, () => enemy.clearTint());

    if (enemy.hp <= 0) {
      if (enemy.isBoss && enemy.hpBarBg) {
          enemy.hpBarBg.destroy();
          enemy.hpBarFg.destroy();
      }
      if (Math.random() > 0.5) {
        this.spawnCoin(enemy.x, enemy.y);
      }
      enemy.destroy();
      
      this.time.delayedCall(100, () => {
          if (!this.isDungeonCleared && this.enemiesGroup.countActive(true) === 0) {
              this.isDungeonCleared = true;
              this.spawnClearPortals();
          }
      });
    } else {
      // Knockback loop interrupt
      enemy.state = 'KNOCKED';
      enemy.setVelocity(dirX * 150, 0);
      this.time.delayedCall(300, () => { if (enemy.active) enemy.state = 'CHASE'; });
    }
  }

  spawnBoss(x, y) {
    const boss = this.enemiesGroup.create(x, y, 'skeleton_idle');
    boss.body.setAllowGravity(false);
    boss.setScale(4.5); 
    boss.setTint(0xff0000); 
    boss.body.setSize(16, 26);
    boss.body.setOffset(8, 6);
    
    boss.hp = 15 + (this.dungeonLevel * 5); 
    boss.maxHp = boss.hp;
    boss.isBoss = true;
    boss.state = 'PATROL';
    boss.customDir = 1;
    boss.setVelocityX(100);
    boss.anims.play('skeleton_walk');
    
    // Health Bar
    boss.hpBarBg = this.add.graphics();
    boss.hpBarFg = this.add.graphics();
    boss.hpBarBg.setDepth(2000);
    boss.hpBarFg.setDepth(2001);
    
    boss.hpBarBg.fillStyle(0x000000, 0.8);
    boss.hpBarBg.fillRect(-50, -70, 100, 12);
    
    boss.hpBarFg.fillStyle(0xff0000, 1);
    boss.hpBarFg.fillRect(-48, -68, 96, 8);
    
    this.enemies.push(boss);
  }

  spawnEnemy(x, y) {
    const enemy = this.physics.add.sprite(x, y, 'skeleton_idle');
    enemy.setScale(2);
    enemy.body.setSize(14, 20);
    enemy.body.setOffset(9, 12);
    enemy.body.setCollideWorldBounds(true);
    enemy.body.setAllowGravity(false);
    
    this.physics.add.collider(enemy, this.groundLayer);
    
    // AI Stats
    enemy.hp = 3;
    enemy.state = 'PATROL'; // PATROL, CHASE, KNOCKED
    enemy.customDir = -1; // -1 for left, 1 for right
    
    enemy.anims.play('skeleton_walk', true);
    enemy.setVelocityX(70 * enemy.customDir);
    enemy.flipX = true;

    // A repeating timer for wandering behavior (only applies in PATROL state)
    this.time.addEvent({
      delay: 2000 + Math.random() * 1000, 
      callback: () => {
        if (!enemy || !enemy.active || enemy.state !== 'PATROL') return;
        enemy.customDir *= -1; 
        enemy.setVelocityX(70 * enemy.customDir);
        enemy.flipX = enemy.customDir < 0; 
      },
      loop: true
    });

    this.enemiesGroup.add(enemy);
    this.enemies.push(enemy);
  }

  
  
  
  spawnCoin(x, y) {
    const coin = this.potionsGroup.create(x, y, 'coin_1');
    coin.setScale(3);
    coin.anims.play('coin_anim');
    coin.isCoin = true;
    return coin;
  }

  spawnKey(x, y) {
    const key = this.potionsGroup.create(x, y, 'keys_1_1');
    key.setScale(3);
    key.anims.play('keys_1_anim');
    key.isKey = true;
    return key;
  }

  spawnPotion(x, y, animKey = 'flasks_1_anim') {
    const potion = this.potionsGroup.create(x, y, 'flasks_1_1');
    potion.setScale(3);
    potion.anims.play(animKey);
    potion.isPotion = true;
    return potion;
  }

  spawnChest(x, y, idleAnim = 'chest_anim', openAnim = 'chest_open_anim', coins = 10) {
    const chest = this.physics.add.sprite(x, y, 'chest_1');
    chest.setScale(3);
    chest.anims.play(idleAnim);
    chest.body.setAllowGravity(false);
    chest.body.setImmovable(true);
    
    chest.isChest = true;
    chest.coins = coins;
    chest.openAnim = openAnim;
    
    this.physics.add.collider(this.player, chest, () => {
        if (chest.isChest && !chest.isOpened) {
            chest.isOpened = true;
            chest.anims.play(chest.openAnim);
            this.player.coins += chest.coins;
            this.game.events.emit('update-coins', this.player.coins);
        }
    });

    return chest;
  }

  spawnBreakable(x, y, animKey, coins = 2) {
    const obj = this.breakablesGroup.create(x, y, 'box_1_1');
    obj.setScale(3);
    obj.anims.play(animKey);
    obj.body.setAllowGravity(false);
    obj.body.setImmovable(true);
    
    obj.hp = 1;
    obj.coins = coins;
    obj.isBreakable = true;
    
    this.physics.add.collider(this.player, obj);
    
    return obj;
  }

  createEnemies() {

    if (this.activeLayoutType === 'BOSS') {
        this.spawnBoss(25 * 32, 10 * 32);
        return;
    }

    const rooms = this.rooms;
    if (!rooms) return;

    for (let i = 1; i < rooms.length; i++) {
        const room = rooms[i];
        const numEnemies = Math.floor(Math.random() * 2) + 1; // 1 or 2
        
        for (let j = 0; j < numEnemies; j++) {
            const ex = (room.x + 2 + Math.floor(Math.random() * (room.w - 4))) * 32;
            const ey = (room.y + 2 + Math.floor(Math.random() * (room.h - 4))) * 32;
            this.spawnEnemy(ex, ey);
        }
    }
  }

  update() {

    if (this.player.isDead) return;

    // Realtime 2.5D Depth Sorting
    this.player.setDepth(this.player.y);
    this.enemies.forEach(e => {
        if (e && e.active) {
            e.setDepth(e.y);
            if (e.isBoss && e.hpBarBg) {
                e.hpBarBg.x = e.x;
                e.hpBarBg.y = e.y;
                e.hpBarFg.x = e.x;
                e.hpBarFg.y = e.y;
            }
        }
    });

    // Enemy AI Update Loop
    this.enemies.forEach(enemy => {
        if (!enemy.active) return;
        
        const dist = Phaser.Math.Distance.Between(this.player.x, this.player.y, enemy.x, enemy.y);
        
        if (enemy.state !== 'KNOCKED') {
            const engageDist = enemy.isBoss ? 500 : 180;
            const chaseSpeed = enemy.isBoss ? 130 : 80;
            const patrolSpeed = enemy.isBoss ? 100 : 70;
            if (dist < engageDist) {
                // CHASE logic
                enemy.state = 'CHASE';
                this.physics.moveToObject(enemy, this.player, chaseSpeed);
                enemy.flipX = enemy.body.velocity.x < 0;
            } else if (dist >= engageDist && enemy.state === 'CHASE') {
                // Stop pursuing, go back to Patrol
                enemy.state = 'PATROL';
                enemy.setVelocityX(patrolSpeed * enemy.customDir);
                enemy.setVelocityY(0);
                enemy.flipX = enemy.customDir < 0;
            }
        }

        // Deal damage logic if bumping player
        const hitRadius = enemy.isBoss ? 50 : 32;
        if (dist < hitRadius && enemy.state !== 'KNOCKED') {
            const dx = this.player.x - enemy.x;
            const dy = this.player.y - enemy.y;
            const mag = Math.sqrt(dx * dx + dy * dy) || 1;
            const dmg = enemy.isBoss ? 2 : 1; 
            this.damagePlayer(dmg, (dx/mag) * 300, (dy/mag) * 300);
        }
    });

    if (this.isAttacking) {
        // Safety timeout for attack state (e.g. if animation hangs)
        if (!this.player.anims.isPlaying || this.player.anims.currentAnim.key !== 'attack') {
            this.isAttacking = false;
        }
        return;
    }

    // Movement
    const speed = 250;
    let velX = 0;
    let velY = 0;

    const pad = this.input.gamepad.pad1;
    const padL = pad && (pad.left || pad.axes[0].getValue() < -0.3);
    const padR = pad && (pad.right || pad.axes[0].getValue() > 0.3);
    const padU = pad && (pad.up || pad.axes[1].getValue() < -0.3);
    const padD = pad && (pad.down || pad.axes[1].getValue() > 0.3);

    // Prevent immediate movement if knocked back 
    if (!this.player.isInvulnerable) {
        if (this.cursors.left.isDown || padL) velX = -speed;
        else if (this.cursors.right.isDown || padR) velX = speed;

        if (this.cursors.up.isDown || padU) velY = -speed;
        else if (this.cursors.down.isDown || padD) velY = speed;

        if (velX !== 0 && velY !== 0) {
          velX *= 0.7071;
          velY *= 0.7071;
        }

        this.player.setVelocity(velX, velY);

        if (velX !== 0 || velY !== 0) {
          this.player.anims.play('run', true);
          if (velX < 0) this.player.flipX = true;
          else if (velX > 0) this.player.flipX = false;
        } else {
          this.player.anims.play('idle', true);
        }
    }

    // ATTACK
    const padHit = pad && (pad.A || pad.B || pad.X || pad.Y || pad.R1 || pad.R2);
    let justHit = Phaser.Input.Keyboard.JustDown(this.attackKey);
    if (padHit) {
        if (!this.padHitDown) { justHit = true; this.padHitDown = true; }
    } else {
        this.padHitDown = false;
    }

    if (justHit) {
      this.isAttacking = true;
      this.player.setVelocity(0, 0);
      this.player.anims.play('attack', true);
      
      // Spawn Weapon Hitbox Zone
      const offset = this.player.flipX ? -32 : 32;
      const hitbox = this.add.zone(this.player.x + offset, this.player.y, 40, 50);
      this.physics.add.existing(hitbox);
      hitbox.body.setAllowGravity(false);
      
      this.physics.add.overlap(hitbox, this.enemiesGroup, (box, enemy) => {
        if (enemy.active) {
          this.damageEnemy(enemy, 1, this.player.flipX ? -1 : 1);
        }
        box.body.enable = false;
      });
      
      this.physics.add.overlap(hitbox, this.breakablesGroup, (box, obj) => {
          if (obj.active) {
              obj.destroy();
              this.spawnPotion(obj.x, obj.y);
          }
          box.body.enable = false;
      });
      
      this.time.delayedCall(150, () => {
        if (hitbox && hitbox.active) hitbox.destroy();
      });
    }
  }

  spawnClearPortals() {
    let cx = 25 * 32;
    let cy = 13 * 32;
    
    if (this.activeLayoutType !== 'BOSS' && this.rooms && this.rooms.length > 0) {
        const lastRoom = this.rooms[this.rooms.length - 1];
        cx = lastRoom.x * 32 + (lastRoom.w * 16);
        cy = lastRoom.y * 32 + (lastRoom.h * 16);
    }
    
    // Announce
    const { width, height } = this.cameras.main;
    this.add.text(cx, cy - 100, this.activeLayoutType === 'BOSS' ? 'BOSS DEFEATED!' : 'DUNGEON CLEARED!', {
        fontSize: '32px', color: '#f1c40f', fontFamily: 'monospace', fontWeight: 'bold'
    }).setOrigin(0.5).setDepth(1000);
    
    // Portal 1: Shop
    const shopPortal = this.add.graphics();
    shopPortal.fillStyle(0x000000, 0.8);
    shopPortal.fillEllipse(cx - 80, cy, 40, 20);
    
    this.add.text(cx - 80, cy - 30, '[ Shop ]', {
        fontSize: '16px', color: '#ffffff', fontFamily: 'monospace', fontWeight: 'bold'
    }).setOrigin(0.5).setDepth(1000);
    
    const shopZone = this.physics.add.sprite(cx - 80, cy, 'coin_1');
    shopZone.setVisible(false);
    shopZone.body.setSize(20, 20);
    shopZone.body.setAllowGravity(false);
    
    // Add cool-down timer logic for the warning text
    let warningTimer = 0;
    const showWarning = (x, y) => {
        if (this.time.now < warningTimer) return;
        warningTimer = this.time.now + 2000;
        
        const txt = this.add.text(x, y - 40, "Requires Dungeon Key!", {
            fontSize: '14px', color: '#ff0000', fontWeight: 'bold', fontFamily: 'monospace'
        }).setOrigin(0.5).setDepth(1200);
        
        this.tweens.add({ targets: txt, y: y - 60, alpha: 0, duration: 1500, onComplete: () => txt.destroy() });
    };

    this.physics.add.overlap(this.player, shopZone, () => {
        if (!this.player.isDead) {
            if (this.player.hasKey) {
                this.scene.stop('UIScene');
                this.scene.start('GameScene');
            } else {
                showWarning(cx - 80, cy);
            }
        }
    });

    // Portal 2: Deeper
    const deepPortal = this.add.graphics();
    deepPortal.fillStyle(0x3a006c, 0.9);
    deepPortal.fillEllipse(cx + 80, cy, 40, 20);
    
    this.add.text(cx + 80, cy - 30, `[ Deeper Lvl. ${this.dungeonLevel + 1} ]`, {
        fontSize: '16px', color: '#e066ff', fontFamily: 'monospace', fontWeight: 'bold'
    }).setOrigin(0.5).setDepth(1000);
    
    const deepZone = this.physics.add.sprite(cx + 80, cy, 'coin_1');
    deepZone.setVisible(false);
    deepZone.body.setSize(20, 20);
    deepZone.body.setAllowGravity(false);

    this.physics.add.overlap(this.player, deepZone, () => {
        if (!this.player.isDead) {
            if (this.player.hasKey) {
                this.scene.stop('UIScene');
                this.scene.restart({ 
                    level: this.dungeonLevel + 1,
                    hp: this.player.hp,          
                    coins: this.player.coins     
                });
            } else {
                showWarning(cx + 80, cy);
            }
        }
    });
  }
}
