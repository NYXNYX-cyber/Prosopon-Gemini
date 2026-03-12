import Phaser from 'phaser';

// ── Tile indices (0-based, row-major) from oak_woods_tileset.png ──
// Safely based on a 21-col layout where 0-2 are top grass edges, 21-23 are dirt fills.
const TILE = {
  SURFACE_LEFT:   0,    // row 0, col 0
  SURFACE_MID:    1,    // row 0, col 1
  SURFACE_RIGHT:  2,    // row 0, col 2
  FILL_LEFT:      21,   // row 1, col 0
  FILL_MID:       22,   // row 1, col 1
  FILL_RIGHT:     23,   // row 1, col 2
  EMPTY:         -1
};

// World dimensions
const TILE_SIZE = 24;
const MAP_COLS = 120; // 2880px wide map
const MAP_ROWS = 20;  // 480px high
const WORLD_WIDTH = MAP_COLS * TILE_SIZE;
const GAME_W = 800;
const GAME_H = 450;

export class GameScene extends Phaser.Scene {
  constructor() {
    super('GameScene');
  }

  create() {
    // Audio: Stop all Dungeon BGM
    this.sound.getAll('bgm_dungeon').forEach(snd => snd.stop());

    // Play Shop BGM only if not already playing
    let isShopPlaying = false;
    this.sound.getAll('bgm_shop').forEach(snd => {
        if (snd.isPlaying) isShopPlaying = true;
    });

    if (!isShopPlaying && this.cache.audio.exists('bgm_shop')) {
        this.sound.play('bgm_shop', { loop: true, volume: 0.5 });
    }

    // ── 1. Parallax background layers ────────────────
    this.bg1 = this.add.tileSprite(0, 0, GAME_W, GAME_H, 'bg_layer_1')
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setDepth(0);

    this.bg2 = this.add.tileSprite(0, 0, GAME_W, GAME_H, 'bg_layer_2')
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setDepth(1);

    this.bg3 = this.add.tileSprite(0, 0, GAME_W, GAME_H, 'bg_layer_3')
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setDepth(2);

    const scaleX = GAME_W / 320;
    const scaleY = GAME_H / 180;
    [this.bg1, this.bg2, this.bg3].forEach((bg) => {
      bg.setScale(scaleX, scaleY);
    });

    // ── 2. Tileset ground (Hand-crafted layout) ──────
    this.createGround();

    // ── 2.5. Decorations and Shop ────────────────────
    this.createDecorations();

    // ── 3. Player character ──────────────────────────
    this.createPlayer();

    // ── 4. Camera & Physics Bounds ───────────────────
    this.cameras.main.setBounds(0, 0, WORLD_WIDTH, MAP_ROWS * TILE_SIZE);
    this.physics.world.setBounds(0, 0, WORLD_WIDTH, MAP_ROWS * TILE_SIZE + 500); // EXTRA height so falling works
    this.cameras.main.startFollow(this.player, true, 0.1, 0.1);
    this.cameras.main.roundPixels = true;

    this.cursors = this.input.keyboard.createCursorKeys();
    this.attackKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
    this.isAttacking = false;
    this.isTransitioning = false;
  }

  createGround() {
    // Build a 2D array for the level
    const levelData = Array(MAP_ROWS).fill(null).map(() => Array(MAP_COLS).fill(TILE.EMPTY));

    // Helper to draw a platform block
    const drawPlatform = (startX, width, startY) => {
      for (let y = startY; y < MAP_ROWS; y++) {
        for (let x = startX; x < startX + width; x++) {
          let tileID = TILE.FILL_MID;
          if (y === startY) {
            if (x === startX) tileID = TILE.SURFACE_LEFT;
            else if (x === startX + width - 1) tileID = TILE.SURFACE_RIGHT;
            else tileID = TILE.SURFACE_MID;
          } else {
            if (x === startX) tileID = TILE.FILL_LEFT;
            else if (x === startX + width - 1) tileID = TILE.FILL_RIGHT;
          }
          levelData[y][x] = tileID;
        }
      }
    };

    // Platform 1 (Spawning platform, left side)
    drawPlatform(0, 16, 15);
    // Gap 1
    // Platform 2 (Small island)
    drawPlatform(20, 8, 14); // slightly higher
    // Gap 2
    // Platform 3 (Shop Area)
    drawPlatform(32, 40, 15);
    // Gap 3
    // Platform 4 (Further exploration)
    drawPlatform(76, 20, 16);
    // Gap 4
    // Platform 5 (End platform)
    drawPlatform(102, 18, 14);

    // Create the tilemap from the array
    const map = this.make.tilemap({
      data: levelData,
      tileWidth: TILE_SIZE,
      tileHeight: TILE_SIZE
    });

    const tileset = map.addTilesetImage('oak_woods_tileset', 'oak_woods_tileset');
    this.groundLayer = map.createLayer(0, tileset, 0, 0);
    this.groundLayer.setDepth(5);
    this.groundLayer.setCollisionByExclusion([TILE.EMPTY]);
  }

  createDecorations() {
    const decors = this.add.group();

    // ---------- Platform 1 (Spawn) ----------
    let groundY = 15 * TILE_SIZE;
    decors.add(this.add.image(100, groundY, 'fence_2').setOrigin(0.5, 1));
    decors.add(this.add.image(172, groundY, 'fence_1').setOrigin(0.5, 1));
    decors.add(this.add.image(244, groundY, 'fence_2').setOrigin(0.5, 1));
    
    decors.add(this.add.image(60, groundY, 'lamp').setOrigin(0.5, 1).setScale(1.25));
    decors.add(this.add.image(30, groundY, 'rock_3').setOrigin(0.5, 1));
    decors.add(this.add.image(300, groundY, 'lamp').setOrigin(0.5, 1).setScale(1.25));

    // ---------- Platform 2 (Island) ----------
    groundY = 14 * TILE_SIZE;
    decors.add(this.add.image(24 * TILE_SIZE, groundY, 'grass_2').setOrigin(0.5, 1));
    decors.add(this.add.image(26 * TILE_SIZE, groundY, 'rock_1').setOrigin(0.5, 1));

    // ---------- Platform 3 (Shop) ----------
    groundY = 15 * TILE_SIZE;
    const shopX = 50 * TILE_SIZE; // Middle of platform 3
    
    // The Animated Shop - scaled up
    const shop = this.add.sprite(shopX, groundY, 'shop_anim').setOrigin(0.5, 1).setScale(1.5);
    shop.play('shop_idle');
    decors.add(shop);

    // Associated props near shop
    decors.add(this.add.image(shopX - 160, groundY, 'sign').setOrigin(0.5, 1));
    decors.add(this.add.image(shopX - 120, groundY, 'grass_1').setOrigin(0.5, 1));
    decors.add(this.add.image(shopX + 180, groundY, 'rock_2').setOrigin(0.5, 1));
    decors.add(this.add.image(shopX + 220, groundY, 'lamp').setOrigin(0.5, 1).setScale(1.25));
    
    // Fence stretching right from the shop
    decors.add(this.add.image(shopX + 300, groundY, 'fence_1').setOrigin(0.5, 1));
    decors.add(this.add.image(shopX + 372, groundY, 'fence_2').setOrigin(0.5, 1));

    // ---------- Platform 4 ----------
    groundY = 16 * TILE_SIZE;
    decors.add(this.add.image(80 * TILE_SIZE, groundY, 'grass_3').setOrigin(0.5, 1));
    decors.add(this.add.image(90 * TILE_SIZE, groundY, 'grass_2').setOrigin(0.5, 1));

    // ---------- Platform 5 ----------
    groundY = 14 * TILE_SIZE;
    decors.add(this.add.image(105 * TILE_SIZE, groundY, 'lamp').setOrigin(0.5, 1).setScale(1.25));
    decors.add(this.add.image(115 * TILE_SIZE, groundY, 'sign').setOrigin(0.5, 1));

    decors.setDepth(4); // Behind player, above backgrounds
  }

  createPlayer() {
    this.player = this.physics.add.sprite(150, 100, 'char_blue');
    this.player.setDepth(10);
    this.player.setScale(2);

    this.player.body.setSize(20, 34);
    this.player.body.setOffset(18, 18);
    
    // Allow vertical falling but constrain horizontal edges
    this.player.body.setCollideWorldBounds(true);
    this.physics.world.checkCollision.down = false; 

    this.player.body.setMaxVelocityX(200);

    this.physics.add.collider(this.player, this.groundLayer);
    this.player.anims.play('idle', true);

    this.player.on('animationcomplete-attack', () => {
      this.isAttacking = false;
    });
  }

  update() {
    const camX = this.cameras.main.scrollX;
    this.bg1.tilePositionX = camX * 0.05;
    this.bg2.tilePositionX = camX * 0.15;
    this.bg3.tilePositionX = camX * 0.3;

    // Transition to Dungeon if player falls in a gap
    if (this.player.y > MAP_ROWS * TILE_SIZE - 20) {
      if (!this.isTransitioning) {
        this.isTransitioning = true;
        this.cameras.main.fadeOut(500, 0, 0, 0);
        this.time.delayedCall(500, () => {
          this.scene.start('DungeonScene', { hp: this.player.hp, coins: this.player.coins });
        });
      }
      return;
    }

    if (this.isAttacking) return;

    const speed = 200;
    const jumpForce = -450;
    const onGround = this.player.body.blocked.down;

    if (Phaser.Input.Keyboard.JustDown(this.attackKey) && onGround) {
      this.isAttacking = true;
      this.player.setVelocityX(0);
      this.player.anims.play('attack', true);
      return;
    }

    const pad = this.input.gamepad.pad1;
    const padL = pad && (pad.left || pad.axes[0].getValue() < -0.3);
    const padR = pad && (pad.right || pad.axes[0].getValue() > 0.3);
    const padJump = pad && (pad.A || pad.B || pad.X || pad.Y || pad.up);

    if (this.cursors.left.isDown || padL) {
      this.player.setVelocityX(-speed);
      this.player.flipX = true;
      if (onGround) this.player.anims.play('run', true);
    } else if (this.cursors.right.isDown || padR) {
      this.player.setVelocityX(speed);
      this.player.flipX = false;
      if (onGround) this.player.anims.play('run', true);
    } else {
      this.player.setVelocityX(0);
      if (onGround) this.player.anims.play('idle', true);
    }

    if ((this.cursors.up.isDown || padJump) && onGround) {
      this.player.setVelocityY(jumpForce);
    }
  }
}
