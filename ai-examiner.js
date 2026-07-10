/**
 * AI IELTS Examiner Module
 * Simulates a full IELTS Speaking interview (Part 1 → Part 2 → Part 3)
 * Uses Web Speech Synthesis API for examiner voice
 * Dynamic follow-up questions based on user responses
 */

const AIExaminer = {
    currentPart: 0, // 0=intro, 1=part1, 2=part2, 3=part3, 4=complete
    part1Questions: [],
    part1Index: 0,
    part2Topic: null,
    part2StartTime: null,
    part2PrepTime: 60, // 1 minute prep
    part2SpeakTime: 120, // 2 minutes speaking
    part3Questions: [],
    part3Index: 0,
    responses: [],
    scores: [],
    isSpeaking: false,
    interviewActive: false,

    // Examiner dialogue templates
    examinerLines: {
        intro: [
            "Good morning. My name is the AI Examiner. Can you tell me your full name, please?",
            "And what should I call you?",
            "Can you tell me where you're from?",
            "In this part, I'm going to ask you some questions about yourself. Let's talk about"
        ],
        part1Transition: [
            "Let's move on to another topic. Let's talk about",
            "Now, I'd like to ask you about",
            "Let's talk about a different topic -"
        ],
        part2Intro: [
            "Now, I'm going to give you a topic and I'd like you to talk about it for one to two minutes.",
            "You have one minute to prepare if you wish, and you can make some notes if you want to.",
            "Here is your topic. Please talk about it for one to two minutes."
        ],
        part2End: [
            "Thank you. That's the end of Part 2.",
            "We can now move on to Part 3. I'd like to discuss some more general questions related to the topic you just talked about."
        ],
        part3Intro: [
            "Let's consider some questions related to the topic you discussed."
        ],
        outro: [
            "Thank you. That's the end of the speaking test. You can now review your performance."
        ]
    },

    // Part 1 topic sets
    part1Topics: [
        {
            topic: "your hometown",
            questions: [
                "Where is your hometown?",
                "What do you like most about your hometown?",
                "Has your hometown changed much since you were a child?",
                "Would you recommend your hometown to tourists? Why?"
            ]
        },
        {
            topic: "your studies or work",
            questions: [
                "Are you a student or do you work?",
                "What do you enjoy most about your studies or work?",
                "What would you like to do in the future?",
                "Was it difficult to get into your field of study or work?"
            ]
        },
        {
            topic: "free time activities",
            questions: [
                "What do you like to do in your free time?",
                "Do you prefer to spend your free time alone or with others?",
                "Has the way you spend free time changed compared to the past?",
                "If you had more free time, what would you do?"
            ]
        },
        {
            topic: "food and cooking",
            questions: [
                "What is your favorite type of food?",
                "Do you enjoy cooking? Why or why not?",
                "Is there any food you dislike?",
                "Do you think people in your country eat healthily?"
            ]
        },
        {
            topic: "travel",
            questions: [
                "Do you enjoy traveling?",
                "Where would you most like to travel to and why?",
                "Do you prefer traveling alone or with others?",
                "What's the most interesting place you've visited?"
            ]
        }
    ],

    // Part 2 cue cards
    part2Cards: [
        {
            topic: "Describe a person who has influenced you",
            cue_card: "Describe a person who has had an important influence on your life.\n\nYou should say:\n- Who this person is\n- How long you have known them\n- What they do\nAnd explain why they have influenced you so much."
        },
        {
            topic: "Describe a memorable experience",
            cue_card: "Describe a memorable experience in your life.\n\nYou should say:\n- When it happened\n- Where you were\n- What happened\nAnd explain why it was memorable."
        },
        {
            topic: "Describe a goal you achieved",
            cue_card: "Describe a goal you set and worked hard to achieve.\n\nYou should say:\n- What the goal was\n- When you set it\n- How you achieved it\nAnd explain how you felt when you achieved it."
        },
        {
            topic: "Describe a skill you want to learn",
            cue_card: "Describe a skill you would like to learn.\n\nYou should say:\n- What the skill is\n- Why you want to learn it\n- How you would learn it\nAnd explain how it would benefit you."
        }
    ],

    // Part 3 abstract questions by topic
    part3Sets: [
        {
            relatedTo: "people and influence",
            questions: [
                "What kind of people influence young people in your country?",
                "Do you think celebrities have a responsibility to be good role models?",
                "How has social media changed the way people influence each other?",
                "Do you think teachers or parents have more influence on children?"
            ]
        },
        {
            relatedTo: "experiences and memory",
            questions: [
                "Why do people like to keep memories of important events?",
                "Do you think it's important for children to have memorable experiences?",
                "How has photography changed the way we remember things?",
                "Do you think experiences or material possessions bring more happiness?"
            ]
        },
        {
            relatedTo: "goals and achievement",
            questions: [
                "Why is it important for people to set goals?",
                "Do you think young people today have different goals than previous generations?",
                "What role does failure play in achieving success?",
                "Should schools teach children how to set and achieve goals?"
            ]
        },
        {
            relatedTo: "skills and learning",
            questions: [
                "What skills are most important for young people to learn today?",
                "How has technology changed the way people learn new skills?",
                "Do you think practical skills or academic knowledge is more important?",
                "Should governments invest more in vocational training?"
            ]
        }
    ],

    // ============================================================
    // Speech synthesis
    // ============================================================
    speak(text, callback) {
        if (!('speechSynthesis' in window)) {
            if (callback) callback();
            return false;
        }
        
        speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = 'en-GB'; // British accent for IELTS
        utterance.rate = 0.95;
        utterance.pitch = 1.0;
        
        // Try to find a British English voice
        const voices = speechSynthesis.getVoices();
        const ukVoice = voices.find(v => v.lang === 'en-GB');
        if (ukVoice) utterance.voice = ukVoice;
        
        this.isSpeaking = true;
        
        utterance.onend = () => {
            this.isSpeaking = false;
            if (callback) callback();
        };
        
        utterance.onerror = () => {
            this.isSpeaking = false;
            if (callback) callback();
        };
        
        speechSynthesis.speak(utterance);
        return true;
    },

    stopSpeaking() {
        if ('speechSynthesis' in window) {
            speechSynthesis.cancel();
        }
        this.isSpeaking = false;
    },

    // ============================================================
    // Interview flow
    // ============================================================
    startInterview() {
        this.currentPart = 0;
        this.part1Index = 0;
        this.part3Index = 0;
        this.responses = [];
        this.scores = [];
        this.interviewActive = true;
        
        // Pick 2 random Part 1 topics
        const shuffled = [...this.part1Topics].sort(() => Math.random() - 0.5);
        this.part1Questions = [
            ...shuffled[0].questions.slice(0, 3),
            ...shuffled[1].questions.slice(0, 2)
        ];
        
        // Pick random Part 2 card
        this.part2Topic = this.part2Cards[Math.floor(Math.random() * this.part2Cards.length)];
        
        // Pick related Part 3 set
        const p3Index = this.part2Cards.indexOf(this.part2Topic);
        this.part3Questions = this.part3Sets[p3Index % this.part3Sets.length].questions;
        
        return this._getIntro();
    },

    _getIntro() {
        const intro = this.examinerLines.intro;
        return {
            phase: 'intro',
            examinerText: intro[0],
            fullIntro: intro,
            question: intro[0]
        };
    },

    submitResponse(text) {
        if (!text || text.trim().length < 2) return null;
        
        // Score the response
        const score = IELTSScorer.scoreFull(text, `part${this.currentPart}`, null);
        this.responses.push({ text, score, part: this.currentPart, questionIndex: this.currentPart === 1 ? this.part1Index : this.part3Index });
        this.scores.push(score);
        
        return this.nextQuestion();
    },

    nextQuestion() {
        if (this.currentPart === 0) {
            // Moving from intro to Part 1
            this.currentPart = 1;
            this.part1Index = 0;
            const topic = this.part1Topics.find(t => t.questions.includes(this.part1Questions[0]));
            const introText = `${this.examinerLines.part1Transition[2]} ${topic.topic}.`;
            return {
                phase: 'part1',
                part: 1,
                examinerText: introText,
                question: this.part1Questions[0],
                questionNumber: 1,
                totalQuestions: this.part1Questions.length
            };
        }
        
        if (this.currentPart === 1) {
            this.part1Index++;
            if (this.part1Index < this.part1Questions.length) {
                // Check if we're switching to a new topic
                let intro = '';
                if (this.part1Index === 3) {
                    const topic2 = this.part1Topics.find(t => 
                        this.part1Questions[3] && t.questions.includes(this.part1Questions[3])
                    );
                    if (topic2) {
                        intro = `${this.examinerLines.part1Transition[2]} ${topic2.topic}.`;
                    }
                }
                return {
                    phase: 'part1',
                    part: 1,
                    examinerText: intro,
                    question: this.part1Questions[this.part1Index],
                    questionNumber: this.part1Index + 1,
                    totalQuestions: this.part1Questions.length
                };
            } else {
                // Move to Part 2
                this.currentPart = 2;
                return {
                    phase: 'part2_intro',
                    part: 2,
                    examinerText: this.examinerLines.part2Intro.join(' '),
                    cueCard: this.part2Topic.cue_card,
                    prepTime: this.part2PrepTime
                };
            }
        }
        
        if (this.currentPart === 2) {
            // After Part 2 response, move to Part 3
            this.currentPart = 3;
            this.part3Index = 0;
            return {
                phase: 'part3',
                part: 3,
                examinerText: this.examinerLines.part2End[1],
                question: this.part3Questions[0],
                questionNumber: 1,
                totalQuestions: this.part3Questions.length
            };
        }
        
        if (this.currentPart === 3) {
            this.part3Index++;
            if (this.part3Index < this.part3Questions.length) {
                return {
                    phase: 'part3',
                    part: 3,
                    examinerText: '',
                    question: this.part3Questions[this.part3Index],
                    questionNumber: this.part3Index + 1,
                    totalQuestions: this.part3Questions.length
                };
            } else {
                // Interview complete
                this.currentPart = 4;
                this.interviewActive = false;
                return this._getFinalReport();
            }
        }
        
        return null;
    },

    _getFinalReport() {
        const avgBand = this.scores.length > 0
            ? this.scores.reduce((a, s) => a + s.overall_band, 0) / this.scores.length
            : 0;
        
        const part1Scores = this.scores.filter((s, i) => this.responses[i]?.part === 1);
        const part2Scores = this.scores.filter((s, i) => this.responses[i]?.part === 2);
        const part3Scores = this.scores.filter((s, i) => this.responses[i]?.part === 3);
        
        return {
            phase: 'complete',
            examinerText: this.examinerLines.outro[0],
            overallBand: Math.round(avgBand * 10) / 10,
            part1Avg: part1Scores.length > 0 ? Math.round(part1Scores.reduce((a, s) => a + s.overall_band, 0) / part1Scores.length * 10) / 10 : 0,
            part2Avg: part2Scores.length > 0 ? Math.round(part2Scores.reduce((a, s) => a + s.overall_band, 0) / part2Scores.length * 10) / 10 : 0,
            part3Avg: part3Scores.length > 0 ? Math.round(part3Scores.reduce((a, s) => a + s.overall_band, 0) / part3Scores.length * 10) / 10 : 0,
            totalResponses: this.responses.length,
            responses: this.responses,
            scores: this.scores
        };
    },

    // Skip to Part 2 (if user wants to skip Part 1)
    skipToPart2() {
        this.currentPart = 2;
        return {
            phase: 'part2_intro',
            part: 2,
            examinerText: this.examinerLines.part2Intro.join(' '),
            cueCard: this.part2Topic.cue_card,
            prepTime: this.part2PrepTime
        };
    },

    endInterview() {
        this.interviewActive = false;
        this.stopSpeaking();
        if (this.scores.length > 0) {
            return this._getFinalReport();
        }
        return null;
    }
};
