/**
 * Dashboard Module
 * Learning center with stats, streaks, achievements, skill radar, and daily goals
 */

// Canvas roundRect polyfill for older browsers
if (!CanvasRenderingContext2D.prototype.roundRect) {
    CanvasRenderingContext2D.prototype.roundRect = function(x, y, w, h, r) {
        if (typeof r === 'number') r = [r, r, r, r];
        this.beginPath();
        this.moveTo(x + r[0], y);
        this.lineTo(x + w - r[1], y);
        this.quadraticCurveTo(x + w, y, x + w, y + r[1]);
        this.lineTo(x + w, y + h - r[2]);
        this.quadraticCurveTo(x + w, y + h, x + w - r[2], y + h);
        this.lineTo(x + r[3], y + h);
        this.quadraticCurveTo(x, y + h, x, y + h - r[3]);
        this.lineTo(x, y + r[0]);
        this.quadraticCurveTo(x, y, x + r[0], y);
        this.closePath();
        return this;
    };
}

// Helper to get theme-aware colors
function getThemeColors() {
    const isDark = document.body.classList.contains('dark-mode');
    return {
        isDark,
        grid: isDark ? '#334155' : '#E2E8F0',
        gridStrong: isDark ? '#475569' : '#CBD5E1',
        text: isDark ? '#E2E8F0' : '#334155',
        textMuted: isDark ? '#94A3B8' : '#94A3B8',
        primary: '#4F46E5',
        primaryFill: isDark ? 'rgba(129, 140, 248, 0.2)' : 'rgba(79, 70, 229, 0.2)',
        bgCell: isDark ? '#1E293B' : '#F1F5F9',
        bgToday: isDark ? '#3730A3' : '#E0E7FF',
        practiced: '#4F46E5',
        white: '#fff'
    };
}

const Dashboard = {
    // ============================================================
    // Streak tracking
    // ============================================================
    getStreak() {
        const history = UserMemory.getHistory(100);
        if (history.length === 0) return { current: 0, longest: 0, lastPractice: null };
        
        // Get unique practice dates
        const dates = history.map(h => new Date(h.timestamp).toDateString());
        const uniqueDates = [...new Set(dates)].sort((a, b) => new Date(b) - new Date(a));
        
        // Calculate current streak
        let current = 0;
        const today = new Date().toDateString();
        const yesterday = new Date(Date.now() - 86400000).toDateString();
        
        if (uniqueDates[0] === today || uniqueDates[0] === yesterday) {
            current = 1;
            for (let i = 1; i < uniqueDates.length; i++) {
                const prev = new Date(uniqueDates[i - 1]);
                const curr = new Date(uniqueDates[i]);
                const diff = Math.round((prev - curr) / 86400000);
                if (diff === 1) current++;
                else break;
            }
        }
        
        // Calculate longest streak
        let longest = current;
        let tempStreak = 1;
        for (let i = 1; i < uniqueDates.length; i++) {
            const prev = new Date(uniqueDates[i - 1]);
            const curr = new Date(uniqueDates[i]);
            const diff = Math.round((prev - curr) / 86400000);
            if (diff === 1) {
                tempStreak++;
                if (tempStreak > longest) longest = tempStreak;
            } else {
                tempStreak = 1;
            }
        }
        
        return { current, longest, lastPractice: uniqueDates[0] };
    },

    // ============================================================
    // Daily goal tracking
    // ============================================================
    getDailyGoal() {
        const goal = parseInt(localStorage.getItem('daily_goal') || '3');
        const today = new Date().toDateString();
        const history = UserMemory.getHistory(100);
        const todayCount = history.filter(h => new Date(h.timestamp).toDateString() === today).length;
        
        // Include vocab study
        const vocabData = VocabProgress.load();
        const todayVocab = vocabData.cards.filter(c => 
            c.lastReviewed && new Date(c.lastReviewed).toDateString() === today
        ).length;
        
        const totalActivities = todayCount + (todayVocab > 0 ? 1 : 0);
        
        return {
            goal: goal,
            completed: totalActivities,
            progress: Math.min(100, Math.round(totalActivities / goal * 100)),
            isComplete: totalActivities >= goal
        };
    },

    setDailyGoal(goal) {
        localStorage.setItem('daily_goal', String(goal));
    },

    // ============================================================
    // Achievements / Badges
    // ============================================================
    getAchievements() {
        const stats = UserMemory.getStats();
        const streak = this.getStreak();
        const vocabStats = VocabProgress.getStats();
        const history = UserMemory.getHistory(100);
        
        const achievements = [
            {
                id: 'first_practice',
                icon: '🎯',
                title: 'First Steps',
                desc: 'Complete your first practice session',
                unlocked: stats.total_sessions >= 1,
                progress: Math.min(100, stats.total_sessions * 100)
            },
            {
                id: 'practice_10',
                icon: '💪',
                title: 'Dedicated Learner',
                desc: 'Complete 10 practice sessions',
                unlocked: stats.total_sessions >= 10,
                progress: Math.min(100, stats.total_sessions * 10)
            },
            {
                id: 'practice_50',
                icon: '🏆',
                title: 'Persistent',
                desc: 'Complete 50 practice sessions',
                unlocked: stats.total_sessions >= 50,
                progress: Math.min(100, stats.total_sessions * 2)
            },
            {
                id: 'band_6',
                icon: '⭐',
                title: 'Band 6 Achiever',
                desc: 'Score Band 6.0 or above',
                unlocked: stats.best_band >= 6.0,
                progress: Math.min(100, stats.best_band / 6 * 100)
            },
            {
                id: 'band_7',
                icon: '🌟',
                title: 'Band 7 Master',
                desc: 'Score Band 7.0 or above',
                unlocked: stats.best_band >= 7.0,
                progress: Math.min(100, stats.best_band / 7 * 100)
            },
            {
                id: 'streak_3',
                icon: '🔥',
                title: 'On Fire',
                desc: 'Practice 3 days in a row',
                unlocked: streak.current >= 3,
                progress: Math.min(100, streak.current / 3 * 100)
            },
            {
                id: 'streak_7',
                icon: '🔥🔥',
                title: 'Week Warrior',
                desc: 'Practice 7 days in a row',
                unlocked: streak.current >= 7,
                progress: Math.min(100, streak.current / 7 * 100)
            },
            {
                id: 'vocab_50',
                icon: '📚',
                title: 'Word Collector',
                desc: 'Study 50 vocabulary words',
                unlocked: vocabStats.total >= 50,
                progress: Math.min(100, vocabStats.total / 50 * 100)
            },
            {
                id: 'vocab_master',
                icon: '🎓',
                title: 'Vocabulary Master',
                desc: 'Master 20 vocabulary words',
                unlocked: vocabStats.mastered >= 20,
                progress: Math.min(100, vocabStats.mastered / 20 * 100)
            },
            {
                id: 'daily_goal',
                icon: '✅',
                title: 'Goal Getter',
                desc: 'Complete your daily goal',
                unlocked: this.getDailyGoal().isComplete,
                progress: this.getDailyGoal().progress
            },
            {
                id: 'vocab_100',
                icon: '💯',
                title: 'Centurion',
                desc: 'Study 100 vocabulary words',
                unlocked: vocabStats.total >= 100,
                progress: Math.min(100, vocabStats.total / 100 * 100)
            },
            {
                id: 'band_8',
                icon: '👑',
                title: 'Band 8 Legend',
                desc: 'Score Band 8.0 or above',
                unlocked: stats.best_band >= 8.0,
                progress: Math.min(100, stats.best_band / 8 * 100)
            },
            {
                id: 'streak_30',
                icon: '💎',
                title: 'Diamond Streak',
                desc: 'Practice 30 days in a row',
                unlocked: streak.longest >= 30,
                progress: Math.min(100, streak.longest / 30 * 100)
            }
        ];
        
        return achievements;
    },

    // ============================================================
    // Skill radar chart data
    // ============================================================
    getSkillRadar() {
        const history = UserMemory.getHistory(20);
        if (history.length === 0) {
            return { labels: ['Fluency', 'Vocabulary', 'Grammar', 'Pronunciation'], values: [0, 0, 0, 0] };
        }
        
        const criteriaKeys = ['fluency_coherence', 'lexical_resource', 'grammar', 'pronunciation'];
        const labels = ['Fluency', 'Vocabulary', 'Grammar', 'Pronunciation'];
        const values = criteriaKeys.map((key, i) => {
            const scores = history.map(h => h.scores?.[key] || 0).filter(s => s > 0);
            if (scores.length === 0) return 0;
            const avg = scores.reduce((a, b) => a + b, 0) / scores.length;
            return Math.round(avg / 9 * 100); // Convert to percentage
        });
        
        return { labels, values };
    },

    drawSkillRadar(canvas) {
        const data = this.getSkillRadar();
        const ctx = canvas.getContext('2d');
        const w = canvas.width = canvas.offsetWidth;
        const h = canvas.height = 260;
        const cx = w / 2;
        const cy = h / 2;
        const radius = Math.min(w, h) / 2 - 30;
        const tc = getThemeColors();
        
        ctx.clearRect(0, 0, w, h);
        
        const sides = data.labels.length;
        const angle = (Math.PI * 2) / sides;
        
        // Draw grid rings
        for (let ring = 1; ring <= 4; ring++) {
            ctx.beginPath();
            ctx.strokeStyle = ring === 4 ? tc.gridStrong : tc.grid;
            ctx.lineWidth = 1;
            for (let i = 0; i <= sides; i++) {
                const r = radius * (ring / 4);
                const a = angle * i - Math.PI / 2;
                const x = cx + r * Math.cos(a);
                const y = cy + r * Math.sin(a);
                if (i === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            }
            ctx.stroke();
        }
        
        // Draw axis lines
        ctx.strokeStyle = tc.grid;
        ctx.lineWidth = 1;
        for (let i = 0; i < sides; i++) {
            const a = angle * i - Math.PI / 2;
            ctx.beginPath();
            ctx.moveTo(cx, cy);
            ctx.lineTo(cx + radius * Math.cos(a), cy + radius * Math.sin(a));
            ctx.stroke();
        }
        
        // Draw data polygon
        ctx.beginPath();
        ctx.fillStyle = tc.primaryFill;
        ctx.strokeStyle = tc.primary;
        ctx.lineWidth = 2.5;
        for (let i = 0; i <= sides; i++) {
            const idx = i % sides;
            const r = radius * (data.values[idx] / 100);
            const a = angle * idx - Math.PI / 2;
            const x = cx + r * Math.cos(a);
            const y = cy + r * Math.sin(a);
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        }
        ctx.fill();
        ctx.stroke();
        
        // Draw data points
        for (let i = 0; i < sides; i++) {
            const r = radius * (data.values[i] / 100);
            const a = angle * i - Math.PI / 2;
            const x = cx + r * Math.cos(a);
            const y = cy + r * Math.sin(a);
            ctx.beginPath();
            ctx.arc(x, y, 5, 0, Math.PI * 2);
            ctx.fillStyle = tc.primary;
            ctx.fill();
            ctx.strokeStyle = tc.white;
            ctx.lineWidth = 2;
            ctx.stroke();
        }
        
        // Draw labels
        ctx.fillStyle = tc.text;
        ctx.font = '600 12px Inter, system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        for (let i = 0; i < sides; i++) {
            const a = angle * i - Math.PI / 2;
            const labelR = radius + 18;
            const x = cx + labelR * Math.cos(a);
            const y = cy + labelR * Math.sin(a);
            ctx.fillText(data.labels[i], x, y);
            
            // Score value
            ctx.fillStyle = tc.primary;
            ctx.font = '700 13px Inter, system-ui, sans-serif';
            const scoreText = Math.round(data.values[i] / 100 * 9 * 10) / 10;
            ctx.fillText(scoreText > 0 ? scoreText.toFixed(1) : '-', x, y + 14);
            ctx.fillStyle = tc.text;
            ctx.font = '600 12px Inter, system-ui, sans-serif';
        }
    },

    drawStreakCalendar(canvas) {
        const streak = this.getStreak();
        const ctx = canvas.getContext('2d');
        const w = canvas.width = canvas.offsetWidth;
        const h = canvas.height = 80;
        const tc = getThemeColors();
        ctx.clearRect(0, 0, w, h);
        
        // Draw last 14 days
        const days = 14;
        const cellW = Math.min(36, (w - 20) / days);
        const cellH = 36;
        const gap = 4;
        const startX = (w - (cellW + gap) * days + gap) / 2;
        const startY = (h - cellH) / 2;
        
        const history = UserMemory.getHistory(100);
        const practiceDates = new Set(history.map(h => new Date(h.timestamp).toDateString()));
        
        for (let i = 0; i < days; i++) {
            const date = new Date(Date.now() - (days - 1 - i) * 86400000);
            const dateStr = date.toDateString();
            const practiced = practiceDates.has(dateStr);
            const isToday = dateStr === new Date().toDateString();
            
            const x = startX + i * (cellW + gap);
            const y = startY;
            
            // Cell background
            if (practiced) {
                ctx.fillStyle = tc.practiced;
            } else if (isToday) {
                ctx.fillStyle = tc.bgToday;
            } else {
                ctx.fillStyle = tc.bgCell;
            }
            ctx.beginPath();
            ctx.roundRect(x, y, cellW, cellH, 6);
            ctx.fill();
            
            // Day number
            ctx.fillStyle = practiced ? tc.white : isToday ? tc.primary : tc.textMuted;
            ctx.font = '600 11px Inter, system-ui, sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(date.getDate(), x + cellW / 2, y + cellH / 2);
            
            // Day label
            const dayNames = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
            ctx.fillStyle = practiced ? 'rgba(255,255,255,0.7)' : tc.gridStrong;
            ctx.font = '500 8px Inter, system-ui, sans-serif';
            ctx.fillText(dayNames[date.getDay()], x + cellW / 2, y - 6);
        }
    }
};

// ============================================================
// GAMIFICATION SYSTEM
// ============================================================
const Gamification = {
    STORAGE_KEY: 'englishai_gamification',

    XP_REWARDS: {
        speaking_practice: 25, vocab_card: 5, vocab_review: 8,
        listening_complete: 30, reading_complete: 35, writing_submit: 40,
        grammar_complete: 20, pronunciation_word: 10, phoneme_practice: 12,
        shadow_reading: 45, mock_test: 100, daily_login: 10,
        streak_bonus_3: 15, streak_bonus_7: 50, streak_bonus_30: 200,
    },

    LEVEL_THRESHOLDS: [0,100,250,500,800,1200,1800,2600,3600,5000,
        7000,9500,12500,16000,20000,25000,31000,38000,46000,55000],

    LEVEL_TITLES: ['New Learner','Explorer','Apprentice','Student','Scholar',
        'Dedicated','Proficient','Advanced','Expert','Master',
        'Elite Scholar','Word Wizard','Language Pro','Fluent Speaker',
        'Polyglot','Linguist','Vocabulary King','Grammar Guru',
        'Pronunciation Star','English Master'],

    DAILY_CHALLENGES: [
        { id:'daily_speak', name:'Daily Speaker', desc:'Complete 1 speaking practice', type:'speaking_practice', target:1, xp:50 },
        { id:'daily_vocab', name:'Vocabulary Builder', desc:'Study 10 vocabulary cards', type:'vocab_card', target:10, xp:60 },
        { id:'daily_listen', name:'Active Listener', desc:'Complete 1 listening exercise', type:'listening_complete', target:1, xp:55 },
        { id:'daily_read', name:'Bookworm', desc:'Complete 1 reading passage', type:'reading_complete', target:1, xp:55 },
        { id:'daily_pronounce', name:'Pronunciation Pro', desc:'Practice 5 pronunciations', type:'pronunciation_word', target:5, xp:65 },
        { id:'daily_grammar', name:'Grammar Geek', desc:'Complete 2 grammar exercises', type:'grammar_complete', target:2, xp:50 },
        { id:'daily_streak', name:'Streak Keeper', desc:'Maintain your daily streak', type:'streak', target:1, xp:30 },
        { id:'daily_write', name:'Daily Writer', desc:'Submit 1 writing task', type:'writing_submit', target:1, xp:70 },
    ],

    data: null,

    init() {
        this.load();
        this.checkDailyReset();
        this.grantLoginBonus();
    },

    load() {
        try {
            const saved = localStorage.getItem(this.STORAGE_KEY);
            this.data = saved ? JSON.parse(saved) : this.getDefaultData();
        } catch (e) { this.data = this.getDefaultData(); }
    },

    save() {
        try { localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.data)); } catch(e) {}
    },

    getDefaultData() {
        return {
            totalXP: 0, level: 1, currentLevelXP: 0,
            nextLevelXP: this.LEVEL_THRESHOLDS[1],
            history: [], dailyChallenges: {},
            lastActiveDate: null, totalSessions: 0, achievements: [],
        };
    },

    checkDailyReset() {
        const today = new Date().toDateString();
        if (this.data.lastActiveDate && this.data.lastActiveDate !== today) {
            const yesterday = new Date(Date.now() - 86400000).toDateString();
            if (this.data.lastActiveDate !== yesterday) {
                this.data.dailyChallenges = {};
            }
            this.generateDailyChallenges();
            this.data.lastActiveDate = today;
            this.save();
        } else if (!this.data.lastActiveDate || Object.keys(this.data.dailyChallenges).length === 0) {
            this.generateDailyChallenges();
            this.data.lastActiveDate = today;
            this.save();
        }
    },

    generateDailyChallenges() {
        this.data.dailyChallenges = {};
        [...this.DAILY_CHALLENGES].sort(() => Math.random() - 0.5)
            .slice(0, 4).forEach(c => {
                this.data.dailyChallenges[c.id] = { progress:0, completed:false, claimed:false, ...c };
            });
    },

    grantLoginBonus() {
        const today = new Date().toDateString();
        if (this.data.lastActiveDate !== today) {
            this.addXP('daily_login');
            this.data.lastActiveDate = today;
            this.save();
        }
    },

    addXP(activityType, count = 1) {
        const baseXP = this.XP_REWARDS[activityType] || 10;
        const xpEarned = baseXP * count;
        this.data.totalXP += xpEarned;

        const today = new Date().toDateString();
        let entry = this.data.history.find(h => h.date === today);
        if (!entry) {
            entry = { date:today, activities:{}, xpEarned:0 };
            this.data.history.push(entry);
        }
        entry.activities[activityType] = (entry.activities[activityType]||0) + count;
        entry.xpEarned += xpEarned;

        const oldLevel = this.data.level;
        this.updateLevel();
        this.updateChallengeProgress(activityType);
        this.checkStreakBonuses();
        this.data.totalSessions++;
        this.save();

        return { xpEarned, leveledUp: this.data.level > oldLevel, newLevel: this.data.level };
    },

    updateLevel() {
        for (let i = this.LEVEL_THRESHOLDS.length-1; i >= 0; i--) {
            if (this.data.totalXP >= this.LEVEL_THRESHOLDS[i]) {
                this.data.level = i+1; break;
            }
        }
        const nextT = this.LEVEL_THRESHOLDS[this.data.level] || this.LEVEL_THRESHOLDS[this.LEVEL_THRESHOLDS.length-1];
        const prevT = this.LEVEL_THRESHOLDS[this.data.level-1] || 0;
        this.data.currentLevelXP = this.data.totalXP - prevT;
        this.data.nextLevelXP = nextT - prevT;
    },

    updateChallengeProgress(activityType) {
        Object.values(this.data.dailyChallenges).forEach(ch => {
            if (ch.type === activityType && !ch.completed) {
                ch.progress++;
                if (ch.progress >= ch.target) ch.completed = true;
            }
        });
    },

    checkStreakBonuses() {
        const streak = Dashboard ? Dashboard.getStreak().current : 0;
        if (streak >= 3 && !this.data._s3) { this.data.totalXP += this.XP_REWARDS.streak_bonus_3; this.data._s3=true; }
        else if (streak < 3) this.data._s3=false;
        if (streak >= 7 && !this.data._s7) { this.data.totalXP += this.XP_REWARDS.streak_bonus_7; this.data._s7=true; }
        else if (streak < 7) this.data._s7=false;
    },

    claimChallengeReward(id) {
        const ch = this.data.dailyChallenges[id];
        if (!ch || !ch.completed || ch.claimed) return null;
        ch.claimed = true;
        this.data.totalXP += ch.xp;
        this.updateLevel();
        this.save();
        return { xp:ch.xp, name:ch.name };
    },

    getStats() {
        return {
            totalXP:this.data.totalXP, level:this.data.level,
            title:this.LEVEL_TITLES[this.data.level-1]||'Master',
            currentLevelXP:this.data.currentLevelXP,
            nextLevelXP:this.data.nextLevelXP,
            progressPercent:this.data.nextLevelXP>0?Math.round(this.data.currentLevelXP/this.data.nextLevelXP*100):100,
            totalSessions:this.data.totalSessions,
            todayXP:this.getTodayXP(),
            challengesCompleted:Object.values(this.data.dailyChallenges).filter(c=>c.completed).length,
            challengesTotal:Object.keys(this.data.dailyChallenges).length,
        };
    },

    getTodayXP() {
        const e = this.data.history.find(h=>h.date===new Date().toDateString());
        return e ? e.xpEarned : 0;
    },

    getDailyChallenges() { return Object.values(this.data.dailyChallenges); },

    formatXP(xp) { return xp>=1000 ? (xp/1000).toFixed(1)+'k' : String(xp); },

    getAllAchievements() {
        return [
            ...[5,10,15,20].map(lvl => ({
                id:`level_${lvl}`, icon: lvl<=10?'📚':lvl<=15?'🎓':'👑',
                title:`${this.LEVEL_TITLES[lvl-1]} (Lv${lvl})`, desc:`Reach level ${lvl}`,
                unlocked:this.data.level>=lvl, progress:Math.min(100,this.LEVEL_THRESHOLDS[lvl]?Math.round(this.data.totalXP/this.LEVEL_THRESHOLDS[lvl]*100):100)
            })),
            {id:'xp_1k',icon:'⭐',title:'XP Collector',desc:'Earn 1000 XP',unlocked:this.data.totalXP>=1000,progress:Math.min(100,Math.round(this.data.totalXP/10))},
            {id:'xp_5k',icon:'🌟',title:'XP Champion',desc:'Earn 5000 XP',unlocked:this.data.totalXP>=5000,progress:Math.min(100,Math.round(this.data.totalXP/50))},
            {id:'sessions_50',icon:'🔥',title:'Dedicated Learner',desc:'50 sessions',unlocked:this.data.totalSessions>=50,progress:Math.min(100,Math.round(this.data.totalSessions/50*100))},
        ];
    },

    reset() { this.data=this.getDefaultData(); this.save(); }
};
