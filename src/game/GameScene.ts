import Phaser from 'phaser';

export default class GameScene extends Phaser.Scene {
  private player: Phaser.Physics.Arcade.Sprite | null = null;
  private opponent: Phaser.Physics.Arcade.Sprite | null = null;
  private cursors: Phaser.Types.Input.Keyboard.CursorKeys | null = null;
  private socket: any;
  private roomId: string | null = null;
  private playersData: any = {};
  private myId: string = '';
  private attackKey: Phaser.Input.Keyboard.Key | null = null;

  constructor() {
    super('GameScene');
  }

  init(data: { socket: any; roomId: string; players: any; myId: string }) {
    this.socket = data.socket;
    this.roomId = data.roomId;
    this.playersData = data.players;
    this.myId = data.myId;
  }

  preload() {
    // Character Blue
    this.load.spritesheet('blue_warrior', 'https://labs.phaser.io/assets/sprites/dude.png', { frameWidth: 32, frameHeight: 48 });
    // Character Pink (using different tint or same for now)
    this.load.spritesheet('pink_warrior', 'https://labs.phaser.io/assets/sprites/dude.png', { frameWidth: 32, frameHeight: 48 });
    
    this.load.image('ground', 'https://labs.phaser.io/assets/sprites/platform.png');
    this.load.image('sky', 'https://labs.phaser.io/assets/skies/space3.png');
  }

  create() {
    // Add background
    this.add.image(400, 300, 'sky').setScrollFactor(0);

    // Platforms
    const platforms = this.physics.add.staticGroup();
    platforms.create(400, 568, 'ground').setScale(2).refreshBody();
    platforms.create(600, 400, 'ground');
    platforms.create(50, 250, 'ground');
    platforms.create(750, 220, 'ground');

    // Animations
    this.anims.create({
      key: 'left',
      frames: this.anims.generateFrameNumbers('blue_warrior', { start: 0, end: 3 }),
      frameRate: 10,
      repeat: -1
    });

    this.anims.create({
      key: 'turn',
      frames: [ { key: 'blue_warrior', frame: 4 } ],
      frameRate: 20
    });

    this.anims.create({
      key: 'right',
      frames: this.anims.generateFrameNumbers('blue_warrior', { start: 5, end: 8 }),
      frameRate: 10,
      repeat: -1
    });

    // Create Players
    Object.keys(this.playersData).forEach(id => {
      const data = this.playersData[id];
      const spriteKey = data.character === 'blue' ? 'blue_warrior' : 'pink_warrior';
      const p = this.physics.add.sprite(data.x, data.y, spriteKey);
      p.setBounce(0.2);
      p.setCollideWorldBounds(true);
      
      if (id === this.myId) {
        this.player = p;
        p.setTint(0x00ffff); // Neon Blue
      } else {
        this.opponent = p;
        p.setTint(0xff00ff); // Neon Pink
      }
      
      this.physics.add.collider(p, platforms);
    });

    this.cursors = this.input.keyboard.createCursorKeys();
    this.attackKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);

    // Socket Listeners
    this.socket.on('player_moved', (data: any) => {
      if (this.opponent && data.id !== this.myId) {
        this.opponent.x = data.x;
        this.opponent.y = data.y;
        if (data.anim) this.opponent.anims.play(data.anim, true);
      }
    });

    this.socket.on('player_attacked', (data: any) => {
        if (data.targetId === this.myId) {
            // Apply damage effect
            this.player?.setTint(0xff0000);
            this.time.delayedCall(200, () => this.player?.setTint(0x00ffff));
        }
    });

    // Instructions UI
    this.add.text(16, 16, 'Use Arrows to Move, SPACE to Attack', {
      fontSize: '18px',
      color: '#00ffff',
      fontFamily: '"Orbitron", sans-serif'
    });
  }

  update() {
    if (!this.player || !this.cursors) return;

    let anim = 'turn';

    if (this.cursors.left.isDown) {
      this.player.setVelocityX(-160);
      this.player.anims.play('left', true);
      anim = 'left';
    } else if (this.cursors.right.isDown) {
      this.player.setVelocityX(160);
      this.player.anims.play('right', true);
      anim = 'right';
    } else {
      this.player.setVelocityX(0);
      this.player.anims.play('turn');
      anim = 'turn';
    }

    if (this.cursors.up.isDown && this.player.body?.touching.down) {
      this.player.setVelocityY(-330);
    }

    if (Phaser.Input.Keyboard.JustDown(this.attackKey!)) {
      this.socket.emit('player_attack', {
        roomId: this.roomId,
        targetId: this.opponent?.name || '', // simplified
        damage: 10
      });
    }

    // Emit movement
    this.socket.emit('player_move', {
      roomId: this.roomId,
      x: this.player.x,
      y: this.player.y,
      anim: anim
    });
  }
}
