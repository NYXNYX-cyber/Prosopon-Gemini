import Phaser from 'phaser';

export class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene');
  }

  preload() {
    // ── Loading bar ──────────────────────────────────
    const { width, height } = this.cameras.main;
    const barW = 320;
    const barH = 20;
    const barX = (width - barW) / 2;
    const barY = height / 2;

    const bg = this.add.rectangle(width / 2, barY + barH / 2, barW + 4, barH + 4, 0x333333);
    const bar = this.add.rectangle(barX + 2, barY + 2, 0, barH, 0xf5a623).setOrigin(0, 0);
    const label = this.add.text(width / 2, barY - 24, 'Loading…', {
      fontSize: '14px',
      color: '#cccccc',
    }).setOrigin(0.5);

    this.load.on('progress', (v) => {
      bar.width = barW * v;
    });

    // ── Assets from assets.json (hardcoded paths for reliability) ──
    const base = 'assets/oakwoods';

    // Background images
    this.load.image('bg_layer_1', `${base}/background/background_layer_1.png`);
    this.load.image('bg_layer_2', `${base}/background/background_layer_2.png`);
    this.load.image('bg_layer_3', `${base}/background/background_layer_3.png`);

    // Decorations
    this.load.image('fence_1', `${base}/decorations/fence_1.png`);
    this.load.image('fence_2', `${base}/decorations/fence_2.png`);
    this.load.image('grass_1', `${base}/decorations/grass_1.png`);
    this.load.image('grass_2', `${base}/decorations/grass_2.png`);
    this.load.image('grass_3', `${base}/decorations/grass_3.png`);
    this.load.image('lamp', `${base}/decorations/lamp.png`);
    this.load.image('rock_1', `${base}/decorations/rock_1.png`);
    this.load.image('rock_2', `${base}/decorations/rock_2.png`);
    this.load.image('rock_3', `${base}/decorations/rock_3.png`);
    this.load.image('shop', `${base}/decorations/shop.png`);
    this.load.image('sign', `${base}/decorations/sign.png`);

    // Character spritesheet — 448×392, 8 cols × 7 rows, 56×56 per frame
    this.load.spritesheet('char_blue', `${base}/character/char_blue.png`, {
      frameWidth: 56,
      frameHeight: 56,
    });

    // Shop animation spritesheet — 708×128, 6 frames, 118×128 per frame
    this.load.spritesheet('shop_anim', `${base}/decorations/shop_anim.png`, {
      frameWidth: 118,
      frameHeight: 128,
    });

    // Tileset image (loaded as an image for procedural tilemap)
    this.load.image('oak_woods_tileset', `${base}/oak_woods_tileset.png`);
    // ── Assets for Phase 5: Dungeon ────────────────────
    const dungeonBase = 'assets/dungeon';
    this.load.image('Dungeon_Tileset', `${dungeonBase}/2D Pixel Dungeon Asset Pack/character and tileset/Dungeon_Tileset.png`);
    
    // Skeleton 1 enemy animations (all 32x32 frames)
    this.load.spritesheet('skeleton_idle', `${dungeonBase}/Enemy_Animations_Set/enemies-skeleton1_idle.png`, {
      frameWidth: 32, frameHeight: 32
    });
    this.load.spritesheet('skeleton_idle', `${dungeonBase}/Enemy_Animations_Set/enemies-skeleton1_idle.png`, {
      frameWidth: 32, frameHeight: 32
    });
    this.load.spritesheet('skeleton_walk', `${dungeonBase}/Enemy_Animations_Set/enemies-skeleton1_movement.png`, {
      frameWidth: 32, frameHeight: 32
    });

    // ── Assets for Phase 8: Animated Props ───────────────
    const animSets = [
      { dir: 'chest', prefix: 'chest_' },
      { dir: 'chest', prefix: 'chest_open_' },
      { dir: 'mini_chest', prefix: 'mini_chest_' },
      { dir: 'mini_chest', prefix: 'mini_chest_open_' },
      { dir: 'coin', prefix: 'coin_' },
      { dir: 'flag', prefix: 'flag_' },
      { dir: 'flasks', prefix: 'flasks_1_' },
      { dir: 'flasks', prefix: 'flasks_2_' },
      { dir: 'flasks', prefix: 'flasks_3_' },
      { dir: 'flasks', prefix: 'flasks_4_' },
      { dir: 'keys', prefix: 'keys_1_' },
      { dir: 'keys', prefix: 'keys_2_' },
      { dir: 'box_1', prefix: 'box_1_' },
      { dir: 'box_2', prefix: 'box_2_' },
      { dir: 'mini_box_1', prefix: 'mini_box_1_' },
      { dir: 'mini_box_2', prefix: 'mini_box_2_' },
      { dir: 'flamethrower', prefix: 'flamethrower_1_' },
      { dir: 'flamethrower', prefix: 'flamethrower_2_' },
      { dir: 'torch', prefix: 'torch_' }
    ];

    animSets.forEach(set => {
      for (let i = 1; i <= 4; i++) {
        this.load.image(`${set.prefix}${i}`, `${dungeonBase}/2D Pixel Dungeon Asset Pack/items and trap_animation/${set.dir}/${set.prefix}${i}.png`);
      }
    });

    // ── Pre-load Audio for Phase 15 ──────────────────────
    this.load.audio('bgm_shop', 'assets/audio/bgm_shop.mp3');
    this.load.audio('bgm_dungeon', 'assets/audio/bgm_dungeon.mp3');
  }

  create() {
    // ── Create character animations ──────────────────
    const anims = this.anims;

    anims.create({
      key: 'idle',
      frames: anims.generateFrameNumbers('char_blue', { start: 0, end: 5 }),
      frameRate: 8,
      repeat: -1,
    });

    anims.create({
      key: 'attack',
      frames: anims.generateFrameNumbers('char_blue', { start: 8, end: 13 }),
      frameRate: 12,
      repeat: 0,
    });

    anims.create({
      key: 'run',
      frames: anims.generateFrameNumbers('char_blue', { start: 16, end: 23 }),
      frameRate: 10,
      repeat: -1,
    });

    anims.create({
      key: 'roll',
      frames: anims.generateFrameNumbers('char_blue', { start: 24, end: 31 }),
      frameRate: 12,
      repeat: 0,
    });

    anims.create({
      key: 'push',
      frames: anims.generateFrameNumbers('char_blue', { start: 32, end: 39 }),
      frameRate: 10,
      repeat: -1,
    });

    anims.create({
      key: 'death',
      frames: anims.generateFrameNumbers('char_blue', { start: 40, end: 47 }),
      frameRate: 8,
      repeat: 0,
    });

    anims.create({
      key: 'hit',
      frames: anims.generateFrameNumbers('char_blue', { start: 48, end: 51 }),
      frameRate: 8,
      repeat: 0,
    });

    // Shop animation
    anims.create({
      key: 'shop_idle',
      frames: anims.generateFrameNumbers('shop_anim', { start: 0, end: 5 }),
      frameRate: 6,
      repeat: -1,
    });

    // Enemy skeleton animations
    anims.create({
      key: 'skeleton_idle',
      frames: anims.generateFrameNumbers('skeleton_idle', { start: 0, end: 5 }),
      frameRate: 8,
      repeat: -1,
    });

    anims.create({
      key: 'skeleton_walk',
      frames: anims.generateFrameNumbers('skeleton_walk', { start: 0, end: 9 }),
      frameRate: 10,
      repeat: -1,
    });

    // ── Create Props Animations ──────────────────
    const propPrefixes = [
      'chest_', 'chest_open_', 'mini_chest_', 'coin_', 'flag_',
      'flasks_1_', 'flasks_2_', 'flasks_3_', 'flasks_4_',
      'keys_1_', 'keys_2_', 'box_1_', 'box_2_', 'mini_box_1_', 'mini_box_2_',
      'flamethrower_1_', 'flamethrower_2_', 'torch_'
    ];

    propPrefixes.forEach(prefix => {
      anims.create({
        key: `${prefix}anim`,
        frames: [
          { key: `${prefix}1` },
          { key: `${prefix}2` },
          { key: `${prefix}3` },
          { key: `${prefix}4` }
        ],
        frameRate: 6,
        repeat: -1
      });
    });

    this.scene.start('GameScene');
  }
}
