class RoguelikeIncremental {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');

        // Game state
        this.floor = 1;
        this.gold = 0;
        this.exp = 0;
        this.goldMultiplier = 1.0;
        this.goldBonus = 1.0;
        this.expBonus = 1.0;
        this.critChance = 0;
        this.lifesteal = 0;
        this.skillPoints = 0;
        this.isPaused = false;
        this.gameSpeed = 3;
        this.autoPlay = false;
        this.floorActive = false;

        // Floor instance
        this.currentFloorInstance = null;
        this.enemiesKilled = 0;
        this.enemiesTotal = 10;

        // Team management
        this.allAllies = []; // All recruited allies
        this.activeTeam = []; // Selected team for battle (max 5)
        this.maxActiveTeam = 5; // Core team size
        this.maxRosterSize = 20; // Total ally storage
        this.nextAllyId = 1;
        this.nextEnemyId = 1000; // Start enemy IDs from 1000 to avoid conflicts
        this.teamSelectionMode = false;

        // Ally database - organized by tiers
        this.allyDatabase = {
            common: [
                { name: 'Peasant', icon: '👨', hp: 60, attack: 8, defense: 2, speed: 1.0, range: 35, attackSpeed: 1200, color: '#94a3b8', class: 'civilian' },
                { name: 'Militia', icon: '🛡️', hp: 80, attack: 10, defense: 4, speed: 0.9, range: 35, attackSpeed: 1100, color: '#64748b', class: 'guard' },
                { name: 'Scout', icon: '🏃', hp: 50, attack: 12, defense: 1, speed: 1.4, range: 40, attackSpeed: 900, color: '#22c55e', class: 'scout' },
                { name: 'Thief', icon: '🗡️', hp: 45, attack: 15, defense: 1, speed: 1.3, range: 30, attackSpeed: 800, color: '#6b7280', class: 'rogue' },
                { name: 'Apprentice', icon: '🎭', hp: 40, attack: 18, defense: 0, speed: 1.0, range: 100, attackSpeed: 1400, color: '#a855f7', class: 'mage', projectile: true },
                { name: 'Hunter', icon: '🏹', hp: 55, attack: 14, defense: 2, speed: 1.1, range: 120, attackSpeed: 1000, color: '#059669', class: 'ranger', projectile: true },
                { name: 'Spearman', icon: '🔱', hp: 70, attack: 12, defense: 3, speed: 1.0, range: 50, attackSpeed: 1000, color: '#0284c7', class: 'warrior' },
                { name: 'Crossbow', icon: '🏹', hp: 50, attack: 16, defense: 1, speed: 0.9, range: 140, attackSpeed: 1200, color: '#7c3aed', class: 'ranger', projectile: true }
            ],
            rare: [
                { name: 'Knight', icon: '⚔️', hp: 120, attack: 20, defense: 8, speed: 1.0, range: 40, attackSpeed: 900, color: '#3b82f6', class: 'warrior' },
                { name: 'Ranger', icon: '🏹', hp: 90, attack: 25, defense: 4, speed: 1.2, range: 160, attackSpeed: 800, color: '#10b981', class: 'ranger', projectile: true },
                { name: 'Mage', icon: '🔮', hp: 70, attack: 35, defense: 2, speed: 0.8, range: 130, attackSpeed: 1300, color: '#8b5cf6', class: 'mage', projectile: true, aoe: true },
                { name: 'Cleric', icon: '⛪', hp: 85, attack: 15, defense: 5, speed: 0.9, range: 80, attackSpeed: 1100, color: '#fbbf24', class: 'healer', heal: true },
                { name: 'Berserker', icon: '⚔️', hp: 110, attack: 30, defense: 2, speed: 1.3, range: 35, attackSpeed: 700, color: '#dc2626', class: 'berserker' },
                { name: 'Assassin', icon: '🗡️', hp: 60, attack: 40, defense: 1, speed: 1.5, range: 25, attackSpeed: 600, color: '#374151', class: 'assassin' },
                { name: 'Elementalist', icon: '🌟', hp: 65, attack: 30, defense: 3, speed: 1.0, range: 110, attackSpeed: 1200, color: '#06b6d4', class: 'mage', projectile: true, element: 'ice' },
                { name: 'Guardian', icon: '🛡️', hp: 180, attack: 12, defense: 12, speed: 0.7, range: 40, attackSpeed: 1000, color: '#6366f1', class: 'tank', taunt: true }
            ],
            epic: [
                { name: 'Paladin', icon: '⚔️', hp: 200, attack: 25, defense: 15, speed: 0.8, range: 45, attackSpeed: 900, color: '#f59e0b', class: 'paladin', heal: true, taunt: true },
                { name: 'Archmage', icon: '🔮', hp: 100, attack: 50, defense: 5, speed: 0.9, range: 150, attackSpeed: 1100, color: '#7c3aed', class: 'archmage', projectile: true, aoe: true },
                { name: 'Sniper', icon: '🎯', hp: 80, attack: 60, defense: 2, speed: 1.0, range: 200, attackSpeed: 1500, color: '#065f46', class: 'sniper', projectile: true, piercing: true },
                { name: 'Necromancer', icon: '💀', hp: 90, attack: 35, defense: 4, speed: 0.8, range: 120, attackSpeed: 1200, color: '#4c1d95', class: 'necromancer', summon: true },
                { name: 'Champion', icon: '👑', hp: 250, attack: 30, defense: 10, speed: 1.1, range: 40, attackSpeed: 800, color: '#dc2626', class: 'champion' },
                { name: 'Druid', icon: '🌿', hp: 130, attack: 20, defense: 8, speed: 1.0, range: 90, attackSpeed: 1000, color: '#16a34a', class: 'druid', heal: true, nature: true }
            ],
            legendary: [
                { name: 'Dragon Knight', icon: '🐉', hp: 300, attack: 45, defense: 20, speed: 1.0, range: 50, attackSpeed: 700, color: '#dc2626', class: 'legendary', fire: true },
                { name: 'Lich', icon: '☠️', hp: 150, attack: 70, defense: 10, speed: 0.7, range: 180, attackSpeed: 1000, color: '#581c87', class: 'legendary', projectile: true, aoe: true, undead: true },
                { name: 'Angel', icon: '😇', hp: 200, attack: 40, defense: 15, speed: 1.2, range: 60, attackSpeed: 800, color: '#fbbf24', class: 'legendary', heal: true, divine: true },
                { name: 'Phoenix', icon: '🔥', hp: 180, attack: 55, defense: 8, speed: 1.3, range: 120, attackSpeed: 900, color: '#ea580c', class: 'legendary', projectile: true, revive: true },
                { name: 'Void Walker', icon: '🌌', hp: 120, attack: 80, defense: 5, speed: 1.4, range: 100, attackSpeed: 1100, color: '#1e1b4b', class: 'legendary', projectile: true, void: true }
            ]
        };

        // Skills (initialize before creating allies)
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

        // Start with just one basic ally (after skills are initialized)
        this.allAllies = [this.createAlly('Knight', 'rare')];
        this.activeTeam = [...this.allAllies];

        // Shop items
        this.shopItems = [];

        // Battle entities
        this.activeHeroes = [];
        this.enemies = [];
        this.projectiles = [];
        this.effects = [];
        this.floatingTexts = [];

        // Visual effects - optimized for low-end devices
        this.screenShake = { x: 0, y: 0, intensity: 0 };
        this.unitAnimations = new Map();
        this.performanceMode = false; // Auto-detect or user setting
        this.maxParticles = 20; // Limit particles
        this.frameCount = 0;
        this.lastFPSCheck = Date.now();
        this.avgFPS = 60;

        this.init();
    }

    init() {
        this.resizeCanvas();
        window.addEventListener('resize', () => this.resizeCanvas());
        this.setupControls();
        this.loadGame();
        this.generateShop();
        this.updateUI();
        this.renderTeamCards();
        this.renderSkills();
        this.gameLoop();

        // Auto-save every 30 seconds
        setInterval(() => this.saveGame(), 30000);
    }

    resizeCanvas() {
        const gamePanel = document.querySelector('.game-panel');
        this.canvas.width = gamePanel.clientWidth;
        this.canvas.height = gamePanel.clientHeight;
    }

    saveGame() {
        const saveData = {
            floor: this.floor,
            gold: this.gold,
            exp: this.exp,
            skillPoints: this.skillPoints,
            goldBonus: this.goldBonus,
            expBonus: this.expBonus,
            critChance: this.critChance,
            lifesteal: this.lifesteal,
            allAllies: this.allAllies.map(ally => ({ ...ally })),
            activeTeam: this.activeTeam.map(ally => ({ ...ally })),
            skills: JSON.parse(JSON.stringify(this.skills)),
            timestamp: Date.now()
        };

        try {
            localStorage.setItem('dungeonHeroesSave', JSON.stringify(saveData));
            this.createFloatingText(this.canvas.width - 100, 50, 'Saved!', '#4ade80');
        } catch (error) {
            console.warn('Failed to save game:', error);
        }
    }

    createAlly(allyName, tier) {
        const allyData = this.allyDatabase[tier].find(a => a.name === allyName);
        if (!allyData) return null;

        const ally = {
            id: this.nextAllyId++,
            ...allyData,
            level: 1,
            exp: 0,
            hp: allyData.hp,
            maxHp: allyData.hp,
            tier: tier,
            recruited: Date.now()
        };

        // Apply global passive bonuses to new allies
        this.applyGlobalBonuses(ally);

        return ally;
    }

    applyGlobalBonuses(ally) {
        // Apply unlocked skill effects to this ally
        this.skills.combat.forEach(skill => {
            if (skill.unlocked) {
                if (skill.effect.attack) ally.attack = Math.floor(ally.attack * skill.effect.attack);
                if (skill.effect.defense) ally.defense = Math.floor(ally.defense * skill.effect.defense);
                if (skill.effect.maxHp) {
                    ally.maxHp = Math.floor(ally.maxHp * skill.effect.maxHp);
                    ally.hp = ally.maxHp;
                }
                if (skill.effect.speed) ally.speed *= skill.effect.speed;
            }
        });
    }

    rollRandomAlly() {
        const roll = Math.random();
        let tier;

        // Tier probabilities
        if (roll < 0.02) tier = 'legendary';        // 2%
        else if (roll < 0.10) tier = 'epic';        // 8%
        else if (roll < 0.30) tier = 'rare';        // 20%
        else tier = 'common';                       // 70%

        const tierAllies = this.allyDatabase[tier];
        const randomAlly = tierAllies[Math.floor(Math.random() * tierAllies.length)];

        return this.createAlly(randomAlly.name, tier);
    }

    calculateTeamPower() {
        if (!this.activeTeam || this.activeTeam.length === 0) {
            return 0;
        }

        return this.activeTeam.reduce((total, ally) => {
            // Comprehensive power calculation
            const basePower = ally.attack + ally.defense + Math.floor(ally.maxHp / 10);
            const levelMultiplier = 1 + (ally.level - 1) * 0.15;
            const tierMultiplier = {
                'common': 1.0,
                'rare': 1.3,
                'epic': 1.7,
                'legendary': 2.2
            }[ally.tier] || 1.0;

            // Special ability bonuses
            let abilityBonus = 1.0;
            if (ally.projectile) abilityBonus += 0.15;
            if (ally.aoe) abilityBonus += 0.25;
            if (ally.heal) abilityBonus += 0.20;
            if (ally.taunt) abilityBonus += 0.15;

            return total + (basePower * levelMultiplier * tierMultiplier * abilityBonus);
        }, 0);
    }

    calculateEnemyBudget() {
        const teamPower = this.calculateTeamPower();
        // Enemies should be 80% of team power as requested
        const baseBudget = teamPower * 0.8;

        // Add small floor progression bonus to keep things interesting
        const floorBonus = this.floor * 0.05;

        return Math.max(50, baseBudget * (1 + floorBonus));
    }

    recruitAlly() {
        const newAlly = this.rollRandomAlly();

        if (this.allAllies.length >= this.maxRosterSize) {
            // Replace weakest ally in roster
            const weakestIndex = this.allAllies.reduce((weakest, ally, index) => {
                const currentPower = this.calculateAllyPower(ally);
                const weakestPower = this.calculateAllyPower(this.allAllies[weakest]);
                return currentPower < weakestPower ? index : weakest;
            }, 0);

            const replacedAlly = this.allAllies[weakestIndex];
            this.allAllies[weakestIndex] = newAlly;

            // Update active team if replaced ally was in it
            const activeIndex = this.activeTeam.findIndex(a => a.id === replacedAlly.id);
            if (activeIndex !== -1) {
                this.activeTeam[activeIndex] = newAlly;
            }

            this.createFloatingText(this.canvas.width / 2, 250,
                `${newAlly.name} replaces ${replacedAlly.name}!`, this.getTierColor(newAlly.tier));
        } else {
            this.allAllies.push(newAlly);

            // Auto-add to active team if there's space
            if (this.activeTeam.length < this.maxActiveTeam) {
                this.activeTeam.push(newAlly);
            }

            this.createFloatingText(this.canvas.width / 2, 250,
                `${newAlly.name} joins your roster!`, this.getTierColor(newAlly.tier));
        }

        this.renderTeamCards();
        return newAlly;
    }

    calculateAllyPower(ally) {
        const basePower = ally.attack + ally.defense + Math.floor(ally.maxHp / 10);
        const levelMultiplier = 1 + (ally.level - 1) * 0.15;
        const tierMultiplier = {
            'common': 1.0,
            'rare': 1.3,
            'epic': 1.7,
            'legendary': 2.2
        }[ally.tier] || 1.0;

        let abilityBonus = 1.0;
        if (ally.projectile) abilityBonus += 0.15;
        if (ally.aoe) abilityBonus += 0.25;
        if (ally.heal) abilityBonus += 0.20;
        if (ally.taunt) abilityBonus += 0.15;

        return basePower * levelMultiplier * tierMultiplier * abilityBonus;
    }

    getTierColor(tier) {
        const colors = {
            common: '#9ca3af',
            rare: '#3b82f6',
            epic: '#8b5cf6',
            legendary: '#f59e0b'
        };
        return colors[tier] || '#ffffff';
    }

    loadGame() {
        try {
            const saveData = localStorage.getItem('dungeonHeroesSave');
            if (!saveData) return;

            const data = JSON.parse(saveData);

            this.floor = data.floor || 1;
            this.gold = data.gold || 0;
            this.exp = data.exp || 0;
            this.skillPoints = data.skillPoints || 0;

            // Restore passive bonuses
            this.goldBonus = data.goldBonus || 1.0;
            this.expBonus = data.expBonus || 1.0;
            this.critChance = data.critChance || 0;
            this.lifesteal = data.lifesteal || 0;

            // Restore allies
            if (data.allAllies && Array.isArray(data.allAllies)) {
                this.allAllies = data.allAllies.map(savedAlly => ({
                    ...savedAlly,
                    hp: savedAlly.hp || savedAlly.maxHp
                }));
                this.nextAllyId = Math.max(...this.allAllies.map(a => a.id), 0) + 1;
            }

            // Restore active team
            if (data.activeTeam && Array.isArray(data.activeTeam)) {
                this.activeTeam = data.activeTeam.map(savedAlly => ({
                    ...savedAlly,
                    hp: savedAlly.hp || savedAlly.maxHp
                }));
            }

            // Restore skills
            if (data.skills) {
                this.skills = data.skills;
            }

            this.createFloatingText(100, 50, 'Game Loaded!', '#3b82f6');
        } catch (error) {
            console.warn('Failed to load game:', error);
        }
    }

    resetGame() {
        if (confirm('Are you sure you want to reset all progress?')) {
            localStorage.removeItem('dungeonHeroesSave');
            location.reload();
        }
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


        document.getElementById('pauseBtn').addEventListener('click', () => {
            this.isPaused = !this.isPaused;
            document.getElementById('pauseBtn').textContent = this.isPaused ? 'Resume' : 'Pause';
        });

        document.getElementById('autoBtn').addEventListener('click', () => {
            this.autoPlay = !this.autoPlay;
            document.getElementById('autoBtn').textContent = `Auto: ${this.autoPlay ? 'ON' : 'OFF'}`;
        });

        // Save/Reset buttons
        document.getElementById('saveBtn').addEventListener('click', () => this.saveGame());
        document.getElementById('resetBtn').addEventListener('click', () => this.resetGame());
        document.getElementById('perfBtn').addEventListener('click', () => this.togglePerformanceMode());

        // Shop
        document.getElementById('refreshShop').addEventListener('click', () => {
            if (this.gold >= 10) {
                this.gold -= 10;
                this.generateShop();
                this.updateUI();
            }
        });

        // Original select team button from template
        const originalSelectBtn = document.getElementById('selectTeamBtn');
        if (originalSelectBtn) {
            originalSelectBtn.addEventListener('click', () => this.toggleTeamSelection());
        }

        // Modals
        const heroModal = document.getElementById('heroModal');
        document.querySelector('.close-modal').addEventListener('click', () => {
            heroModal.style.display = 'none';
        });

        // Defeat Modal
        const defeatModal = document.getElementById('defeatModal');
        document.getElementById('closeDefeatModal').addEventListener('click', () => {
            defeatModal.style.display = 'none';
        });

        document.getElementById('defeatContinueBtn').addEventListener('click', () => {
            defeatModal.style.display = 'none';
        });
    }

    startFloor() {
        if (this.floorActive) return;

        // Safety check - ensure we have an active team
        if (!this.activeTeam || this.activeTeam.length === 0) {
            console.warn('No active team! Cannot start floor.');
            return;
        }

        this.floorActive = true;
        this.enemiesKilled = 0;

        // Dynamic enemy count based on team size and power
        const teamPower = this.calculateTeamPower();
        const baseEnemies = Math.max(5, Math.floor(teamPower / 30)); // Scale with power
        const teamSizeBonus = Math.max(0, this.activeTeam.length - 1) * 1; // Small bonus for team size
        this.enemiesTotal = baseEnemies + teamSizeBonus;

        // Ensure minimum challenge
        this.enemiesTotal = Math.max(this.enemiesTotal, 6);

        // Reset team positions and preserve current health (including defeat penalties)
        this.activeHeroes = this.activeTeam.map((ally, index) => ({
            ...ally,
            x: 80 + (index % 3) * 60,
            y: 120 + Math.floor(index / 3) * 80,
            hp: ally.hp, // Use current HP instead of maxHp to preserve defeat penalties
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
        // Calculate remaining budget for enemies
        const totalBudget = this.calculateEnemyBudget();
        const currentEnemyPower = this.enemies.reduce((total, enemy) => {
            return total + (enemy.attack + enemy.defense + Math.floor(enemy.maxHp / 10));
        }, 0);

        const remainingBudget = totalBudget - currentEnemyPower;
        const enemiesLeft = this.enemiesTotal - this.enemies.length - this.enemiesKilled;

        if (enemiesLeft <= 0 || remainingBudget <= 10) return;

        // Target power for this enemy (distribute budget evenly among remaining enemies)
        const targetPower = Math.max(15, remainingBudget / enemiesLeft);

        // Intelligent enemy selection based on player team composition
        const enemy = this.createBalancedEnemy(targetPower);

        this.enemies.push(enemy);
        this.createEffect(enemy.x, enemy.y, 'spawn', enemy.color);
    }

    createBalancedEnemy(targetPower) {
        const enemyTypes = [
            { name: 'Goblin', icon: '👺', hpRatio: 0.4, attackRatio: 0.3, defenseRatio: 0.2, speed: 1.2, color: '#ef4444', baseReward: 4 },
            { name: 'Orc', icon: '👹', hpRatio: 0.6, attackRatio: 0.25, defenseRatio: 0.4, speed: 0.8, color: '#dc2626', baseReward: 6 },
            { name: 'Skeleton', icon: '💀', hpRatio: 0.3, attackRatio: 0.4, defenseRatio: 0.1, speed: 1.5, color: '#9ca3af', baseReward: 5 },
            { name: 'Demon', icon: '👿', hpRatio: 0.45, attackRatio: 0.5, defenseRatio: 0.2, speed: 1.0, color: '#7c3aed', baseReward: 8 },
            { name: 'Wraith', icon: '👻', hpRatio: 0.25, attackRatio: 0.6, defenseRatio: 0.05, speed: 1.8, color: '#6366f1', baseReward: 7 },
            { name: 'Golem', icon: '🗿', hpRatio: 0.8, attackRatio: 0.15, defenseRatio: 0.6, speed: 0.6, color: '#78716c', baseReward: 9 }
        ];

        // Choose enemy type based on team composition
        let selectedType;
        const teamHasRanged = this.activeTeam.some(ally => ally.projectile);
        const teamHasTanks = this.activeTeam.some(ally => ally.taunt);
        const teamHasAOE = this.activeTeam.some(ally => ally.aoe);

        if (teamHasAOE && Math.random() < 0.4) {
            // Spawn fast enemies to counter AOE
            selectedType = enemyTypes.find(t => t.speed >= 1.3) || enemyTypes[2];
        } else if (teamHasRanged && Math.random() < 0.3) {
            // Spawn tanky enemies to counter ranged
            selectedType = enemyTypes.find(t => t.defenseRatio >= 0.4) || enemyTypes[1];
        } else {
            // Random selection with floor progression
            const availableTypes = Math.min(enemyTypes.length, 2 + Math.floor(this.floor / 3));
            selectedType = enemyTypes[Math.floor(Math.random() * availableTypes)];
        }

        // Scale stats to match target power
        const baseHp = targetPower * selectedType.hpRatio * 10; // Convert back to HP scale
        const baseAttack = targetPower * selectedType.attackRatio;
        const baseDefense = targetPower * selectedType.defenseRatio;

        return {
            ...selectedType,
            id: this.nextEnemyId++, // Assign stable ID
            x: this.canvas.width - 100 + Math.random() * 50,
            y: 100 + Math.random() * (this.canvas.height - 200),
            hp: Math.max(20, Math.floor(baseHp)),
            maxHp: Math.max(20, Math.floor(baseHp)),
            attack: Math.max(5, Math.floor(baseAttack)),
            defense: Math.max(0, Math.floor(baseDefense)),
            speed: selectedType.speed,
            range: 40,
            attackSpeed: 1200,
            target: null,
            lastAttack: 0,
            state: 'idle',
            reward: Math.max(2, Math.floor(selectedType.baseReward * (1 + this.floor * 0.1)))
        };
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
                this.gold += Math.floor(enemy.reward * this.goldBonus);
                this.exp += Math.floor(enemy.reward / 2 * this.expBonus);
                this.createEffect(enemy.x, enemy.y, 'death', enemy.color);
                this.createFloatingText(enemy.x, enemy.y - 20, `+${enemy.reward}`, '#fbbf24');

                // Distribute exp to team
                this.activeHeroes.forEach(ally => {
                    if (ally.hp > 0) {
                        const originalAlly = this.allAllies.find(a => a.id === ally.id);
                        if (originalAlly) {
                            originalAlly.exp += Math.floor(enemy.reward / 4 * this.expBonus);
                            this.checkLevelUp(originalAlly);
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

        // Check team defeat
        if (this.activeHeroes.every(hero => hero.hp <= 0)) {
            this.handleTeamDefeat();
        }

        // Update projectiles
        this.updateProjectiles(deltaTime);

        // Update effects
        this.updateEffects(deltaTime);

        // Update floating texts
        this.updateFloatingTexts(deltaTime);

        // Update visual effects
        this.updateScreenShake();
        this.updateAnimations();
        this.checkPerformance();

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
            if (dist > 0.01) { // Guard against division by zero
                unit.x += (dx / dist) * moveSpeed;
                unit.y += (dy / dist) * moveSpeed;
            }
        } else if (unit.state === 'retreating') {
            const moveSpeed = unit.speed * deltaTime * 0.05 * 1.5;
            if (dist > 0.01) { // Guard against division by zero
                unit.x -= (dx / dist) * moveSpeed;
                unit.y -= (dy / dist) * moveSpeed;
            } else {
                // Random perpendicular escape when overlapping
                const angle = Math.random() * Math.PI * 2;
                unit.x += Math.cos(angle) * moveSpeed;
                unit.y += Math.sin(angle) * moveSpeed;
            }

            // Boundary check
            unit.x = Math.max(20, Math.min(this.canvas.width - 20, unit.x));
            unit.y = Math.max(20, Math.min(this.canvas.height - 20, unit.y));
        }
    }

    performAttack(attacker, target) {
        // Add attack animation
        this.addUnitAnimation(attacker, 'attack', 300);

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
                aoe: attacker.aoe,
                attacker: attacker, // Track original attacker for crit/lifesteal
                isHeroProjectile: this.activeHeroes.includes(attacker) // Track faction
            });
        } else {
            let damage = Math.max(1, attacker.attack - target.defense);

            // Apply crit chance for hero attackers
            const isHeroAttacker = this.activeHeroes.includes(attacker);
            let isCrit = false;
            if (isHeroAttacker && this.critChance > 0) {
                if (Math.random() < this.critChance) {
                    damage *= 2;
                    isCrit = true;
                }
            }

            target.hp -= damage;

            // Apply lifesteal for hero attackers
            if (isHeroAttacker && this.lifesteal > 0) {
                const healAmount = Math.floor(damage * this.lifesteal);
                attacker.hp = Math.min(attacker.maxHp, attacker.hp + healAmount);
                if (healAmount > 0) {
                    this.createFloatingText(attacker.x, attacker.y - 20, `+${healAmount}`, '#22c55e');
                }
            }

            this.createEffect(target.x, target.y, 'hit', attacker.color);
            this.createFloatingText(target.x, target.y - 30,
                isCrit ? `CRIT -${Math.floor(damage)}` : `-${Math.floor(damage)}`,
                isCrit ? '#fbbf24' : '#ef4444');

            // Add damage animation and screen shake
            this.addUnitAnimation(target, 'damage', 200);
            this.addScreenShake(damage > 20 ? 8 : 4);
        }
    }

    addUnitAnimation(unit, type, duration) {
        const key = `${unit.id}`;
        this.unitAnimations.set(key, {
            type: type,
            endTime: Date.now() + duration,
            unit: unit
        });
    }

    addScreenShake(intensity) {
        // Reduce shake in performance mode
        const actualIntensity = this.performanceMode ? intensity * 0.5 : intensity;
        this.screenShake.intensity = Math.max(this.screenShake.intensity, actualIntensity);
        this.screenShake.x = (Math.random() - 0.5) * actualIntensity;
        this.screenShake.y = (Math.random() - 0.5) * actualIntensity;
    }

    updateScreenShake() {
        if (this.screenShake.intensity > 0) {
            this.screenShake.intensity *= 0.85; // Faster decay
            this.screenShake.x *= 0.85;
            this.screenShake.y *= 0.85;

            if (this.screenShake.intensity < 0.5) {
                this.screenShake.intensity = 0;
                this.screenShake.x = 0;
                this.screenShake.y = 0;
            }
        }
    }

    checkPerformance() {
        this.frameCount++;
        const now = Date.now();

        if (now - this.lastFPSCheck > 2000) { // Check every 2 seconds
            const fps = (this.frameCount * 1000) / (now - this.lastFPSCheck);
            this.avgFPS = this.avgFPS * 0.8 + fps * 0.2; // Smooth average

            // Auto-enable performance mode if FPS is low
            if (this.avgFPS < 30 && !this.performanceMode) {
                this.performanceMode = true;
                this.maxParticles = 10;
                this.createFloatingText(this.canvas.width / 2, 100, 'Performance Mode Enabled', '#f59e0b');
            }

            this.frameCount = 0;
            this.lastFPSCheck = now;
        }
    }

    togglePerformanceMode() {
        this.performanceMode = !this.performanceMode;
        this.maxParticles = this.performanceMode ? 10 : 20;

        const btn = document.getElementById('perfBtn');
        btn.textContent = this.performanceMode ? '⚡ Perf' : '⚡ Auto';

        this.createFloatingText(this.canvas.width / 2, 100,
            this.performanceMode ? 'Performance Mode ON' : 'Performance Mode OFF',
            this.performanceMode ? '#f59e0b' : '#4ade80');
    }

    updateAnimations() {
        const now = Date.now();
        for (const [key, animation] of this.unitAnimations.entries()) {
            if (now > animation.endTime) {
                this.unitAnimations.delete(key);
            }
        }
    }

    updateProjectiles(deltaTime) {
        this.projectiles = this.projectiles.filter(proj => {
            proj.x += proj.vx * deltaTime * 0.05;
            proj.y += proj.vy * deltaTime * 0.05;

            if (!proj.target || proj.target.hp <= 0) return false;

            const dist = Math.hypot(proj.target.x - proj.x, proj.target.y - proj.y);

            if (dist < 15) {
                let damage = Math.max(1, proj.damage - proj.target.defense);

                // Apply crit chance for hero projectiles
                let isCrit = false;
                if (proj.isHeroProjectile && this.critChance > 0) {
                    if (Math.random() < this.critChance) {
                        damage *= 2;
                        isCrit = true;
                    }
                }

                proj.target.hp -= damage;

                // Apply lifesteal for hero projectiles
                if (proj.isHeroProjectile && this.lifesteal > 0 && proj.attacker && proj.attacker.hp > 0) {
                    const healAmount = Math.floor(damage * this.lifesteal);
                    proj.attacker.hp = Math.min(proj.attacker.maxHp, proj.attacker.hp + healAmount);
                    if (healAmount > 0) {
                        this.createFloatingText(proj.attacker.x, proj.attacker.y - 20, `+${healAmount}`, '#22c55e');
                    }
                }

                this.createFloatingText(proj.target.x, proj.target.y - 30,
                    isCrit ? `CRIT -${Math.floor(damage)}` : `-${Math.floor(damage)}`,
                    isCrit ? '#fbbf24' : '#ef4444');

                // Add damage animation and screen shake
                this.addUnitAnimation(proj.target, 'damage', 200);
                this.addScreenShake(damage > 20 ? 8 : 4);

                if (proj.aoe) {
                    // AOE damage - only hit opposing faction
                    const targets = proj.isHeroProjectile ? this.enemies : this.activeHeroes;
                    targets.forEach(unit => {
                        if (unit !== proj.target && unit.hp > 0) {
                            const aoeDist = Math.hypot(unit.x - proj.target.x, unit.y - proj.target.y);
                            if (aoeDist < 60) {
                                const aoeDamage = Math.max(1, damage * 0.5 - unit.defense);
                                unit.hp -= aoeDamage;
                                this.createEffect(unit.x, unit.y, 'hit', proj.color);
                                this.addUnitAnimation(unit, 'damage', 200);
                            }
                        }
                    });
                    this.createEffect(proj.target.x, proj.target.y, 'explosion', proj.color);
                    this.addScreenShake(12); // Bigger shake for explosions
                } else {
                    this.createEffect(proj.target.x, proj.target.y, 'hit', proj.color);
                }

                return false;
            }

            return proj.x > 0 && proj.x < this.canvas.width && proj.y > 0 && proj.y < this.canvas.height;
        });
    }

    updateEffects(deltaTime) {
        this.effects = this.effects.filter(effect => {
            effect.life -= deltaTime * 0.003; // Faster decay
            effect.opacity = effect.life;

            if (effect.type === 'explosion') {
                effect.radius = effect.maxRadius * (1 - effect.life);
            } else {
                effect.radius = effect.maxRadius * Math.sin(effect.life * Math.PI);
            }

            return effect.life > 0;
        });
    }

    updateFloatingTexts(deltaTime) {
        this.floatingTexts = this.floatingTexts.filter(text => {
            text.y = text.startY - (1 - text.life) * 40; // Smooth movement
            text.life -= deltaTime * 0.0025;
            return text.life > 0;
        });
    }

    createEffect(x, y, type, color) {
        // Limit effects for performance
        if (this.effects.length > this.maxParticles) {
            this.effects.shift(); // Remove oldest effect
        }

        // Simpler, more efficient effects
        this.effects.push({
            x: x,
            y: y,
            color: color,
            life: 1,
            radius: type === 'explosion' ? 20 : 10,
            maxRadius: type === 'explosion' ? 30 : 15,
            type: type,
            opacity: 1
        });
    }

    createFloatingText(x, y, text, color) {
        // Limit floating texts
        if (this.floatingTexts.length > 8) {
            this.floatingTexts.shift();
        }

        this.floatingTexts.push({
            x: x,
            y: y,
            text: text,
            color: color,
            life: 1,
            startY: y
        });
    }

    completeFloor() {
        this.floorActive = false;

        // Floor rewards - scale with team size and floor
        const baseBonus = 15 + this.floor * 8;
        const teamBonus = this.activeTeam.length * 3;
        const floorBonus = Math.floor((baseBonus + teamBonus) * this.goldMultiplier * this.goldBonus);
        const expBonus = Math.floor(floorBonus * 0.8 * this.expBonus);

        this.gold += floorBonus;
        this.exp += expBonus;

        // Reset gold multiplier after use
        this.goldMultiplier = 1.0;

        if (this.floor % 5 === 0) {
            this.skillPoints++;
        }

        this.createFloatingText(this.canvas.width / 2, 100, `Floor ${this.floor} Complete!`, '#4ade80');
        this.createFloatingText(this.canvas.width / 2, 130, `+${floorBonus} Gold`, '#fbbf24');

        // Heal active team a bit
        this.activeTeam.forEach(ally => {
            ally.hp = Math.min(ally.maxHp, ally.hp + ally.maxHp * 0.2);
        });

        // Recruit new ally every floor!
        const newAlly = this.recruitAlly();

        this.floor++;

        document.getElementById('startFloorBtn').disabled = false;
        document.getElementById('retreatBtn').disabled = true;

        this.updateUI();
        this.renderTeamCards();

        // Auto play
        if (this.autoPlay) {
            setTimeout(() => this.startFloor(), 2000);
        }
    }

    handleTeamDefeat() {
        this.floorActive = false;

        // Apply defeat penalty
        const goldPenalty = Math.floor(this.floor * 10);
        this.gold = Math.max(0, this.gold - goldPenalty);

        // Reset battlefield
        this.activeHeroes = [];
        this.enemies = [];
        this.projectiles = [];
        this.effects = [];

        // Restore team health partially (25% to make defeat have consequences)
        this.activeTeam.forEach(ally => {
            ally.hp = Math.floor(ally.maxHp * 0.25);
        });

        // Show defeat modal
        const defeatMessage = document.getElementById('defeatMessage');
        defeatMessage.textContent = `Floor ${this.floor} - Gold penalty: ${goldPenalty}`;

        const defeatModal = document.getElementById('defeatModal');
        defeatModal.style.display = 'block';

        document.getElementById('startFloorBtn').disabled = false;
        document.getElementById('retreatBtn').disabled = true;

        this.updateUI();
        this.renderTeamCards();
    }

    checkLevelUp(ally) {
        // Loop until no more levels can be gained
        while (ally.exp >= ally.level * 50) {
            const expNeeded = ally.level * 50;
            ally.exp -= expNeeded;
            ally.level++;

            // Stat increases based on tier
            const multiplier = ally.tier === 'legendary' ? 1.20 :
                              ally.tier === 'epic' ? 1.17 :
                              ally.tier === 'rare' ? 1.15 : 1.12;

            ally.maxHp = Math.floor(ally.maxHp * multiplier);
            ally.hp = ally.maxHp;
            ally.attack = Math.floor(ally.attack * (multiplier - 0.03));
            ally.defense = Math.floor(ally.defense * (multiplier - 0.05));

            this.createFloatingText(this.canvas.width / 2, 200 + (ally.level - 2) * 20,
                `${ally.name} Level ${ally.level}!`, this.getTierColor(ally.tier));

            // Sync live battle instance if this ally is currently fighting
            this.syncActiveHero(ally);
        }

        this.renderTeamCards();
    }

    syncActiveHero(ally) {
        // Update the fighting copy with new stats from level-up
        const activeHero = this.activeHeroes.find(hero => hero.id === ally.id);
        if (activeHero) {
            const hpPercent = activeHero.hp / activeHero.maxHp;
            activeHero.maxHp = ally.maxHp;
            activeHero.hp = Math.floor(ally.maxHp * hpPercent); // Maintain HP percentage
            activeHero.attack = ally.attack;
            activeHero.defense = ally.defense;
            activeHero.speed = ally.speed;
            activeHero.level = ally.level;
        }
    }

    renderTeamCards() {
        const heroGrid = document.getElementById('heroGrid');
        heroGrid.innerHTML = '';

        // Add team selection header
        const header = document.createElement('div');
        header.style.gridColumn = '1 / -1';
        header.style.marginBottom = '10px';
        header.innerHTML = `
            <div style="display: flex; justify-content: space-between; align-items: center;">
                <h3 style="color: white; margin: 0;">Active Team (${this.activeTeam.length}/${this.maxActiveTeam})</h3>
                <button class="control-btn" id="dynamicSelectTeamBtn" style="font-size: 11px; padding: 6px 12px;">Select Team</button>
            </div>
        `;
        heroGrid.appendChild(header);

        // Show active team
        this.activeTeam.forEach(ally => {
            const card = this.createAllyCard(ally, true);
            heroGrid.appendChild(card);
        });

        // Show roster if in selection mode
        if (this.teamSelectionMode) {
            const rosterHeader = document.createElement('div');
            rosterHeader.style.gridColumn = '1 / -1';
            rosterHeader.style.marginTop = '15px';
            rosterHeader.style.marginBottom = '10px';
            rosterHeader.innerHTML = `<h4 style="color: #9ca3af; margin: 0;">Available Allies</h4>`;
            heroGrid.appendChild(rosterHeader);

            this.allAllies.forEach(ally => {
                if (!this.activeTeam.find(a => a.id === ally.id)) {
                    const card = this.createAllyCard(ally, false);
                    heroGrid.appendChild(card);
                }
            });
        }

        // Update stats
        const totalPower = Math.floor(this.calculateTeamPower());
        const avgLevel = Math.floor(this.activeTeam.reduce((sum, ally) => sum + ally.level, 0) / Math.max(1, this.activeTeam.length));

        document.getElementById('teamPower').textContent = totalPower;
        document.getElementById('teamLevel').textContent = avgLevel;

        // Add event listener for team selection button (dynamic one)
        const selectBtn = document.getElementById('dynamicSelectTeamBtn');
        if (selectBtn) {
            selectBtn.addEventListener('click', () => this.toggleTeamSelection());
        }
    }

    createAllyCard(ally, isActive) {
        const card = document.createElement('div');
        card.className = 'hero-card';
        card.style.borderColor = this.getTierColor(ally.tier);

        if (this.teamSelectionMode) {
            card.style.cursor = 'pointer';
            if (isActive) {
                card.style.opacity = '1';
                card.style.background = 'linear-gradient(135deg, rgba(34, 197, 94, 0.1), rgba(21, 128, 61, 0.1))';
            } else {
                card.style.opacity = '0.7';
            }
        }

        card.innerHTML = `
            <div class="hero-info">
                <span class="hero-icon">${ally.icon}</span>
                <div class="ally-name-tier">
                    <span class="hero-name">${ally.name}</span>
                    <span class="ally-tier" style="color: ${this.getTierColor(ally.tier)}">${ally.tier}</span>
                </div>
                <span class="hero-level">Lv.${ally.level}</span>
            </div>
            <div class="hero-stats">
                <span class="hero-hp">❤️ ${Math.floor(ally.hp)}/${ally.maxHp}</span>
                <span class="hero-atk">⚔️ ${ally.attack}</span>
                <span class="hero-def">🛡️ ${ally.defense}</span>
            </div>
            ${this.teamSelectionMode ? `<div style="font-size: 10px; color: #9ca3af; margin-top: 5px;">Power: ${Math.floor(this.calculateAllyPower(ally))}</div>` : ''}
        `;

        if (this.teamSelectionMode) {
            card.addEventListener('click', () => this.toggleAllyInTeam(ally));
        } else {
            card.addEventListener('click', () => this.showAllyDetail(ally));
        }

        return card;
    }

    toggleTeamSelection() {
        this.teamSelectionMode = !this.teamSelectionMode;
        this.renderTeamCards();
    }

    toggleAllyInTeam(ally) {
        const isActive = this.activeTeam.find(a => a.id === ally.id);

        if (isActive) {
            // Remove from active team
            this.activeTeam = this.activeTeam.filter(a => a.id !== ally.id);
        } else {
            // Add to active team if there's space
            if (this.activeTeam.length < this.maxActiveTeam) {
                this.activeTeam.push(ally);
            } else {
                this.createFloatingText(this.canvas.width / 2, 200, 'Team is full!', '#ef4444');
                return;
            }
        }

        this.renderTeamCards();
    }

    showAllyDetail(ally) {
        const modal = document.getElementById('heroModal');
        const detail = document.getElementById('heroDetail');

        const abilities = [];
        if (ally.projectile) abilities.push('Ranged');
        if (ally.aoe) abilities.push('AOE');
        if (ally.heal) abilities.push('Healer');
        if (ally.taunt) abilities.push('Tank');
        if (ally.piercing) abilities.push('Piercing');
        if (ally.summon) abilities.push('Summoner');
        if (ally.fire) abilities.push('Fire');
        if (ally.divine) abilities.push('Divine');
        if (ally.void) abilities.push('Void');

        detail.innerHTML = `
            <h2>${ally.icon} ${ally.name}</h2>
            <p style="color: ${this.getTierColor(ally.tier)}; text-transform: capitalize; font-weight: bold;">${ally.tier} ${ally.class}</p>
            <div style="margin: 20px 0;">
                <div>Level: ${ally.level}</div>
                <div>HP: ${Math.floor(ally.hp)} / ${ally.maxHp}</div>
                <div>Attack: ${ally.attack}</div>
                <div>Defense: ${ally.defense}</div>
                <div>Speed: ${ally.speed}</div>
                <div>Range: ${ally.range}</div>
                <div>EXP: ${ally.exp} / ${ally.level * 50}</div>
                ${abilities.length > 0 ? `<div style="margin-top: 10px; font-style: italic;">Abilities: ${abilities.join(', ')}</div>` : ''}
            </div>
        `;

        modal.style.display = 'block';
    }

    renderSkills() {
        const combatGrid = document.getElementById('combatSkills');
        const passiveGrid = document.getElementById('passiveSkills');

        // Clear existing items to prevent duplicates
        combatGrid.innerHTML = '';
        passiveGrid.innerHTML = '';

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
                this.allAllies.forEach(ally => ally.attack = Math.floor(ally.attack * skill.effect.attack));
            }
            if (skill.effect.defense) {
                this.allAllies.forEach(ally => ally.defense = Math.floor(ally.defense * skill.effect.defense));
            }
            if (skill.effect.maxHp) {
                this.allAllies.forEach(ally => {
                    ally.maxHp = Math.floor(ally.maxHp * skill.effect.maxHp);
                    ally.hp = Math.min(ally.hp, ally.maxHp);
                });
            }
            if (skill.effect.speed) {
                this.allAllies.forEach(ally => ally.speed *= skill.effect.speed);
            }

            // Apply passive bonuses to player stats
            if (skill.effect.goldBonus) {
                this.goldBonus = (this.goldBonus || 1.0) * skill.effect.goldBonus;
            }
            if (skill.effect.expBonus) {
                this.expBonus = (this.expBonus || 1.0) * skill.effect.expBonus;
            }
            if (skill.effect.critChance) {
                this.critChance = (this.critChance || 0) + skill.effect.critChance;
            }
            if (skill.effect.lifesteal) {
                this.lifesteal = (this.lifesteal || 0) + skill.effect.lifesteal;
            }

            // Sync all active heroes with new skill buffs during battle
            this.allAllies.forEach(ally => this.syncActiveHero(ally));

            this.renderSkills();
            this.renderTeamCards();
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

            // Apply item effect
            if (item.name === 'Health Potion') {
                this.activeTeam.forEach(ally => ally.hp = Math.min(ally.maxHp, ally.hp + ally.maxHp * 0.5));
            } else if (item.name === 'Power Crystal') {
                this.activeTeam.forEach(ally => ally.attack += 5);
            } else if (item.name === 'Shield Rune') {
                this.activeTeam.forEach(ally => ally.defense += 3);
            } else if (item.name === 'Speed Boots') {
                this.activeTeam.forEach(ally => ally.speed += 0.2);
            } else if (item.name === 'EXP Tome') {
                this.activeTeam.forEach(ally => {
                    ally.exp += 50;
                    this.checkLevelUp(ally);
                });
            } else if (item.name === 'Gold Charm') {
                this.goldMultiplier = 2.0; // Double gold for next floor
                this.createFloatingText(this.canvas.width / 2, 330, 'Next floor: 2x Gold!', '#fbbf24');
            }

            this.createFloatingText(this.canvas.width / 2, 300,
                `Used ${item.name}!`, '#4ade80');

            // Sync active heroes with shop item buffs during battle
            this.activeTeam.forEach(ally => this.syncActiveHero(ally));

            this.renderTeamCards();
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
        // Apply screen shake
        this.ctx.save();
        this.ctx.translate(this.screenShake.x, this.screenShake.y);

        // Clear canvas
        this.ctx.fillStyle = 'rgba(10, 10, 15, 0.1)';
        this.ctx.fillRect(-this.screenShake.x, -this.screenShake.y, this.canvas.width, this.canvas.height);

        // Draw effects - cleaner and more efficient
        this.effects.forEach(effect => {
            this.ctx.globalAlpha = effect.opacity;

            if (effect.type === 'explosion') {
                // Clean circular explosion
                const gradient = this.ctx.createRadialGradient(effect.x, effect.y, 0, effect.x, effect.y, effect.radius);
                gradient.addColorStop(0, effect.color + '80'); // Semi-transparent center
                gradient.addColorStop(1, effect.color + '00'); // Transparent edge

                this.ctx.fillStyle = gradient;
                this.ctx.beginPath();
                this.ctx.arc(effect.x, effect.y, effect.radius, 0, Math.PI * 2);
                this.ctx.fill();
            } else if (effect.type === 'hit') {
                // Simple impact rings
                this.ctx.strokeStyle = effect.color;
                this.ctx.lineWidth = 3;
                this.ctx.beginPath();
                this.ctx.arc(effect.x, effect.y, effect.radius, 0, Math.PI * 2);
                this.ctx.stroke();
            } else if (effect.type === 'spawn') {
                // Gentle spawn glow
                this.ctx.strokeStyle = effect.color;
                this.ctx.lineWidth = 2;
                this.ctx.setLineDash([5, 5]);
                this.ctx.beginPath();
                this.ctx.arc(effect.x, effect.y, effect.radius, 0, Math.PI * 2);
                this.ctx.stroke();
                this.ctx.setLineDash([]);
            }
        });
        this.ctx.globalAlpha = 1;

        // Draw projectiles - simplified for performance
        this.projectiles.forEach(proj => {
            this.ctx.fillStyle = proj.color;

            if (this.performanceMode) {
                // Simple circles in performance mode
                this.ctx.beginPath();
                this.ctx.arc(proj.x, proj.y, proj.aoe ? 6 : 4, 0, Math.PI * 2);
                this.ctx.fill();
            } else {
                // Subtle glow for normal mode
                this.ctx.shadowColor = proj.color;
                this.ctx.shadowBlur = proj.aoe ? 8 : 5;
                this.ctx.beginPath();
                this.ctx.arc(proj.x, proj.y, proj.aoe ? 7 : 4, 0, Math.PI * 2);
                this.ctx.fill();
                this.ctx.shadowBlur = 0;
            }
        });

        // Draw units
        [...this.activeHeroes, ...this.enemies].forEach(unit => {
            if (unit.hp <= 0) return;

            // Check for animations - simplified for performance
            const key = `${unit.id}`;
            const animation = this.unitAnimations.get(key);
            let offsetX = 0, offsetY = 0, scale = 1;

            if (animation && !this.performanceMode) {
                const progress = Math.max(0, animation.endTime - Date.now()) / 200;
                if (animation.type === 'damage') {
                    // Reduced shake for smoothness
                    offsetX = Math.sin(Date.now() * 0.05) * 3 * progress;
                    offsetY = Math.cos(Date.now() * 0.05) * 3 * progress;
                } else if (animation.type === 'attack') {
                    scale = 1 + 0.15 * progress;
                }
            }

            this.ctx.save();
            this.ctx.translate(unit.x + offsetX, unit.y + offsetY);
            this.ctx.scale(scale, scale);

            // Draw unit
            this.ctx.font = '24px Arial';
            this.ctx.textAlign = 'center';
            this.ctx.textBaseline = 'middle';
            this.ctx.fillText(unit.icon, 0, 0);

            this.ctx.restore();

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

        // Restore canvas context (undo screen shake)
        this.ctx.restore();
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