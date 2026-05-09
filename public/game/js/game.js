// ==========================================
// AUDIO SYSTEM (Web Audio API Synthesizer)
// ==========================================
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
let audioInitialized = false;

function initAudio() {
    if (!audioInitialized) {
        if(audioCtx.state === 'suspended') audioCtx.resume();
        audioInitialized = true;
    }
}

function playTone(freq, type, duration, vol, slideFreq) {
    if(!audioInitialized) return;
    let osc = audioCtx.createOscillator();
    let gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    if (slideFreq) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(1, slideFreq), audioCtx.currentTime + duration);
    }
    gain.gain.setValueAtTime(vol, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + duration);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + duration);
}

function playNoise(duration, vol, filterFreq) {
    if(!audioInitialized) return;
    let bufferSize = audioCtx.sampleRate * duration;
    let buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    let data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
    }
    let noise = audioCtx.createBufferSource();
    noise.buffer = buffer;
    let gain = audioCtx.createGain();
    gain.gain.setValueAtTime(vol, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + duration);
    let filter = audioCtx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = filterFreq || 1000;
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(audioCtx.destination);
    noise.start();
}

function playSFX(type) {
    switch(type) {
        case 'punch':
            playTone(150, 'sine', 0.2, 1, 50);
            playNoise(0.1, 0.5, 800);
            break;
        case 'kick':
            playTone(180, 'triangle', 0.3, 1, 40);
            playNoise(0.2, 0.8, 1200);
            break;
        case 'block':
            playTone(800, 'square', 0.1, 0.3, 400);
            break;
        case 'combo':
            playTone(300, 'square', 0.1, 0.5, 600);
            setTimeout(() => playTone(500, 'square', 0.1, 0.5, 800), 100);
            setTimeout(() => playTone(700, 'square', 0.1, 0.5, 1200), 200);
            setTimeout(() => { playTone(100, 'sawtooth', 0.5, 1, 20); playNoise(0.5, 1.0, 500); }, 300);
            break;
        case 'grunt':
            playTone(250, 'sawtooth', 0.3, 0.3, 80);
            setTimeout(() => playNoise(0.2, 0.2, 400), 100);
            break;
        case 'swing':
            playNoise(0.1, 0.1, 800);
            break;
        case 'jump':
            playTone(300, 'sine', 0.2, 0.3, 500);
            break;
        case 'stamina_regen':
            playTone(800, 'sine', 0.1, 0.05, 1000);
            break;
    }
}

// ==========================================
// SCENE 1: BOOT & LOADING
// ==========================================
class BootScene extends Phaser.Scene {
    constructor() { super('BootScene'); }

    preload() {
        // Loading bar visual
        let graphics = this.add.graphics();
        this.load.on('progress', (value) => {
            graphics.clear();
            graphics.fillStyle(0xff0000, 1);
            graphics.fillRect(200, 280, 400 * value, 30);
        });
        
        // Load assets
        this.load.image('pocong', 'assets/pocong.png');
        this.load.image('kunti', 'assets/kunti.png');
        this.load.image('suster', 'assets/suster.png');
    }

    create() {
        this.scene.start('MenuScene');
    }
}

// ==========================================
// SCENE 2: MAIN MENU 
// ==========================================
class MenuScene extends Phaser.Scene {
    constructor() { super('MenuScene'); }

    create() {
        let title = this.add.text(400, 150, 'HANTU GELUT', { fontSize: '48px', color: '#ff0000', fontStyle: 'bold' }).setOrigin(0.5);
        let subtitle = this.add.text(400, 200, 'Mitos Nusantara Fighting Game', { fontSize: '20px', color: '#fff' }).setOrigin(0.5);

        let btnPvE = this.add.text(400, 300, '> VS AI (Arcade)', { fontSize: '24px', color: '#fff' })
            .setOrigin(0.5).setInteractive()
            .on('pointerdown', () => { initAudio(); this.scene.start('GameScene', { mode: 'vsAI' }); })
            .on('pointerover', () => btnPvE.setColor('#ff0000'))
            .on('pointerout', () => btnPvE.setColor('#fff'));

        // Guide
        this.add.text(400, 500, 'Controls: Arrow Move | D: Punch | S: Jump | A: Kick | W: Block', { fontSize: '14px', color: '#888' }).setOrigin(0.5);
    }
}

// ==========================================
// SCENE 3: GAME CORE & COMBAT MECHANICS
// ==========================================
class GameScene extends Phaser.Scene {
    constructor() { super('GameScene'); }

    init(data) {
        this.mode = data.mode;
        
        // Karakter Database
        this.charData = {
            'Pocong': { speed: 4, dmg: 3, range: 3, comboStr: 'BCA', color: 0xffffff },
            'Kunti': { speed: 3, dmg: 3, range: 4, comboStr: 'ADA', color: 0xffaaaa },
            'Suster': { speed: 2, dmg: 5, range: 3, comboStr: 'CDC', color: 0x888888 },
        };
    }

    create() {
        // Lingkungan
        this.add.rectangle(400, 500, 800, 200, 0x222222); // Lantai
        
        // Fisik Player 1 (Kiri)
        this.p1 = this.physics.add.sprite(200, 350, 'pocong');
        // scale to fit roughly 100px height depending on generated image
        this.p1.setDisplaySize(100, 150);
        this.p1.body.setSize(this.p1.width * 0.8, this.p1.height * 0.8);
        this.p1.setCollideWorldBounds(true);
        this.p1.setGravityY(800);
        
        // Fisik Player 2 / AI (Kanan)
        this.p2 = this.physics.add.sprite(600, 350, 'kunti');
        this.p2.setDisplaySize(100, 150);
        this.p2.body.setSize(this.p2.width * 0.8, this.p2.height * 0.8);
        this.p2.setCollideWorldBounds(true);
        this.p2.setGravityY(800);
        
        // Kotak Serangan (AABB)
        this.p1AttackRange = this.add.rectangle(0, 0, 80, 20, 0xffff00, 0.5);
        this.physics.add.existing(this.p1AttackRange);
        this.p1AttackRange.body.setAllowGravity(false);
        this.p1AttackRange.setVisible(false);

        // Stats Player 1
        this.p1Stats = { hp: 100, stamina: 100, finisher: 0, fatigue: false };
        this.p2Stats = { hp: 100, stamina: 100, finisher: 0, fatigue: false };

        this.p1Jumps = 0;

        // Input Setup
        this.cursors = this.input.keyboard.createCursorKeys();
        this.keys = this.input.keyboard.addKeys('W,A,S,D,B,C');
        
        // Input Buffer untuk Combo
        this.inputBuffer = '';
        this.bufferTimer = null;

        // UI Setup
        this.createUI();

        // Stamina Auto-Regen
        this.time.addEvent({
            delay: 1500, 
            callback: () => {
                let p1StaminaGained = false;
                if (this.p1Stats.stamina < 100) {
                    this.p1Stats.stamina = Math.min(100, this.p1Stats.stamina + 10);
                    p1StaminaGained = true;
                }
                
                let p2StaminaGained = false;
                if (this.p2Stats.stamina < 100) {
                    this.p2Stats.stamina = Math.min(100, this.p2Stats.stamina + 10);
                    p2StaminaGained = true;
                }

                if (p1StaminaGained || p2StaminaGained) {
                    playSFX('stamina_regen');
                    if (p1StaminaGained) {
                        this.stmBar1.setFillStyle(0xffffff);
                        setTimeout(() => this.stmBar1 && this.stmBar1.setFillStyle(0x00aaff), 150);
                    }
                    if (p2StaminaGained) {
                        this.stmBar2.setFillStyle(0xffffff);
                        setTimeout(() => this.stmBar2 && this.stmBar2.setFillStyle(0x00aaff), 150);
                    }
                }

                if (this.p1Stats.stamina > 0) this.p1Stats.fatigue = false;
                this.updateUI();
            },
            loop: true
        });

        // Create simple particle texture
        let gfx = this.make.graphics({ x: 0, y: 0, add: false });
        gfx.fillStyle(0xff0000, 1);
        gfx.fillCircle(4, 4, 4);
        gfx.generateTexture('blood', 8, 8);

        // Particle Emitter
        this.hitParticles = this.add.particles(0, 0, 'blood', {
            speed: { min: 100, max: 300 },
            angle: { min: -135, max: -45 },
            gravityY: 500,
            lifespan: 400,
            scale: { start: 1, end: 0 },
            emitting: false
        });

        // Event listener untuk Input Hit
        this.input.keyboard.on('keydown', this.handleInput, this);
    }

    createUI() {
        this.add.text(20, 20, 'P1 POCONG (HP / STM / FIN)', { color: '#fff' });
        this.hpBar1 = this.add.rectangle(20, 40, 200, 15, 0x00ff00).setOrigin(0);
        this.stmBar1 = this.add.rectangle(20, 60, 200, 10, 0x00aaff).setOrigin(0);
        this.finBar1 = this.add.rectangle(20, 75, 200, 5, 0xffaa00).setOrigin(0);
        
        this.add.text(580, 20, 'P2 KUNTI (HP / STM / FIN)', { color: '#fff' }).setOrigin(1, 0);
        this.hpBar2 = this.add.rectangle(780, 40, 200, 15, 0x00ff00).setOrigin(1, 0);
        this.stmBar2 = this.add.rectangle(780, 60, 200, 10, 0x00aaff).setOrigin(1, 0);
        this.finBar2 = this.add.rectangle(780, 75, 200, 5, 0xffaa00).setOrigin(1, 0);
    }

    updateUI() {
        this.hpBar1.width = Math.max(0, this.p1Stats.hp * 2);
        this.stmBar1.width = Math.max(0, this.p1Stats.stamina * 2);
        this.finBar1.width = Math.min(200, this.p1Stats.finisher * 2);
        
        this.hpBar2.width = Math.max(0, this.p2Stats.hp * 2);
        this.stmBar2.width = Math.max(0, this.p2Stats.stamina * 2);
    }

    handleInput(e) {
        if (this.p1Stats.hp <= 0) return;
        let k = e.key.toUpperCase();
        if (['D','A','W','S','B','C'].includes(k)) {
            // Register input buffer
            this.inputBuffer += k;
            if(this.bufferTimer) clearTimeout(this.bufferTimer);
            this.bufferTimer = setTimeout(() => { this.inputBuffer = ''; }, 1000);

            // Execute Actions
            if (this.p1Stats.stamina < 15 && (k === 'A' || k === 'D')) {
                this.p1Stats.fatigue = true; 
                this.p1Stats.stamina = 0; // Kering
                return; // Cant action
            }

            if (k === 'D') { playSFX('swing'); this.performAttack('Punch', 10); }
            if (k === 'A') { playSFX('swing'); this.performAttack('Kick', 15); }
            
            this.checkComboLimit();
        }
    }

    performAttack(type, dmg) {
        this.p1Stats.stamina -= 15;
        
        // Tampilkan Hitbox
        this.p1AttackRange.x = this.p1.x + 40;
        this.p1AttackRange.y = this.p1.y;
        this.p1AttackRange.setVisible(true);

        // AABB Collision Detection dengan P2
        if (Phaser.Geom.Intersects.RectangleToRectangle(this.p1AttackRange.getBounds(), this.p2.getBounds())) {
            let finalDmg = this.p2Stats.fatigue ? dmg * 1.5 : dmg;
            
            // AI menangkis (Random 30%)
            let aiBlocked = Math.random() < 0.3; 
            
            if (aiBlocked) {
                this.p1Stats.finisher += 2;
                playSFX('block');
                // AI block efek
                this.p2.setTint(0x00aaff);
                this.cameras.main.shake(100, 0.005);
                setTimeout(() => this.p2.clearTint(), 150);
            } else {
                this.p2Stats.hp -= finalDmg;
                this.p1Stats.finisher += 5;
                
                playSFX(type.toLowerCase());
                setTimeout(() => playSFX('grunt'), 100);

                // Visual Hit Effects
                this.cameras.main.shake(150, 0.01);
                this.hitParticles.emitParticleAt(this.p2.x, this.p2.y, 10);
                this.p2.setTint(0xff0000);
                setTimeout(() => this.p2.clearTint(), 150);

                // Knockback AI
                this.p2.setVelocityX(this.p1.x < this.p2.x ? 200 : -200);
            }
        }

        setTimeout(() => this.p1AttackRange.setVisible(false), 150);
        this.updateUI();
        this.checkWin();
    }

    checkComboLimit() {
        if (this.inputBuffer.includes('BCA') && this.p1Stats.finisher >= 100) {
            // EXECUTE TWISTER KICK
            this.p1Stats.finisher = 0;
            this.inputBuffer = '';
            
            console.log("COMBO POCONG SPESIAL!");
            playSFX('combo');
            setTimeout(() => playSFX('grunt'), 300);

            this.p2Stats.hp -= 40; // Massive damage
            this.p2.setVelocityY(-400); // Launch AI
            
            // Effect
            this.cameras.main.flash(500, 255, 255, 255);
            this.cameras.main.shake(300, 0.03);
            this.hitParticles.emitParticleAt(this.p2.x, this.p2.y, 40);
            this.p2.setTint(0xff0000);
            setTimeout(() => this.p2.clearTint(), 300);

            this.updateUI();
            this.checkWin();
        }
    }

    checkWin() {
        if (this.p2Stats.hp <= 0) {
            this.scene.start('MenuScene');
            alert("PLAYER 1 WINS!");
        } else if (this.p1Stats.hp <= 0) {
            this.scene.start('MenuScene');
            alert("AI WINS!");
        }
    }

    update() {
        // Player Movement
        if (this.cursors.left.isDown) this.p1.setVelocityX(-200);
        else if (this.cursors.right.isDown) this.p1.setVelocityX(200);
        else this.p1.setVelocityX(0);

        // Jump
        let isGrounded = this.p1.body.blocked.down;
        if (isGrounded) {
            this.p1Jumps = 0;
        }

        if (Phaser.Input.Keyboard.JustDown(this.cursors.up)) {
            if (isGrounded || this.p1Jumps < 2) {
                this.p1.setVelocityY(-500);
                this.p1Jumps++;
                playSFX('jump');
            }
        }

        // AI State Machine Sederhana
        if(this.mode === 'vsAI' && this.p2Stats.hp > 0) {
            let dist = Phaser.Math.Distance.Between(this.p1.x, this.p1.y, this.p2.x, this.p2.y);
            
            if (this.p2Stats.stamina < 20) {
                // Mundur
                this.p2.setVelocityX(this.p2.x < this.p1.x ? -150 : 150); 
                // Dodge jump if close
                if (dist < 80 && this.p2.body.blocked.down && Math.random() < 0.1) {
                    this.p2.setVelocityY(-400); // dodge jump
                }
            } else if (dist > 100) {
                // Maju mendekat
                this.p2.setVelocityX(this.p2.x < this.p1.x ? 150 : -150);
                // Randomly jump to approach
                if (dist > 250 && this.p2.body.blocked.down && Math.random() < 0.02) {
                    this.p2.setVelocityY(-500); 
                }
            } else {
                this.p2.setVelocityX(0);
                // Attack randomly
                if(Math.random() < 0.08) {
                     playSFX('swing');
                     this.performAIAttack();
                     // Attempt combo if stamina is high
                     if (this.p2Stats.stamina > 60 && Math.random() < 0.4) {
                         setTimeout(() => {
                             if (this.p2Stats && this.p2Stats.hp > 0 && this.p2Stats.stamina >= 15 && Phaser.Math.Distance.Between(this.p1.x, this.p1.y, this.p2.x, this.p2.y) < 100) {
                                  playSFX('swing');
                                  this.performAIAttack();
                             }
                         }, 300);
                     }
                } else if (Math.random() < 0.02 && this.p2.body.blocked.down) {
                     // small hop
                     this.p2.setVelocityY(-300);
                }
            }
        }
    }

    performAIAttack() {
        if(this.p2Stats.stamina < 15) return;
        this.p2Stats.stamina -= 15;
        
        let dmg = 10;
        let playerBlocked = this.keys.W.isDown;

        if (Phaser.Geom.Intersects.RectangleToRectangle(this.p1.getBounds(), this.p2.getBounds())) {
            if(playerBlocked) {
                this.p1Stats.finisher += 2;
                playSFX('block');
                this.p1.setVelocityX(-50); // slight push
                this.p1.setTint(0x00aaff);
                this.cameras.main.shake(100, 0.005);
                setTimeout(() => this.p1.clearTint(), 150);
            } else {
                this.p1Stats.hp -= dmg;
                this.p1.setVelocityX(this.p1.x < this.p2.x ? -200 : 200);
                
                playSFX('punch');
                setTimeout(() => playSFX('grunt'), 100);

                // Visual Hit Effects
                this.cameras.main.shake(150, 0.01);
                this.hitParticles.emitParticleAt(this.p1.x, this.p1.y, 10);
                this.p1.setTint(0xff0000);
                setTimeout(() => this.p1.clearTint(), 150);
            }
        }
        this.updateUI();
        this.checkWin();
    }
}

// ==========================================
// MENGHIDUPKAN PHASER
// ==========================================
const config = {
    type: Phaser.AUTO,
    parent: 'game-container',
    width: 800,
    height: 600,
    physics: {
        default: 'arcade',
        arcade: { gravity: { y: 800 }, debug: false }
    },
    scene: [BootScene, MenuScene, GameScene]
};

window.onload = function() {
    new Phaser.Game(config);
};
