/**
 * Learning Modules: Vocabulary, Listening, Reading, Writing
 * Each module is self-contained with its own state and rendering
 */

const LearningModules = {
    // ============================================================
    // VOCABULARY MODULE
    // ============================================================
    vocab: {
        currentCards: [],
        currentIndex: 0,
        sessionStats: { correct: 0, total: 0 },
        mode: 'study', // 'study' | 'review' | 'quiz'
        cardFlipped: false,

        start(mode = 'study') {
            this.mode = mode;
            this.currentIndex = 0;
            this.sessionStats = { correct: 0, total: 0 };
            this.cardFlipped = false;
            
            if (mode === 'review') {
                this.currentCards = SRS.getDueCards().map(c => {
                    const all = [...VOCAB_DATA.b2, ...VOCAB_DATA.c1, ...VOCAB_DATA.phrasal, ...VOCAB_DATA.collocations, ...(VOCAB_DATA.idioms || [])];
                    return all.find(w => w.word === c.word) || { word: c.word, meaning: 'Unknown' };
                }).filter(Boolean);
                if (this.currentCards.length === 0) {
                    return { empty: true, message: 'No words due for review! Come back later or study new words.' };
                }
            } else {
                this.currentCards = SRS.getNewCards(10);
                if (this.currentCards.length === 0) {
                    return { empty: true, message: 'All available vocabulary studied! Try review mode to reinforce what you\'ve learned.' };
                }
            }
            return { empty: false, total: this.currentCards.length };
        },

        getCurrentCard() {
            return this.currentCards[this.currentIndex];
        },

        rateCard(quality) {
            const card = this.getCurrentCard();
            if (!card) return null;
            
            VocabProgress.addCard(card.word, quality);
            this.sessionStats.total++;
            if (quality >= 3) this.sessionStats.correct++;
            
            this.currentIndex++;
            this.cardFlipped = false; // Reset flip state for next card
            if (this.currentIndex >= this.currentCards.length) {
                return { finished: true, stats: this.sessionStats };
            }
            return { finished: false, nextCard: this.getCurrentCard() };
        },

        // Alias for backward compatibility
        rate(quality) {
            return this.rateCard(quality);
        },

        skipCard() {
            this.currentIndex++;
            this.cardFlipped = false; // Reset flip state for next card
            if (this.currentIndex >= this.currentCards.length) {
                return { finished: true, stats: this.sessionStats };
            }
            return { finished: false, nextCard: this.getCurrentCard() };
        },

        flipCard() {
            this.cardFlipped = !this.cardFlipped;
            return this.cardFlipped;
        },

        getProgress() {
            return {
                current: this.currentIndex + 1,
                total: this.currentCards.length,
                correct: this.sessionStats.correct,
                accuracy: this.sessionStats.total > 0 
                    ? Math.round(this.sessionStats.correct / this.sessionStats.total * 100) 
                    : 0
            };
        }
    },

    // ============================================================
    // LISTENING MODULE
    // ============================================================
    listening: {
        currentExercise: null,
        userAnswers: {},
        showTranscript: false,
        results: null,
        isPlaying: false,
        audioElement: null,
        useRealAudio: false,

        getExercises() {
            return VOCAB_DATA.listening;
        },

        start(exerciseId) {
            this.currentExercise = VOCAB_DATA.listening.find(e => e.id === exerciseId);
            this.userAnswers = {};
            this.showTranscript = false;
            this.results = null;
            this.stopAudio();
            return this.currentExercise;
        },

        // Load a real audio file for the current exercise
        loadAudioFile(file) {
            if (!file || !this.currentExercise) return false;

            // Stop any current playback
            this.stopAudio();

            // Create audio element
            this.audioElement = new Audio(URL.createObjectURL(file));
            this.useRealAudio = true;

            // Store the audio file reference for this exercise
            const audioKey = `listening_audio_${this.currentExercise.id}`;
            // Note: We can't store File objects in localStorage, but we can store the URL
            // For now, we'll use it for the current session
            this.audioElement.onplay = () => { this.isPlaying = true; };
            this.audioElement.onended = () => { this.isPlaying = false; };
            this.audioElement.onerror = () => { this.isPlaying = false; };

            return true;
        },

        speak() {
            if (!this.currentExercise) return;

            // If we have a real audio file loaded, play that instead
            if (this.useRealAudio && this.audioElement) {
                this.audioElement.play();
                return true;
            }

            // Otherwise use SpeechSynthesis
            const text = this.currentExercise.text;
            if ('speechSynthesis' in window) {
                speechSynthesis.cancel();
                const utterance = new SpeechSynthesisUtterance(text);
                utterance.lang = 'en-US';
                utterance.rate = 0.9;
                utterance.pitch = 1;
                utterance.onstart = () => { this.isPlaying = true; };
                utterance.onend = () => { this.isPlaying = false; };
                utterance.onerror = () => { this.isPlaying = false; };
                speechSynthesis.speak(utterance);
                return true;
            }
            return false;
        },

        stopAudio() {
            if (this.audioElement) {
                this.audioElement.pause();
                this.audioElement.currentTime = 0;
            }
            this.stopSpeaking();
        },

        stopSpeaking() {
            if ('speechSynthesis' in window) {
                speechSynthesis.cancel();
            }
            this.isPlaying = false;
        },

        setAnswer(qIndex, aIndex) {
            this.userAnswers[qIndex] = aIndex;
        },

        submit() {
            if (!this.currentExercise) return null;
            let correct = 0;
            const total = this.currentExercise.questions.length;
            const details = [];
            
            for (let i = 0; i < total; i++) {
                const userAns = this.userAnswers[i];
                const correctAns = this.currentExercise.questions[i].answer;
                const isCorrect = userAns === correctAns;
                if (isCorrect) correct++;
                details.push({
                    questionIndex: i,
                    userAnswer: userAns,
                    correctAnswer: correctAns,
                    isCorrect
                });
            }
            
            this.results = { correct, total, score: Math.round(correct / total * 100), details };
            // Record to practice history
            if (typeof UserMemory !== 'undefined') {
                UserMemory.recordPractice({
                    topic: this.currentExercise.topic || 'listening',
                    question: this.currentExercise.title,
                    question_type: 'listening',
                    overall_band: Math.min(9, Math.round(this.results.score / 11 * 10) / 10),
                    scores: { listening_accuracy: this.results.score },
                    word_count: this.currentExercise.text.split(/\s+/).length
                });
                if (typeof Gamification !== 'undefined') Gamification.addXP('listening_complete');
            }
            return this.results;
        },

        toggleTranscript() {
            this.showTranscript = !this.showTranscript;
        }
    },

    // ============================================================
    // READING MODULE
    // ============================================================
    reading: {
        currentExercise: null,
        userAnswers: {},
        results: null,

        getExercises() {
            return VOCAB_DATA.reading;
        },

        start(exerciseId) {
            this.currentExercise = VOCAB_DATA.reading.find(e => e.id === exerciseId);
            this.userAnswers = {};
            this.results = null;
            return this.currentExercise;
        },

        setAnswer(qIndex, aIndex) {
            this.userAnswers[qIndex] = aIndex;
        },

        submit() {
            if (!this.currentExercise) return null;
            let correct = 0;
            const total = this.currentExercise.questions.length;
            const details = [];
            
            for (let i = 0; i < total; i++) {
                const userAns = this.userAnswers[i];
                const correctAns = this.currentExercise.questions[i].answer;
                const isCorrect = userAns === correctAns;
                if (isCorrect) correct++;
                details.push({
                    questionIndex: i,
                    userAnswer: userAns,
                    correctAnswer: correctAns,
                    isCorrect
                });
            }
            
            this.results = { correct, total, score: Math.round(correct / total * 100), details };
            // Record to practice history
            if (typeof UserMemory !== 'undefined') {
                UserMemory.recordPractice({
                    topic: this.currentExercise.topic || 'reading',
                    question: this.currentExercise.title,
                    question_type: 'reading',
                    overall_band: Math.min(9, Math.round(this.results.score / 11 * 10) / 10),
                    scores: { reading_accuracy: this.results.score },
                    word_count: this.currentExercise.text.split(/\s+/).length
                });
                if (typeof Gamification !== 'undefined') Gamification.addXP('reading_complete');
            }
            return this.results;
        }
    },

    // ============================================================
    // WRITING MODULE
    // ============================================================
    writing: {
        currentTask: null,
        userText: '',
        analysis: null,
        showModel: false,

        getTasks() {
            return VOCAB_DATA.writing;
        },

        start(taskId) {
            this.currentTask = VOCAB_DATA.writing.find(t => t.id === taskId);
            this.userText = '';
            this.analysis = null;
            this.showModel = false;
            return this.currentTask;
        },

        analyze() {
            if (!this.userText || this.userText.trim().length < 20) {
                return { error: 'Please write at least 20 words for analysis.' };
            }
            
            const text = this.userText.trim();
            const words = text.split(/\s+/);
            const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0);
            const paragraphs = text.split(/\n\n+/).filter(p => p.trim().length > 0);
            
            // Basic metrics
            const wordCount = words.length;
            const sentenceCount = sentences.length;
            const avgSentenceLength = sentenceCount > 0 ? Math.round(wordCount / sentenceCount) : 0;
            const paragraphCount = paragraphs.length;
            
            // Lexical diversity
            const uniqueWords = new Set(words.map(w => w.toLowerCase().replace(/[^a-z]/g, '')));
            const ttr = words.length > 0 ? (uniqueWords.size / words.length) : 0;
            
            // Grammar check using IELTSScorer
            const grammarErrors = IELTSScorer.analyzeGrammar(text).errors || [];
            
            // Complex sentence detection
            const complexMarkers = /\b(although|because|since|while|whereas|if|unless|until|when|where|who|which|that|despite|in spite of|however|moreover|furthermore|nevertheless|consequently|therefore)\b/gi;
            const complexCount = (text.match(complexMarkers) || []).length;
            
            // Scoring estimate
            let estimatedBand = 5.0;
            if (wordCount >= 250 && paragraphCount >= 4 && avgSentenceLength >= 12 && complexCount >= 3 && grammarErrors.length <= 3) {
                estimatedBand = 6.5;
            }
            if (wordCount >= 250 && paragraphCount >= 4 && ttr > 0.5 && complexCount >= 5 && grammarErrors.length <= 2) {
                estimatedBand = 7.0;
            }
            if (wordCount >= 250 && ttr > 0.55 && complexCount >= 7 && grammarErrors.length <= 1 && avgSentenceLength >= 15) {
                estimatedBand = 7.5;
            }
            
            const suggestions = [];
            if (wordCount < 250) suggestions.push('Your essay is ' + wordCount + ' words. IELTS Task 2 requires at least 250 words.');
            if (wordCount < 250) suggestions.push('Expand your arguments with more specific examples and explanations.');
            if (paragraphCount < 4) suggestions.push('Structure your essay into at least 4 paragraphs: introduction, 2 body paragraphs, conclusion.');
            if (avgSentenceLength < 10) suggestions.push('Your sentences are quite short. Try combining ideas with linking words.');
            if (complexCount < 3) suggestions.push('Use more complex sentence structures (although, because, however, therefore, etc.).');
            if (ttr < 0.4) suggestions.push('Try to use more varied vocabulary. You are repeating many words.');
            if (grammarErrors.length > 3) suggestions.push('Review your grammar: ' + grammarErrors.slice(0, 3).map(e => e.message).join('; '));
            
            this.analysis = {
                wordCount,
                sentenceCount,
                avgSentenceLength,
                paragraphCount,
                lexicalDiversity: Math.round(ttr * 100),
                complexStructures: complexCount,
                grammarErrors: grammarErrors.slice(0, 5),
                estimatedBand,
                suggestions
            };
            
            // Record to practice history
            if (typeof UserMemory !== 'undefined') {
                UserMemory.recordPractice({
                    topic: 'writing',
                    question: this.currentTask ? this.currentTask.prompt.slice(0, 60) : 'Writing practice',
                    question_type: 'writing',
                    overall_band: estimatedBand,
                    scores: {
                        fluency_coherence: Math.min(9, estimatedBand - 0.5),
                        lexical_resource: Math.min(9, ttr > 0.5 ? estimatedBand : estimatedBand - 0.5),
                        grammar: Math.min(9, grammarErrors.length <= 2 ? estimatedBand : estimatedBand - 1),
                        pronunciation: 0 // Not applicable for writing
                    },
                    word_count: wordCount
                });
                if (typeof Gamification !== 'undefined') Gamification.addXP('writing_submit');
            }
            
            return this.analysis;
        },

        toggleModel() {
            this.showModel = !this.showModel;
        }
    },

    // ============================================================
    // GRAMMAR MODULE
    // ============================================================
    grammar: {
        currentExercise: null,
        userAnswers: {},
        results: null,

        getExercises() {
            return VOCAB_DATA.grammar;
        },

        start(exerciseId) {
            this.currentExercise = VOCAB_DATA.grammar.find(e => e.id === exerciseId);
            this.userAnswers = {};
            this.results = null;
            return this.currentExercise;
        },

        setAnswer(qIndex, answer) {
            this.userAnswers[qIndex] = answer;
        },

        submit() {
            if (!this.currentExercise) return null;
            let correct = 0;
            const total = this.currentExercise.questions.length;
            const details = [];

            for (let i = 0; i < total; i++) {
                const userAns = (this.userAnswers[i] || '').toString().trim().toLowerCase();
                const correctAns = this.currentExercise.questions[i].answer;
                const correctStr = correctAns.toString().trim().toLowerCase();
                const isCorrect = userAns === correctStr;
                if (isCorrect) correct++;
                details.push({
                    questionIndex: i,
                    userAnswer: this.userAnswers[i],
                    correctAnswer: correctAns,
                    isCorrect,
                    explanation: this.currentExercise.questions[i].explanation || this.currentExercise.questions[i].hint || ''
                });
            }

            this.results = { correct, total, score: Math.round(correct / total * 100), details };

            // Record to practice history
            if (typeof UserMemory !== 'undefined') {
                UserMemory.recordPractice({
                    topic: 'grammar',
                    question: this.currentExercise.title,
                    question_type: 'grammar',
                    overall_band: Math.min(9, Math.round(this.results.score / 11 * 10) / 10),
                    scores: { grammar_accuracy: this.results.score },
                    word_count: 0
                });
                if (typeof Gamification !== 'undefined') Gamification.addXP('grammar_complete');
            }
            return this.results;
        }
    },

    // ============================================================
    // PRONUNCIATION MODULE
    // ============================================================
    pronunciation: {
        currentWord: null,
        currentPhoneme: null,
        practiceMode: null, // 'word' | 'sentence' | 'shadow'
        shadowText: null,
        results: [],
        stats: { total: 0, bestScore: 0, streak: 0 },
        sessionResults: [],

        // Phoneme difficulty levels with examples
        phonemes: [
            // Vowels - Commonly difficult for Chinese speakers
            { symbol: '/iː/', example: 'see', words: ['see', 'tree', 'free', 'three', 'need', 'feel', 'team', 'dream', 'speak', 'clean'], tip: "Smile widely, tense your cheeks", category: 'vowel', difficulty: 2 },
            { symbol: '/ɪ/', example: 'sit', words: ['sit', 'bit', 'hit', 'fit', 'list', 'this', 'with', 'will', 'still', 'think'], tip: "Relaxed, short sound, lips slightly open", category: 'vowel', difficulty: 2 },
            { symbol: '/e/', example: 'bed', words: ['bed', 'red', 'head', 'said', 'get', 'let', 'set', 'next', 'best', 'test'], tip: "Medium jaw opening, tongue mid-position", category: 'vowel', difficulty: 2 },
            { symbol: '/æ/', example: 'cat', words: ['cat', 'hat', 'that', 'map', 'bad', 'sad', 'had', 'fact', 'back', 'black'], tip: "Wide mouth, like smiling then dropping jaw", category: 'vowel', difficulty: 3 },
            { symbol: '/ɑː/', example: 'car', words: ['car', 'far', 'start', 'part', 'hard', 'large', 'dark', 'park', 'heart', 'charge'], tip: "Open mouth, relaxed tongue back", category: 'vowel', difficulty: 2 },
            { symbol: '/ɒ/', example: 'hot', words: ['hot', 'not', 'lot', 'got', 'stop', 'shop', 'job', 'top', 'box', 'clock'], tip: "Round lips slightly, short and open", category: 'vowel', difficulty: 2 },
            { symbol: '/ɔː/', example: 'door', words: ['door', 'more', 'four', 'score', 'board', 'floor', 'poor', 'course', 'source', 'force'], tip: "Rounded lips, longer than /ɒ/", category: 'vowel', difficulty: 2 },
            { symbol: '/ʊ/', example: 'put', words: ['put', 'full', 'pull', 'push', 'book', 'look', 'good', 'would', 'could', 'should'], tip: "Slightly rounded, short, relaxed", category: 'vowel', difficulty: 3 },
            { symbol: '/uː/', example: 'food', words: ['food', 'moon', 'soon', 'room', 'school', 'true', 'blue', 'group', 'move', 'through'], tip: "Tightly rounded lips, pushed forward", category: 'vowel', difficulty: 2 },
            { symbol: '/ʌ/', example: 'cup', words: ['cup', 'but', 'cut', 'love', 'some', 'come', 'done', 'run', 'just', 'much'], tip: "Relaxed, central vowel, mouth half-open", category: 'vowel', difficulty: 3 },
            { symbol: '/ə/', example: 'about', words: ['about', 'teacher', 'doctor', 'water', 'paper', 'better', 'never', 'letter', 'over', 'after'], tip: "Schwa - most common! Very relaxed, quick", category: 'vowel', difficulty: 3 },
            { symbol: '/ɜː/', example: 'bird', words: ['bird', 'word', 'work', 'first', 'learn', 'turn', 'burn', 'serve', 'nerve', 'earth'], tip: "Mid-central, lips unrounded, sustained", category: 'vowel', difficulty: 3 },
            // Consonants - Difficult for Chinese speakers
            { symbol: '/θ/', example: 'think', words: ['think', 'thank', 'thing', 'thought', 'three', 'through', 'throw', 'thumb', 'both', 'bath'], tip: "Tongue between teeth (soft th)", category: 'consonant', difficulty: 4 },
            { symbol: '/ð/', example: 'this', words: ['this', 'that', 'the', 'they', 'there', 'then', 'than', 'though', 'other', 'weather'], tip: "Tongue between teeth, vocalize (voiced th)", category: 'consonant', difficulty: 4 },
            { symbol: '/ʃ/', example: 'ship', words: ['ship', 'she', 'show', 'should', 'share', 'shine', 'shape', 'shut', 'short', 'sure'], tip: "Lips rounded, tongue near roof of mouth", category: 'consonant', difficulty: 2 },
            { symbol: '/ʒ/', example: 'measure', words: ['measure', 'pleasure', 'vision', 'decision', 'usual', 'treasure', 'occasion', 'casual', 'garage', 'prestige'], tip: "Like /ʃ/ but voiced, same position", category: 'consonant', difficulty: 4 },
            { symbol: '/tʃ/', example: 'chair', words: ['chair', 'chess', 'child', 'change', 'choice', 'church', 'check', 'cheese', 'cheap', 'choose'], tip: "Quick /t/ + /ʃ/ combined, aspirated", category: 'consonant', difficulty: 1 },
            { symbol: '/dʒ/', example: 'jump', words: ['jump', 'joke', 'join', 'june', 'jungle', 'jacket', 'judge', 'journey', 'juice', 'giant'], tip: "Voiced version of /tʃ/, softer release", category: 'consonant', difficulty: 2 },
            { symbol: '/ŋ/', example: 'sing', words: ['sing', 'ring', 'bring', 'long', 'strong', 'young', 'song', 'thing', 'king', 'wrong'], tip: "Back of tongue touches soft palate (ng)", category: 'consonant', difficulty: 3 },
            { symbol: '/r/', example: 'red', words: ['red', 'right', 'write', 'road', 'read', 'real', 'rest', 'rich', 'rain', 'rule'], tip: "Lips slightly rounded, tongue curled back", category: 'consonant', difficulty: 2 },
            { symbol: '/l/', example: 'led', words: ['led', 'light', 'like', 'long', 'look', 'late', 'left', 'last', 'life', 'love'], tip: "Tongue tip behind upper front teeth", category: 'consonant', difficulty: 2 },
            { symbol: '/w/', example: 'wet', words: ['wet', 'way', 'will', 'want', 'what', 'where', 'when', 'why', 'which', 'while'], tip: "Rounded lips like kissing, then release", category: 'consonant', difficulty: 1 }
        ],

        // Shadow reading texts for practice
        shadowTexts: [
            {
                id: 'shadow-1',
                title: 'Daily Life',
                level: 'B1',
                text: "Good morning everyone. Today I'd like to talk about my daily routine. I usually wake up around seven o'clock in the morning. After getting dressed, I have breakfast with my family. Then I take the subway to work. The journey takes about thirty minutes.",
                speed: 'normal',
                focus_phonemes: ['/ə/', '/ɪ/', '/oʊ/']
            },
            {
                id: 'shadow-2',
                title: 'Technology',
                level: 'B2',
                text: "In recent years, technology has dramatically transformed the way we live our lives. Smartphones have become an essential tool that we rely on for everything from communication to entertainment. However, this convenience comes with its own set of challenges.",
                speed: 'normal',
                focus_phonemes: ['/θ/', '/tʃ/', '/ə/']
            },
            {
                id: 'shadow-3',
                title: 'Environment',
                level: 'B2',
                text: "Environmental protection has become one of the most pressing issues of our time. Climate change is affecting communities across the globe, from rising sea levels threatening coastal cities to extreme weather events becoming increasingly common.",
                speed: 'normal',
                focus_phonemes: ['/æ/', '/iː/', '/aɪ/']
            },
            {
                id: 'shadow-4',
                title: 'IELTS Part 1 Style',
                level: 'IELTS',
                text: "Well, that's an interesting question. I suppose there are several reasons why I enjoy reading. First of all, books allow me to explore different perspectives and gain new knowledge. Additionally, reading helps me relax after a long day at work.",
                speed: 'natural',
                focus_phonemes: ['/ə/', '/r/', '/ɪ/']
            },
            {
                id: 'shadow-5',
                title: 'IELTS Part 2 Style',
                level: 'IELTS',
                text: "I would like to describe a memorable trip that I took last summer. It was to Japan, and I went there with two of my closest friends. We spent ten days exploring Tokyo, Kyoto, and Osaka. What made this trip particularly special was the combination of traditional culture and modern innovation.",
                speed: 'natural',
                focus_phonemes: ['/æ/', '/oʊ/', '/iː/', '/ʌ/']
            },
            {
                id: 'shadow-6',
                title: 'Academic Presentation',
                level: 'C1',
                text: "The research methodology employed in this study combines both quantitative and qualitative approaches. Data was collected through surveys distributed to over five hundred participants, supplemented by in-depth interviews with key stakeholders. The findings reveal significant patterns worth discussing.",
                speed: 'formal',
                focus_phonemes: ['/θ/', '/ə/', '/ɜː/', '/dʒ/']
            }
        ],

        getPhonemes() {
            return this.phonemes;
        },

        getRandomPhoneme(difficulty = null) {
            let pool = this.phonemes;
            if (difficulty !== null) {
                pool = this.phonemes.filter(p => p.difficulty === difficulty);
                if (pool.length === 0) pool = this.phonemes.filter(p => p.difficulty <= difficulty);
            }
            return pool[Math.floor(Math.random() * pool.length)];
        },

        getShadowTexts() {
            return this.shadowTexts;
        },

        startWordPractice(word) {
            this.currentWord = word;
            this.practiceMode = 'word';
            return word;
        },

        startShadowPractice(textId) {
            const text = this.shadowTexts.find(t => t.id === textId);
            if (!text) return null;
            this.shadowText = text;
            this.practiceMode = 'shadow';
            return text;
        },

        scorePronunciation(transcript, targetText) {
            if (!transcript || !targetText) return null;

            const targetWords = targetText.toLowerCase().replace(/[^\w\s]/g, '').split(/\s+/);
            const userWords = transcript.toLowerCase().replace(/[^\w\s]/g, '').split(/\s+/);

            // Word-level matching
            let correctWords = 0;
            let totalWords = Math.max(targetWords.length, userWords.length);
            const details = [];

            for (let i = 0; i < targetWords.length; i++) {
                const isCorrect = i < userWords.length && (
                    targetWords[i] === userWords[i] ||
                    this.isSimilar(targetWords[i], userWords[i])
                );
                if (isCorrect && i < userWords.length) correctWords++;
                details.push({
                    expected: targetWords[i],
                    spoken: userWords[i] || '(missed)',
                    match: isCorrect ? (targetWords[i] === userWords[i] ? 'exact' : 'close') : 'missing'
                });
            }

            const accuracy = totalWords > 0 ? correctWords / totalWords : 0;

            // Calculate fluency metrics
            const fillerWords = ['um', 'uh', 'ah', 'er', 'like', 'you know'];
            const fillerCount = userWords.filter(w => fillerWords.includes(w)).length;
            const fillerRate = userWords.length > 0 ? fillerCount / userWords.length : 0;

            // Speech rate estimate
            const speechRate = userWords.length > 0 ? userWords.length : 0; // words per utterance

            const result = {
                accuracy: Math.round(accuracy * 100),
                correctWords,
                totalTargetWords: targetWords.length,
                totalSpokenWords: userWords.length,
                fillerRate: Math.round(fillerRate * 100),
                details,
                bandEstimate: this.accuracyToBand(accuracy, fillerRate),
                feedback: this.generateFeedback(accuracy, fillerRate)
            };

            this.results.push(result);
            this.sessionResults.push(result);
            this.stats.total++;

            if (result.accuracy > this.stats.bestScore) {
                this.stats.bestScore = result.accuracy;
            }

            if (result.accuracy >= 70) {
                this.stats.streak++;
            } else {
                this.stats.streak = 0;
            }

            return result;
        },

        isSimilar(word1, word2) {
            if (!word1 || !word2) return false;
            if (Math.abs(word1.length - word2.length) > 2) return false;
            // Simple edit distance approximation
            let diff = 0;
            const maxLen = Math.max(word1.length, word2.length);
            for (let i = 0; i < maxLen; i++) {
                if ((word1[i] || '') !== (word2[i] || '')) diff++;
            }
            return diff <= 1 && maxLen > 2;
        },

        accuracyToBand(accuracy, fillerRate) {
            let baseBand;
            if (accuracy >= 95) baseBand = 9;
            else if (accuracy >= 90) baseBand = 8;
            else if (accuracy >= 80) baseBand = 7;
            else if (accuracy >= 65) baseBand = 6;
            else if (accuracy >= 50) baseBand = 5;
            else if (accuracy >= 35) baseBand = 4;
            else baseBand = 3;

            // Reduce band for excessive fillers
            if (fillerRate > 20) baseBand -= 1;
            if (fillerRate > 35) baseBand -= 1;

            return Math.max(1, Math.min(9, baseBand));
        },

        generateFeedback(accuracy, fillerRate) {
            const tips = [];
            if (accuracy >= 90) {
                tips.push('🎯 Excellent pronunciation! Your articulation is very clear.');
            } else if (accuracy >= 75) {
                tips.push('👍 Good job! Focus on the remaining tricky sounds.');
                tips.push('Try slowing down slightly for difficult words.');
            } else if (accuracy >= 50) {
                tips.push('💪 Keep practicing! Listen carefully to each syllable.');
                tips.push('Break long words into smaller parts.');
            } else {
                tips.push('📚 Start with shorter phrases and build up gradually.');
                tips.push('Listen to the audio multiple times before speaking.');
            }

            if (fillerRate > 15) {
                tips.push('⚠️ Try to reduce filler words ("um", "uh"). Use pauses instead.');
            }
            if (fillerRate > 30) {
                tips.push('⚠️ Too many hesitation markers. Practice speaking more confidently.');
            }

            return tips;
        },

        getSessionSummary() {
            if (this.sessionResults.length === 0) return null;
            const avgAccuracy = this.sessionResults.reduce((sum, r) => sum + r.accuracy, 0) / this.sessionResults.length;
            return {
                totalPracticed: this.sessionResults.length,
                averageAccuracy: Math.round(avgAccuracy),
                bestAccuracy: Math.max(...this.sessionResults.map(r => r.accuracy)),
                streak: this.stats.streak,
                improvement: this.sessionResults.length > 1
                    ? this.sessionResults[this.sessionResults.length - 1].accuracy - this.sessionResults[0].accuracy
                    : 0
            };
        },

        resetSession() {
            this.sessionResults = [];
        }
    }
};
