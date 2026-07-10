/**
 * AI IELTS Speaking Scoring Engine v3
 * Evidence-based scoring using official IELTS Speaking Band Descriptors
 * All scoring runs locally in the browser.
 */

// ============================================================
// IELTS Topics Database
// ============================================================
const IELTS_TOPICS = {
    part1: [
        { topic: "Work & Study", questions: [
            "Do you work or are you a student?",
            "What do you like most about your job/studies?",
            "What would you like to change about your job/studies?"
        ]},
        { topic: "Home & Hometown", questions: [
            "Where is your hometown?",
            "What do you like about your hometown?",
            "Has your hometown changed much in recent years?"
        ]},
        { topic: "Hobbies & Free Time", questions: [
            "What do you like to do in your free time?",
            "Do you prefer indoor or outdoor activities?",
            "Has your hobby changed since you were a child?"
        ]},
        { topic: "Food & Cooking", questions: [
            "What kind of food do you like?",
            "Do you enjoy cooking?",
            "What is a traditional dish from your country?"
        ]},
        { topic: "Travel & Transport", questions: [
            "Do you enjoy traveling?",
            "What is your favorite mode of transport?",
            "Have you ever been abroad?"
        ]},
        { topic: "Technology", questions: [
            "How often do you use technology?",
            "What is your favorite piece of technology?",
            "How has technology changed in the last decade?"
        ]},
        { topic: "Weather & Seasons", questions: [
            "What's the weather like in your country?",
            "Do you prefer hot or cold weather?",
            "Does the weather affect your mood?"
        ]},
        { topic: "Family & Friends", questions: [
            "Do you have a large family?",
            "How often do you spend time with friends?",
            "Who is your best friend and why?"
        ]},
        { topic: "Health & Fitness", questions: [
            "Do you try to keep fit?",
            "What do people in your country do to stay healthy?",
            "Have your exercise habits changed over the years?"
        ]},
        { topic: "Music & Entertainment", questions: [
            "What kind of music do you enjoy?",
            "How do you usually listen to music?",
            "Have you been to any concerts recently?"
        ]},
        { topic: "Fashion & Shopping", questions: [
            "Are you interested in fashion?",
            "Do you prefer shopping online or in stores?",
            "Is there anything you would like to buy but can't afford?"
        ]},
        { topic: "Sports & Games", questions: [
            "Do you like sports?",
            "Did you play any sport when you were a child?",
            "What is the most popular sport in your country?"
        ]},
        { topic: "Social Media", questions: [
            "Which social media platforms do you use?",
            "How much time do you spend on social media each day?",
            "Do you think social media has more positive or negative effects?"
        ]},
        { topic: "Dreams & Goals", questions: [
            "What is your biggest goal in life?",
            "Do you remember your dreams when you wake up?",
            "What would you do if you won the lottery?"
        ]}
    ],
    part2: [
        {
            topic: "Describe a memorable journey",
            cue_card: "Describe a memorable journey you have taken.\nYou should say:\n- Where you went\n- How you traveled\n- Who you went with\nAnd explain why this journey was memorable."
        },
        {
            topic: "Describe a person who inspires you",
            cue_card: "Describe a person who inspires you.\nYou should say:\n- Who this person is\n- How you know them\n- What they do\nAnd explain why they inspire you."
        },
        {
            topic: "Describe a book you recently read",
            cue_card: "Describe a book you recently read.\nYou should say:\n- What the book was\n- Why you chose to read it\n- What it was about\nAnd explain how you felt about it."
        },
        {
            topic: "Describe a skill you want to learn",
            cue_card: "Describe a skill you would like to learn.\nYou should say:\n- What the skill is\n- Why you want to learn it\n- How you plan to learn it\nAnd explain how it would benefit you."
        },
        {
            topic: "Describe a place you enjoy visiting",
            cue_card: "Describe a place you enjoy visiting.\nYou should say:\n- Where it is\n- How often you go there\n- What you do there\nAnd explain why you enjoy it."
        },
        {
            topic: "Describe an important decision you made",
            cue_card: "Describe an important decision you have made.\nYou should say:\n- What the decision was\n- When you made it\n- How you made the decision\nAnd explain why it was important."
        },
        {
            topic: "Describe a piece of technology you find useful",
            cue_card: "Describe a piece of technology that you find very useful.\nYou should say:\n- What the technology is\n- When you first started using it\n- How often you use it\nAnd explain why you find it so useful."
        },
        {
            topic: "Describe a celebration you enjoyed",
            cue_card: "Describe a celebration or festival that you enjoyed.\nYou should say:\n- What the celebration was\n- When and where it took place\n- Who was with you\nAnd explain why you enjoyed it."
        },
        {
            topic: "Describe a time when you helped someone",
            cue_card: "Describe a time when you helped someone.\nYou should say:\n- Who you helped\n- What the situation was\n- How you helped them\nAnd explain how you felt about helping."
        },
        {
            topic: "Describe a movie or TV show you like",
            cue_card: "Describe a movie or TV show that you enjoy watching.\nYou should say:\n- What it is called\n- What type of show/film it is\n- What it is about\nAnd explain why you enjoy watching it."
        }
    ],
    part3: [
        { topic: "Education", questions: [
            "How has education changed in your country in recent years?",
            "What are the advantages of studying abroad?",
            "Should education focus more on practical skills?"
        ]},
        { topic: "Environment", questions: [
            "What are the biggest environmental problems today?",
            "What can individuals do to help the environment?",
            "Should governments impose stricter environmental laws?"
        ]},
        { topic: "Technology & Society", questions: [
            "How has technology changed the way we communicate?",
            "What are the disadvantages of social media?",
            "Will AI replace human jobs in the future?"
        ]},
        { topic: "Health & Lifestyle", questions: [
            "Why do you think people are becoming less healthy these days?",
            "What role should the government play in public health?",
            "Is it better to exercise alone or in a group?"
        ]},
        { topic: "Urbanization", questions: [
            "What are the advantages and disadvantages of living in a big city?",
            "How can cities be made more environmentally friendly?",
            "Will most people live in cities in the future?"
        ]},
        { topic: "Culture & Globalization", questions: [
            "Is globalization making cultures more similar or different?",
            "What are the benefits of learning about other cultures?",
            "Should countries protect their cultural traditions?"
        ]},
        { topic: "Work & Career", questions: [
            "How has the nature of work changed over recent decades?",
            "Is job security still important for young people?",
            "Should companies offer remote work options?"
        ]}
    ]
};

// ============================================================
// Official IELTS Speaking Band Descriptors (Public Edition)
// Source: ielts.org
// ============================================================
const IELTS_BAND_DESCRIPTORS = {
    fluency_coherence: {
        9: {
            summary: "Speaks fluently with only rare repetition or self-correction; any hesitation is content-related not language-related; speech is situationally appropriate and fully coherent.",
            criteria: [
                "Fluent with only very occasional repetition or self-correction",
                "Any hesitation is used only to prepare content of next utterance, NOT to find words or grammar",
                "Speech is situationally appropriate and cohesive features are fully acceptable",
                "Topic development is fully coherent and appropriately extended"
            ]
        },
        8: {
            summary: "Speaks fluently with occasional repetition/self-correction; hesitation may occasionally be to find words/grammar but mostly content-related; topic development is coherent and relevant.",
            criteria: [
                "Fluent with only very occasional repetition or self-correction",
                "Hesitation may occasionally be used to find words or grammar, but most will be content-related",
                "Topic development is coherent, appropriate and relevant"
            ]
        },
        7: {
            summary: "Speaks at length without noticeable effort; some hesitation/self-correction may occur mid-sentence indicating language access issues, but this does not affect coherence; uses discourse markers flexibly.",
            criteria: [
                "Able to keep going and readily produce long turns without noticeable effort",
                "Some hesitation, repetition and/or self-correction may occur, often mid-sentence, indicating problems with accessing appropriate language",
                "These issues do NOT affect coherence",
                "Flexible use of spoken discourse markers, connectives and cohesive features"
            ]
        },
        6: {
            summary: "Willing to speak at length though coherence may be occasionally lost due to hesitation/repetition/self-correction; uses discourse markers and connectives but not always appropriately.",
            criteria: [
                "Able to keep going and demonstrates willingness to produce long turns",
                "Coherence may be lost at times as a result of hesitation, repetition and/or self-correction",
                "Uses a range of spoken discourse markers, connectives and cohesive features though not always appropriately"
            ]
        },
        5: {
            summary: "Usually keeps going but relies on repetition, self-correction and/or slow speech; hesitation often from searching for basic language; overuses certain discourse markers; complex speech causes disfluency.",
            criteria: [
                "Usually able to keep going, but relies on repetition and self-correction to do so and/or on slow speech",
                "Hesitations are often associated with mid-sentence searches for fairly basic lexis and grammar",
                "Overuse of certain discourse markers, connectives and other cohesive features",
                "More complex speech usually causes disfluency but simpler language may be produced fluently"
            ]
        },
        4: {
            summary: "Cannot keep going without noticeable pauses; speech may be slow with frequent repetition; often self-corrects; can link simple sentences but with repetitious connectives; some breakdowns in coherence.",
            criteria: [
                "Unable to keep going without noticeable pauses",
                "Speech may be slow with frequent repetition",
                "Often self-corrects",
                "Can link simple sentences but often with repetitious use of connectives",
                "Some breakdowns in coherence"
            ]
        },
        3: {
            summary: "Frequent sometimes long pauses while searching for words; limited ability to link sentences or go beyond simple responses; frequently unable to convey basic message.",
            criteria: [
                "Frequent, sometimes long, pauses occur while candidate searches for words",
                "Limited ability to link simple sentences and go beyond simple responses to questions",
                "Frequently unable to convey basic message"
            ]
        }
    },
    lexical_resource: {
        9: {
            summary: "Total flexibility and precise use in all contexts; sustained use of accurate and idiomatic language.",
            criteria: [
                "Total flexibility and precise use in all contexts",
                "Sustained use of accurate and idiomatic language"
            ]
        },
        8: {
            summary: "Wide resource used readily and flexibly for all topics with precise meaning; skillful use of less common/idiomatic items despite occasional word choice inaccuracies; effective paraphrasing.",
            criteria: [
                "Wide resource, readily and flexibly used to discuss all topics and convey precise meaning",
                "Skilful use of less common and idiomatic items despite occasional inaccuracies in word choice and collocation",
                "Effective use of paraphrase as required"
            ]
        },
        7: {
            summary: "Resource used flexibly to discuss a variety of topics; some use of less common/idiomatic items with awareness of style/collocation though inappropriacies occur; effective paraphrasing.",
            criteria: [
                "Resource flexibly used to discuss a variety of topics",
                "Some ability to use less common and idiomatic items and an awareness of style and collocation is evident though inappropriacies occur",
                "Effective use of paraphrase as required"
            ]
        },
        6: {
            summary: "Resource sufficient to discuss topics at length; vocabulary may be inappropriate but meaning is clear; generally able to paraphrase successfully.",
            criteria: [
                "Resource sufficient to discuss topics at length",
                "Vocabulary use may be inappropriate but meaning is clear",
                "Generally able to paraphrase successfully"
            ]
        },
        5: {
            summary: "Resource sufficient for familiar and unfamiliar topics but limited flexibility; attempts paraphrase but not always successfully.",
            criteria: [
                "Resource sufficient to discuss familiar and unfamiliar topics but there is limited flexibility",
                "Attempts paraphrase but not always with success"
            ]
        },
        4: {
            summary: "Resource sufficient for familiar topics only; frequent inappropriacies and errors in word choice; rarely attempts paraphrase.",
            criteria: [
                "Resource sufficient for familiar topics but only basic meaning can be conveyed on unfamiliar topics",
                "Frequent inappropriacies and errors in word choice",
                "Rarely attempts paraphrase"
            ]
        },
        3: {
            summary: "Resource limited to simple vocabulary for personal information; vocabulary inadequate for unfamiliar topics.",
            criteria: [
                "Resource limited to simple vocabulary used primarily to convey personal information",
                "Vocabulary inadequate for unfamiliar topics"
            ]
        }
    },
    grammatical_range_accuracy: {
        9: {
            summary: "Structures are precise and accurate at all times apart from mistakes characteristic of native speaker speech.",
            criteria: [
                "Structures are precise and accurate at all times",
                "Apart from 'mistakes' characteristic of native speaker speech"
            ]
        },
        8: {
            summary: "Wide range of structures used flexibly; majority of sentences error-free; occasional inappropriacies and non-systematic errors; a few basic errors may persist.",
            criteria: [
                "Wide range of structures, flexibly used",
                "The majority of sentences are error free",
                "Occasional inappropriacies and non-systematic errors occur",
                "A few basic errors may persist"
            ]
        },
        7: {
            summary: "A range of structures used flexibly; error-free sentences are frequent; both simple and complex sentences used effectively despite some errors; a few basic errors persist.",
            criteria: [
                "A range of structures flexibly used",
                "Error-free sentences are frequent",
                "Both simple and complex sentences are used effectively despite some errors",
                "A few basic errors persist"
            ]
        },
        6: {
            summary: "Mix of short and complex sentence forms with limited flexibility; errors frequently occur in complex structures but rarely impede communication.",
            criteria: [
                "Produces a mix of short and complex sentence forms and a variety of structures with limited flexibility",
                "Though errors frequently occur in complex structures, these rarely impede communication"
            ]
        },
        5: {
            summary: "Basic sentence forms fairly well controlled for accuracy; complex structures are attempted but limited in range, nearly always contain errors, and may require reformulation.",
            criteria: [
                "Basic sentence forms are fairly well controlled for accuracy",
                "Complex structures are attempted but these are limited in range",
                "Nearly always contain errors and may lead to the need for reformulation"
            ]
        },
        4: {
            summary: "Can produce basic sentence forms and some short utterances are error-free; subordinate clauses are rare; turns are short, structures repetitive, errors frequent.",
            criteria: [
                "Can produce basic sentence forms and some short utterances are error-free",
                "Subordinate clauses are rare",
                "Overall, turns are short, structures are repetitive and errors are frequent"
            ]
        },
        3: {
            summary: "Basic sentence forms attempted but grammatical errors are numerous except in apparently memorized utterances.",
            criteria: [
                "Basic sentence forms are attempted but grammatical errors are numerous",
                "Except in apparently memorised utterances"
            ]
        }
    },
    pronunciation: {
        9: {
            summary: "Full range of phonological features conveying precise/subtle meaning; flexible connected speech throughout; effortlessly understood; accent has no effect on intelligibility.",
            criteria: [
                "Uses a full range of phonological features to convey precise and/or subtle meaning",
                "Flexible use of features of connected speech is sustained throughout",
                "Can be effortlessly understood throughout",
                "Accent has no effect on intelligibility"
            ]
        },
        8: {
            summary: "Wide range of phonological features for precise/subtle meaning; sustains appropriate rhythm with flexible stress/intonation across long utterances despite occasional lapses; easily understood; accent has minimal effect on intelligibility.",
            criteria: [
                "Uses a wide range of phonological features to convey precise and/or subtle meaning",
                "Can sustain appropriate rhythm",
                "Flexible use of stress and intonation across long utterances, despite occasional lapses",
                "Can be easily understood throughout",
                "Accent has minimal effect on intelligibility"
            ]
        },
        7: {
            summary: "Displays all positive features of Band 6 and some (but not all) positive features of Band 8.",
            criteria: [
                "Displays all the positive features of band 6",
                "And some, but not all, of the positive features of band 8"
            ]
        },
        6: {
            summary: "Uses a range of phonological features but control is variable; chunking generally appropriate but rhythm may be affected by lack of stress-timing or rapid speech; some effective intonation/stress but not sustained; individual words may be mispronounced causing occasional lack of clarity; generally understood without much effort.",
            criteria: [
                "Uses a range of phonological features, but control is variable",
                "Chunking is generally appropriate, but rhythm may be affected by a lack of stress-timing and/or a rapid speech rate",
                "Some effective use of intonation and stress, but this is not sustained",
                "Individual words or phonemes may be mispronounced but this causes only occasional lack of clarity",
                "Can generally be understood throughout without much effort"
            ]
        },
        5: {
            summary: "Displays all positive features of Band 4 and some (but not all) positive features of Band 6.",
            criteria: [
                "Displays all the positive features of band 4",
                "And some, but not all, of the positive features of band 6"
            ]
        },
        4: {
            summary: "Uses some acceptable phonological features but range is limited; some acceptable chunking but frequent lapses in overall rhythm; attempts intonation/stress but control is limited; words/phonemes frequently mispronounced causing lack of clarity; understanding requires effort with patches that cannot be understood.",
            criteria: [
                "Uses some acceptable phonological features, but the range is limited",
                "Produces some acceptable chunking, but there are frequent lapses in overall rhythm",
                "Attempts to use intonation and stress, but control is limited",
                "Individual words or phonemes are frequently mispronounced, causing lack of clarity",
                "Understanding requires some effort and there may be patches of speech that cannot be understood"
            ]
        },
        3: {
            summary: "Displays some features of Band 2 and some (but not all) positive features of Band 4.",
            criteria: [
                "Displays some features of band 2",
                "And some, but not all, of the positive features of band 4"
            ]
        }
    }
};

// ============================================================
// Band Descriptor Matcher - Evidence Collector
// ============================================================
const BandMatcher = {
    /**
     * Match user performance to a specific band, returning detailed evidence.
     * @param {Object} userMetrics - Computed metrics from the user's response
     * @param {string} criterion - e.g. 'fluency_coherence'
     * @param {number} assignedBand - The calculated band score
     * @returns {Object} Evidence including matched descriptors, next-band targets, and justification
     */
    match(userMetrics, criterion, assignedBand) {
        const descriptors = IELTS_BAND_DESCRIPTORS[criterion];
        if (!descriptors) return { matched: [], next_targets: [], justification: '' };

        const band = Math.round(assignedBand); // nearest whole band for descriptor matching
        const matchedBand = Math.min(9, Math.max(3, band));
        
        // Get matched band descriptors
        const matchedDescriptors = descriptors[matchedBand] 
            ? descriptors[matchedBand].criteria.map(c => ({
                descriptor: c,
                band: matchedBand,
                met: true
            }))
            : [];

        // Get next band targets
        const nextBand = Math.min(9, matchedBand + 1);
        const nextTargets = descriptors[nextBand] 
            ? descriptors[nextBand].criteria.map(c => ({
                descriptor: c,
                band: nextBand,
                met: false,
                gap: `To reach Band ${nextBand}, you need to: `
            }))
            : [];

        // Generate justification
        const summary = descriptors[matchedBand] ? descriptors[matchedBand].summary : '';
        let justification = `Your response aligns with Band ${matchedBand} descriptors for ${this._criterionName(criterion)}.`;
        if (matchedBand < 9 && nextTargets.length > 0) {
            justification += ` To reach Band ${nextBand}, ${nextTargets[0].gap}${nextTargets[0].descriptor.toLowerCase()}`;
        }

        return {
            assigned_band: assignedBand,
            matched_band: matchedBand,
            band_summary: summary,
            matched_evidence: matchedDescriptors,
            next_band_targets: nextTargets.slice(0, 3),
            justification: justification
        };
    },

    /**
     * Break down why a band was assigned with specific evidence points
     */
    buildEvidenceReport(userMetrics, criterion, assignedBand) {
        const match = this.match(userMetrics, criterion, assignedBand);
        
        const report = {
            band: assignedBand,
            criterion: criterion,
            criterion_label: this._criterionName(criterion),
            summary: `Band ${assignedBand.toFixed(1)} — ${match.band_summary}`,
            matched: match.matched_evidence,
            need_to_improve: match.next_band_targets,
            justification: match.justification
        };

        // Add specific metric evidence
        report.metric_evidence = this._collectMetricEvidence(userMetrics, criterion, assignedBand);

        return report;
    },

    _criterionName(criterion) {
        const names = {
            fluency_coherence: 'Fluency & Coherence (FC)',
            lexical_resource: 'Lexical Resource (LR)',
            grammatical_range_accuracy: 'Grammatical Range & Accuracy (GRA)',
            pronunciation: 'Pronunciation (P)'
        };
        return names[criterion] || criterion;
    },

    _collectMetricEvidence(userMetrics, criterion, band) {
        const evidence = [];
        
        switch (criterion) {
            case 'fluency_coherence':
                if (userMetrics.word_count !== undefined) {
                    evidence.push(`Response length: ${userMetrics.word_count} words`);
                }
                if (userMetrics.discourse_markers_used !== undefined) {
                    evidence.push(`Discourse markers used: ${userMetrics.discourse_markers_used}`);
                }
                if (userMetrics.structure) {
                    const s = userMetrics.structure;
                    evidence.push(`Structure: ${s.has_introduction ? 'Has' : 'No'} introduction, ${s.has_body ? 'Has' : 'No'} body, ${s.has_conclusion ? 'Has' : 'No'} conclusion`);
                }
                break;
            case 'lexical_resource':
                if (userMetrics.unique_ratio !== undefined) {
                    const ratio = Math.round(userMetrics.unique_ratio * 100);
                    evidence.push(`Vocabulary diversity: ${ratio}% unique words`);
                }
                if (userMetrics.advanced_vocabulary_found) {
                    const count = userMetrics.advanced_vocabulary_found.length;
                    evidence.push(`Advanced vocabulary items detected: ${count}`);
                    if (count > 0) {
                        evidence.push(`Examples: ${userMetrics.advanced_vocabulary_found.slice(0, 5).join(', ')}`);
                    }
                }
                break;
            case 'grammatical_range_accuracy':
                if (userMetrics.complex_ratio !== undefined) {
                    evidence.push(`Complex sentence ratio: ${Math.round(userMetrics.complex_ratio * 100)}%`);
                }
                if (userMetrics.sentence_count !== undefined) {
                    evidence.push(`Total sentences: ${userMetrics.sentence_count}`);
                }
                if (userMetrics.tense_variety !== undefined) {
                    evidence.push(`Tense variety: ${userMetrics.tense_variety}/3`);
                }
                if (userMetrics.grammar_errors_found !== undefined) {
                    evidence.push(`Grammar issues detected: ${userMetrics.grammar_errors_found}`);
                }
                break;
            case 'pronunciation':
                if (userMetrics.phoneme_issues) {
                    const critical = userMetrics.phoneme_issues.filter(p => p.difficulty === 'high').length;
                    const total = userMetrics.phoneme_issues.length;
                    evidence.push(`Pronunciation hotspots: ${total} areas (${critical} critical)`);
                }
                if (userMetrics.avg_word_length !== undefined) {
                    evidence.push(`Average word length: ${userMetrics.avg_word_length} (indicates syllable complexity)`);
                }
                break;
        }

        return evidence;
    }
};

// ============================================================
// Main IELTS Scorer
// ============================================================
const IELTSScorer = {
    band(n) { return Math.round(n * 2) / 2; },

    countWords(text) { 
        return text.trim().split(/\s+/).filter(w => w.length > 0).length; 
    },

    estimateTime(text, wpm = 140) {
        const words = text.trim().split(/\s+/).filter(w => w.length > 0);
        return Math.max(0.5, words.length / wpm * 60);
    },

    getSentences(text) {
        return text.split(/[.!?]+/).map(s => s.trim()).filter(s => s.length > 0);
    },

    // ========== Fluency & Coherence (FC) ==========
    analyzeFluency(text, part = "part1") {
        const words = text.trim().split(/\s+/).filter(w => w.length > 0);
        const wordCount = words.length;
        const textLower = text.toLowerCase();

        // Discourse markers analysis
        const markers = [
            "firstly", "first of all", "to begin with", "secondly", "finally",
            "moreover", "furthermore", "in addition", "additionally",
            "however", "on the other hand", "nevertheless", "although",
            "for example", "for instance", "such as", "because", "therefore",
            "as a result", "consequently", "in conclusion", "to sum up",
            "actually", "basically", "i mean", "you know", "well"
        ];
        const markerCount = markers.filter(m => textLower.includes(m)).length;
        const markerDensity = markerCount / Math.max(1, wordCount / 50);

        // Length thresholds per part (approximate from examiner expectations)
        const thresholds = {
            part1: {9:60, 8:45, 7:35, 6:25, 5:15, 4:8, 3:4, 2:2},
            part2: {9:200, 8:160, 7:130, 6:100, 5:70, 4:40, 3:20, 2:10},
            part3: {9:80, 8:60, 7:45, 6:30, 5:18, 4:10, 3:5, 2:2}
        };
        const th = thresholds[part] || thresholds.part1;
        
        // Find base band from length
        let bandFromLength = 1;
        for (const b of Object.keys(th).sort((a,b) => b-a).map(Number)) {
            if (wordCount >= th[b]) { bandFromLength = b; break; }
        }

        // Adjust for discourse marker usage
        if (markerDensity >= 1.5 && bandFromLength >= 5) bandFromLength = Math.min(9, bandFromLength + 0.5);
        else if (markerDensity < 0.3 && bandFromLength >= 5) bandFromLength = Math.max(1, bandFromLength - 0.5);

        // Structure analysis
        const sentences = this.getSentences(text);
        const introWords = ["well", "actually", "i think", "in my", "i would", "i believe", "from my"];
        const concWords = ["so", "overall", "in conclusion", "to sum", "therefore", "all in all"];
        const hasIntro = sentences.some(s => introWords.some(w => s.toLowerCase().startsWith(w)));
        const hasBody = sentences.length >= 2;
        const hasConcl = sentences.some(s => concWords.some(w => s.toLowerCase().startsWith(w)));
        const structBonus = (hasIntro + hasBody + hasConcl) * 0.17;

        // Repetition detection (rough)
        const wordFreq = {};
        words.forEach(w => { const cw = w.toLowerCase().replace(/[.,!?;:'"()]/g, ''); wordFreq[cw] = (wordFreq[cw] || 0) + 1; });
        const repeatedWords = Object.entries(wordFreq).filter(([w, c]) => c > 2 && w.length > 3).length;
        if (repeatedWords > 3) bandFromLength = Math.max(1, bandFromLength - 0.5);

        const finalBand = this.band(Math.min(9, bandFromLength + structBonus));

        // Build descriptor evidence
        const metrics = {
            word_count: wordCount,
            discourse_markers_used: markerCount,
            marker_density: Math.round(markerDensity * 100) / 100,
            structure: { has_introduction: hasIntro, has_body: hasBody, has_conclusion: hasConcl },
            repeated_words: repeatedWords
        };
        const evidence = BandMatcher.buildEvidenceReport(metrics, 'fluency_coherence', finalBand);

        return {
            band: finalBand,
            word_count: wordCount,
            discourse_markers_used: markerCount,
            structure: { has_introduction: hasIntro, has_body: hasBody, has_conclusion: hasConcl },
            evidence: evidence,
            feedback: []
        };
    },

    // ========== Lexical Resource (LR) ==========
    analyzeLexical(text) {
        const rawWords = text.split(/\s+/).filter(w => w.length > 0);
        const cleaned = rawWords.map(w => w.replace(/[.,!?;:'"()\[\]{}]/g, '').toLowerCase()).filter(w => w.length > 0);
        const total = cleaned.length;
        if (total === 0) return { 
            band: 0, unique_ratio: 0, advanced_vocabulary_found: [], 
            evidence: BandMatcher.buildEvidenceReport({}, 'lexical_resource', 0),
            feedback: [] 
        };

        const unique = new Set(cleaned).size;
        const uniqueRatio = unique / total;

        // Advanced vocabulary detection
        const advancedVocab = new Set([
            "significant", "consequently", "nevertheless", "furthermore", "substantial",
            "predominantly", "invariably", "paradigm", "inevitably", "profound",
            "remarkable", "extraordinary", "fundamental", "comprehensive", "intricate",
            "sophisticated", "innovative", "transformative", "pivotal", "crucial",
            "detrimental", "beneficial", "advantageous", "mitigate",
            "exacerbate", "alleviate", "facilitate", "perpetuate", "scrutinize",
            "diverse", "diversity", "sustainable", "sustainability", "globalization",
            "urbanization", "industrialization", "demographic", "socioeconomic",
            "infrastructure", "initiative", "perspective", "phenomenon", "inevitable",
            "cognitive", "psychological", "philosophical", "metaphorical", "rhetorical",
            "articulate", "eloquent", "persuasive", "compelling", "cogent",
            "ambivalent", "contentious", "pragmatic", "feasible", "viable"
        ]);
        const textLower = text.toLowerCase();
        const found = [...advancedVocab].filter(w => textLower.includes(w));
        const advDensity = found.length / Math.max(1, total / 100);

        // Base band from vocabulary diversity
        let baseBand;
        if (uniqueRatio >= 0.75) baseBand = 8;
        else if (uniqueRatio >= 0.65) baseBand = 7;
        else if (uniqueRatio >= 0.55) baseBand = 6;
        else if (uniqueRatio >= 0.45) baseBand = 5;
        else if (uniqueRatio >= 0.35) baseBand = 4;
        else baseBand = 3;

        // Advanced vocab bonus
        if (advDensity >= 3) baseBand = Math.min(9, baseBand + 2);
        else if (advDensity >= 2) baseBand = Math.min(9, baseBand + 1.5);
        else if (advDensity >= 1) baseBand = Math.min(9, baseBand + 1);
        else if (advDensity >= 0.5) baseBand = Math.min(9, baseBand + 0.5);
        
        if (total < 10) baseBand = Math.max(1, baseBand - 2);

        const finalBand = this.band(baseBand);

        // Paraphrase detection (simplified - look for restated concepts)
        const paraphraseAttempts = this._detectParaphraseAttempts(text);
        if (paraphraseAttempts > 0) {
            // Slight bonus for attempting paraphrase
            // Already accounted in the structure; just note it
        }

        const metrics = {
            unique_ratio: uniqueRatio,
            total_words: total,
            unique_words: unique,
            advanced_vocabulary_found: found.slice(0, 10),
            paraphrase_attempts: paraphraseAttempts
        };
        const evidence = BandMatcher.buildEvidenceReport(metrics, 'lexical_resource', finalBand);

        return {
            band: finalBand,
            unique_ratio: Math.round(uniqueRatio * 100) / 100,
            total_words: total,
            unique_words: unique,
            advanced_vocabulary_found: found.slice(0, 10),
            evidence: evidence,
            feedback: []
        };
    },

    _detectParaphraseAttempts(text) {
        // Simple paraphrase detection: look for signal phrases
        const paraphraseMarkers = [
            "in other words", "that is to say", "put differently", "what i mean is",
            "meaning that", "which means", "this implies", "in simpler terms",
            "basically", "essentially", "to put it another way"
        ];
        const textLower = text.toLowerCase();
        return paraphraseMarkers.filter(m => textLower.includes(m)).length;
    },

    // ========== Grammatical Range & Accuracy (GRA) ==========
    analyzeGrammar(text) {
        const sentences = this.getSentences(text);
        const totalSent = sentences.length;
        if (totalSent === 0) return { 
            band: 0, sentence_count: 0, complex_sentences: 0, 
            evidence: BandMatcher.buildEvidenceReport({}, 'grammatical_range_accuracy', 0),
            feedback: [] 
        };

        // Complex sentence detection
        const complexMarkers = [
            "although", "because", "since", "while", "whereas", "unless",
            "which", "who", "whom", "whose", "that", "when", "where",
            "if", "even though", "despite", "in spite of", "provided that",
            "so that", "in order to", "not only", "whether", "rather than",
            "as long as", "as soon as", "as though", "as if", "even if",
            "no matter", "wherever", "whenever", "whatever", "however"
        ];
        let complexCount = 0;
        const sentenceTypes = { simple: 0, compound: 0, complex: 0, compound_complex: 0 };
        
        for (const s of sentences) {
            const sl = s.toLowerCase();
            const wordLen = s.split(/\s+/).length;
            const hasComplexMarker = complexMarkers.some(m => sl.includes(m));
            const hasConjunction = /\b(and|but|or|yet|so|for|nor)\b/i.test(s);
            
            if (hasComplexMarker && hasConjunction) {
                complexCount++;
                sentenceTypes.compound_complex++;
            } else if (hasComplexMarker || wordLen > 20) {
                complexCount++;
                sentenceTypes.complex++;
            } else if (hasConjunction) {
                sentenceTypes.compound++;
            } else {
                sentenceTypes.simple++;
            }
        }
        const complexRatio = complexCount / totalSent;

        // Tense variety
        const textLower = text.toLowerCase();
        const words = textLower.split(/\s+/);
        const presentM = ["is", "am", "are", "do", "does", "has", "have"];
        const pastM = ["was", "were", "did", "had", "used"];
        const futureM = ["will", "going", "shall", "would", "could", "might"];
        let tenseCount = 0;
        if (presentM.some(m => words.includes(m))) tenseCount++;
        if (pastM.some(m => words.includes(m))) tenseCount++;
        if (futureM.some(f => textLower.includes(f))) tenseCount++;

        // Modal verb usage
        const modals = ["can", "could", "may", "might", "must", "shall", "should", "will", "would"];
        const modalCount = modals.filter(m => words.includes(m)).length;

        // Base band
        let baseBand;
        if (complexRatio >= 0.6) baseBand = 8;
        else if (complexRatio >= 0.4) baseBand = 7;
        else if (complexRatio >= 0.25) baseBand = 6;
        else if (complexRatio >= 0.1) baseBand = 5;
        else baseBand = 4;

        if (tenseCount >= 3) baseBand = Math.min(9, baseBand + 0.5);
        else if (tenseCount === 0) baseBand = Math.max(1, baseBand - 0.5);
        if (modalCount >= 3) baseBand = Math.min(9, baseBand + 0.5);
        
        if (totalSent < 2) baseBand = Math.max(1, baseBand - 2);
        else if (totalSent < 4) baseBand = Math.max(1, baseBand - 1);

        const finalBand = this.band(baseBand);

        const metrics = {
            complex_ratio: complexRatio,
            sentence_count: totalSent,
            complex_sentences: complexCount,
            sentence_types: sentenceTypes,
            tense_variety: tenseCount,
            modal_verbs_used: modalCount
        };
        const evidence = BandMatcher.buildEvidenceReport(metrics, 'grammatical_range_accuracy', finalBand);

        return {
            band: finalBand,
            sentence_count: totalSent,
            complex_sentences: complexCount,
            complex_ratio: Math.round(complexRatio * 100) / 100,
            sentence_types: sentenceTypes,
            tense_variety: tenseCount,
            evidence: evidence,
            feedback: []
        };
    },

    // ========== Pronunciation (P) - Enhanced ==========
    
    PHONEME_MAP: {
        'th_voiceless': {
            phoneme: '/θ/', description: 'voiceless TH (th as in "think")',
            target_words: ['think','three','through','thought','third','thousand','thick','thin','thank','throw','thrive','threat','therapy','thesis','nothing','something','bathroom','healthy','author'],
            common_error: 'Pronounced as /s/ or /t/',
            correction: 'Place tongue tip between teeth, blow air out. Do NOT use "s" sound.',
            practice: 'think /θɪŋk/, three /θriː/, through /θruː/',
            articulation: 'Tongue between teeth → blow air (no voice)',
            difficulty: 'high'
        },
        'th_voiced': {
            phoneme: '/ð/', description: 'voiced TH (th as in "the")',
            target_words: ['the','this','that','these','those','there','their','them','then','though','other','another','mother','father','together','weather','whether','smooth','breathe','rather'],
            common_error: 'Pronounced as /d/ or /z/',
            correction: 'Same tongue position as /θ/, but with vocal cord vibration.',
            practice: 'the /ðə/, this /ðɪs/, that /ðæt/, there /ðeər/',
            articulation: 'Tongue between teeth → vibrate vocal cords',
            difficulty: 'high'
        },
        'v_sound': {
            phoneme: '/v/', description: 'V sound',
            target_words: ['very','every','vegetable','village','visit','voice','value','various','view','video','vital','involve','develop','provide','improve','achieve','believe','receive','level','even'],
            common_error: 'Pronounced as /w/ (wery instead of very)',
            correction: 'Top teeth touch bottom lip, vibrate. DO NOT round lips like "w".',
            practice: 'very /ˈveri/, voice /vɔɪs/, village /ˈvɪlɪdʒ/',
            articulation: 'Upper teeth on lower lip → vibrate',
            difficulty: 'high'
        },
        'l_n_confusion': {
            phoneme: '/l/ vs /n/', description: 'L vs N distinction',
            target_words: ['light','night','late','eight','low','no','life','knife','let','net','lip','nip','lead','need','lock','knock','lice','nice','lame','name'],
            common_error: 'Confusing L and N sounds (light/night sound the same)',
            correction: 'For L: tongue tip touches roof behind teeth, air flows around sides. For N: tongue seals and air goes through nose.',
            practice: 'light /laɪt/ ≠ night /naɪt/, late /leɪt/ ≠ Nate /neɪt/',
            articulation: 'L: tongue tip up, air around sides. N: tongue seals, nose air.',
            difficulty: 'medium'
        },
        'r_sound': {
            phoneme: '/r/', description: 'English R sound',
            target_words: ['really','right','river','road','rice','run','red','read','rich','reach','reason','result','remember','around','area','already','problem','program','price','practice'],
            common_error: 'Pronounced as /l/ or trilled like Mandarin "r"',
            correction: 'Curl tongue tip back slightly, do NOT touch roof of mouth. Keep lips slightly rounded.',
            practice: 'really /ˈrɪəli/, right /raɪt/, road /roʊd/',
            articulation: 'Tongue tip curled back (not touching), lips slightly rounded',
            difficulty: 'medium'
        },
        'ending_consonants': {
            phoneme: 'final consonants', description: 'Word-final consonant release',
            target_words: ['good','bad','food','night','right','work','walk','world','help','stop','bus','desk','task','test','best','rest','first','last','cost','post'],
            common_error: 'Dropping or not releasing final consonants (goo\' instead of good)',
            correction: 'Fully pronounce and release the final consonant sound. Slightly aspirate stops at end.',
            practice: 'good /ɡʊd/ (release the d!), work /wɜːrk/, help /help/ (release p!)',
            articulation: 'Articulate and release the final consonant fully',
            difficulty: 'medium'
        },
        'sh_s_confusion': {
            phoneme: '/ʃ/ vs /s/', description: 'SH vs S distinction',
            target_words: ['she','see','ship','sip','show','so','share','chair','sure','shore','sugar','social','special','issue','nation','ocean','machine','pressure'],
            common_error: 'Pronouncing SH as S, or confusing with retroflex SH (shì)',
            correction: 'SH: tongue is flat and slightly back, lips rounded. S: tongue tip behind top teeth, lips spread.',
            practice: 'she /ʃiː/ ≠ see /siː/, ship /ʃɪp/ ≠ sip /sɪp/',
            articulation: 'SH: lips rounded, tongue flat & back. S: lips spread, tongue behind teeth.',
            difficulty: 'medium'
        },
        'long_vowels': {
            phoneme: '/iː/ /uː/ etc.', description: 'Long vs short vowel distinction',
            target_words: ['sheep','ship','leave','live','beach','bitch','feet','fit','pool','pull','food','good','Luke','look','fool','full'],
            common_error: 'Long and short vowels sound the same',
            correction: 'Long vowels (iː, uː, ɑː) are held about 2x longer. Count "one-two" for long vowels.',
            practice: 'sheep /ʃiːp/ ≠ ship /ʃɪp/, pool /puːl/ ≠ pull /pʊl/',
            articulation: 'Hold long vowels for a full beat. Short vowels are clipped.',
            difficulty: 'medium'
        },
        'dr_tr_clusters': {
            phoneme: '/dr/ /tr/', description: 'Consonant clusters with R',
            target_words: ['drive','drink','dream','true','try','travel','train','tree','trouble','drama','drop','dress','drag','trend','treat'],
            common_error: 'Pronounced as "j" + r or "ch" + r',
            correction: 'D and T are made at the teeth ridge with the tongue curled for R immediately after.',
            practice: 'drive /draɪv/ (not jrive!), true /truː/ (not chrue!)',
            articulation: 'D/T at tooth ridge, then immediately curl tongue for R',
            difficulty: 'medium'
        },
        'z_sound': {
            phoneme: '/z/', description: 'Z / voiced S sound',
            target_words: ['is','was','has','these','those','because','please','use','things','days','ways','always','easy','busy','music','result','reason','visit','design'],
            common_error: 'Pronounced as unvoiced /s/ (no vibration)',
            correction: 'Same tongue position as S, but vibrate your vocal cords. Place hand on throat to feel vibration.',
            practice: 'is /ɪz/, has /hæz/, these /ðiːz/, please /pliːz/',
            articulation: 'Tongue behind teeth, vibrate vocal cords (feel throat)',
            difficulty: 'low'
        },
        'ng_sound': {
            phoneme: '/ŋ/', description: 'NG sound (as in "sing")',
            target_words: ['thing','doing','going','working','reading','writing','speaking','learning','interesting','amazing','exciting','according','during','nothing','something'],
            common_error: 'Adding a hard G at the end (sing-guh) or pronouncing as N',
            correction: 'Back of tongue touches soft palate, air through nose. Do NOT add a hard "g" sound after.',
            practice: 'sing /sɪŋ/ (not sing-guh!), doing /ˈduːɪŋ/, working /ˈwɜːrkɪŋ/',
            articulation: 'Back of tongue up to soft palate, nose air only',
            difficulty: 'low'
        }
    },

    analyzePronunciation(text, audioAnalysis = null) {
        const words = text.replace(/[.,!?;:'"()\[\]{}]/g, '').toLowerCase().split(/\s+/).filter(w => w.length > 0);
        if (words.length === 0) return { 
            band: 0, feedback: [],
            evidence: BandMatcher.buildEvidenceReport({}, 'pronunciation', 0)
        };

        const lengths = words.map(w => w.length);
        const avgLen = lengths.reduce((a,b)=>a+b,0) / lengths.length;
        const multisyllabic = lengths.filter(l => l > 6).length;
        const multiRatio = multisyllabic / words.length;

        const sentences = this.getSentences(text);
        const sentLens = sentences.map(s => s.split(/\s+/).length);
        const sentVar = sentLens.length >= 2 
            ? Math.max(...sentLens) / Math.max(1, Math.min(...sentLens)) 
            : 1;

        // Phoneme-Level Analysis
        const phonemeIssues = [];
        const phonemeHeatmap = {};
        
        for (const [key, mapping] of Object.entries(this.PHONEME_MAP)) {
            const found = mapping.target_words.filter(tw => words.includes(tw));
            if (found.length > 0) {
                phonemeIssues.push({
                    phoneme_key: key,
                    phoneme: mapping.phoneme,
                    description: mapping.description,
                    words_found: found,
                    common_error: mapping.common_error,
                    correction: mapping.correction,
                    practice: mapping.practice,
                    articulation: mapping.articulation,
                    difficulty: mapping.difficulty,
                    severity: mapping.difficulty === 'high' ? 'critical' : mapping.difficulty === 'medium' ? 'important' : 'minor'
                });
                phonemeHeatmap[key] = { found: found.length, description: mapping.description, difficulty: mapping.difficulty };
            }
        }

        // Stress & Intonation Patterns
        const stressPatterns = this._analyzeWordStress(words);
        const intonationGuide = this._analyzeIntonationPatterns(text);

        // Base band from text complexity (proxy for pronunciation range)
        let baseBand;
        if (avgLen >= 5.5) baseBand = 8;
        else if (avgLen >= 4.5) baseBand = 7;
        else if (avgLen >= 3.8) baseBand = 6;
        else if (avgLen >= 3.0) baseBand = 5;
        else baseBand = 4;

        if (multiRatio >= 0.15) baseBand = Math.min(9, baseBand + 1);
        else if (multiRatio >= 0.08) baseBand = Math.min(9, baseBand + 0.5);
        if (sentVar >= 3) baseBand = Math.min(9, baseBand + 0.5);
        if (words.length < 8) baseBand = Math.max(1, baseBand - 2);

        // Adjust based on phoneme hotspots
        const criticalIssues = phonemeIssues.filter(p => p.severity === 'critical').length;
        const importantIssues = phonemeIssues.filter(p => p.severity === 'important').length;
        
        if (criticalIssues >= 3) baseBand = Math.max(1, baseBand - 1.5);
        else if (criticalIssues >= 1) baseBand = Math.max(1, baseBand - 1);
        if (importantIssues >= 5) baseBand = Math.max(1, baseBand - 0.5);

        // Audio analysis adjustments
        if (audioAnalysis && !audioAnalysis.error) {
            const assess = audioAnalysis.overall_assessment || {};
            const audioIssues = assess.issues || [];
            const highIssues = audioIssues.filter(i => i.severity === 'high').length;
            
            if (highIssues >= 3) baseBand = Math.max(1, baseBand - 1);
            else if (highIssues >= 1) baseBand = Math.max(1, baseBand - 0.5);
            
            if (audioAnalysis.pauses && audioAnalysis.pauses.is_fluent) {
                baseBand = Math.min(9, baseBand + 0.5);
            }
        }

        const finalBand = this.band(baseBand);

        // Generate detailed phoneme feedback
        const proFeedback = [];
        for (const issue of phonemeIssues.slice(0, 5)) {
            proFeedback.push({
                type: `pron_${issue.phoneme_key}`,
                phoneme: issue.phoneme,
                description: issue.description,
                words: issue.words_found,
                common_error: issue.common_error,
                correction: issue.correction,
                practice_phrase: issue.practice,
                articulation: issue.articulation,
                severity: issue.severity
            });
        }

        // Build descriptor evidence
        const metrics = {
            avg_word_length: avgLen,
            multisyllabic_words: multisyllabic,
            multisyllabic_ratio: multiRatio,
            sentence_length_variation: sentVar,
            phoneme_issues: phonemeIssues,
            phoneme_heatmap: phonemeHeatmap,
            has_audio_analysis: !!(audioAnalysis && !audioAnalysis.error)
        };
        const evidence = BandMatcher.buildEvidenceReport(metrics, 'pronunciation', finalBand);

        return {
            band: finalBand,
            avg_word_length: Math.round(avgLen * 100) / 100,
            multisyllabic_words: multisyllabic,
            multisyllabic_ratio: Math.round(multiRatio * 100) / 100,
            sentence_length_variation: Math.round(sentVar * 100) / 100,
            phoneme_issues: phonemeIssues,
            phoneme_heatmap: phonemeHeatmap,
            stress_patterns: stressPatterns,
            intonation_guide: intonationGuide,
            audio_analysis: audioAnalysis || null,
            detailed_feedback: proFeedback,
            evidence: evidence,
            feedback: []
        };
    },

    _analyzeWordStress(words) {
        const twoSyllableWords = words.filter(w => {
            const cleaned = w.replace(/[.,!?;:'"()\[\]{}]/g, '');
            return cleaned.length >= 4 && cleaned.length <= 8;
        });

        const nounFirstStress = ['present','record','object','subject','contract','project','import','export','increase','decrease','progress','permit','content','contest','desert','survey'];
        const verbSecondStress = ['become','believe','decide','enjoy','explain','forget','improve','include','prepare','receive','report','return','suggest','support','today','tonight'];

        const stressedWords = [];
        for (const word of twoSyllableWords) {
            const clean = word.toLowerCase().replace(/[.,!?;:'"()\[\]{}]/g, '');
            if (nounFirstStress.includes(clean)) {
                stressedWords.push({ word: clean, pattern: 'NOUN: stress first syllable', example: `'${clean.slice(0,3)}-${clean.slice(3)}` });
            } else if (verbSecondStress.includes(clean)) {
                stressedWords.push({ word: clean, pattern: 'VERB: stress second syllable', example: `${clean.slice(0,3)}-'${clean.slice(3)}` });
            }
        }

        return {
            two_syllable_count: twoSyllableWords.length,
            stress_notable: stressedWords,
            tip: 'In English, stress can change meaning. "REcord" (noun) vs "reCORD" (verb). Practice word stress patterns!'
        };
    },

    _analyzeIntonationPatterns(text) {
        const sentences = this.getSentences(text);
        const patterns = [];
        
        for (const s of sentences) {
            const trimmed = s.trim();
            if (!trimmed) continue;
            
            const lower = trimmed.toLowerCase();
            let type = 'statement';
            let suggestedPitch = 'falling';
            
            if (lower.startsWith('what') || lower.startsWith('who') || lower.startsWith('where') ||
                lower.startsWith('when') || lower.startsWith('why') || lower.startsWith('how')) {
                type = 'wh_question';
                suggestedPitch = 'falling';
            } else if (lower.startsWith('do ') || lower.startsWith('does ') || lower.startsWith('is ') ||
                       lower.startsWith('are ') || lower.startsWith('can ') || lower.startsWith('will ') ||
                       lower.startsWith('would ') || lower.startsWith('should ') || lower.startsWith('have ')) {
                type = 'yes_no_question';
                suggestedPitch = 'rising';
            } else if (lower.startsWith('if ') || lower.startsWith('although ') || lower.startsWith('when ') ||
                       lower.startsWith('because ') || lower.startsWith('while ') || lower.startsWith('since ')) {
                type = 'subordinate_clause';
                suggestedPitch = 'rising-then-falling';
            } else if (lower.includes('first') || lower.includes('second') || lower.includes('finally') ||
                       lower.includes('for example') || lower.startsWith('however') || lower.startsWith('moreover')) {
                type = 'discourse_marker';
                suggestedPitch = 'falling-rising';
            }
            
            patterns.push({
                sentence: trimmed.length > 60 ? trimmed.substring(0, 57) + '...' : trimmed,
                type,
                suggested_pitch: suggestedPitch,
                tip: this._getIntonationTip(type)
            });
        }
        
        return {
            patterns: patterns.slice(0, 5),
            summary: this._intonationSummary(patterns)
        };
    },

    _getIntonationTip(type) {
        const tips = {
            'statement': 'Voice should fall at the end ↘ (shows completion)',
            'wh_question': 'Voice falls at the end ↘ (open questions descend)',
            'yes_no_question': 'Voice rises at the end ↗ (shows it\'s a question)',
            'subordinate_clause': 'Rise on the clause, fall on the main point ⤻',
            'discourse_marker': 'Slight fall-rise to signal you\'re continuing ⤻'
        };
        return tips[type] || 'Use natural variation - not monotone';
    },

    _intonationSummary(patterns) {
        const types = patterns.map(p => p.type);
        const hasQuestion = types.includes('yes_no_question') || types.includes('wh_question');
        const hasStatement = types.includes('statement');
        const hasMarkers = types.includes('discourse_marker');
        
        if (!hasQuestion && !hasStatement) return 'Try forming complete sentences with clear intonation.';
        if (patterns.length <= 1) return 'Your response is short. Longer answers allow more intonation variety.';
        
        const tips = [];
        if (hasStatement) tips.push('Let your voice fall at the end of statements.');
        if (types.includes('yes_no_question')) tips.push('Raise your pitch at the end of yes/no questions.');
        if (hasMarkers) tips.push('Use slight pitch changes on discourse markers to sound more natural.');
        
        return tips.join(' ');
    },

    // ========== Full Scoring ==========
    scoreFull(text, part = "part1", audioAnalysis = null) {
        const fc = this.analyzeFluency(text, part);
        const lr = this.analyzeLexical(text);
        let gra = this.analyzeGrammar(text);
        const pro = this.analyzePronunciation(text, audioAnalysis);

        // Adjust GRA with grammar error detection
        const errors = this.basicGrammarCheck(text);
        if (errors.length > 0) {
            const wc = this.countWords(text);
            const errRate = errors.length / Math.max(1, wc / 100);
            if (errRate > 10) gra.band = Math.max(1, gra.band - 2);
            else if (errRate > 5) gra.band = Math.max(1, gra.band - 1.5);
            else if (errRate > 3) gra.band = Math.max(1, gra.band - 1);
            else if (errRate > 1) gra.band = Math.max(1, gra.band - 0.5);
            gra.grammar_errors_found = errors.length;
            gra.errors_detail = errors.slice(0, 5);
        }

        const overall = (fc.band + lr.band + gra.band + pro.band) / 4;
        const overallBand = this.band(overall);
        const feedback = this.generateFeedback(fc, lr, gra, pro, overallBand, text, errors);

        return {
            overall_band: overallBand,
            criteria: {
                fluency_coherence: fc,
                lexical_resource: lr,
                grammatical_range_accuracy: gra,
                pronunciation: pro
            },
            feedback,
            word_count: this.countWords(text),
            estimated_duration_seconds: this.estimateTime(text),
            grammar_errors: errors,
            timestamp: new Date().toISOString()
        };
    },

    // ========== Grammar Error Detection ==========
    basicGrammarCheck(text) {
        const errors = [];
        const patterns = [
            { re: /\b(a)\s+[aeiou]/gi, msg: "Use 'an' before vowel sounds (a -> an)", rule: "ARTICLE_A_AN", fix: (m) => m.replace(/^a /i, "an ") },
            { re: /\bI is\b/gi, msg: "Use 'I am', not 'I is'", rule: "I_AM", fix: () => "I am" },
            { re: /\bhe do\b/gi, msg: "Use 'he does' (3rd person singular)", rule: "3RD_PERSON", fix: () => "he does" },
            { re: /\bshe do\b/gi, msg: "Use 'she does' (3rd person singular)", rule: "3RD_PERSON", fix: () => "she does" },
            { re: /\bit do\b/gi, msg: "Use 'it does' (3rd person singular)", rule: "3RD_PERSON", fix: () => "it does" },
            { re: /\bmore better\b/gi, msg: "Use 'better' not 'more better' (double comparative)", rule: "DOUBLE_COMP", fix: () => "better" },
            { re: /\bmore bigger\b/gi, msg: "Use 'bigger' not 'more bigger'", rule: "DOUBLE_COMP", fix: () => "bigger" },
            { re: /\bcan able to\b/gi, msg: "Use 'can' or 'able to', not both", rule: "DOUBLE_MODAL", fix: () => "can" },
            { re: /\bpeople is\b/gi, msg: "Use 'people are' (plural)", rule: "SUBJ_VERB", fix: () => "people are" },
            { re: /\bthere is many\b/gi, msg: "Use 'there are many' (plural noun)", rule: "THERE_ARE", fix: () => "there are many" },
            { re: /\bthere is several\b/gi, msg: "Use 'there are several'", rule: "THERE_ARE", fix: () => "there are several" },
            { re: /\bevery\w+ are\b/gi, msg: "Use singular verb after 'every' (e.g., everyone IS)", rule: "EVERY_SINGULAR" },
            { re: /\bin the other hand\b/gi, msg: "Use 'on the other hand' not 'in the other hand'", rule: "PREP", fix: () => "on the other hand" },
            { re: /\bdiscuss about\b/gi, msg: "Use 'discuss' without 'about' (discuss something)", rule: "DISCUSS_ABOUT" },
        ];

        for (const p of patterns) {
            const match = text.match(p.re);
            if (match) {
                for (const m of match) {
                    errors.push({
                        message: p.msg,
                        context: m,
                        rule_id: p.rule,
                        replacements: p.fix ? [typeof p.fix === 'function' ? p.fix(m) : m] : []
                    });
                }
            }
        }
        return errors;
    },

    // ========== Enhanced Feedback with Descriptor Evidence ==========
    generateFeedback(fc, lr, gra, pro, overall, text, errors) {
        const feedback = [];
        const wordCount = this.countWords(text);

        // Overall band level assessment
        if (overall >= 8.0) {
            feedback.push({ type: "overall", level: "excellent", 
                message: "Excellent performance! You demonstrate very strong English speaking ability." });
        } else if (overall >= 7.0) {
            feedback.push({ type: "overall", level: "good", 
                message: "Good performance at Band 7 level. With continued practice, you can reach Band 8+." });
        } else if (overall >= 6.0) {
            feedback.push({ type: "overall", level: "good", 
                message: "Competent performance. You are a Band 6 speaker — capable of effective communication with some limitations." });
        } else if (overall >= 5.0) {
            feedback.push({ type: "overall", level: "moderate", 
                message: "Modest but developing. At Band 5, you can keep going but need to reduce hesitation and expand your language." });
        } else if (overall >= 4.0) {
            feedback.push({ type: "overall", level: "needs_work", 
                message: "Limited but with potential. Focus on building basic fluency and vocabulary to reach Band 5." });
        } else {
            feedback.push({ type: "overall", level: "needs_work", 
                message: "Keep practicing! Start with simple sentences and gradually build complexity." });
        }

        // === FC Evidence-based feedback ===
        const fcEvidence = fc.evidence;
        if (fcEvidence) {
            feedback.push({
                type: "descriptor_evidence",
                criterion: "Fluency & Coherence — Descriptor Match",
                message: fcEvidence.summary,
                level: "descriptor",
                evidence: {
                    matched: fcEvidence.matched,
                    need_to_improve: fcEvidence.need_to_improve,
                    justification: fcEvidence.justification,
                    metrics: fcEvidence.metric_evidence
                }
            });
        }
        
        if (fc.band < 6) {
            feedback.push({ type: "fluency", criterion: "Fluency & Coherence", 
                message: "Try to use more discourse markers like 'firstly', 'moreover', 'on the other hand', 'in conclusion' to connect your ideas smoothly.",
                examples: ["Firstly... Moreover...", "On one hand... On the other hand...", "As a result... Consequently..."] });
        }
        if (!fc.structure.has_introduction) {
            feedback.push({ type: "fluency", criterion: "Fluency & Coherence", 
                message: "Start your answer with a brief introduction. For example: 'Well, I think...' or 'Actually, in my opinion...'" });
        }
        if (!fc.structure.has_conclusion && wordCount > 30) {
            feedback.push({ type: "fluency", criterion: "Fluency & Coherence", 
                message: "End your response with a concluding sentence like 'So overall, I would say...' or 'To sum up...'" });
        }

        // === LR Evidence-based feedback ===
        const lrEvidence = lr.evidence;
        if (lrEvidence) {
            feedback.push({
                type: "descriptor_evidence",
                criterion: "Lexical Resource — Descriptor Match",
                message: lrEvidence.summary,
                level: "descriptor",
                evidence: {
                    matched: lrEvidence.matched,
                    need_to_improve: lrEvidence.need_to_improve,
                    justification: lrEvidence.justification,
                    metrics: lrEvidence.metric_evidence
                }
            });
        }
        
        if (lr.band < 6) {
            feedback.push({ type: "lexical", criterion: "Lexical Resource", 
                message: "Try to use more varied vocabulary. Instead of 'good', consider 'excellent', 'remarkable', 'outstanding'.",
                examples: ["good -> excellent/remarkable/outstanding", "bad -> detrimental/unfavorable/negative", "important -> crucial/significant/fundamental"] });
        }
        if (lr.unique_ratio < 0.5 && lr.total_words > 10) {
            feedback.push({ type: "lexical", criterion: "Lexical Resource", 
                message: "Your vocabulary range could be broader. Avoid repeating the same words; use synonyms to show lexical variety." });
        }
        if (lr.advanced_vocabulary_found && lr.advanced_vocabulary_found.length > 0) {
            feedback.push({ type: "lexical", criterion: "Lexical Resource", level: "positive", 
                message: "Great use of advanced vocabulary: " + lr.advanced_vocabulary_found.slice(0, 5).join(", ") + ". Keep expanding!" });
        }

        // === GRA Evidence-based feedback ===
        const graEvidence = gra.evidence;
        if (graEvidence) {
            feedback.push({
                type: "descriptor_evidence",
                criterion: "Grammar — Descriptor Match",
                message: graEvidence.summary,
                level: "descriptor",
                evidence: {
                    matched: graEvidence.matched,
                    need_to_improve: graEvidence.need_to_improve,
                    justification: graEvidence.justification,
                    metrics: graEvidence.metric_evidence
                }
            });
        }
        
        if (gra.band < 6) {
            feedback.push({ type: "grammar", criterion: "Grammatical Range & Accuracy", 
                message: "Practice using more complex sentence structures. Mix simple, compound, and complex sentences for better flow.",
                examples: ["Although [reason], I believe [opinion].", "Not only [point A], but also [point B].", "While some people think..., others argue..."] });
        }
        if ((gra.tense_variety || 0) < 2) {
            feedback.push({ type: "grammar", criterion: "Grammatical Range & Accuracy", 
                message: "Try to use a variety of tenses (past, present, future) to demonstrate grammatical range." });
        }

        // === P Evidence-based feedback ===
        const proEvidence = pro.evidence;
        if (proEvidence) {
            feedback.push({
                type: "descriptor_evidence",
                criterion: "Pronunciation — Descriptor Match",
                message: proEvidence.summary,
                level: "descriptor",
                evidence: {
                    matched: proEvidence.matched,
                    need_to_improve: proEvidence.need_to_improve,
                    justification: proEvidence.justification,
                    metrics: proEvidence.metric_evidence
                }
            });
        }
        
        if (pro.band < 6) {
            feedback.push({ 
                type: "pronunciation", criterion: "Pronunciation", 
                message: "Your pronunciation needs focused practice. See the detailed phoneme guide below for specific sounds to work on." });
        }
        
        // Phoneme feedback
        if (pro.detailed_feedback && pro.detailed_feedback.length > 0) {
            for (const pf of pro.detailed_feedback.slice(0, 4)) {
                feedback.push({
                    type: "phoneme_correction",
                    criterion: "Pronunciation - " + pf.phoneme,
                    severity: pf.severity,
                    message: `[${pf.phoneme}] ${pf.description}: "${pf.words.slice(0, 4).join('", "')}" - ${pf.common_error}`,
                    correction: pf.correction,
                    practice: pf.practice_phrase,
                    articulation: pf.articulation
                });
            }
        }

        // Audio analysis feedback
        if (pro.audio_analysis && !pro.audio_analysis.error) {
            const aa = pro.audio_analysis;
            const assess = aa.overall_assessment || {};
            
            if (aa.speech_rate && !aa.speech_rate.is_ielts_appropriate) {
                feedback.push({
                    type: "audio_speech_rate",
                    criterion: "Pronunciation - Speech Rate",
                    message: `Speech rate ~${aa.speech_rate.words_per_minute} wpm (IELTS ideal: 120-150). ${aa.speech_rate.level === 'too_fast' ? 'Slow down for clarity.' : 'Speak more fluently.'}`,
                    severity: "important"
                });
            }
            
            if (aa.pauses && aa.pauses.is_hesitant) {
                feedback.push({
                    type: "audio_hesitation",
                    criterion: "Pronunciation - Fluency",
                    message: `Detected ${aa.pauses.long_hesitations} long pauses and ${aa.pauses.hesitations} hesitation pauses.`,
                    severity: "important"
                });
            }
            
            if (aa.pitch && aa.pitch.intonation === 'monotone') {
                feedback.push({
                    type: "audio_intonation",
                    criterion: "Pronunciation - Intonation",
                    message: "Your voice sounds monotone. Vary your pitch — rise for questions, fall for statements.",
                    severity: "important"
                });
            }
            
            if (assess.strengths && assess.strengths.length > 0) {
                feedback.push({
                    type: "audio_strength", criterion: "Pronunciation", level: "positive",
                    message: "Audio strengths: " + assess.strengths.join("; "),
                    severity: "minor"
                });
            }
            
            if (pro.detailed_feedback && pro.detailed_feedback.length > 4) {
                for (const pf of pro.detailed_feedback.slice(4)) {
                    feedback.push({
                        type: "phoneme_correction",
                        criterion: "Pronunciation - " + pf.phoneme,
                        severity: pf.severity,
                        message: `[${pf.phoneme}] ${pf.description}: "${pf.words.slice(0, 3).join('", "')}" - ${pf.common_error}`,
                        correction: pf.correction,
                        practice: pf.practice_phrase,
                        articulation: pf.articulation
                    });
                }
            }
        }
        
        // Intonation & Stress feedback
        if (pro.intonation_guide && pro.intonation_guide.summary) {
            feedback.push({
                type: "intonation_guide", criterion: "Pronunciation - Intonation",
                message: pro.intonation_guide.summary, severity: "minor"
            });
        }
        
        if (pro.stress_patterns && pro.stress_patterns.stress_notable.length > 0) {
            const wordExamples = pro.stress_patterns.stress_notable.slice(0, 3)
                .map(w => `"${w.word}" → ${w.example}`).join(', ');
            feedback.push({
                type: "word_stress", criterion: "Pronunciation - Word Stress",
                message: `Word stress matters: ${wordExamples}. ${pro.stress_patterns.tip}`,
                severity: "minor"
            });
        }

        return feedback;
    }
};

// ============================================================
// User Memory (localStorage)
// ============================================================
const UserMemory = {
    storageKey: "ielts_speaking_memory",

    init() {
        if (!localStorage.getItem(this.storageKey)) {
            this.save({
                name: "",
                target_band: 7.0,
                native_language: "Chinese",
                weak_areas: [],
                strong_areas: [],
                practice_history: [],
                common_mistakes: [],
                created_at: new Date().toISOString()
            });
        }
    },

    load() {
        try { return JSON.parse(localStorage.getItem(this.storageKey)) || this.init(); }
        catch (e) { return this.init(); }
    },

    save(data) {
        localStorage.setItem(this.storageKey, JSON.stringify(data));
    },

    recordPractice(practiceData) {
        const p = this.load();
        p.practice_history.push({
            timestamp: new Date().toISOString(),
            topic: practiceData.topic || "",
            question: practiceData.question || "",
            question_type: practiceData.question_type || "part1",
            overall_band: practiceData.overall_band || 0,
            scores: practiceData.scores || {},
            word_count: practiceData.word_count || 0,
            grammar_errors_count: practiceData.grammar_errors ? practiceData.grammar_errors.length : 0
        });
        if (p.practice_history.length > 100) p.practice_history = p.practice_history.slice(-100);

        const scores = practiceData.scores || {};
        for (const [area, score] of Object.entries(scores)) {
            if (score < 5.5 && !p.weak_areas.includes(area)) p.weak_areas.push(area);
            if (score >= 7.0 && !p.strong_areas.includes(area)) p.strong_areas.push(area);
        }

        if (practiceData.grammar_errors) {
            for (const err of practiceData.grammar_errors.slice(0, 5)) {
                const existing = p.common_mistakes.find(m => m.rule_id === err.rule_id);
                if (existing) existing.count = (existing.count || 0) + 1;
                else p.common_mistakes.push({ rule_id: err.rule_id, message: err.message, count: 1 });
            }
        }
        this.save(p);
        return p;
    },

    getSuggestions() {
        const p = this.load();
        const suggestions = [];

        const practicedTopics = new Set(p.practice_history.map(s => s.topic).filter(Boolean));
        const allTopics = IELTS_TOPICS.part1.map(t => t.topic);
        const unpracticed = allTopics.filter(t => !practicedTopics.has(t));
        if (unpracticed.length > 0) {
            suggestions.push({ type: "new_topic", message: "Try practicing these new topics: " + unpracticed.slice(0, 3).join(", ") });
        }

        if (p.weak_areas.length > 0) {
            suggestions.push({ type: "improvement", message: "Focus on improving: " + p.weak_areas.slice(0, 3).join(", ") });
        }

        if (p.common_mistakes.length > 0) {
            const top = [...p.common_mistakes].sort((a,b) => (b.count||0)-(a.count||0)).slice(0, 3);
            suggestions.push({ type: "common_error", message: "Watch out for these common errors: " + top.map(m => m.message).join("; ") });
        }

        const recent = p.practice_history.slice(-5);
        if (recent.length >= 3) {
            const recentAvg = recent.reduce((a,s) => a + (s.overall_band || 0), 0) / recent.length;
            const earlier = p.practice_history.slice(0, -5);
            if (earlier.length >= 3) {
                const earlierAvg = earlier.reduce((a,s) => a + (s.overall_band || 0), 0) / earlier.length;
                if (recentAvg > earlierAvg + 0.3) {
                    suggestions.push({ type: "progress", message: `Great progress! Recent average (${recentAvg.toFixed(1)}) is higher than before (${earlierAvg.toFixed(1)}).` });
                }
            }
            if (p.target_band) {
                const gap = p.target_band - recentAvg;
                if (gap > 0.5) suggestions.push({ type: "target", message: `You're ${gap.toFixed(1)} bands away from your target of ${p.target_band}. Keep practicing!` });
                else if (gap <= 0) suggestions.push({ type: "target", message: `Congratulations! You've reached your target band of ${p.target_band}!` });
            }
        }

        return suggestions;
    },

    updateProfile(fields) {
        const p = this.load();
        Object.assign(p, fields);
        this.save(p);
        return p;
    },

    getHistory(limit = 20) {
        const p = this.load();
        return [...p.practice_history].reverse().slice(0, limit);
    },

    getStats() {
        const p = this.load();
        const history = p.practice_history;
        if (history.length === 0) return { total_sessions: 0, average_band: 0, best_band: 0 };
        const bands = history.map(s => s.overall_band || 0);
        return {
            total_sessions: history.length,
            average_band: Math.round(bands.reduce((a,b)=>a+b,0) / bands.length * 10) / 10,
            best_band: Math.max(...bands)
        };
    }
};

// ============================================================
// AI Scorer - Optional AI-powered scoring via API
// Falls back to local scoring if no API is configured
// ============================================================
const AIScorer = {
    getSettings() {
        return {
            provider: localStorage.getItem('ai_provider') || 'openai',
            apiKey: localStorage.getItem('ai_api_key') || '',
            model: localStorage.getItem('ai_model') || '',
            endpoint: localStorage.getItem('ai_endpoint') || ''
        };
    },

    isConfigured() {
        const s = this.getSettings();
        return !!s.apiKey;
    },

    getDefaultModel(provider) {
        const models = {
            'openai': 'gpt-4o-mini',
            'anthropic': 'claude-3-haiku-20240307',
            'deepseek': 'deepseek-chat',
            'custom': ''
        };
        return models[provider] || 'gpt-4o-mini';
    },

    getEndpoint(provider, customEndpoint) {
        const endpoints = {
            'openai': 'https://api.openai.com/v1/chat/completions',
            'anthropic': 'https://api.anthropic.com/v1/messages',
            'deepseek': 'https://api.deepseek.com/v1/chat/completions',
            'custom': customEndpoint || ''
        };
        return endpoints[provider] || endpoints['openai'];
    },

    async testConnection() {
        const s = this.getSettings();
        if (!s.apiKey) return { success: false, error: 'No API key configured' };

        try {
            const model = s.model || this.getDefaultModel(s.provider);
            const endpoint = this.getEndpoint(s.provider, s.endpoint);

            const response = await fetch(endpoint, {
                method: 'POST',
                headers: this._getHeaders(s.provider, s.apiKey),
                body: JSON.stringify({
                    model: model,
                    messages: [{ role: 'user', content: 'Say "OK" if you can hear me.' }],
                    max_tokens: 10
                })
            });

            if (response.ok) {
                return { success: true };
            } else {
                const err = await response.text();
                return { success: false, error: `HTTP ${response.status}: ${err.slice(0, 100)}` };
            }
        } catch (err) {
            return { success: false, error: err.message };
        }
    },

    _getHeaders(provider, apiKey) {
        const headers = { 'Content-Type': 'application/json' };
        if (provider === 'anthropic') {
            headers['x-api-key'] = apiKey;
            headers['anthropic-version'] = '2023-06-01';
        } else {
            headers['Authorization'] = `Bearer ${apiKey}`;
        }
        return headers;
    },

    async scoreWithAI(text, questionType, question) {
        if (!this.isConfigured()) return null;

        const s = this.getSettings();
        const model = s.model || this.getDefaultModel(s.provider);
        const endpoint = this.getEndpoint(s.provider, s.endpoint);

        const systemPrompt = `You are an expert IELTS Speaking examiner. Score the following ${questionType} response using official IELTS Speaking Band Descriptors.

Score each criterion (1-9, can use half bands):
1. Fluency & Coherence: rate of speech, hesitation, repetition, logical sequencing, discourse markers
2. Lexical Resource: vocabulary range, precision, idiomatic language, paraphrasing ability
3. Grammatical Range & Accuracy: sentence variety, error frequency, complex structures
4. Pronunciation: based on the text (assume average pronunciation for non-native speaker)

Return ONLY valid JSON with this exact structure:
{
  "fluency_coherence": <number>,
  "lexical_resource": <number>,
  "grammatical_range_accuracy": <number>,
  "pronunciation": <number>,
  "overall_band": <number>,
  "grammar_errors": [{"original": "...", "correction": "...", "type": "..."}],
  "feedback": ["...", "..."],
  "vocabulary_suggestions": ["...", "..."]
}`;

        const userPrompt = `Question (${questionType}): ${question}

Student's response: "${text}"

Please provide a detailed IELTS band score assessment.`;

        try {
            const body = {
                model: model,
                messages: [
                    { role: 'system', content: systemPrompt },
                    { role: 'user', content: userPrompt }
                ],
                max_tokens: 800,
                temperature: 0.3
            };

            // Anthropic uses different format
            if (s.provider === 'anthropic') {
                const anthropicBody = {
                    model: model,
                    max_tokens: 800,
                    system: systemPrompt,
                    messages: [{ role: 'user', content: userPrompt }]
                };
                const response = await fetch(endpoint, {
                    method: 'POST',
                    headers: this._getHeaders(s.provider, s.apiKey),
                    body: JSON.stringify(anthropicBody)
                });

                if (!response.ok) throw new Error(`API error: ${response.status}`);
                const data = await response.json();
                const content = data.content?.[0]?.text || '';
                return this._parseAIResponse(content);
            }

            const response = await fetch(endpoint, {
                method: 'POST',
                headers: this._getHeaders(s.provider, s.apiKey),
                body: JSON.stringify(body)
            });

            if (!response.ok) throw new Error(`API error: ${response.status}`);
            const data = await response.json();
            const content = data.choices?.[0]?.message?.content || '';
            return this._parseAIResponse(content);
        } catch (err) {
            console.warn('AI scoring failed, using local scoring:', err);
            return null;
        }
    },

    _parseAIResponse(content) {
        try {
            // Try to extract JSON from response
            const jsonMatch = content.match(/\{[\s\S]*\}/);
            if (!jsonMatch) return null;

            const result = JSON.parse(jsonMatch[0]);

            // Validate structure
            if (typeof result.fluency_coherence !== 'number' ||
                typeof result.lexical_resource !== 'number' ||
                typeof result.grammatical_range_accuracy !== 'number' ||
                typeof result.pronunciation !== 'number') {
                return null;
            }

            // Ensure overall_band exists
            if (typeof result.overall_band !== 'number') {
                result.overall_band = Math.round(
                    (result.fluency_coherence + result.lexical_resource +
                     result.grammatical_range_accuracy + result.pronunciation) / 4 * 2
                ) / 2;
            }

            // Ensure arrays exist
            if (!Array.isArray(result.grammar_errors)) result.grammar_errors = [];
            if (!Array.isArray(result.feedback)) result.feedback = [];
            if (!Array.isArray(result.vocabulary_suggestions)) result.vocabulary_suggestions = [];

            return result;
        } catch (err) {
            console.warn('Failed to parse AI response:', err);
            return null;
        }
    }
};
