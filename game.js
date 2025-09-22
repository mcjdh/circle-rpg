class RoguelikeIncremental {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');

        // Game state
        this.floor = 1;
        this.gold = 0;
        this.exp = 0;
        this.skillPoints = 0;
        this.isPaused = false;
        this.gameSpeed = 1;
        this.autoPlay = false;
        this.floorActive = false;

        // Floor instance
        this.currentFloorInstance = null;
        this.enemiesKilled = 0;
        this.enemiesTotal = 10;

        // Persistent heroes
        this.heroes = [
            {
                id: 1,
                name: 'Knight',
                icon: '⚔️',
                level: 1,
                exp: 0,
                hp: 120,
                maxHp: 120,
                attack: 15,
                defense: 5,
                speed: 1.0,
                range: 40,
                attackSpeed: 1000,
                color: '#3b82f6',
                class: 'warrior'
            },
            {
                id: 2,
                name: 'Archer',
                icon: '🏹',
                level: 1,
                exp: 0,
                hp: 80,
                maxHp: 80,
                attack: 20,
                defense: 2,
                speed: 1.2,
                range: 150,
                attackSpeed: 800,
                color: '#10b981',
                class: 'ranger',
                projectile: true
            },
            {
                id: 3,
                name: 'Wizard',
                icon: '🔮',
                level: 1,
                exp: 0,
                hp: 60,
                maxHp: 60,
                attack: 30,
                defense: 1,
                speed: 0.8,
                range: 120,
                attackSpeed: 1500,
                color: '#8b5cf6',
                class: 'mage',
                projectile: true,
                aoe: true
            },
            {
                id: 4,
                name: 'Paladin',
                icon: '🛡️',
                level: 1,
                exp: 0,
                hp: 200,
                maxHp: 200,
                attack: 10,
                defense: 10,
                speed: 0.7,
                range: 40,
                attackSpeed: 1200,
                color: '#6366f1',
                class: 'tank',
                taunt: true
            }
        ];

        // Skills
        this.skills = {
            combat: [
                { id: 'atk1', name: 'Power Strike', icon: '💥', unlocked: false, cost: 1, effect: { attack: 1.1 } },
                { id: 'def1', name: 'Iron Skin', icon: '🛡️', unlocked: false, cost: 1, effect: { defense: 1.1 } },
                { id: 'spd1', name: 'Swift Boots', icon: '👟', unlocked: false, cost: 1, effect: { speed: 1.1 } },
                { id: 'hp1', name: 'Vitality', icon: '❤️', unlocked: false, cost: 1, effect: { maxHp: 1.1 } }
            ],
            passive: [
                { id: 'gold1', name: 'Greed', icon: '💰', unlocked: false, cost: 2, effect: { goldBonus: 1.2 } },
                { id: 'exp1', name: 'Wisdom', icon: '📚', unlocked: false, cost: 2, effect: { expBonus: 1.2 } },
                { id: 'crit1', name: 'Critical Eye', icon: '👁️', unlocked: false, cost: 3, effect: { critChance: 0.1 } },
                { id: 'lifesteal1', name: 'Vampirism', icon: '🩸', unlocked: false, cost: 3, effect: { lifesteal: 0.1 } }
            ]
        };

        // Shop items
        this.shopItems = [];

        // Battle entities
        this.activeHeroes = [];
        this.enemies = [];
        this.projectiles = [];
        this.effects = [];
        this.floatingTexts = [];

        this.init();
    }

    init() {
        this.resizeCanvas();
        window.addEventListener('resize', () => this.resizeCanvas());
        this.setupControls();
        this.generateShop();
        this.updateUI();
        this.renderHeroCards();
        this.renderSkills();
        this.gameLoop();
    }

    resizeCanvas() {
        const gamePanel = document.querySelector('.game-panel');
        this.canvas.width = gamePanel.clientWidth;
        this.canvas.height = gamePanel.clientHeight;
    }

    setupControls() {
        // Tab switching
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
                document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));

                btn.classList.add('active');
                const tabName = btn.dataset.tab;
                document.getElementById(`${tabName}Tab`).classList.add('active');
            });
        });

        // Battle controls
        document.getElementById('startFloorBtn').addEventListener('click', () => this.startFloor());
        document.getElementById('retreatBtn').addEventListener('click', () => this.retreat());

        document.getElementById('speedBtn').addEventListener('click', () => {
            this.gameSpeed = this.gameSpeed === 1 ? 2 : this.gameSpeed === 2 ? 3 : 1;
            document.getElementById('speedBtn').textContent = `⚡ ${this.gameSpeed}x`;
        });

        document.getElementById('pauseBtn').addEventListener('click', () => {
            this.isPaused = !this.isPaused;
            document.getElementById('pauseBtn').textContent = this.isPaused ? '▶️' : '⏸️';
        });

        document.getElementById('autoBtn').addEventListener('click', () => {
            this.autoPlay = !this.autoPlay;
            document.getElementById('autoBtn').textContent = `🔄 Auto: ${this.autoPlay ? 'ON' : 'OFF'}`;
        });

        // Shop
        document.getElementById('refreshShop').addEventListener('click', () => {
            if (this.gold >= 10) {
                this.gold -= 10;
                this.generateShop();
                this.updateUI();
            }
        });

        // Modal
        const modal = document.getElementById('heroModal');
        document.querySelector('.close-modal').addEventListener('click', () => {
            modal.style.display = 'none';
        });
    }

    startFloor() {
        if (this.floorActive) return;

        this.floorActive = true;
        this.enemiesKilled = 0;
        this.enemiesTotal = 10 + Math.floor(this.floor * 1.5);

        // Reset hero positions and health for this floor
        this.activeHeroes = this.heroes.map((hero, index) => ({
            ...hero,
            x: 100 + (index % 2) * 50,
            y: 150 + Math.floor(index / 2) * 60,
            hp: hero.maxHp,
            target: null,
            lastAttack: 0,
            state: 'idle'
        }));

        // Clear battlefield
        this.enemies = [];
        this.projectiles = [];
        this.effects = [];

        // Start spawning enemies
        this.spawnWave();

        // Update UI
        document.getElementById('startFloorBtn').disabled = true;
        document.getElementById('retreatBtn').disabled = false;
        document.getElementById('currentFloor').textContent = this.floor;
        document.getElementById('floorModifiers').textContent = this.getFloorModifier();

        this.updateUI();
    }

    retreat() {
        if (!this.floorActive) return;

        this.floorActive = false;
        this.activeHeroes = [];
        this.enemies = [];

        document.getElementById('startFloorBtn').disabled = false;
        document.getElementById('retreatBtn').disabled = true;

        // Penalty for retreating
        this.gold = Math.max(0, this.gold - Math.floor(this.floor * 5));
        this.updateUI();
    }

    getFloorModifier() {
        const modifiers = [
            'Normal Floor',
            'Elite Enemies (+50% HP)',
            'Fast Enemies (+30% Speed)',
            'Armored Foes (+50% Defense)',
            'Treasure Floor (+100% Gold)',
            'Boss Floor'
        ];

        if (this.floor % 10 === 0) return modifiers[5]; // Boss every 10 floors
        if (this.floor % 5 === 0) return modifiers[4]; // Treasure every 5
        return modifiers[Math.floor(Math.random() * 4)];
    }

    spawnWave() {
        if (!this.floorActive) return;

        const enemiesToSpawn = Math.min(3 + Math.floor(this.floor / 5), 6);

        for (let i = 0; i < enemiesToSpawn && this.enemies.length < 10; i++) {
            this.spawnEnemy();
        }

        // Schedule next wave
        if (this.enemiesKilled < this.enemiesTotal) {
            setTimeout(() => this.spawnWave(), 3000 / this.gameSpeed);
        }
    }

    spawnEnemy() {
        const types = [
            { name: 'Goblin', icon: '👺', hp: 50, attack: 10, defense: 2, speed: 1.2, color: '#ef4444' },
            { name: 'Orc', icon: '👹', hp: 100, attack: 15, defense: 5, speed: 0.8, color: '#dc2626' },
            { name: 'Skeleton', icon: '💀', hp: 40, attack: 12, defense: 1, speed: 1.5, color: '#9ca3af' },
            { name: 'Demon', icon: '👿', hp: 80, attack: 20, defense: 3, speed: 1.0, color: '#7c3aed' }
        ];

        const type = types[Math.min(Math.floor(Math.random() * types.length), Math.floor(this.floor / 3))];
        const modifier = 1 + (this.floor - 1) * 0.1;

        const enemy = {
            ...type,
            x: this.canvas.width - 100 + Math.random() * 50,
            y: 100 + Math.random() * (this.canvas.height - 200),
            hp: type.hp * modifier,
            maxHp: type.hp * modifier,
            attack: type.attack * modifier,
            defense: type.defense * modifier,
            speed: type.speed,
            range: 40,
            attackSpeed: 1200,
            target: null,
            lastAttack: 0,
            state: 'idle',
            reward: Math.floor((5 + this.floor * 2) * (1 + Math.random()))
        };

        this.enemies.push(enemy);
        this.createEffect(enemy.x, enemy.y, 'spawn', enemy.color);
    }

    updateBattle(deltaTime) {
        if (!this.floorActive || this.isPaused) return;

        // Update heroes
        this.activeHeroes.forEach(hero => {
            if (hero.hp <= 0) {
                hero.state = 'dead';
                return;
            }

            // AI behavior
            this.updateUnitAI(hero, this.enemies, true);
            this.moveUnit(hero, deltaTime);

            // Attack
            if (hero.target && hero.state === 'attacking') {
                if (Date.now() - hero.lastAttack > hero.attackSpeed / this.gameSpeed) {
                    this.performAttack(hero, hero.target);
                    hero.lastAttack = Date.now();
                }
            }
        });

        // Update enemies
        this.enemies = this.enemies.filter(enemy => {
            if (enemy.hp <= 0) {
                this.enemiesKilled++;
                this.gold += enemy.reward;
                this.exp += Math.floor(enemy.reward / 2);
                this.createEffect(enemy.x, enemy.y, 'death', enemy.color);
                this.createFloatingText(enemy.x, enemy.y - 20, `+${enemy.reward}`, '#fbbf24');

                // Distribute exp to heroes
                this.activeHeroes.forEach(hero => {
                    if (hero.hp > 0) {
                        const originalHero = this.heroes.find(h => h.id === hero.id);
                        if (originalHero) {
                            originalHero.exp += Math.floor(enemy.reward / 4);
                            this.checkLevelUp(originalHero);
                        }
                    }
                });

                this.updateUI();
                return false;
            }

            // AI behavior
            this.updateUnitAI(enemy, this.activeHeroes, false);
            this.moveUnit(enemy, deltaTime);

            // Attack
            if (enemy.target && enemy.state === 'attacking') {
                if (Date.now() - enemy.lastAttack > enemy.attackSpeed / this.gameSpeed) {
                    this.performAttack(enemy, enemy.target);
                    enemy.lastAttack = Date.now();
                }
            }

            return true;
        });

        // Check floor completion
        if (this.enemiesKilled >= this.enemiesTotal) {
            this.completeFloor();
        }

        // Update projectiles
        this.updateProjectiles(deltaTime);

        // Update effects
        this.updateEffects(deltaTime);

        // Update floating texts
        this.updateFloatingTexts(deltaTime);

        // Update progress bar
        const progress = (this.enemiesKilled / this.enemiesTotal) * 100;
        document.getElementById('progressFill').style.width = `${progress}%`;
        document.getElementById('enemiesKilled').textContent = this.enemiesKilled;
        document.getElementById('enemiesTotal').textContent = this.enemiesTotal;
    }

    updateUnitAI(unit, potentialTargets, isHero) {
        // Find alive targets
        const aliveTargets = potentialTargets.filter(t => t.hp > 0);

        if (aliveTargets.length === 0) {
            unit.state = 'idle';
            unit.target = null;
            return;
        }

        // Prioritize low health targets or closest
        if (!unit.target || unit.target.hp <= 0) {
            // Find best target
            let bestTarget = null;
            let bestScore = -Infinity;

            aliveTargets.forEach(target => {
                const dist = Math.hypot(target.x - unit.x, target.y - unit.y);
                let score = 1000 - dist;

                // Prefer low health targets
                if (target.hp < target.maxHp * 0.3) {
                    score += 500;
                }

                // Tanks taunt (attract enemies)
                if (!isHero && target.taunt) {
                    score += 300;
                }

                if (score > bestScore) {
                    bestScore = score;
                    bestTarget = target;
                }
            });

            unit.target = bestTarget;
        }

        if (unit.target) {
            const dist = Math.hypot(unit.target.x - unit.x, unit.target.y - unit.y);

            if (dist <= unit.range) {
                unit.state = 'attacking';
            } else {
                unit.state = 'moving';
            }

            // Retreat if low health
            if (unit.hp < unit.maxHp * 0.2 && !isHero) {
                unit.state = 'retreating';
            }
        }
    }

    moveUnit(unit, deltaTime) {
        if (!unit.target || unit.state === 'idle' || unit.state === 'dead') return;

        const dx = unit.target.x - unit.x;
        const dy = unit.target.y - unit.y;
        const dist = Math.hypot(dx, dy);

        if (unit.state === 'moving' && dist > unit.range) {
            const moveSpeed = unit.speed * deltaTime * 0.05;
            unit.x += (dx / dist) * moveSpeed;
            unit.y += (dy / dist) * moveSpeed;
        } else if (unit.state === 'retreating') {
            const moveSpeed = unit.speed * deltaTime * 0.05 * 1.5;
            unit.x -= (dx / dist) * moveSpeed;
            unit.y -= (dy / dist) * moveSpeed;

            // Boundary check
            unit.x = Math.max(20, Math.min(this.canvas.width - 20, unit.x));
            unit.y = Math.max(20, Math.min(this.canvas.height - 20, unit.y));
        }
    }

    performAttack(attacker, target) {
        if (attacker.projectile) {
            const angle = Math.atan2(target.y - attacker.y, target.x - attacker.x);
            this.projectiles.push({
                x: attacker.x,
                y: attacker.y,
                vx: Math.cos(angle) * 5,
                vy: Math.sin(angle) * 5,
                damage: attacker.attack,
                target: target,
                color: attacker.color,
                aoe: attacker.aoe
            });
        } else {
            const damage = Math.max(1, attacker.attack - target.defense);
            target.hp -= damage;
            this.createEffect(target.x, target.y, 'hit', attacker.color);
            this.createFloatingText(target.x, target.y - 30, `-${Math.floor(damage)}`, '#ef4444');
        }
    }

    updateProjectiles(deltaTime) {
        this.projectiles = this.projectiles.filter(proj => {
            proj.x += proj.vx * deltaTime * 0.05;
            proj.y += proj.vy * deltaTime * 0.05;

            if (!proj.target || proj.target.hp <= 0) return false;

            const dist = Math.hypot(proj.target.x - proj.x, proj.target.y - proj.y);

            if (dist < 15) {
                const damage = Math.max(1, proj.damage - proj.target.defense);
                proj.target.hp -= damage;

                if (proj.aoe) {
                    // AOE damage
                    const targets = [...this.enemies, ...this.activeHeroes];
                    targets.forEach(unit => {
                        if (unit !== proj.target && unit.hp > 0) {
                            const aoeDist = Math.hypot(unit.x - proj.target.x, unit.y - proj.target.y);
                            if (aoeDist < 60) {
                                const aoeDamage = Math.max(1, damage * 0.5 - unit.defense);
                                unit.hp -= aoeDamage;
                                this.createEffect(unit.x, unit.y, 'hit', proj.color);
                            }
                        }
                    });
                    this.createEffect(proj.target.x, proj.target.y, 'explosion', proj.color);
                } else {
                    this.createEffect(proj.target.x, proj.target.y, 'hit', proj.color);
                }

                this.createFloatingText(proj.target.x, proj.target.y - 30, `-${Math.floor(damage)}`, '#ef4444');
                return false;
            }

            return proj.x > 0 && proj.x < this.canvas.width && proj.y > 0 && proj.y < this.canvas.height;
        });
    }

    updateEffects(deltaTime) {
        this.effects = this.effects.filter(effect => {
            effect.life -= deltaTime * 0.002;
            effect.radius += effect.growth * deltaTime * 0.05;
            return effect.life > 0;
        });
    }

    updateFloatingTexts(deltaTime) {
        this.floatingTexts = this.floatingTexts.filter(text => {
            text.y -= deltaTime * 0.05;
            text.life -= deltaTime * 0.002;
            return text.life > 0;
        });
    }

    createEffect(x, y, type, color) {
        this.effects.push({
            x: x,
            y: y,
            color: color,
            life: 1,
            radius: type === 'explosion' ? 25 : 15,
            growth: type === 'explosion' ? 2 : type === 'spawn' ? 1.5 : 0.5,
            type: type
        });
    }

    createFloatingText(x, y, text, color) {
        this.floatingTexts.push({
            x: x,
            y: y,
            text: text,
            color: color,
            life: 1
        });
    }

    completeFloor() {
        this.floorActive = false;

        // Floor rewards
        const floorBonus = this.floor * 20;
        this.gold += floorBonus;
        this.exp += floorBonus;

        if (this.floor % 5 === 0) {
            this.skillPoints++;
        }

        this.createFloatingText(this.canvas.width / 2, 100, `Floor ${this.floor} Complete!`, '#4ade80');
        this.createFloatingText(this.canvas.width / 2, 130, `+${floorBonus} Gold`, '#fbbf24');

        // Heal heroes a bit
        this.heroes.forEach(hero => {
            hero.hp = Math.min(hero.maxHp, hero.hp + hero.maxHp * 0.2);
        });

        this.floor++;

        document.getElementById('startFloorBtn').disabled = false;
        document.getElementById('retreatBtn').disabled = true;

        this.updateUI();
        this.renderHeroCards();

        // Auto play
        if (this.autoPlay) {
            setTimeout(() => this.startFloor(), 2000);
        }
    }

    checkLevelUp(hero) {
        const expNeeded = hero.level * 50;
        if (hero.exp >= expNeeded) {
            hero.exp -= expNeeded;
            hero.level++;

            // Stat increases
            hero.maxHp = Math.floor(hero.maxHp * 1.15);
            hero.hp = hero.maxHp;
            hero.attack = Math.floor(hero.attack * 1.12);
            hero.defense = Math.floor(hero.defense * 1.1);

            this.createFloatingText(this.canvas.width / 2, 200, `${hero.name} Level Up!`, '#4ade80');
            this.renderHeroCards();
        }
    }

    renderHeroCards() {
        const heroGrid = document.getElementById('heroGrid');
        heroGrid.innerHTML = '';

        let totalPower = 0;
        let totalLevel = 0;

        this.heroes.forEach(hero => {
            totalPower += hero.attack + hero.defense + Math.floor(hero.maxHp / 10);
            totalLevel += hero.level;

            const card = document.createElement('div');
            card.className = 'hero-card';
            card.innerHTML = `
                <div class="hero-info">
                    <span class="hero-icon">${hero.icon}</span>
                    <span class="hero-name">${hero.name}</span>
                    <span class="hero-level">Lv.${hero.level}</span>
                </div>
                <div class="hero-stats">
                    <span class="hero-hp">❤️ ${Math.floor(hero.hp)}/${hero.maxHp}</span>
                    <span class="hero-atk">⚔️ ${hero.attack}</span>
                    <span class="hero-def">🛡️ ${hero.defense}</span>
                </div>
            `;

            card.addEventListener('click', () => this.showHeroDetail(hero));
            heroGrid.appendChild(card);
        });

        document.getElementById('teamPower').textContent = totalPower;
        document.getElementById('teamLevel').textContent = totalLevel;
    }

    showHeroDetail(hero) {
        const modal = document.getElementById('heroModal');
        const detail = document.getElementById('heroDetail');

        detail.innerHTML = `
            <h2>${hero.icon} ${hero.name}</h2>
            <p>Level ${hero.level} ${hero.class}</p>
            <div style="margin: 20px 0;">
                <div>HP: ${Math.floor(hero.hp)} / ${hero.maxHp}</div>
                <div>Attack: ${hero.attack}</div>
                <div>Defense: ${hero.defense}</div>
                <div>Speed: ${hero.speed}</div>
                <div>EXP: ${hero.exp} / ${hero.level * 50}</div>
            </div>
        `;

        modal.style.display = 'block';
    }

    renderSkills() {
        const combatGrid = document.getElementById('combatSkills');
        const passiveGrid = document.getElementById('passiveSkills');

        this.skills.combat.forEach(skill => {
            const item = document.createElement('div');
            item.className = `skill-item ${skill.unlocked ? 'unlocked' : 'locked'}`;
            item.innerHTML = skill.icon;
            item.title = `${skill.name} (Cost: ${skill.cost})`;

            item.addEventListener('click', () => this.unlockSkill(skill));
            combatGrid.appendChild(item);
        });

        this.skills.passive.forEach(skill => {
            const item = document.createElement('div');
            item.className = `skill-item ${skill.unlocked ? 'unlocked' : 'locked'}`;
            item.innerHTML = skill.icon;
            item.title = `${skill.name} (Cost: ${skill.cost})`;

            item.addEventListener('click', () => this.unlockSkill(skill));
            passiveGrid.appendChild(item);
        });
    }

    unlockSkill(skill) {
        if (!skill.unlocked && this.skillPoints >= skill.cost) {
            this.skillPoints -= skill.cost;
            skill.unlocked = true;

            // Apply skill effects
            if (skill.effect.attack) {
                this.heroes.forEach(h => h.attack = Math.floor(h.attack * skill.effect.attack));
            }
            if (skill.effect.defense) {
                this.heroes.forEach(h => h.defense = Math.floor(h.defense * skill.effect.defense));
            }
            if (skill.effect.maxHp) {
                this.heroes.forEach(h => {
                    h.maxHp = Math.floor(h.maxHp * skill.effect.maxHp);
                    h.hp = Math.min(h.hp, h.maxHp);
                });
            }

            this.renderSkills();
            this.renderHeroCards();
            this.updateUI();
        }
    }

    generateShop() {
        const items = [
            { name: 'Health Potion', icon: '🧪', price: 50, effect: 'Restore 50% HP' },
            { name: 'Power Crystal', icon: '💎', price: 100, effect: '+5 Attack' },
            { name: 'Shield Rune', icon: '🔷', price: 80, effect: '+3 Defense' },
            { name: 'Speed Boots', icon: '👟', price: 60, effect: '+0.2 Speed' },
            { name: 'EXP Tome', icon: '📖', price: 120, effect: '+50 EXP' },
            { name: 'Gold Charm', icon: '🪙', price: 150, effect: 'x2 Gold next floor' }
        ];

        const shopDiv = document.getElementById('shopItems');
        shopDiv.innerHTML = '';

        // Pick 4 random items
        const selectedItems = [];
        for (let i = 0; i < 4; i++) {
            const item = items[Math.floor(Math.random() * items.length)];
            selectedItems.push(item);
        }

        selectedItems.forEach(item => {
            const itemDiv = document.createElement('div');
            itemDiv.className = 'shop-item';
            itemDiv.innerHTML = `
                <div class="item-icon">${item.icon}</div>
                <div class="item-name">${item.name}</div>
                <div class="item-price">💰 ${item.price}</div>
            `;

            itemDiv.addEventListener('click', () => this.buyItem(item));
            shopDiv.appendChild(itemDiv);
        });

        this.shopItems = selectedItems;
    }

    buyItem(item) {
        if (this.gold >= item.price) {
            this.gold -= item.price;

            // Apply item effect (simplified)
            if (item.name === 'Health Potion') {
                this.heroes.forEach(h => h.hp = Math.min(h.maxHp, h.hp + h.maxHp * 0.5));
            } else if (item.name === 'Power Crystal') {
                this.heroes.forEach(h => h.attack += 5);
            } else if (item.name === 'Shield Rune') {
                this.heroes.forEach(h => h.defense += 3);
            } else if (item.name === 'Speed Boots') {
                this.heroes.forEach(h => h.speed += 0.2);
            } else if (item.name === 'EXP Tome') {
                this.heroes.forEach(h => h.exp += 50);
            }

            this.renderHeroCards();
            this.updateUI();
        }
    }

    updateUI() {
        document.getElementById('floor').textContent = this.floor;
        document.getElementById('gold').textContent = this.gold;
        document.getElementById('exp').textContent = this.exp;
        document.getElementById('skillPoints').textContent = this.skillPoints;
        document.getElementById('currentFloor').textContent = this.floor;
    }

    draw() {
        // Clear canvas
        this.ctx.fillStyle = 'rgba(10, 10, 15, 0.1)';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // Draw effects
        this.effects.forEach(effect => {
            this.ctx.globalAlpha = effect.life;
            this.ctx.strokeStyle = effect.color;
            this.ctx.lineWidth = 2;
            this.ctx.beginPath();
            this.ctx.arc(effect.x, effect.y, effect.radius, 0, Math.PI * 2);
            this.ctx.stroke();

            if (effect.type === 'explosion') {
                this.ctx.fillStyle = effect.color;
                this.ctx.globalAlpha = effect.life * 0.2;
                this.ctx.fill();
            }
        });
        this.ctx.globalAlpha = 1;

        // Draw projectiles
        this.projectiles.forEach(proj => {
            this.ctx.fillStyle = proj.color;
            this.ctx.shadowColor = proj.color;
            this.ctx.shadowBlur = 10;
            this.ctx.beginPath();
            this.ctx.arc(proj.x, proj.y, proj.aoe ? 8 : 5, 0, Math.PI * 2);
            this.ctx.fill();
            this.ctx.shadowBlur = 0;
        });

        // Draw units
        [...this.activeHeroes, ...this.enemies].forEach(unit => {
            if (unit.hp <= 0) return;

            // Draw unit
            this.ctx.font = '24px Arial';
            this.ctx.textAlign = 'center';
            this.ctx.textBaseline = 'middle';
            this.ctx.fillText(unit.icon, unit.x, unit.y);

            // Draw health bar
            const barWidth = 40;
            const barHeight = 4;
            const healthPercent = Math.max(0, unit.hp / unit.maxHp);

            this.ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
            this.ctx.fillRect(unit.x - barWidth / 2, unit.y - 25, barWidth, barHeight);

            this.ctx.fillStyle = healthPercent > 0.5 ? '#4ade80' : healthPercent > 0.25 ? '#fbbf24' : '#ef4444';
            this.ctx.fillRect(unit.x - barWidth / 2, unit.y - 25, barWidth * healthPercent, barHeight);

            // Draw level for heroes
            if (unit.level) {
                this.ctx.fillStyle = '#fbbf24';
                this.ctx.font = 'bold 10px Arial';
                this.ctx.fillText(`Lv${unit.level}`, unit.x, unit.y + 20);
            }

            // Draw state indicator
            if (unit.state === 'attacking') {
                this.ctx.strokeStyle = unit.color || '#fff';
                this.ctx.lineWidth = 2;
                this.ctx.globalAlpha = 0.5;
                this.ctx.beginPath();
                this.ctx.arc(unit.x, unit.y, 25, 0, Math.PI * 2);
                this.ctx.stroke();
                this.ctx.globalAlpha = 1;
            }
        });

        // Draw floating texts
        this.floatingTexts.forEach(text => {
            this.ctx.globalAlpha = text.life;
            this.ctx.fillStyle = text.color;
            this.ctx.font = 'bold 14px Arial';
            this.ctx.textAlign = 'center';
            this.ctx.fillText(text.text, text.x, text.y);
        });
        this.ctx.globalAlpha = 1;

        // Draw floor info if not active
        if (!this.floorActive && this.floor > 1) {
            this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
            this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

            this.ctx.fillStyle = 'white';
            this.ctx.font = 'bold 24px Arial';
            this.ctx.textAlign = 'center';
            this.ctx.fillText(`Floor ${this.floor - 1} Complete!`, this.canvas.width / 2, this.canvas.height / 2 - 30);

            this.ctx.font = '16px Arial';
            this.ctx.fillText('Ready for next floor', this.canvas.width / 2, this.canvas.height / 2 + 10);
        }
    }

    gameLoop() {
        const deltaTime = 16 * this.gameSpeed;

        this.updateBattle(deltaTime);
        this.draw();

        requestAnimationFrame(() => this.gameLoop());
    }
}

// Start the game
window.addEventListener('DOMContentLoaded', () => {
    const game = new RoguelikeIncremental();
});