import Phaser from 'phaser';

export class UIScene extends Phaser.Scene {
  constructor() {
    super({ key: 'UIScene' });
  }

  create() {
    this.maxHp = 5;
    this.hp = 5;

    // Draw Health Bar Background
    this.bgBar = this.add.graphics();
    this.bgBar.fillStyle(0x000000, 1);
    this.bgBar.fillRect(20, 20, 200, 24);

    // Draw Health Bar Fill
    this.hpBar = this.add.graphics();
    this.updateHealthBar();

    // Add HP Text
    this.hpText = this.add.text(26, 24, 'HP', {
      fontSize: '14px',
      color: '#ffffff',
      fontFamily: 'monospace',
      fontWeight: 'bold'
    });

    // ── COIN COUNTER ──
    this.add.sprite(700, 32, 'coin_1').setScale(3);
    this.add.text(725, 23, 'x', {
      fontSize: '16px', color: '#f1c40f', fontFamily: 'monospace', fontWeight: 'bold'
    });
    this.coinText = this.add.text(740, 20, '0', {
       fontSize: '24px', color: '#ffffff', fontFamily: 'monospace', fontWeight: 'bold'
    });

    // Listen to global game events (survives scene restarts)
    this.game.events.on('update-hp', (hp, maxHp) => {
      this.hp = hp;
      this.maxHp = maxHp;
      this.updateHealthBar();
    });

    this.game.events.on('update-coins', (count) => {
      this.coinText.setText(count.toString());
      // Quick pop animation
      this.tweens.add({
        targets: this.coinText,
        scaleX: 1.5, scaleY: 1.5,
        duration: 100, yoyo: true
      });
    });

    this.game.events.on('game-over', () => {
      const { width, height } = this.cameras.main;
      this.add.rectangle(width / 2, height / 2, width, height, 0x000000, 0.7); 
      
      this.add.text(width / 2, height / 2 - 40, 'GAME OVER', {
         fontSize: '64px', color: '#e74c3c', fontFamily: 'monospace', fontWeight: 'bold'
      }).setOrigin(0.5);

      this.add.text(width / 2, height / 2 + 30, 'PRESS [ENTER] TO RESTART', {
         fontSize: '20px', color: '#ffffff', fontFamily: 'monospace'
      }).setOrigin(0.5);
    });
  }

  updateHealthBar() {
    this.hpBar.clear();
    const percent = Math.max(0, this.hp / this.maxHp);
    
    // Color changes based on health
    let color = 0x2ecc71; // Green
    if (percent <= 0.3) color = 0xe74c3c; // Red
    else if (percent <= 0.6) color = 0xf1c40f; // Yellow

    this.hpBar.fillStyle(color, 1);
    this.hpBar.fillRect(22, 22, 196 * percent, 20);
  }
}
