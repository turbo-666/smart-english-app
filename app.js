/**
 * AI English Learning Platform - Main Application v6.0
 * Full multi-module learning system: Speaking, Vocabulary, Listening, Reading, Writing, Grammar, AI Examiner
 * PWA with offline support, installable on desktop & mobile
 */

// ============================================================
// State
// ============================================================
const state = {
    currentPart: 'part1',
    currentTopic: null,
    currentQuestion: null,
    isRecording: false,
    analysisResult: null,
    activeTab: 'dashboard',
    darkMode: false,
    deferredPrompt: null,
    isOnline: navigator.onLine,
};

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

// ============================================================
// PWA Install Handler
// ============================================================
const PWAInstall = {
    init() {
        window.addEventListener('beforeinstallprompt', (e) => {
            e.preventDefault();
            state.deferredPrompt = e;
            this.showInstallBanner();
        });
        window.addEventListener('appinstalled', () => {
            state.deferredPrompt = null;
            this.hideInstallBanner();
            showToast('🎉 App installed successfully! You can now open it from your home screen.', 'success');
        });
        // Show install banner after delay if not installed
        setTimeout(() => {
            if (!this.isInstalled() && !state.deferredPrompt) {
                // For browsers that don't fire beforeinstallprompt, show a manual install guide
                if ('standalone' in navigator || window.matchMedia('(display-mode: standalone)').matches) {
                    // Already installed as PWA
                } else {
                    this.showManualInstallHint();
                }
            }
        }, 30000);
        // Online/offline detection
        window.addEventListener('online', () => { state.isOnline = true; this.showOnlineToast(); });
        window.addEventListener('offline', () => { state.isOnline = false; this.showOfflineToast(); });
    },

    isInstalled() {
        return window.matchMedia('(display-mode: standalone)').matches ||
               ('standalone' in navigator && navigator.standalone === true);
    },

    async install() {
        if (!state.deferredPrompt) return false;
        const result = await state.deferredPrompt.prompt();
        state.deferredPrompt.userChoice.then(choiceResult => {
            if (choiceResult.outcome === 'accepted') {
                console.log('User accepted install');
            }
            state.deferredPrompt = null;
            this.hideInstallBanner();
        });
        return true;
    },

    showInstallBanner() {
        const existing = $('#pwa-install-banner');
        if (existing) return;
        const banner = document.createElement('div');
        banner.id = 'pwa-install-banner';
        banner.className = 'pwa-install-banner';
        banner.innerHTML = `
            <div class="pwa-install-content">
                <img src="icon-96x96.png" alt="EnglishAI" class="pwa-install-icon">
                <div>
                    <strong>Install EnglishAI</strong>
                    <small>Get instant access — works offline!</small>
                </div>
                <button id="pwa-install-btn" class="btn btn-primary">Install</button>
                <button id="pwa-dismiss-btn" class="btn-text">✕</button>
            </div>`;
        document.body.appendChild(banner);
        $('#pwa-install-btn').addEventListener('click', () => this.install());
        $('#pwa-dismiss-btn').addEventListener('click', () => this.hideInstallBanner());
    },

    hideInstallBanner() {
        const banner = $('#pwa-install-banner');
        if (banner) banner.remove();
    },

    showManualInstallHint() {
        const existing = $('#pwa-install-hint');
        if (existing) return;
        const hint = document.createElement('div');
        hint.id = 'pwa-install-hint';
        hint.className = 'pwa-install-hint';
        hint.innerHTML = `
            <div class="hint-content">
                <span>💡 Tap <b>${navigator.userAgent.includes('iPhone') ? 'Share' : '⋮'}</b> → "Add to Home Screen"</span>
                <button onclick="this.parentElement.remove()">✕</button>
            </div>`;
        document.body.appendChild(hint);
    },

    showOnlineToast() {
        showToast('✅ Back online!', 'success');
    },

    showOfflineToast() {
        showToast('⚠️ You\'re offline. Some features may be limited.', 'warning');
    }
};

// ============================================================
// Main App Controller
// ============================================================
const App = {
    init() {
        UserMemory.init();
        PWAInstall.init();
        Gamification.init();
        this.initNavigation();
        this.initTheme();
        this.initSpeaking();
        this.initVocab();
        this.initListening();
        this.initReading();
        this.initWriting();
        this.initGrammar();
        this.initPronunciation();
        this.initTips();
        this.initExaminer();
        this.initSettings();
        this.renderDashboard();
        this.initOnboarding();
    },

    switchTab(tabName) {
        this.activeTab = tabName;
        $$('.tab-content').forEach(c => c.classList.remove('active'));
        const target = $(`#tab-${tabName}`);
        if (target) target.classList.add('active');

        // Update bottom nav
        $$('.bn-item').forEach(b => b.classList.remove('active'));
        const bnBtn = document.querySelector(`.bn-item[data-tab="${tabName}"]`);
        if (bnBtn) bnBtn.classList.add('active');
        else if (document.querySelector('.bn-item[data-tab="more"]')) {
            document.querySelector('.bn-item[data-tab="more"]').classList.add('active');
        }

        // Update header nav (desktop)
        $$('.header-nav-item').forEach(b => b.classList.remove('active'));
        const headerBtn = document.querySelector(`.header-nav-item[data-tab="${tabName}"]`);
        if (headerBtn) headerBtn.classList.add('active');

        // Hide more menu
        $('#more-menu').style.display = 'none';
        const moreOverlay = $('#more-overlay');
        if (moreOverlay) moreOverlay.style.display = 'none';

        // Load tab-specific data
        if (tabName === 'dashboard') this.renderDashboard();
        if (tabName === 'history') this.loadHistory();
        if (tabName === 'settings') this.loadProfile();
        if (tabName === 'vocab') this.renderVocabHome();
        if (tabName === 'listening') this.renderListeningHome();
        if (tabName === 'reading') this.renderReadingHome();
        if (tabName === 'writing') this.renderWritingHome();
        if (tabName === 'grammar') this.renderGrammarHome();
        if (tabName === 'pronunciation') this.initPronunciation();
        if (tabName === 'tips') this.renderTipsModule();

        window.scrollTo(0, 0);
    },

    initNavigation() {
        // Bottom nav clicks
        $$('.bn-item').forEach(btn => {
            btn.addEventListener('click', () => {
                const tab = btn.dataset.tab;
                if (tab === 'more') {
                    const menu = $('#more-menu');
                    const overlay = $('#more-overlay');
                    const isOpen = menu.style.display !== 'none';
                    menu.style.display = isOpen ? 'none' : 'flex';
                    if (overlay) overlay.style.display = isOpen ? 'none' : 'block';
                } else {
                    this.switchTab(tab);
                }
            });
        });
        // More menu items
        $$('.more-item').forEach(btn => {
            btn.addEventListener('click', () => this.switchTab(btn.dataset.tab));
        });
        $('#more-menu-close')?.addEventListener('click', () => {
            $('#more-menu').style.display = 'none';
        });
        // Desktop top nav (logo click)
        $$('.nav-tab').forEach(tab => {
            tab.addEventListener('click', () => this.switchTab(tab.dataset.tab));
        });
        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => this.handleKeyboard(e));
    },

    handleKeyboard(e) {
        // Don't interfere with text input
        if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT') return;
        if (e.ctrlKey || e.metaKey || e.altKey) return;

        const tabMap = {
            '1': 'dashboard', '2': 'speaking', '3': 'vocab',
            '4': 'listening', '5': 'reading', '6': 'writing',
            '7': 'grammar', '8': 'examiner', '9': 'history'
        };
        if (tabMap[e.key]) {
            e.preventDefault();
            this.switchTab(tabMap[e.key]);
            return;
        }
        // 'm' for more menu toggle
        if (e.key === 'm' || e.key === 'M') {
            const menu = $('#more-menu');
            menu.style.display = menu.style.display === 'none' ? 'flex' : 'none';
        }
        // 'r' for record (only on speaking tab)
        if ((e.key === 'r' || e.key === 'R') && this.activeTab === 'speaking') {
            e.preventDefault();
            $('#btn-record')?.click();
        }
        // 't' for theme toggle
        if (e.key === 't' || e.key === 'T') {
            $('#theme-toggle')?.click();
        }
        // Escape closes more menu or modals
        if (e.key === 'Escape') {
            $('#more-menu').style.display = 'none';
            const onb = $('#onboarding-overlay');
            if (onb) { onb.remove(); localStorage.setItem('onboarding_seen', 'true'); }
        }
    },

    // ============================================================
    // Theme
    // ============================================================
    initTheme() {
        const saved = localStorage.getItem('theme_mode') || 'light';
        this.darkMode = saved === 'dark';
        this.applyTheme();
        $('#theme-toggle')?.addEventListener('click', () => {
            this.darkMode = !this.darkMode;
            localStorage.setItem('theme_mode', this.darkMode ? 'dark' : 'light');
            this.applyTheme();
        });
    },

    applyTheme() {
        document.body.className = this.darkMode ? 'dark-mode' : 'light-mode';
        // Re-render canvases with theme-aware colors
        if (this.activeTab === 'dashboard') {
            setTimeout(() => this.renderDashboard(), 50);
        } else if (this.activeTab === 'history') {
            setTimeout(() => this.loadHistory(), 50);
        }
    },

    // ============================================================
    // Dashboard
    // ============================================================
    renderDashboard() {
        this.renderWordOfDay();
        this.renderGamification();
        const streak = Dashboard.getStreak();
        const goal = Dashboard.getDailyGoal();
        const vocabStats = VocabProgress.getStats();
        const achievements = Dashboard.getAchievements();
        const stats = UserMemory.getStats();

        // Streak
        $('#streak-number').textContent = streak.current;
        $('#streak-best').textContent = streak.longest;

        // Daily goal ring
        const circumference = 263.89; // 2 * PI * 42
        const offset = circumference - (goal.progress / 100) * circumference;
        $('#goal-ring-progress').style.strokeDashoffset = offset;
        $('#goal-completed').textContent = goal.completed;
        $('#goal-total').textContent = '/' + goal.goal;
        $('#goal-card').classList.toggle('complete', goal.isComplete);

        // Streak calendar
        const calCanvas = $('#streak-calendar');
        if (calCanvas) Dashboard.drawStreakCalendar(calCanvas);

        // Skill radar
        const radarCanvas = $('#skill-radar');
        if (radarCanvas) Dashboard.drawSkillRadar(radarCanvas);

        // Vocab due badge
        $('#qa-vocab-due').textContent = vocabStats.due;
        $('#qa-vocab-due').style.display = vocabStats.due > 0 ? 'flex' : 'none';

        // Achievements
        let achHtml = '';
        for (const a of achievements) {
            achHtml += `<div class="achievement-card ${a.unlocked ? 'unlocked' : 'locked'}">
                <div class="ach-icon">${a.icon}</div>
                <div class="ach-info">
                    <div class="ach-title">${a.title}</div>
                    <div class="ach-desc">${a.desc}</div>
                    <div class="ach-progress-bar"><div class="ach-progress-fill" style="width:${a.progress}%"></div></div>
                </div>
            </div>`;
        }
        $('#achievements-grid').innerHTML = achHtml;

        // Recent practice
        const history = UserMemory.getHistory(5);
        if (history.length === 0) {
            $('#recent-practice').innerHTML = '<p class="muted" style="text-align:center;padding:20px;">No practice yet. Start your journey! 🚀</p>';
        } else {
            let html = '';
            for (const h of history) {
                const d = new Date(h.timestamp);
                const dateStr = `${d.getMonth()+1}/${d.getDate()} ${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`;
                let bandCls = h.overall_band >= 7 ? 'band-7' : h.overall_band >= 6 ? 'band-6' : 'band-5';
                html += `<div class="recent-item">
                    <span class="recent-band ${bandCls}">${(h.overall_band||0).toFixed(1)}</span>
                    <div class="recent-info">
                        <div class="recent-question">${(h.question || h.topic || 'Practice').slice(0, 50)}</div>
                        <div class="recent-meta">${dateStr} · ${h.word_count || 0} words</div>
                    </div>
                </div>`;
            }
            $('#recent-practice').innerHTML = html;
        }
    },

    // ============================================================
    // GAMIFICATION UI
    // ============================================================
    renderGamification() {
        const stats = Gamification.getStats();
        if (!stats) return;

        // Level & XP bar
        $('#level-number').textContent = stats.level;
        $('#level-title').textContent = stats.title;
        $('#xp-bar-fill').style.width = stats.progressPercent + '%';
        $('#xp-current').textContent = Gamification.formatXP(stats.currentLevelXP);
        $('#xp-next').textContent = Gamification.formatXP(stats.nextLevelXP);
        $('#xp-today-val').textContent = stats.todayXP;

        // Daily challenges
        const challenges = Gamification.getDailyChallenges();
        const grid = $('#challenges-grid');
        if (grid && challenges.length > 0) {
            grid.innerHTML = challenges.map(ch => {
                const pct = Math.min(100, Math.round((ch.progress / ch.target) * 100));
                return `
                    <div class="challenge-card ${ch.completed ? 'completed' : ''} ${ch.claimed ? 'claimed' : ''}">
                        <div class="challenge-name">${ch.name}</div>
                        <div class="challenge-desc">${ch.desc}</div>
                        <div class="challenge-progress-bar">
                            <div class="challenge-progress-fill" style="width:${pct}%"></div>
                        </div>
                        <div class="challenge-footer">
                            <span class="challenge-count">${ch.progress}/${ch.target}</span>
                            ${!ch.claimed && ch.completed
                                ? `<button class="claim-btn" onclick="App.claimChallenge('${ch.id}')">Claim +${ch.xp}XP</button>`
                                : ch.claimed
                                    ? `<span class="challenge-xp">✅ +${ch.xp} XP</span>`
                                    : `<span class="challenge-xp">+${ch.xp} XP</span>`}
                        </div>
                    </div>`;
            }).join('');
        }
    },

    claimChallenge(id) {
        const result = Gamification.claimChallengeReward(id);
        if (result) {
            showToast(`🎉 Claimed ${result.xp} XP!`, 'success');
            this.renderGamification();
        }
    },

    // ============================================================
    // WORD OF THE DAY
    // ============================================================
    renderWordOfDay() {
        // Pick a word based on the day of the year for consistency
        const allWords = [...VOCAB_DATA.b2, ...VOCAB_DATA.c1, ...VOCAB_DATA.phrasal, ...VOCAB_DATA.collocations, ...(VOCAB_DATA.idioms || [])];
        if (allWords.length === 0) return;
        const dayOfYear = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0)) / 86400000);
        const word = allWords[dayOfYear % allWords.length];
        $('#wod-word').textContent = word.word;
        $('#wod-pos').textContent = word.pos;
        $('#wod-meaning').textContent = word.meaning;
        $('#wod-example').textContent = '"' + word.example + '"';
        this._wordOfDay = word;
    },

    speakWordOfDay() {
        if (!this._wordOfDay) return;
        const text = `${this._wordOfDay.word}. ${this._wordOfDay.meaning}. ${this._wordOfDay.example}`;
        if ('speechSynthesis' in window) {
            speechSynthesis.cancel();
            const u = new SpeechSynthesisUtterance(text);
            u.lang = 'en-GB';
            u.rate = 0.9;
            speechSynthesis.speak(u);
        }
    },

    // ============================================================
    // ONBOARDING
    // ============================================================
    initOnboarding() {
        const seen = localStorage.getItem('onboarding_seen');
        if (!seen) {
            setTimeout(() => this.showOnboarding(), 500);
        }
    },

    showOnboarding() {
        const html = `<div class="onboarding-overlay" id="onboarding-overlay">
            <div class="onboarding-modal">
                <svg width="80" height="80" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg" style="margin: 0 auto 12px;">
                    <ellipse cx="60" cy="68" rx="28" ry="26" fill="#F5A623"/>
                    <ellipse cx="60" cy="73" rx="20" ry="19" fill="#FCD9A0"/>
                    <polygon points="38,48 30,18 52,42" fill="#F5A623"/><polygon points="38,48 32,22 50,42" fill="#FF8CA1"/>
                    <polygon points="82,48 90,18 68,42" fill="#F5A623"/><polygon points="82,48 88,22 70,42" fill="#FF8CA1"/>
                    <circle cx="49" cy="58" r="4" fill="#333"/><circle cx="71" cy="58" r="4" fill="#333"/>
                    <circle cx="50.5" cy="56.5" r="1.2" fill="white"/><circle cx="72.5" cy="56.5" r="1.2" fill="white"/>
                    <ellipse cx="60" cy="65" rx="3" ry="2.2" fill="#FF8CA1"/>
                    <path d="M56 67 Q60 70 64 67" stroke="#333" stroke-width="1" fill="none" stroke-linecap="round"/>
                    <ellipse cx="40" cy="65" rx="5" ry="4" fill="#FFD4DD" opacity="0.5"/>
                    <ellipse cx="80" cy="65" rx="5" ry="4" fill="#FFD4DD" opacity="0.5"/>
                    <rect x="52" y="16" width="16" height="10" rx="2" fill="#4F46E5"/>
                    <rect x="48" y="14" width="24" height="4" rx="2" fill="#4F46E5"/>
                </svg>
                <h2>Welcome to Smart English!</h2>
                <p>Your AI-powered IELTS learning companion. Practice speaking, build vocabulary, improve grammar, and more — all offline, all free.</p>
                <div class="onboarding-features">
                    <div class="onboarding-feature"><span class="onboarding-feature-icon">🎤</span> Speaking Practice</div>
                    <div class="onboarding-feature"><span class="onboarding-feature-icon">📚</span> Vocabulary (SRS)</div>
                    <div class="onboarding-feature"><span class="onboarding-feature-icon">👂</span> Listening</div>
                    <div class="onboarding-feature"><span class="onboarding-feature-icon">📖</span> Reading</div>
                    <div class="onboarding-feature"><span class="onboarding-feature-icon">✍️</span> Writing</div>
                    <div class="onboarding-feature"><span class="onboarding-feature-icon">📝</span> Grammar</div>
                    <div class="onboarding-feature"><span class="onboarding-feature-icon">🧑‍🏫</span> AI Mock Test</div>
                    <div class="onboarding-feature"><span class="onboarding-feature-icon">📊</span> Progress Dashboard</div>
                </div>
                <div class="onboarding-actions">
                    <button class="btn btn-primary btn-large" id="btn-onboarding-start">Get Started 🚀</button>
                </div>
            </div>
        </div>`;
        document.body.insertAdjacentHTML('beforeend', html);
        $('#btn-onboarding-start')?.addEventListener('click', () => {
            $('#onboarding-overlay')?.remove();
            localStorage.setItem('onboarding_seen', 'true');
        });
        // Also dismiss on overlay click
        setTimeout(() => {
            $('#onboarding-overlay')?.addEventListener('click', (e) => {
                if (e.target.id === 'onboarding-overlay') {
                    $('#onboarding-overlay').remove();
                    localStorage.setItem('onboarding_seen', 'true');
                }
            });
        }, 100);
    },

    // ============================================================
    // SPEAKING MODULE
    // ============================================================
    initSpeaking() {
        // Part selector
        $$('.part-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                $$('.part-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                state.currentPart = btn.dataset.part;
                this.pickRandomQuestion();
            });
        });

        $('#btn-new-question').addEventListener('click', () => this.pickRandomQuestion());
        $('#btn-analyze').addEventListener('click', () => this.analyzeResponse());
        $('#response-input').addEventListener('input', () => this.updateWordCount());

        this.initRecording();
        this.pickRandomQuestion();
        this.updateWordCount();
    },

    pickRandomQuestion() {
        const part = state.currentPart;
        const topics = IELTS_TOPICS[part];
        if (!topics || topics.length === 0) return;
        const randomTopic = topics[Math.floor(Math.random() * topics.length)];
        state.currentTopic = randomTopic;
        let question;
        if (part === 'part2') {
            question = randomTopic.cue_card;
        } else {
            question = randomTopic.questions[Math.floor(Math.random() * randomTopic.questions.length)];
        }
        state.currentQuestion = question;
        $('#topic-badge').textContent = randomTopic.topic || '';
        $('#question-text').textContent = question;
        $('#response-input').value = '';
        this.updateWordCount();
    },

    updateWordCount() {
        const text = $('#response-input').value.trim();
        const count = text ? text.split(/\s+/).length : 0;
        $('#word-count').textContent = `${count} word${count !== 1 ? 's' : ''}`;
    },

    initRecording() {
        VoiceRecorder.onTranscriptUpdate = (text, isInterim) => {
            $('#response-input').value = text;
            this.updateWordCount();
        };
        VoiceRecorder.onRecordingStop = (data) => {
            if (data.text) {
                showToast(`Recording complete! ${data.text.split(/\s+/).length} words captured.`, 'success');
            } else {
                showToast('No speech detected. Try again or type your response.', 'warning');
            }
            if (data.micWasQuiet) {
                showToast('Mic level was low. Move closer or speak louder.', 'warning');
            }
        };
        VoiceRecorder.onPlaybackEnd = () => {
            const playBtn = $('#btn-playback');
            if (playBtn) {
                playBtn.classList.remove('playing');
                playBtn.querySelector('span:last-child').textContent = 'Play Recording';
            }
        };
        VoiceRecorder.init();

        $('#btn-playback')?.addEventListener('click', () => VoiceRecorder.playRecording());
        $('#btn-rerecord')?.addEventListener('click', () => VoiceRecorder.reRecord());

        if (!VoiceRecorder.isSupported()) {
            const btn = $('#btn-record');
            if (btn) { btn.disabled = true; btn.style.opacity = '0.5'; }
        }
    },

    analyzeResponse() {
        const text = $('#response-input').value.trim();
        if (!text || text.split(/\s+/).length < 3) {
            showToast('Please provide at least 3 words.', 'warning');
            return;
        }
        $('#loading-overlay').style.display = 'flex';
        $('#loading-text').textContent = 'Analyzing your response...';
        const audioBlob = VoiceRecorder.getAudioBlob();
        const runAnalysis = async (audioResult) => {
            try {
                let results;

                // Try AI scoring first if configured
                if (AIScorer.isConfigured()) {
                    $('#loading-text').textContent = 'AI is analyzing your response...';
                    const aiResult = await AIScorer.scoreWithAI(text, state.currentPart, state.currentQuestion);
                    if (aiResult) {
                        results = {
                            overall_band: aiResult.overall_band,
                            criteria: {
                                fluency_coherence: { band: aiResult.fluency_coherence },
                                lexical_resource: { band: aiResult.lexical_resource },
                                grammatical_range_accuracy: { band: aiResult.grammatical_range_accuracy },
                                pronunciation: { band: aiResult.pronunciation }
                            },
                            word_count: text.split(/\s+/).length,
                            grammar_errors: aiResult.grammar_errors || [],
                            feedback: aiResult.feedback || [],
                            vocabulary_suggestions: aiResult.vocabulary_suggestions || [],
                            _source: 'ai'
                        };
                    }
                }

                // Fallback to local scoring
                if (!results) {
                    results = IELTSScorer.scoreFull(text, state.currentPart, audioResult);
                    results._source = 'local';
                }

                state.analysisResult = results;
                if (audioResult && !audioResult.error) results._audio_analysis = audioResult;
                UserMemory.recordPractice({
                    topic: state.currentTopic?.topic || '',
                    question: state.currentQuestion || '',
                    question_type: state.currentPart,
                    overall_band: results.overall_band,
                    scores: {
                        fluency_coherence: results.criteria.fluency_coherence.band,
                        lexical_resource: results.criteria.lexical_resource.band,
                        grammar: results.criteria.grammatical_range_accuracy.band,
                        pronunciation: results.criteria.pronunciation.band
                    },
                    word_count: results.word_count,
                    grammar_errors: results.grammar_errors || []
                });
                this.renderResults(results);
                const source = results._source === 'ai' ? ' (AI)' : '';
                showToast(`Analysis complete${source}!`, 'success');
                const xpResult = Gamification.addXP('speaking_practice');
                if (xpResult.leveledUp) {
                    setTimeout(() => showToast(`🎉 Level Up! You're now Level ${xpResult.newLevel}!`, 'success'), 1500);
                }
                if (window.innerWidth <= 1024) {
                    $('#results-panel').scrollIntoView({ behavior: 'smooth' });
                }
            } catch (err) {
                console.error('Analysis error:', err);
                showToast('Analysis failed. Please try again.', 'error');
            }
            $('#loading-overlay').style.display = 'none';
        };
        if (audioBlob) {
            $('#loading-text').textContent = 'Analyzing pronunciation...';
            AudioAnalyzer.analyze(audioBlob).then(runAnalysis).catch(() => runAnalysis(null));
        } else {
            setTimeout(() => runAnalysis(null), 100);
        }
    },

    renderResults(results) {
        $('#empty-results').style.display = 'none';
        $('#results-content').style.display = 'block';
        this.renderOverallScore(results.overall_band, results.criteria);
        this.renderGrammarErrors(results.grammar_errors || []);
        this.renderPronunciationPanel(results);
        this.renderFeedback(results.feedback || []);
        this.renderPersonalizedTips();
        this.renderModelAnswer();
        this.renderVocabSuggestions(results);
    },

    renderModelAnswer() {
        // Show a model answer for the current Part 1/2/3 question
        const modelAnswers = {
            part1: [
                { trigger: /work|study|job|student/i, answer: "I'm currently working as a software engineer at a tech company. I've been in this role for about two years now, and I really enjoy it because it combines creativity with problem-solving. Before that, I studied computer science at university. What I like most about my job is the opportunity to work on challenging projects and continuously learn new technologies." },
                { trigger: /hometown|city|place|live/i, answer: "I come from a mid-sized city in the south of my country. It's quite a vibrant place with a rich history — there are several ancient temples and traditional markets that attract tourists. What I love about it is the food scene; the local cuisine is absolutely incredible. However, it has changed significantly over the past decade due to rapid urbanization." },
                { trigger: /hobby|free time|leisure|spare/i, answer: "In my free time, I'm really into photography. I started about three years ago as a casual hobby, but now I take it quite seriously. I enjoy capturing candid moments of everyday life, especially street photography. It's a wonderful way to explore my surroundings with fresh eyes and to tell stories through images. I also find it quite meditative." },
                { trigger: /travel|journey|abroad|trip/i, answer: "I absolutely love traveling — it's one of my greatest passions. I prefer slow travel, where I spend at least a week in one place rather than rushing through multiple cities. Last year, I visited Japan and was completely captivated by the blend of ultra-modern technology and deeply traditional culture. I think traveling broadens your perspective in ways that are impossible to achieve otherwise." }
            ],
            part2: [
                { answer: "I'd like to describe a journey that had a profound impact on me — a solo trip I took through the mountains two years ago. I traveled by train and on foot, spending about ten days in total. What made it truly memorable was not just the breathtaking scenery, but the people I met along the way. I stayed in small guesthouses and had conversations with locals whose outlook on life was refreshingly simple and genuine. It taught me that the real value of travel lies not in the destinations you tick off a list, but in the unexpected connections you make and the perspectives you gain. I returned home feeling genuinely changed." }
            ],
            part3: [
                { answer: "That's a thought-provoking question. I think the most significant challenge facing society today is the widening inequality gap — both within and between nations. While globalization and technological advancement have created enormous wealth, the benefits haven't been distributed equitably. I believe that governments need to implement more progressive tax policies and invest heavily in education and retraining programs to ensure that those left behind by automation and economic shifts aren't permanently marginalized. That said, there are reasons for cautious optimism, particularly in renewable energy and healthcare." }
            ]
        };

        const existingSection = $('#model-answer-section');
        if (existingSection) existingSection.remove();

        const partAnswers = modelAnswers[state.currentPart] || [];
        let selectedAnswer = null;
        if (state.currentPart === 'part1') {
            const q = (state.currentQuestion || '').toLowerCase();
            for (const item of partAnswers) {
                if (item.trigger && item.trigger.test(q)) { selectedAnswer = item.answer; break; }
            }
            if (!selectedAnswer && partAnswers.length > 0) selectedAnswer = partAnswers[0].answer;
        } else {
            selectedAnswer = partAnswers[0]?.answer || null;
        }

        if (!selectedAnswer) return;

        const section = document.createElement('div');
        section.id = 'model-answer-section';
        section.className = 'result-section model-answer-section';
        section.innerHTML = `
            <div class="model-answer-header" onclick="App.toggleModelAnswer()">
                <h3>💡 Model Answer</h3>
                <span class="model-toggle-icon" id="model-toggle-icon">▼ Show</span>
            </div>
            <div class="model-answer-body" id="model-answer-body" style="display:none;">
                <div class="model-answer-text">${selectedAnswer}</div>
                <button class="btn btn-outline btn-sm" onclick="App.speakModelAnswer('${selectedAnswer.replace(/'/g, "\\'")}')">🔊 Listen to model answer</button>
            </div>`;
        $('#results-content').appendChild(section);
    },

    toggleModelAnswer() {
        const body = $('#model-answer-body');
        const icon = $('#model-toggle-icon');
        if (!body) return;
        const isHidden = body.style.display === 'none';
        body.style.display = isHidden ? 'block' : 'none';
        icon.textContent = isHidden ? '▲ Hide' : '▼ Show';
    },

    speakModelAnswer(text) {
        if ('speechSynthesis' in window) {
            speechSynthesis.cancel();
            const u = new SpeechSynthesisUtterance(text);
            u.lang = 'en-GB';
            u.rate = 0.85;
            speechSynthesis.speak(u);
        }
    },

    renderVocabSuggestions(results) {
        // Suggest relevant high-value vocabulary based on topic
        const existingSection = $('#vocab-suggest-section');
        if (existingSection) existingSection.remove();

        const topicVocabMap = {
            'Work & Study': ['indispensable', 'meticulous', 'implement', 'allocate', 'demonstrate'],
            'Environment': ['sustainable', 'deteriorate', 'mitigate', 'exacerbate', 'consequence'],
            'Technology': ['ubiquitous', 'proliferate', 'paradigm', 'ephemeral', 'pragmatic'],
            'Society': ['phenomenon', 'diverse', 'obligation', 'advocate', 'repercussion'],
            'Health': ['crucial', 'eradicate', 'detrimental', 'innate', 'comprehensive'],
            'Education': ['fundamental', 'enhance', 'emphasize', 'acknowledge', 'subsequent'],
            'default': ['significant', 'perspective', 'inevitable', 'comprehensive', 'profound']
        };

        const topic = state.currentTopic?.topic || 'default';
        let wordList = topicVocabMap[topic] || topicVocabMap['default'];
        const allVocab = [...VOCAB_DATA.b2, ...VOCAB_DATA.c1, ...VOCAB_DATA.phrasal, ...(VOCAB_DATA.idioms || [])];
        const suggestions = wordList.map(w => allVocab.find(v => v.word === w)).filter(Boolean).slice(0, 4);

        if (suggestions.length === 0) return;

        const section = document.createElement('div');
        section.id = 'vocab-suggest-section';
        section.className = 'result-section';
        section.innerHTML = `
            <h3>📚 Vocabulary to Use</h3>
            <p class="vocab-suggest-hint">High-value words for this topic:</p>
            <div class="vocab-suggest-grid">
                ${suggestions.map(w => `
                    <div class="vocab-suggest-card" onclick="App.speakWord('${w.word}')">
                        <div class="vscard-word">${w.word}</div>
                        <div class="vscard-pos">${w.pos}</div>
                        <div class="vscard-meaning">${w.meaning}</div>
                        <div class="vscard-example">"${w.example}"</div>
                    </div>`).join('')}
            </div>`;
        $('#results-content').appendChild(section);
    },

    speakWord(word) {
        if ('speechSynthesis' in window) {
            speechSynthesis.cancel();
            const u = new SpeechSynthesisUtterance(word);
            u.lang = 'en-GB';
            u.rate = 0.85;
            speechSynthesis.speak(u);
        }
    },

    renderOverallScore(band, criteria) {
        const ring = $('#score-ring');
        const pct = (band / 9) * 100;
        const circumference = 326.73;
        const offset = circumference - (pct / 100) * circumference;
        ring.style.strokeDashoffset = offset;
        let color = '#4F46E5';
        if (band >= 7) color = '#10B981';
        else if (band >= 5) color = '#F59E0B';
        else color = '#EF4444';
        ring.style.stroke = color;
        $('#overall-band-display').style.color = color;
        $('#overall-band-display').textContent = band.toFixed(1);
        const criteriaMap = [
            { key: 'fluency_coherence', short: 'FC' },
            { key: 'lexical_resource', short: 'LR' },
            { key: 'grammatical_range_accuracy', short: 'GRA' },
            { key: 'pronunciation', short: 'P' }
        ];
        let html = '';
        for (const c of criteriaMap) {
            const data = criteria[c.key];
            const b = data ? data.band : 0;
            let cls = b >= 7 ? 'band-7' : b >= 6 ? 'band-6' : b >= 5 ? 'band-5' : 'band-below';
            html += `<div class="score-item"><div class="score-item-name">${c.short}</div><div class="score-item-value ${cls}">${b.toFixed(1)}</div></div>`;
        }
        $('#score-details').innerHTML = html;
    },

    renderGrammarErrors(errors) {
        const section = $('#grammar-section');
        if (errors.length === 0) { section.style.display = 'none'; return; }
        section.style.display = 'block';
        let html = '';
        for (const e of errors.slice(0, 6)) {
            html += `<div class="grammar-error-item">
                <span class="grammar-error-type">⚠️</span>
                <div class="grammar-error-content">
                    <div class="grammar-error-message">${e.message}</div>
                    ${e.replacements?.length > 0 ? `<div class="grammar-error-fix">Suggestion: ${e.replacements.join(', ')}</div>` : ''}
                </div>
            </div>`;
        }
        $('#grammar-errors-list').innerHTML = html;
    },

    renderPronunciationPanel(results) {
        const pro = results.criteria.pronunciation;
        const audioAnalysis = results._audio_analysis || pro.audio_analysis;
        let html = '';
        if (audioAnalysis && !audioAnalysis.error) {
            html += this.renderAudioAnalysis(audioAnalysis);
        }
        if (pro.phoneme_heatmap && Object.keys(pro.phoneme_heatmap).length > 0) {
            html += this.renderPhonemeHeatmap(pro.phoneme_heatmap, pro.phoneme_issues);
        }
        if (pro.intonation_guide?.patterns?.length > 0) {
            html += this.renderIntonationGuide(pro.intonation_guide);
        }
        const panelEl = $('#pronunciation-panel');
        const contentEl = $('#pronunciation-content');
        if (html) { panelEl.style.display = 'block'; contentEl.innerHTML = html; }
        else { panelEl.style.display = 'none'; }
    },

    renderAudioAnalysis(audio) {
        let html = '<div class="pron-section audio-analysis"><h4 class="pron-section-title">🎤 Audio Analysis</h4><div class="audio-metrics">';
        if (audio.speech_rate) {
            html += `<div class="audio-metric"><span class="metric-label">Speech Rate</span><span class="metric-value">~${audio.speech_rate.words_per_minute} wpm</span><span class="metric-detail">IELTS ideal: 120-150 wpm</span></div>`;
        }
        if (audio.pitch?.has_pitch) {
            html += `<div class="audio-metric"><span class="metric-label">Pitch Range</span><span class="metric-value">${audio.pitch.min}-${audio.pitch.max} Hz</span><span class="metric-detail">Intonation: <strong>${audio.pitch.intonation}</strong></span></div>`;
        }
        if (audio.pauses) {
            html += `<div class="audio-metric"><span class="metric-label">Pauses</span><span class="metric-value">${audio.pauses.total} total</span><span class="metric-detail">${audio.pauses.short_pauses} natural, ${audio.pauses.hesitations} hesitations</span></div>`;
        }
        html += '</div></div>';
        return html;
    },

    renderPhonemeHeatmap(heatmap, issues) {
        let html = '<div class="pron-section phoneme-heatmap"><h4 class="pron-section-title">🔤 Pronunciation Sound Map</h4><div class="phoneme-grid">';
        const sorted = Object.entries(heatmap).sort((a, b) => 
            (a[1].difficulty === 'high' ? 0 : 1) - (b[1].difficulty === 'high' ? 0 : 1)
        );
        for (const [key, info] of sorted) {
            const issue = issues?.find(i => i.phoneme_key === key);
            const sev = info.difficulty === 'high' ? 'critical' : info.difficulty === 'medium' ? 'important' : 'minor';
            html += `<div class="phoneme-card ${sev}" data-phoneme="${key}">
                <div class="phoneme-header"><span class="phoneme-badge ${sev}">${issue?.phoneme || key}</span><span class="phoneme-count">${info.found} words</span></div>
                <div class="phoneme-body">${info.description}</div>`;
            if (issue) {
                html += `<div class="phoneme-words">${issue.words_found.slice(0,4).map(w => `<span class="phoneme-word">${w}</span>`).join('')}</div>
                <div class="phoneme-tip hidden" id="tip-${key}">
                    <div class="phoneme-error">Common error: ${issue.common_error}</div>
                    <div class="phoneme-fix">✅ ${issue.correction}</div>
                    <div class="phoneme-articulation">👅 ${issue.articulation}</div>
                    <div class="phoneme-practice">🔊 Practice: ${issue.practice_phrase}</div>
                </div>`;
            }
            html += '</div>';
        }
        html += '</div></div>';
        return html;
    },

    renderIntonationGuide(guide) {
        let html = '<div class="pron-section intonation-guide"><h4 class="pron-section-title">↗↘ Intonation Guide</h4><div class="intonation-list">';
        for (const p of guide.patterns) {
            const arrow = p.suggested_pitch === 'rising' ? ' ↗' : p.suggested_pitch === 'falling' ? ' ↘' : ' ⤻';
            html += `<div class="intonation-item"><span class="intonation-type">${p.type.replace(/_/g,' ')}${arrow}</span><span class="intonation-sentence">"${p.sentence}"</span><span class="intonation-tip">${p.tip}</span></div>`;
        }
        html += '</div></div>';
        return html;
    },

    renderFeedback(feedback) {
        const section = $('#feedback-section');
        if (feedback.length === 0) { section.style.display = 'none'; return; }
        section.style.display = 'block';
        let html = '';
        const descriptorItems = feedback.filter(f => f.type === 'descriptor_evidence');
        const otherItems = feedback.filter(f => f.type !== 'descriptor_evidence');
        for (const f of descriptorItems) {
            if (!f.evidence) continue;
            html += this.renderDescriptorCard(f);
        }
        for (const f of otherItems) {
            let cls = f.level === 'excellent' ? ' excellent' : f.level === 'good' ? ' good' : '';
            html += `<div class="feedback-item${cls}"><div class="feedback-message">${f.message}</div>${f.correction ? '<div class="feedback-correction">✅ ' + f.correction + '</div>' : ''}</div>`;
        }
        $('#feedback-list').innerHTML = html;
    },

    renderDescriptorCard(f) {
        const ev = f.evidence;
        let card = '<div class="descriptor-evidence-card">';
        card += `<div class="evidence-header"><span class="evidence-criterion">${f.criterion||''}</span><span class="evidence-band">Band ${ev.matched_band||''}</span></div>`;
        if (ev.matched?.length > 0) {
            card += '<div class="evidence-section"><div class="evidence-section-title">✅ Achieved:</div><ul class="evidence-list">';
            for (const m of ev.matched.slice(0,3)) card += `<li class="met">${m.descriptor}</li>`;
            card += '</ul></div>';
        }
        if (ev.need_to_improve?.length > 0) {
            card += `<div class="evidence-section"><div class="evidence-section-title">→ To reach Band ${ev.need_to_improve[0].band}:</div><ul class="evidence-list">`;
            for (const n of ev.need_to_improve.slice(0,3)) card += `<li class="not-met">${n.descriptor}</li>`;
            card += '</ul></div>';
        }
        if (ev.justification) card += `<div class="evidence-metric-item">💡 ${ev.justification}</div>`;
        card += '</div>';
        return card;
    },

    renderPersonalizedTips() {
        const section = $('#tips-section');
        const suggestions = UserMemory.getSuggestions();
        if (suggestions.length === 0) { section.style.display = 'none'; return; }
        section.style.display = 'block';
        $('#tips-list').innerHTML = suggestions.map(s => `<div class="feedback-item">${s.message}</div>`).join('');
    },

    // ============================================================
    // VOCABULARY MODULE
    // ============================================================
    initVocab() {
        $('#btn-vocab-review')?.addEventListener('click', () => this.startVocabSession('review'));
        $('#btn-vocab-study')?.addEventListener('click', () => this.startVocabSession('study'));
    },

    renderVocabHome() {
        const stats = VocabProgress.getStats();
        $('#vs-total').textContent = stats.total;
        $('#vs-due').textContent = stats.due;
        $('#vs-mastered').textContent = stats.mastered;
        $('#vocab-home').style.display = 'block';
        $('#vocab-session').style.display = 'none';
    },

    startVocabSession(mode) {
        const result = LearningModules.vocab.start(mode);
        if (result.empty) {
            showToast(result.message, 'info');
            return;
        }
        $('#vocab-home').style.display = 'none';
        $('#vocab-session').style.display = 'block';
        this.renderVocabCard();
    },

    renderVocabCard() {
        const card = LearningModules.vocab.getCurrentCard();
        if (!card) return;
        const progress = LearningModules.vocab.getProgress();
        $('#vocab-progress-fill').style.width = (progress.current / progress.total * 100) + '%';
        const isFlipped = LearningModules.vocab.cardFlipped;

        let html = `<div class="vocab-card-inner">
            <div class="vocab-card-progress">Card ${progress.current} of ${progress.total} · ${progress.accuracy}% correct</div>
            <div class="vocab-word-display">
                <h2 class="vocab-word">${card.word}</h2>
                <span class="vocab-pos">${card.pos}</span>
            </div>
            <div class="vocab-meaning" id="vocab-meaning" style="${isFlipped ? 'display:block;' : 'display:none;'}">
                <p class="vocab-definition">${card.meaning}</p>
                <p class="vocab-example">"${card.example}"</p>
                ${card.synonyms ? `<div class="vocab-synonyms">Synonyms: ${card.synonyms.join(', ')}</div>` : ''}
                <div class="vocab-topic">Topic: ${card.topic}</div>
            </div>
        </div>`;
        $('#vocab-card').innerHTML = html;

        let controls = '';
        if (!isFlipped) {
            controls = `<button class="btn btn-primary btn-large" id="btn-vocab-flip">Show Meaning</button>`;
        } else {
            controls = `
                <div class="vocab-rating">
                    <button class="btn btn-danger btn-vocab-rate" data-quality="1">😕 Don't know</button>
                    <button class="btn btn-outline btn-vocab-rate" data-quality="3">🤔 Hard</button>
                    <button class="btn btn-outline btn-vocab-rate" data-quality="4">🙂 Good</button>
                    <button class="btn btn-primary btn-vocab-rate" data-quality="5">😎 Easy</button>
                </div>`;
        }
        controls += `<button class="btn btn-text btn-vocab-skip">Skip</button>`;
        $('#vocab-controls').innerHTML = controls;

        $('#btn-vocab-flip')?.addEventListener('click', () => {
            LearningModules.vocab.flipCard();
            this.renderVocabCard();
        });
        $$('.btn-vocab-rate')?.forEach(btn => {
            btn.addEventListener('click', () => this.rateVocabCard(parseInt(btn.dataset.quality)));
        });
        $('.btn-vocab-skip')?.addEventListener('click', () => this.skipVocabCard());
    },

    rateVocabCard(quality) {
        const result = LearningModules.vocab.rate(quality);
        if (result.finished) {
            this.showVocabSummary(result.stats);
        } else {
            this.renderVocabCard();
        }
    },

    skipVocabCard() {
        const result = LearningModules.vocab.skipCard();
        if (result.finished) {
            this.showVocabSummary(result.stats);
        } else {
            this.renderVocabCard();
        }
    },

    showVocabSummary(stats) {
        const accuracy = stats.total > 0 ? Math.round(stats.correct / stats.total * 100) : 0;
        $('#vocab-card').innerHTML = `<div class="vocab-summary">
            <h2>🎉 Session Complete!</h2>
            <div class="vocab-summary-stats">
                <div class="vs-item"><span class="vs-num">${stats.total}</span><span class="vs-lbl">Cards</span></div>
                <div class="vs-item"><span class="vs-num">${stats.correct}</span><span class="vs-lbl">Correct</span></div>
                <div class="vs-item"><span class="vs-num">${accuracy}%</span><span class="vs-lbl">Accuracy</span></div>
            </div>
            <p>Great work! Your SRS schedule has been updated.</p>
        </div>`;
        $('#vocab-controls').innerHTML = `<button class="btn btn-primary btn-large" id="btn-vocab-done">Back to Vocabulary</button>`;
        $('#btn-vocab-done').addEventListener('click', () => this.renderVocabHome());
        showToast(`Vocabulary session complete! ${accuracy}% accuracy`, 'success');
    },

    // ============================================================
    // LISTENING MODULE
    // ============================================================
    initListening() {
        // Listening module is initialized on-demand in renderListeningHome
        // Pre-warm SpeechSynthesis voices
        if ('speechSynthesis' in window) {
            speechSynthesis.getVoices();
        }
    },

    renderListeningHome() {
        const exercises = LearningModules.listening.getExercises();
        let html = '<h3 class="section-title">Listening Exercises</h3><div class="exercise-cards">';
        for (const ex of exercises) {
            html += `<div class="exercise-card" data-id="${ex.id}">
                <div class="ec-header">
                    <span class="ec-level">${ex.level}</span>
                    <span class="ec-topic">${ex.topic}</span>
                </div>
                <h4 class="ec-title">${ex.title}</h4>
                <p class="ec-meta">${ex.questions.length} questions</p>
            </div>`;
        }
        html += '</div>';
        $('#listening-exercise-list').innerHTML = html;
        $('#listening-exercise-list').style.display = 'block';
        $('#listening-player').style.display = 'none';

        $$('.exercise-card').forEach(card => {
            card.addEventListener('click', () => this.startListeningExercise(card.dataset.id));
        });
    },

    startListeningExercise(id) {
        const ex = LearningModules.listening.start(id);
        if (!ex) return;
        $('#listening-exercise-list').style.display = 'none';
        $('#listening-player').style.display = 'block';

        let html = `<div class="player-header">
            <button class="btn btn-text btn-back" id="btn-listening-back">← Back</button>
            <h3>${ex.title}</h3>
            <span class="ec-level">${ex.level}</span>
        </div>
        <div class="player-audio">
            <button class="btn btn-primary btn-large" id="btn-listening-play">▶ Play Audio</button>
            <button class="btn btn-outline" id="btn-listening-stop">⏹ Stop</button>
            <button class="btn btn-text" id="btn-listening-transcript">Show Transcript</button>
        </div>
        <div class="audio-upload-area" style="margin:12px 0;padding:12px;background:var(--bg-secondary);border-radius:12px;border:2px dashed var(--border-color);">
            <p style="font-size:0.85rem;color:var(--text-secondary);margin-bottom:8px;">📁 Have a real audio file? Load it for better practice:</p>
            <input type="file" id="listening-audio-file" accept="audio/*" style="display:none;">
            <button class="btn btn-outline btn-sm" id="btn-load-audio">Load Audio File</button>
            <span id="audio-file-name" style="font-size:0.8rem;color:var(--text-tertiary);margin-left:8px;"></span>
        </div>
        <div class="player-transcript" id="listening-transcript" style="display:none;">
            <p>${ex.text}</p>
        </div>
        <div class="player-questions" id="listening-questions"></div>
        <button class="btn btn-primary btn-large" id="btn-listening-submit">Submit Answers</button>
        <div class="player-results" id="listening-results"></div>`;

        $('#listening-player').innerHTML = html;

        // Render questions
        let qHtml = '';
        for (let i = 0; i < ex.questions.length; i++) {
            qHtml += `<div class="question-block">
                <p class="qb-text">${i+1}. ${ex.questions[i].q}</p>
                <div class="qb-options">`;
            for (let j = 0; j < ex.questions[i].options.length; j++) {
                qHtml += `<label class="qb-option">
                    <input type="radio" name="lq${i}" value="${j}">
                    <span>${String.fromCharCode(65+j)}. ${ex.questions[i].options[j]}</span>
                </label>`;
            }
            qHtml += '</div></div>';
        }
        $('#listening-questions').innerHTML = qHtml;

        // Audio file upload
        $('#btn-load-audio')?.addEventListener('click', () => $('#listening-audio-file').click());
        $('#listening-audio-file')?.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (file) {
                const loaded = LearningModules.listening.loadAudioFile(file);
                if (loaded) {
                    $('#audio-file-name').textContent = `✓ ${file.name}`;
                    showToast('Audio file loaded! Click "Play Audio" to listen.', 'success');
                }
            }
        });

        $('#btn-listening-back').addEventListener('click', () => this.renderListeningHome());
        $('#btn-listening-play').addEventListener('click', () => {
            LearningModules.listening.speak();
            const btn = $('#btn-listening-play');
            btn.textContent = '🔊 Playing...';
            btn.disabled = true;
            showToast('Playing audio... Listen carefully!', 'info');
            // Update button when speech ends
            const checkPlaying = setInterval(() => {
                if (!LearningModules.listening.isPlaying) {
                    btn.textContent = '▶ Play Audio';
                    btn.disabled = false;
                    clearInterval(checkPlaying);
                }
            }, 500);
        });
        $('#btn-listening-stop').addEventListener('click', () => LearningModules.listening.stopAudio());
        $('#btn-listening-transcript').addEventListener('click', () => {
            const t = $('#listening-transcript');
            t.style.display = t.style.display === 'none' ? 'block' : 'none';
        });
        $('#btn-listening-submit').addEventListener('click', () => this.submitListening());
    },

    submitListening() {
        const ex = LearningModules.listening.currentExercise;
        for (let i = 0; i < ex.questions.length; i++) {
            const checked = document.querySelector(`input[name="lq${i}"]:checked`);
            if (checked) LearningModules.listening.setAnswer(i, parseInt(checked.value));
        }
        const results = LearningModules.listening.submit();
        if (!results) { showToast('Please answer all questions!', 'warning'); return; }

        let html = `<div class="results-banner ${results.score >= 60 ? 'pass' : 'fail'}">
            <span class="rb-score">${results.score}%</span>
            <span class="rb-detail">${results.correct}/${results.total} correct</span>
        </div>`;
        for (let i = 0; i < results.details.length; i++) {
            const d = results.details[i];
            html += `<div class="result-detail ${d.isCorrect ? 'correct' : 'incorrect'}">
                <span class="rd-icon">${d.isCorrect ? '✅' : '❌'}</span>
                <span class="rd-text">Q${i+1}: ${d.isCorrect ? 'Correct!' : 'Answer: ' + String.fromCharCode(65+d.correctAnswer)}</span>
            </div>`;
        }
        html += '<button class="btn btn-primary" id="btn-listening-again">Try Another Exercise</button>';
        $('#listening-results').innerHTML = html;
        $('#btn-listening-again').addEventListener('click', () => this.renderListeningHome());
        LearningModules.listening.stopAudio();
    },

    // ============================================================
    // READING MODULE
    // ============================================================
    initReading() {
        // Reading module is initialized on-demand in renderReadingHome
    },

    renderReadingHome() {
        const exercises = LearningModules.reading.getExercises();
        let html = '<h3 class="section-title">Reading Comprehension</h3><div class="exercise-cards">';
        for (const ex of exercises) {
            html += `<div class="exercise-card" data-id="${ex.id}">
                <div class="ec-header"><span class="ec-level">${ex.level}</span><span class="ec-topic">${ex.topic}</span></div>
                <h4 class="ec-title">${ex.title}</h4>
                <p class="ec-meta">${ex.questions.length} questions</p>
            </div>`;
        }
        html += '</div>';
        $('#reading-exercise-list').innerHTML = html;
        $('#reading-exercise-list').style.display = 'block';
        $('#reading-player').style.display = 'none';

        $$('.exercise-card').forEach(card => {
            card.addEventListener('click', () => this.startReadingExercise(card.dataset.id));
        });
    },

    startReadingExercise(id) {
        const ex = LearningModules.reading.start(id);
        if (!ex) return;
        $('#reading-exercise-list').style.display = 'none';
        $('#reading-player').style.display = 'block';

        let html = `<div class="player-header">
            <button class="btn btn-text btn-back" id="btn-reading-back">← Back</button>
            <h3>${ex.title}</h3>
            <span class="ec-level">${ex.level}</span>
        </div>
        <div class="reading-passage">
            ${ex.text.split('\n\n').map(p => `<p>${p}</p>`).join('')}
        </div>
        <div class="player-questions" id="reading-questions"></div>
        <button class="btn btn-primary btn-large" id="btn-reading-submit">Submit Answers</button>
        <div class="player-results" id="reading-results"></div>`;

        $('#reading-player').innerHTML = html;

        let qHtml = '';
        for (let i = 0; i < ex.questions.length; i++) {
            qHtml += `<div class="question-block">
                <p class="qb-text">${i+1}. ${ex.questions[i].q}</p>
                <div class="qb-options">`;
            for (let j = 0; j < ex.questions[i].options.length; j++) {
                qHtml += `<label class="qb-option">
                    <input type="radio" name="rq${i}" value="${j}">
                    <span>${String.fromCharCode(65+j)}. ${ex.questions[i].options[j]}</span>
                </label>`;
            }
            qHtml += '</div></div>';
        }
        $('#reading-questions').innerHTML = qHtml;

        $('#btn-reading-back').addEventListener('click', () => this.renderReadingHome());
        $('#btn-reading-submit').addEventListener('click', () => this.submitReading());
    },

    submitReading() {
        const ex = LearningModules.reading.currentExercise;
        for (let i = 0; i < ex.questions.length; i++) {
            const checked = document.querySelector(`input[name="rq${i}"]:checked`);
            if (checked) LearningModules.reading.setAnswer(i, parseInt(checked.value));
        }
        const results = LearningModules.reading.submit();
        if (!results) { showToast('Please answer all questions!', 'warning'); return; }

        let html = `<div class="results-banner ${results.score >= 60 ? 'pass' : 'fail'}">
            <span class="rb-score">${results.score}%</span>
            <span class="rb-detail">${results.correct}/${results.total} correct</span>
        </div>`;
        for (let i = 0; i < results.details.length; i++) {
            const d = results.details[i];
            html += `<div class="result-detail ${d.isCorrect ? 'correct' : 'incorrect'}">
                <span class="rd-icon">${d.isCorrect ? '✅' : '❌'}</span>
                <span class="rd-text">Q${i+1}: ${d.isCorrect ? 'Correct!' : 'Answer: ' + String.fromCharCode(65+d.correctAnswer)}</span>
            </div>`;
        }
        html += '<button class="btn btn-primary" id="btn-reading-again">Try Another Passage</button>';
        $('#reading-results').innerHTML = html;
        $('#btn-reading-again').addEventListener('click', () => this.renderReadingHome());
    },

    // ============================================================
    // WRITING MODULE
    // ============================================================
    initWriting() {
        // Writing module is initialized on-demand in renderWritingHome
    },

    renderWritingHome() {
        const tasks = LearningModules.writing.getTasks();
        let html = '<h3 class="section-title">IELTS Writing Practice</h3><div class="exercise-cards">';
        for (const t of tasks) {
            html += `<div class="exercise-card" data-id="${t.id}">
                <div class="ec-header"><span class="ec-level">${t.level}</span><span class="ec-topic">${t.type}</span></div>
                <h4 class="ec-title">${t.prompt.slice(0, 80)}...</h4>
                <p class="ec-meta">With model answer & analysis</p>
            </div>`;
        }
        html += '</div>';
        $('#writing-task-list').innerHTML = html;
        $('#writing-task-list').style.display = 'block';
        $('#writing-workspace').style.display = 'none';

        $$('#writing-task-list .exercise-card').forEach(card => {
            card.addEventListener('click', () => this.startWritingTask(card.dataset.id));
        });
    },

    startWritingTask(id) {
        const task = LearningModules.writing.start(id);
        if (!task) return;
        $('#writing-task-list').style.display = 'none';
        $('#writing-workspace').style.display = 'block';

        let html = `<div class="player-header">
            <button class="btn btn-text btn-back" id="btn-writing-back">← Back</button>
            <h3>${task.type}</h3>
            <span class="ec-level">${task.level}</span>
        </div>
        <div class="writing-prompt">
            <h4>Task Prompt:</h4>
            <p>${task.prompt}</p>
        </div>
        <textarea id="writing-textarea" class="writing-textarea" placeholder="Write your essay here... (minimum 250 words for Task 2)" rows="15"></textarea>
        <div class="writing-actions">
            <span class="writing-word-count" id="writing-word-count">0 words</span>
            <button class="btn btn-primary" id="btn-writing-analyze">Analyze Essay</button>
            <button class="btn btn-outline" id="btn-writing-model">Show Model Answer</button>
        </div>
        <div class="writing-analysis" id="writing-analysis"></div>
        <div class="writing-model" id="writing-model" style="display:none;">
            <h4>Model Answer:</h4>
            <div class="model-answer">${task.modelAnswer.split('\n').map(p => `<p>${p}</p>`).join('')}</div>
            <h4>Key Points:</h4>
            <ul>${task.keyPoints.map(k => `<li>${k}</li>`).join('')}</ul>
        </div>`;

        $('#writing-workspace').innerHTML = html;

        $('#btn-writing-back').addEventListener('click', () => this.renderWritingHome());
        $('#writing-textarea').addEventListener('input', (e) => {
            const count = e.target.value.trim().split(/\s+/).filter(w => w).length;
            $('#writing-word-count').textContent = count + ' words';
        });
        $('#btn-writing-analyze').addEventListener('click', () => {
            LearningModules.writing.userText = $('#writing-textarea').value;
            const result = LearningModules.writing.analyze();
            if (result.error) { showToast(result.error, 'warning'); return; }
            this.renderWritingAnalysis(result);
        });
        $('#btn-writing-model').addEventListener('click', () => {
            const m = $('#writing-model');
            m.style.display = m.style.display === 'none' ? 'block' : 'none';
        });
    },

    renderWritingAnalysis(a) {
        let html = `<div class="writing-analysis-result">
            <div class="wa-header">
                <div class="wa-band">Estimated Band: <strong>${a.estimatedBand.toFixed(1)}</strong></div>
            </div>
            <div class="wa-metrics">
                <div class="wa-metric"><span class="wm-label">Words</span><span class="wm-value">${a.wordCount}</span></div>
                <div class="wa-metric"><span class="wm-label">Sentences</span><span class="wm-value">${a.sentenceCount}</span></div>
                <div class="wa-metric"><span class="wm-label">Avg Sentence</span><span class="wm-value">${a.avgSentenceLength} words</span></div>
                <div class="wa-metric"><span class="wm-label">Paragraphs</span><span class="wm-value">${a.paragraphCount}</span></div>
                <div class="wa-metric"><span class="wm-label">Lexical Diversity</span><span class="wm-value">${a.lexicalDiversity}%</span></div>
                <div class="wa-metric"><span class="wm-label">Complex Structures</span><span class="wm-value">${a.complexStructures}</span></div>
            </div>`;
        if (a.grammarErrors.length > 0) {
            html += '<div class="wa-errors"><h4>Grammar Issues:</h4>';
            for (const e of a.grammarErrors) {
                html += `<div class="grammar-error-item"><span>⚠️</span><div class="grammar-error-content"><div class="grammar-error-message">${e.message}</div></div></div>`;
            }
            html += '</div>';
        }
        if (a.suggestions.length > 0) {
            html += '<div class="wa-suggestions"><h4>Improvement Suggestions:</h4><ul>';
            for (const s of a.suggestions) html += `<li>${s}</li>`;
            html += '</ul></div>';
        }
        html += '</div>';
        $('#writing-analysis').innerHTML = html;
        showToast('Writing analysis complete!', 'success');
    },

    // ============================================================
    // GRAMMAR MODULE
    // ============================================================
    initGrammar() {
        // Grammar module is initialized on-demand in renderGrammarHome
    },

    renderGrammarHome() {
        const exercises = LearningModules.grammar.getExercises();
        let html = '<h3 class="section-title">Grammar Practice</h3><div class="exercise-cards">';
        for (const ex of exercises) {
            const icon = ex.type === 'fill_blank' ? '✏️' : ex.type === 'error_correction' ? '🔍' : '📝';
            html += `<div class="exercise-card" data-id="${ex.id}">
                <div class="ec-header"><span class="ec-level">${ex.level}</span><span class="ec-topic">${icon} ${ex.topic.replace(/_/g, ' ')}</span></div>
                <h4 class="ec-title">${ex.title}</h4>
                <p class="ec-meta">${ex.questions.length} questions · ${ex.type.replace(/_/g, ' ')}</p>
            </div>`;
        }
        html += '</div>';
        $('#grammar-exercise-list').innerHTML = html;
        $('#grammar-exercise-list').style.display = 'block';
        $('#grammar-player').style.display = 'none';

        $$('#grammar-exercise-list .exercise-card').forEach(card => {
            card.addEventListener('click', () => this.startGrammarExercise(card.dataset.id));
        });
    },

    startGrammarExercise(id) {
        const ex = LearningModules.grammar.start(id);
        if (!ex) return;
        $('#grammar-exercise-list').style.display = 'none';
        $('#grammar-player').style.display = 'block';

        let html = `<div class="player-header">
            <button class="btn btn-text btn-back" id="btn-grammar-back">← Back</button>
            <h3>${ex.title}</h3>
            <span class="ec-level">${ex.level}</span>
        </div>
        <p class="grammar-instructions">${ex.instructions}</p>
        <div class="grammar-questions" id="grammar-questions">`;

        for (let i = 0; i < ex.questions.length; i++) {
            const q = ex.questions[i];
            if (ex.type === 'multiple_choice') {
                html += `<div class="question-block grammar-question-block">
                    <p class="qb-text">${i+1}. ${q.q}</p>
                    <div class="qb-options">`;
                for (let j = 0; j < q.options.length; j++) {
                    html += `<label class="qb-option">
                        <input type="radio" name="gq${i}" value="${j}">
                        <span>${String.fromCharCode(65+j)}. ${q.options[j]}</span>
                    </label>`;
                }
                html += '</div></div>';
            } else if (ex.type === 'fill_blank') {
                const sentenceHtml = q.sentence.replace('___', '<input type="text" class="grammar-input" id="gq${i}" placeholder="...">'.replace('${i}', i));
                html += `<div class="question-block grammar-question-block">
                    <p class="qb-text">${i+1}. ${sentenceHtml}</p>
                    ${q.hint ? `<p class="qb-hint">💡 ${q.hint}</p>` : ''}
                </div>`;
            } else if (ex.type === 'error_correction') {
                html += `<div class="question-block grammar-question-block">
                    <p class="qb-text">${i+1}. ${q.sentence}</p>
                    <div class="grammar-correction-input">
                        <label>Error: <input type="text" class="grammar-input" id="gq-err-${i}" placeholder="identify the error"></label>
                        <label>Correction: <input type="text" class="grammar-input" id="gq-fix-${i}" placeholder="write the correction"></label>
                    </div>
                </div>`;
            }
        }
        html += '</div><button class="btn btn-primary btn-large" id="btn-grammar-submit">Submit Answers</button><div class="player-results" id="grammar-results"></div>';

        $('#grammar-player').innerHTML = html;

        $('#btn-grammar-back').addEventListener('click', () => this.renderGrammarHome());
        $('#btn-grammar-submit').addEventListener('click', () => this.submitGrammar());
    },

    submitGrammar() {
        const ex = LearningModules.grammar.currentExercise;
        // Collect answers based on question type
        for (let i = 0; i < ex.questions.length; i++) {
            if (ex.type === 'multiple_choice') {
                const checked = document.querySelector(`input[name="gq${i}"]:checked`);
                if (checked) {
                    LearningModules.grammar.setAnswer(i, ex.questions[i].options[parseInt(checked.value)]);
                }
            } else if (ex.type === 'fill_blank') {
                const input = document.getElementById(`gq${i}`);
                if (input) LearningModules.grammar.setAnswer(i, input.value);
            } else if (ex.type === 'error_correction') {
                const errInput = document.getElementById(`gq-err-${i}`);
                const fixInput = document.getElementById(`gq-fix-${i}`);
                // For error correction, we check if the correction matches
                if (fixInput) LearningModules.grammar.setAnswer(i, fixInput.value);
            }
        }

        const results = LearningModules.grammar.submit();
        if (!results) { showToast('Please answer all questions!', 'warning'); return; }

        let html = `<div class="results-banner ${results.score >= 60 ? 'pass' : 'fail'}">
            <span class="rb-score">${results.score}%</span>
            <span class="rb-detail">${results.correct}/${results.total} correct</span>
        </div>`;
        for (let i = 0; i < results.details.length; i++) {
            const d = results.details[i];
            const q = ex.questions[i];
            html += `<div class="result-detail ${d.isCorrect ? 'correct' : 'incorrect'}">
                <span class="rd-icon">${d.isCorrect ? '✅' : '❌'}</span>
                <div class="rd-content">
                    <span class="rd-text">Q${i+1}: ${d.isCorrect ? 'Correct!' : 'Answer: ' + d.correctAnswer}</span>`;
            if (!d.isCorrect && d.explanation) {
                html += `<p class="rd-explanation">💡 ${d.explanation}</p>`;
            }
            html += '</div></div>';
        }
        html += '<button class="btn btn-primary" id="btn-grammar-again">Try Another Exercise</button>';
        $('#grammar-results').innerHTML = html;
        $('#btn-grammar-again').addEventListener('click', () => this.renderGrammarHome());
        showToast(`Grammar exercise complete! ${results.score}%`, results.score >= 60 ? 'success' : 'warning');
    },

    // ============================================================
    // PRONUNCIATION MODULE
    // ============================================================
    pronMode: null,
    currentPhoneme: null,

    initPronunciation() {
        // Mode selector
        $$('.pron-mode-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                $$('.pron-mode-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                this.pronMode = btn.dataset.mode;
                this.switchPronMode(this.pronMode);
            });
        });

        // Phoneme controls
        $('#btn-play-phoneme')?.addEventListener('click', () => this.playPhonemeSound());
        $('#btn-record-phoneme')?.addEventListener('click', () => this.recordPhoneme());
        $('#btn-next-phoneme')?.addEventListener('click', () => this.nextPhoneme());

        // Word practice controls
        $('#btn-play-word')?.addEventListener('click', () => this.playWordSound());
        $('#btn-record-word')?.addEventListener('click', () => this.recordWordPractice());
        $('#btn-next-word')?.addEventListener('click', () => this.nextWord());

        // Shadow reading controls
        $('#btn-shadow-play')?.addEventListener('click', () => this.playShadowText());
        $('#btn-shadow-record')?.addEventListener('click', () => this.recordShadowRead());
        $('#btn-shadow-compare')?.addEventListener('click', () => this.compareShadow());

        $('#btn-new-session')?.addEventListener('click', () => {
            LearningModules.pronunciation.resetSession();
            $('#pron-session-summary').style.display = 'none';
            this.loadRandomPhoneme();
        });

        // Initialize with phoneme mode
        this.pronMode = 'phoneme';
        this.loadRandomPhoneme();
        this.renderShadowSelector();
    },

    switchPronMode(mode) {
        $$('#pronunciation-container > div:not(.pron-mode-selector)').forEach(el => el.style.display = 'none');
        if (mode === 'phoneme') {
            $('#pron-phoneme-view').style.display = 'block';
            this.loadRandomPhoneme();
        } else if (mode === 'word') {
            $('#pron-word-view').style.display = 'block';
            this.loadWordForPractice();
        } else if (mode === 'shadow') {
            $('#pron-shadow-view').style.display = 'block';
            this.selectShadowText(0);
        }
    },

    loadRandomPhoneme() {
        const phoneme = LearningModules.pronunciation.getRandomPhoneme();
        this.currentPhoneme = phoneme;

        const diffStars = { 1: '⭐', 2: '⭐⭐', 3: '⭐⭐⭐', 4: '⭐⭐⭐⭐' };
        const catLabels = { vowel: 'Vowel Sound', consonant: 'Consonant Sound' };

        $('#phoneme-symbol').innerHTML = `<span class="symbol-main">${phoneme.symbol}</span>`;
        $('#phoneme-example').textContent = `Example: "${phoneme.example}"`;
        $('#phoneme-tip').innerHTML = `💡 <b>Tip:</b> ${phoneme.tip}`;
        $('#phoneme-category').textContent = catLabels[phoneme.category] || phoneme.category;
        $('#phoneme-difficulty').textContent = `Difficulty: ${diffStars[phoneme.difficulty] || ''}`;
        $('#phoneme-words-list').innerHTML = `
            <div class="words-grid">
                ${phoneme.words.map(w => `<span class="word-chip" onclick="App.playWord('${w}')">${w}</span>`).join('')}
            </div>
            <p class="words-hint">Tap a word to hear it</p>`;
        $('#phoneme-result').style.display = 'none';
    },

    playPhonemeSound() {
        if (!this.currentPhoneme) return;
        const word = this.currentPhoneme.example;
        this.speak(word, 'en-US', 0.8);
    },

    recordPhoneme() {
        if (!VoiceRecorder.isSupported()) {
            showToast('Speech recording is not supported in this browser.', 'error');
            return;
        }

        const targetWord = this.currentPhoneme.example;
        VoiceRecorder.onRecordingStop = (data) => {
            if (data.text) {
                const result = LearningModules.pronunciation.scorePronunciation(data.text, targetWord);
                this.showPronResult(result, data.text, targetWord);
            } else {
                showToast('No speech detected. Try again!', 'warning');
            }
        };

        VoiceRecorder.startStop();
        if (VoiceRecorder.isRecording()) {
            showToast(`Say: "${targetWord}"`, 'info');
        }
    },

    showPronResult(result, transcript, target) {
        const resultEl = $('#phoneme-result');
        if (result) {
            let detailsHtml = '<div class="pron-details">';
            if (result.details) {
                result.details.forEach(d => {
                    const icon = d.match === 'exact' ? '✅' : d.match === 'close' ? '🟡' : '❌';
                    detailsHtml += `<span class="detail-item ${d.match}">${icon} ${d.expected} → "${d.spoken}"</span>`;
                });
            }
            detailsHtml += '</div>';

            resultEl.innerHTML = `
                <h4>Pronunciation Score</h4>
                <div class="pron-score-circle">${result.accuracy}%</div>
                <div class="pron-band">Estimated Band: ${result.bandEstimate.toFixed(1)}</div>
                ${detailsHtml}
                <div class="pron-feedback">${result.feedback.map(f => `<p>${f}</p>`).join('')}</div>`;
        } else {
            resultEl.innerHTML = `<p>No analysis available.</p>`;
        }
        resultEl.style.display = 'block';

        // Record to history
        UserMemory.recordPractice({
            topic: 'pronunciation',
            question: target,
            question_type: 'pronunciation',
            overall_band: result ? result.bandEstimate : 3,
            scores: { pronunciation: result ? result.accuracy / 11 : 0 },
            word_count: transcript ? transcript.split(/\s+/).length : 0
        });
        const xpR = Gamification.addXP('pronunciation_word');
        if (xpR.leveledUp) showToast(`🎉 Level ${xpR.newLevel}!`, 'success');
    },

    nextPhoneme() {
        this.loadRandomPhoneme();
    },

    // ---- Word Practice Mode ----
    loadWordForPractice() {
        const allWords = [...LearningModules.vocab.getCurrentCards().map(c => c.word)];
        if (allWords.length === 0) {
            // Fallback to vocab data
            const vocabData = LearningModules.vocab.getExercises ? [] : [];
            allWords.push(...['pronunciation', 'environment', 'sophisticated', 'accomplish', 'comprehensive']);
        }
        const randomWord = allWords[Math.floor(Math.random() * Math.max(1, allWords.length))];

        // Find the full card for meaning/phonetic info
        const allCards = [
            ...(typeof VOCAB_DATA !== 'undefined' ? VOCAB_DATA.b2 : []),
            ...(typeof VOCAB_DATA !== 'undefined' ? VOCAB_DATA.c1 : [])
        ];
        const card = allCards.find(c => c.word === randomWord) || { word: randomWord, pos: '', meaning: 'Practice this word', example: `Use "${randomWord}" in a sentence.` };

        $('#wp-word').textContent = card.word;
        $('#wp-phonetic').textContent = `/${card.word}/`;
        $('#wp-meaning').textContent = card.meaning || '';
        $('#wp-sentence').innerHTML = `"${card.example || ''}"`;
        $('#wp-result').style.display = 'none';
        LearningModules.pronunciation.currentWord = card;
    },

    playWordSound() {
        const word = LearningModules.pronunciation.currentWord?.word;
        if (word) this.speak(word, 'en-US', 0.85);
    },

    recordWordPractice() {
        if (!VoiceRecorder.isSupported()) {
            showToast('Speech recording not supported.', 'error');
            return;
        }
        const target = LearningModules.pronunciation.currentWord?.word || '';
        VoiceRecorder.onRecordingStop = (data) => {
            if (data.text) {
                const result = LearningModules.pronunciation.scorePronunciation(data.text, target);
                const resultEl = $('#wp-result');
                resultEl.innerHTML = `
                    <h4>Word Pronunciation</h4>
                    <div class="pron-score-circle small">${result.accuracy}%</div>
                    <div class="pron-band">Band: ${result.bandEstimate.toFixed(1)}</div>
                    <p>You said: "<strong>${data.text}</strong>"</p>
                    <div class="pron-feedback">${result.feedback.map(f => `<p>${f}</p>`).join('')}</div>`;
                resultEl.style.display = 'block';
                UserMemory.recordPractice({
                    topic: 'pronunciation',
                    question: target,
                    question_type: 'pronunciation_word',
                    overall_band: result.bandEstimate,
                    scores: { pronunciation: result.accuracy / 11 },
                    word_count: 1
                });
            }
        };
        VoiceRecorder.startStop();
        if (VoiceRecorder.isRecording()) showToast(`Say: "${target}"`, 'info');
    },

    nextWord() {
        this.loadWordForPractice();
    },

    // ---- Shadow Reading Mode ----
    renderShadowSelector() {
        const texts = LearningModules.pronunciation.getShadowTexts();
        const selector = $('#shadow-selector');
        selector.innerHTML = texts.map((t, i) =>
            `<button class="shadow-select-btn ${i === 0 ? 'active' : ''}" data-index="${i}">
                <span class="ss-title">${t.title}</span>
                <span class="ss-level">${t.level}</span>
            </button>`
        ).join('');

        selector.querySelectorAll('.shadow-select-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                selector.querySelectorAll('.shadow-select-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                this.selectShadowText(parseInt(btn.dataset.index));
            });
        });
    },

    selectShadowText(index) {
        const texts = LearningModules.pronunciation.getShadowTexts();
        if (index < 0 || index >= texts.length) return;
        const text = texts[index];
        LearningModules.pronunciation.shadowText = text;

        $('#shadow-title').textContent = text.title;
        $('#shadow-level').textContent = `${text.level} Level • ${text.text.split(/\s+/).length} words`;
        $('#shadow-text-body').innerHTML = text.text.split('. ').map(s => s.trim()).filter(Boolean).map(s =>
            `<span class="shadow-sentence">${s}.</span>`).join('');
        $('#shadow-focus').innerHTML = `Focus sounds: ${text.focus_phonemes.map(p => `<span class="focus-phoneme">${p}</span>`).join(', ')}`;
        $('#shadow-result').style.display = 'none';
    },

    playShadowText() {
        const text = LearningModules.pronunciation.shadowText;
        if (text) {
            this.speak(text.text, 'en-GB', 0.9);
            showToast('🔊 Listening...', 'info');
        }
    },

    recordShadowRead() {
        if (!VoiceRecorder.isSupported()) {
            showToast('Speech recording not supported.', 'error');
            return;
        }
        const target = LearningModules.pronunciation.shadowText?.text || '';
        VoiceRecorder.onRecordingStop = (data) => {
            if (data.text) {
                const result = LearningModules.pronunciation.scorePronunciation(data.text, target);
                this.showShadowResult(result, data.text, target);
            } else {
                showToast('No speech detected.', 'warning');
            }
        };
        VoiceRecorder.startStop();
        if (VoiceRecorder.isRecording()) {
            showToast('🎤 Reading along... Stop when finished.', 'info');
        }
    },

    compareShadow() {
        const text = LearningModules.pronunciation.shadowText;
        if (text && text.text) {
            this.speak(text.text, 'en-GB', 0.85);
            setTimeout(() => showToast('Now compare your recording!', 'info'), 3000);
        }
    },

    showShadowResult(result, transcript, target) {
        const resultEl = $('#shadow-result');
        const summary = LearningModules.pronunciation.getSessionSummary();

        resultEl.innerHTML = `
            <h4>Shadow Reading Result</h4>
            <div class="shadow-stats-row">
                <div class="stat"><span class="val">${result.accuracy}%</span><span class="lbl">Accuracy</span></div>
                <div class="stat"><span class="val">${result.correctWords}/${result.totalTargetWords}</span><span class="lbl">Words</span></div>
                <div class="stat"><span class="val">${result.fillerRate}%</span><span class="lbl">Fillers</span></div>
                <div class="stat"><span class="val">${result.bandEstimate.toFixed(1)}</span><span class="lbl">Band</span></div>
            </div>
            <div class="pron-feedback">${result.feedback.map(f => `<p>${f}</p>`).join('')}</div>
            <button class="btn btn-outline" onclick="document.getElementById('pron-session-summary').style.display='block'; App.showSessionSummary()">View Session Summary</button>`;
        resultEl.style.display = 'block';

        UserMemory.recordPractice({
            topic: 'shadow_reading',
            question: LearningModules.pronunciation.shadowText?.title || '',
            question_type: 'shadow_reading',
            overall_band: result.bandEstimate,
            scores: { fluency_coherence: result.accuracy / 11, pronunciation: result.accuracy / 11 },
            word_count: transcript ? transcript.split(/\s+/).length : 0
        });
    },

    showSessionSummary() {
        const summary = LearningModules.pronunciation.getSessionSummary();
        if (!summary) return;
        $('#summary-stats').innerHTML = `
            <div class="stat"><span class="val">${summary.totalPracticed}</span><span class="lbl">Items</span></div>
            <div class="stat"><span class="val">${summary.averageAccuracy}%</span><span class="lbl">Avg Accuracy</span></div>
            <div class="stat"><span class="val">${summary.bestAccuracy}%</span><span class="lbl">Best</span></div>
            <div class="stat"><span class="val">🔥${summary.streak}</span><span class="lbl">Streak</span></div>
            ${summary.improvement > 0 ? `<p class="improvement">+${summary.improvement}% improvement!</p>` : ''}
        `;
    },

    speak(text, lang = 'en-US', rate = 0.95) {
        if ('speechSynthesis' in window) {
            speechSynthesis.cancel();
            const u = new SpeechSynthesisUtterance(text);
            u.lang = lang;
            u.rate = rate;
            u.pitch = 1;
            speechSynthesis.speak(u);
        }
    },

    playWord(word) {
        this.speak(word, 'en-US', 0.8);
    },

    // ============================================================
    // AI EXAMINER MODULE
    // ============================================================
    initExaminer() {
        $('#btn-start-examiner')?.addEventListener('click', () => this.startExaminerInterview());
    },

    startExaminerInterview() {
        const first = AIExaminer.startInterview();
        $('#examiner-start').style.display = 'none';
        $('#examiner-interview').style.display = 'block';
        this.renderExaminerState(first);
    },

    renderExaminerState(exState) {
        if (!exState) return;

        if (exState.phase === 'complete') {
            this.renderExaminerReport(exState);
            return;
        }

        let html = `<div class="examiner-chat">
            <div class="examiner-message">
                <div class="examiner-avatar-small">🧑‍🏫</div>
                <div class="examiner-bubble">
                    ${exState.examinerText ? `<p>${exState.examinerText}</p>` : ''}
                    ${exState.question ? `<p class="examiner-question">${exState.question}</p>` : ''}
                    ${exState.cueCard ? `<div class="examiner-cue-card"><pre>${exState.cueCard}</pre></div>` : ''}
                    ${exState.part ? `<span class="examiner-part-badge">Part ${exState.part}</span>` : ''}
                    ${exState.questionNumber ? `<span class="examiner-q-badge">Q ${exState.questionNumber}/${exState.totalQuestions}</span>` : ''}
                </div>
            </div>
            <div class="examiner-speaking-controls">
                <button class="btn btn-outline btn-sm" id="btn-examiner-speak">🔊 Read Question</button>
                <button class="btn btn-outline btn-sm" id="btn-examiner-stop-speak">⏹ Stop</button>
            </div>
        </div>
        <div class="examiner-response-area">
            <textarea id="examiner-response-input" placeholder="Type or record your response..." rows="5"></textarea>
            <div class="examiner-actions">
                <button class="btn btn-primary" id="btn-examiner-submit">Submit Response</button>
                <button class="btn btn-outline" id="btn-examiner-skip">Skip</button>
                <button class="btn btn-text btn-danger" id="btn-examiner-end">End Interview</button>
            </div>
        </div>`;

        $('#examiner-interview').innerHTML = html;

        // Speak the examiner text
        const fullText = [exState.examinerText, exState.question].filter(Boolean).join('. ');
        if (fullText) {
            setTimeout(() => AIExaminer.speak(fullText), 300);
        }

        $('#btn-examiner-speak')?.addEventListener('click', () => AIExaminer.speak(fullText));
        $('#btn-examiner-stop-speak')?.addEventListener('click', () => AIExaminer.stopSpeaking());
        $('#btn-examiner-submit')?.addEventListener('click', () => {
            const text = $('#examiner-response-input').value.trim();
            if (!text || text.length < 3) { showToast('Please provide a response.', 'warning'); return; }
            const next = AIExaminer.submitResponse(text);
            if (next) this.renderExaminerState(next);
        });
        $('#btn-examiner-skip')?.addEventListener('click', () => {
            const next = AIExaminer.nextQuestion();
            if (next) this.renderExaminerState(next);
        });
        $('#btn-examiner-end')?.addEventListener('click', () => {
            const report = AIExaminer.endInterview();
            if (report) this.renderExaminerReport(report);
            else { this.exitExaminer(); }
        });
    },

    renderExaminerReport(report) {
        let html = `<div class="examiner-report">
            <h2>🎉 Interview Complete!</h2>
            <div class="report-overall">
                <div class="report-band-ring">
                    <span class="report-band-number">${report.overallBand.toFixed(1)}</span>
                    <span class="report-band-label">Overall Band</span>
                </div>
            </div>
            <div class="report-parts">
                <div class="report-part">
                    <span class="rp-label">Part 1 Avg</span>
                    <span class="rp-band">${report.part1Avg.toFixed(1)}</span>
                </div>
                <div class="report-part">
                    <span class="rp-label">Part 2 Avg</span>
                    <span class="rp-band">${report.part2Avg.toFixed(1)}</span>
                </div>
                <div class="report-part">
                    <span class="rp-label">Part 3 Avg</span>
                    <span class="rp-band">${report.part3Avg.toFixed(1)}</span>
                </div>
            </div>
            <div class="report-responses">
                <h3>Your Responses & Scores</h3>`;
        for (let i = 0; i < report.responses.length; i++) {
            const r = report.responses[i];
            html += `<div class="report-response-item">
                <div class="rri-header">
                    <span class="rri-part">Part ${r.part}</span>
                    <span class="rri-band">${r.score.overall_band.toFixed(1)}</span>
                </div>
                <p class="rri-text">"${r.text.slice(0, 200)}${r.text.length > 200 ? '...' : ''}"</p>
            </div>`;
        }
        html += '</div>';
        html += `<div class="report-actions">
            <button class="btn btn-primary btn-large" id="btn-examiner-restart">New Interview</button>
            <button class="btn btn-outline" id="btn-examiner-exit">Exit</button>
        </div></div>`;
        $('#examiner-interview').innerHTML = html;
        AIExaminer.speak(report.examinerText);

        $('#btn-examiner-restart')?.addEventListener('click', () => {
            $('#examiner-start').style.display = 'block';
            $('#examiner-interview').style.display = 'none';
        });
        $('#btn-examiner-exit')?.addEventListener('click', () => this.exitExaminer());
    },

    exitExaminer() {
        AIExaminer.stopSpeaking();
        $('#examiner-start').style.display = 'block';
        $('#examiner-interview').style.display = 'none';
    },

    // ============================================================
    // HISTORY
    // ============================================================
    loadHistory() {
        const stats = UserMemory.getStats();
        const history = UserMemory.getHistory(50);
        $('#stat-total').textContent = stats.total_sessions;
        $('#stat-avg').textContent = stats.average_band.toFixed(1);
        $('#stat-best').textContent = stats.best_band.toFixed(1);
        this.drawHistoryChart(history);
        this.renderHistoryList(history);
    },

    drawHistoryChart(history) {
        const canvas = $('#history-chart');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        const data = history.slice(0, 20).reverse();
        const w = canvas.width = canvas.offsetWidth;
        const h = 280;
        const isDark = document.body.classList.contains('dark-mode');
        const gridColor = isDark ? '#334155' : '#E2E8F0';
        const textColor = isDark ? '#94A3B8' : '#94A3B8';
        ctx.clearRect(0, 0, w, h);
        if (data.length < 2) {
            ctx.fillStyle = textColor;
            ctx.font = '14px Inter, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('Complete 2+ sessions to see progress chart', w/2, h/2);
            return;
        }
        const pad = { top: 20, right: 30, bottom: 40, left: 50 };
        const pw = w - pad.left - pad.right, ph = h - pad.top - pad.bottom;
        const maxB = 9, minB = Math.max(0, Math.min(...data.map(d => d.overall_band||0)) - 1);
        ctx.strokeStyle = gridColor;
        ctx.lineWidth = 1;
        for (let b = 3; b <= 9; b++) {
            const y = pad.top + ph - ((b - minB) / (maxB - minB)) * ph;
            ctx.beginPath(); ctx.moveTo(pad.left, y); ctx.lineTo(w-pad.right, y); ctx.stroke();
            ctx.fillStyle = textColor; ctx.font = '11px Inter, sans-serif'; ctx.textAlign = 'right';
            ctx.fillText(b, pad.left - 8, y + 4);
        }
        ctx.strokeStyle = '#4F46E5'; ctx.lineWidth = 2.5; ctx.lineJoin = 'round';
        ctx.beginPath();
        for (let i = 0; i < data.length; i++) {
            const x = pad.left + (i / (data.length-1)) * pw;
            const y = pad.top + ph - ((data[i].overall_band - minB) / (maxB-minB)) * ph;
            if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();
        for (let i = 0; i < data.length; i++) {
            const x = pad.left + (i / (data.length-1)) * pw;
            const y = pad.top + ph - ((data[i].overall_band - minB) / (maxB-minB)) * ph;
            ctx.beginPath(); ctx.arc(x, y, 5, 0, Math.PI*2);
            ctx.fillStyle = '#4F46E5'; ctx.fill();
            ctx.strokeStyle = isDark ? '#1E293B' : '#fff'; ctx.lineWidth = 2; ctx.stroke();
        }
    },

    renderHistoryList(history) {
        if (history.length === 0) {
            $('#history-list').innerHTML = '<div class="empty-state"><p>No sessions yet. Start practicing!</p></div>';
            return;
        }
        const cm = { fluency_coherence:'FC', lexical_resource:'LR', grammar:'GRA', pronunciation:'P' };
        let html = '';
        for (const s of history) {
            const d = new Date(s.timestamp);
            let cls = s.overall_band >= 7 ? 'band-7' : s.overall_band >= 6 ? 'band-6' : 'band-5';
            html += `<div class="history-item">
                <span class="history-item-band ${cls}">${(s.overall_band||0).toFixed(1)}</span>
                <div class="history-item-info">
                    <div class="history-item-question">${(s.question || s.topic || 'Practice').slice(0,60)}</div>
                    <div class="history-item-meta">${d.getMonth()+1}/${d.getDate()} · ${s.word_count||0} words</div>
                </div>
                <div class="history-item-details">${Object.entries(s.scores||{}).map(([k,v]) => `<span class="history-mini-score">${cm[k]||k}: ${(v||0).toFixed(1)}</span>`).join('')}</div>
            </div>`;
        }
        $('#history-list').innerHTML = html;
    },

    // ============================================================
    // SETTINGS
    // ============================================================
    initSettings() {
        $('#btn-save-profile')?.addEventListener('click', () => this.saveProfile());
        $('#daily-goal-select')?.addEventListener('change', (e) => {
            Dashboard.setDailyGoal(parseInt(e.target.value));
            showToast('Daily goal updated!', 'success');
        });
        $('#btn-export-data')?.addEventListener('click', () => this.exportData());
        $('#btn-import-data')?.addEventListener('click', () => $('#import-file-input').click());
        $('#import-file-input')?.addEventListener('change', (e) => this.importData(e));
        $('#btn-clear-data')?.addEventListener('click', () => this.clearData());
        $('#btn-save-api')?.addEventListener('click', () => this.saveApiSettings());
        $('#btn-test-api')?.addEventListener('click', () => this.testApiConnection());
    },

    loadProfile() {
        const p = UserMemory.load();
        $('#profile-name').value = p.name || '';
        $('#profile-target').value = p.target_band || 7.0;
        const goal = localStorage.getItem('daily_goal') || '3';
        $('#daily-goal-select').value = goal;

        $('#weak-areas-list').innerHTML = p.weak_areas?.length > 0
            ? p.weak_areas.map(a => '<li>' + a.replace(/_/g,' ') + '</li>').join('')
            : '<li>No data yet</li>';
        $('#strong-areas-list').innerHTML = p.strong_areas?.length > 0
            ? p.strong_areas.map(a => '<li>' + a.replace(/_/g,' ') + '</li>').join('')
            : '<li>No data yet</li>';

        if (p.common_mistakes?.length > 0) {
            $('#common-mistakes-list').innerHTML = p.common_mistakes.slice(0,5).map(m =>
                `<div class="grammar-error-item"><div class="grammar-error-content"><div class="grammar-error-message">${m.message}</div><div style="font-size:11px;color:var(--text-muted)">×${m.count||1}</div></div></div>`
            ).join('');
        }
        const suggestions = UserMemory.getSuggestions();
        if (suggestions.length > 0) {
            $('#smart-suggestions').innerHTML = suggestions.map(s => `<div class="feedback-item">${s.message}</div>`).join('');
        }
    },

    saveProfile() {
        UserMemory.updateProfile({
            name: $('#profile-name').value.trim(),
            target_band: parseFloat($('#profile-target').value) || 7.0
        });
        showToast('Settings saved!', 'success');
        this.loadProfile();
    },

    saveApiSettings() {
        const provider = $('#api-provider')?.value || 'openai';
        const apiKey = $('#api-key')?.value?.trim() || '';
        const model = $('#api-model')?.value?.trim() || '';
        const endpoint = $('#api-endpoint')?.value?.trim() || '';

        localStorage.setItem('ai_provider', provider);
        localStorage.setItem('ai_api_key', apiKey);
        localStorage.setItem('ai_model', model);
        localStorage.setItem('ai_endpoint', endpoint);

        showToast('API settings saved!', 'success');
    },

    async testApiConnection() {
        const btn = $('#btn-test-api');
        if (btn) { btn.disabled = true; btn.textContent = 'Testing...'; }

        try {
            const result = await AIScorer.testConnection();
            if (result.success) {
                showToast('✅ API connection successful!', 'success');
            } else {
                showToast('❌ Connection failed: ' + result.error, 'error');
            }
        } catch (err) {
            showToast('❌ Connection error: ' + err.message, 'error');
        }

        if (btn) { btn.disabled = false; btn.textContent = 'Test Connection'; }
    },

    exportData() {
        const data = {
            userMemory: UserMemory.load(),
            vocabProgress: VocabProgress.load(),
            dailyGoal: localStorage.getItem('daily_goal') || '3',
            theme: localStorage.getItem('theme_mode') || 'light',
            exportDate: new Date().toISOString(),
            version: '4.0'
        };
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `english-ai-backup-${new Date().toISOString().slice(0,10)}.json`;
        a.click();
        URL.revokeObjectURL(url);
        showToast('Data exported successfully!', 'success');
    },

    importData(e) {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (ev) => {
            try {
                const data = JSON.parse(ev.target.result);
                if (data.userMemory) UserMemory.save(data.userMemory);
                if (data.vocabProgress) VocabProgress.save(data.vocabProgress);
                if (data.dailyGoal) localStorage.setItem('daily_goal', data.dailyGoal);
                if (data.theme) { localStorage.setItem('theme_mode', data.theme); this.initTheme(); }
                showToast('Data imported successfully!', 'success');
                this.renderDashboard();
                this.loadProfile();
            } catch (err) {
                showToast('Import failed: invalid file format', 'error');
            }
        };
        reader.readAsText(file);
    },

    clearData() {
        if (!confirm('⚠️ This will permanently delete ALL your data: practice history, vocabulary progress, achievements, and settings. This cannot be undone. Are you sure?')) return;
        if (!confirm('Are you absolutely sure? This is your final warning.')) return;
        localStorage.removeItem(UserMemory.storageKey);
        localStorage.removeItem(VocabProgress.storageKey);
        localStorage.removeItem('daily_goal');
        UserMemory.init();
        showToast('All data cleared.', 'info');
        this.renderDashboard();
        this.loadProfile();
    },

    // ============================================================
    // IELTS TIPS MODULE
    // ============================================================
    initTips() {
        // Nothing to init — rendered on tab switch
    },

    renderTipsModule() {
        const container = $('#tips-module-container');
        if (!container) return;

        const tips = {
            speaking: {
                icon: '🎤',
                title: 'Speaking Tips',
                color: '#4F46E5',
                sections: [
                    {
                        heading: 'Band Descriptors',
                        items: [
                            { band: 'Band 9', desc: 'Speaks fluently with only very occasional repetition. Fully flexible in all communication. Pronunciation consistently accurate.' },
                            { band: 'Band 8', desc: 'Fluent with only occasional hesitation. Uses a wide range of vocabulary. Only minor inaccuracies in grammar.' },
                            { band: 'Band 7', desc: 'Speaks at length with some hesitation. Uses a range of vocabulary with some imprecision. Generally accurate grammar.' },
                            { band: 'Band 6', desc: 'Willing to speak at length but may repeat or over-use certain structures. Vocabulary adequate. Grammar errors sometimes occur.' },
                            { band: 'Band 5', desc: 'Uses simple vocabulary and structures. Repeats themselves. Pronunciation causes some difficulty.' }
                        ]
                    },
                    {
                        heading: 'Key Strategies',
                        items: [
                            { tip: 'Extend your answers', detail: 'Use the "P-E-E" structure: Point → Explain → Example. Never give one-word answers.' },
                            { tip: 'Use discourse markers', detail: 'Phrases like "Well...", "What I mean is...", "That\'s an interesting question..." give you thinking time without sounding unnatural.' },
                            { tip: 'Paraphrase, not repeat', detail: 'If you don\'t understand a question, say: "Could you rephrase that?" or "Do you mean...?"' },
                            { tip: 'Self-correct naturally', detail: 'Native speakers self-correct. "I went... actually, I should say I had been going" shows grammatical awareness.' },
                            { tip: 'Vary your vocabulary', detail: 'Instead of "good", use: beneficial, advantageous, promising, rewarding. Instead of "bad": detrimental, harmful, damaging.' }
                        ]
                    },
                    {
                        heading: 'Common Mistakes to Avoid',
                        items: [
                            { tip: 'Don\'t memorize answers', detail: 'Examiners are trained to spot rehearsed responses and will change the topic if they suspect memorization.' },
                            { tip: 'Don\'t use filler words', detail: 'Avoid "erm, erm, erm..." Use silent pauses or "Let me think about that for a moment." instead.' },
                            { tip: 'Don\'t speak too fast', detail: 'Aim for 110-140 words per minute. Accuracy and clarity beat speed every time.' }
                        ]
                    }
                ]
            },
            writing: {
                icon: '✍️',
                title: 'Writing Tips',
                color: '#10B981',
                sections: [
                    {
                        heading: 'Task 2 Structure (Band 7+ Formula)',
                        items: [
                            { tip: 'Introduction (2-3 sentences)', detail: 'Paraphrase the question + state your position clearly. Never copy the question word-for-word.' },
                            { tip: 'Body Paragraph 1 (4-6 sentences)', detail: 'Main idea → Elaborate → Specific example → Link back to question.' },
                            { tip: 'Body Paragraph 2 (4-6 sentences)', detail: 'Counterargument or second main idea → Elaborate → Example → Concession if needed.' },
                            { tip: 'Conclusion (2-3 sentences)', detail: 'Summarize key points + restate position + wider implication. No new ideas.' }
                        ]
                    },
                    {
                        heading: 'High-Score Linking Words',
                        items: [
                            { tip: 'Addition', detail: 'Furthermore, Moreover, In addition, Not only ... but also, What is more' },
                            { tip: 'Contrast', detail: 'However, Nevertheless, Despite this, On the other hand, Notwithstanding' },
                            { tip: 'Cause & Effect', detail: 'Consequently, As a result, Therefore, This leads to, This gives rise to' },
                            { tip: 'Examples', detail: 'For instance, To illustrate, A case in point is, This is exemplified by' }
                        ]
                    },
                    {
                        heading: 'Word Count Tips',
                        items: [
                            { tip: 'Task 1: minimum 150 words', detail: 'Aim for 170-200. Analyze trends and make comparisons — don\'t just describe.' },
                            { tip: 'Task 2: minimum 250 words', detail: 'Aim for 270-320. Under 250 words risks a score penalty.' },
                            { tip: 'Quality over quantity', detail: 'A precise 260-word essay beats a rambling 350-word essay every time.' }
                        ]
                    }
                ]
            },
            vocab: {
                icon: '📚',
                title: 'Vocabulary Building',
                color: '#F59E0B',
                sections: [
                    {
                        heading: 'IELTS Academic Word List Priorities',
                        items: [
                            { tip: 'Learn collocations, not just words', detail: '"Make a decision" not "do a decision". "Play an important role" not "do an important role".' },
                            { tip: 'Study words in context', detail: 'Learn the sentence, not just the definition. "Ubiquitous" means little without knowing it collocates with "smartphones became ubiquitous".' },
                            { tip: 'Use synonyms strategically', detail: 'In Task 2 writing, vary between: increase = rise, surge, escalate, climb. Never use the same word twice in close proximity.' },
                            { tip: 'Master topic-specific vocabulary', detail: 'Prepare 10-15 words for each common IELTS topic: environment, technology, health, education, society.' }
                        ]
                    },
                    {
                        heading: 'SRS Study Strategy (Used in This App)',
                        items: [
                            { tip: 'Review due words daily', detail: 'The SM-2 algorithm schedules reviews at optimal intervals. Even 10 minutes of daily review beats 2 hours once a week.' },
                            { tip: 'Be honest with ratings', detail: 'Rate "Don\'t know" honestly — lying to yourself defeats the purpose of spaced repetition.' },
                            { tip: 'Study new words in small batches', detail: 'Learn 5-10 new words per session. Focus on deeply understanding each word rather than surface-memorizing 50.' }
                        ]
                    }
                ]
            },
            exam: {
                icon: '🗓️',
                title: 'Exam Day Tips',
                color: '#EF4444',
                sections: [
                    {
                        heading: 'Before the Exam',
                        items: [
                            { tip: 'Sleep well the night before', detail: 'Cognitive performance drops significantly with less than 7 hours of sleep. No late-night cramming.' },
                            { tip: 'Arrive 30 minutes early', detail: 'Arriving stressed and rushed tanks your speaking performance. Familiarity with the environment helps.' },
                            { tip: 'Warm up your English', detail: 'Talk to yourself in English, read an article, or listen to a podcast on the morning of the exam.' }
                        ]
                    },
                    {
                        heading: 'During the Speaking Test',
                        items: [
                            { tip: 'Maintain natural eye contact', detail: 'Don\'t stare at the table. Looking at the examiner shows confidence and helps your fluency score.' },
                            { tip: 'Use your 1 minute wisely (Part 2)', detail: 'Make bullet-point notes on the cue card. Think about the structure: when, where, who, feelings.' },
                            { tip: 'Don\'t stop if you make an error', detail: 'Self-correcting and moving on is fine. Stopping completely is worse than the error itself.' },
                            { tip: 'Show personality', detail: 'Examiners prefer engaged, natural speakers to robotic, "correct" ones. Share genuine opinions.' }
                        ]
                    },
                    {
                        heading: 'Score Calculation',
                        items: [
                            { tip: 'Four equal criteria', detail: 'Fluency & Coherence (25%) + Lexical Resource (25%) + Grammatical Range & Accuracy (25%) + Pronunciation (25%)' },
                            { tip: 'Scores are rounded to nearest 0.5', detail: 'Average of 6.0 + 6.5 + 7.0 + 7.5 = 6.75 → rounded to 7.0 overall band.' },
                            { tip: 'One bad answer won\'t ruin you', detail: 'Each question contributes to the overall score. Stay calm and do your best on each response.' }
                        ]
                    }
                ]
            }
        };

        let activeCategory = 'speaking';
        const renderTips = (cat) => {
            activeCategory = cat;
            const data = tips[cat];
            const tabsHtml = Object.entries(tips).map(([k, v]) =>
                `<button class="tips-tab-btn ${k === cat ? 'active' : ''}" data-cat="${k}" style="${k === cat ? `border-color:${data.color};color:${data.color}` : ''}">${v.icon} ${v.title}</button>`
            ).join('');

            let sectionsHtml = '';
            for (const section of data.sections) {
                sectionsHtml += `<div class="tips-section">
                    <h4 class="tips-section-title">${section.heading}</h4>
                    <div class="tips-items-grid">`;
                for (const item of section.items) {
                    if (item.band) {
                        // Band descriptor style
                        sectionsHtml += `<div class="tips-item band-item">
                            <div class="tips-band-badge">${item.band}</div>
                            <div class="tips-band-desc">${item.desc}</div>
                        </div>`;
                    } else {
                        sectionsHtml += `<div class="tips-item">
                            <div class="tips-item-title">💡 ${item.tip}</div>
                            <div class="tips-item-detail">${item.detail}</div>
                        </div>`;
                    }
                }
                sectionsHtml += '</div></div>';
            }

            container.innerHTML = `
                <div class="tips-header">
                    <h2>${data.icon} ${data.title}</h2>
                    <p class="tips-subtitle">Evidence-based strategies for achieving your target band score</p>
                </div>
                <div class="tips-tabs">${tabsHtml}</div>
                <div class="tips-content">${sectionsHtml}</div>`;

            container.querySelectorAll('.tips-tab-btn').forEach(btn => {
                btn.addEventListener('click', () => renderTips(btn.dataset.cat));
            });
        };

        renderTips('speaking');
    }
};

// ============================================================
// Toast
// ============================================================
function showToast(message, type = 'info') {
    const container = $('#toast-container');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transition = 'opacity 0.3s';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// ============================================================
// Phoneme card click handler (global)
// ============================================================
document.addEventListener('click', (e) => {
    const card = e.target.closest('.phoneme-card');
    if (!card) return;
    const key = card.dataset.phoneme;
    const tip = document.getElementById('tip-' + key);
    if (tip) { tip.classList.toggle('hidden'); card.classList.toggle('expanded'); }
});

// ============================================================
// Environment detection (HTTPS check)
// ============================================================
(function detectEnvironment() {
    const isHTTPS = location.protocol === 'https:';
    const isLocalhost = location.hostname === 'localhost' || location.hostname === '127.0.0.1';
    if (!isHTTPS && !isLocalhost) {
        // Voice features need HTTPS, but typing/analysis still works
        console.warn('Voice features require HTTPS. Text-based features still available.');
    }
})();

// ============================================================
// Init
// ============================================================
// App.init() is called by the auth system after successful login
// document.addEventListener('DOMContentLoaded', () => App.init());
