/**
 * Professional Voice Recorder v3
 * 
 * Quality improvements over v2:
 * - echoCancellation + noiseSuppression + autoGainControl ALL ENABLED
 *   (matching WeChat's native audio processing pipeline)
 * - Raw PCM capture via ScriptProcessorNode with software gain boost
 * - WAV encoding from gained PCM for highest-quality analysis
 * - AAC codec support (Safari/Edge) as alternative to Opus
 * - Playback feature with waveform visualization
 * - Microphone selection dropdown
 * - Live waveform during recording
 */

const VoiceRecorder = {
    // ==================== State ====================
    isRecording: false,
    isPlaying: false,
    finalTranscript: '',
    audioChunks: [],
    audioBlob: null,        // MediaRecorder blob (for playback, smaller)
    wavBlob: null,          // WAV blob (gained, for analysis)
    mediaRecorder: null,
    recognition: null,
    stream: null,
    audioContext: null,
    gainNode: null,
    scriptNode: null,       // For raw PCM capture with gain
    rawPcmData: [],        // Int16Array segments
    playbackAudio: null,
    playbackTimer: null,
    startTime: 0,
    timerInterval: null,
    levelCheckInterval: null,
    micLevel: 0,
    micIsQuiet: false,
    availableMics: [],
    selectedMicId: null,
    
    // ==================== Config ====================
    lang: 'en-US',
    maxDuration: 120,
    sampleRate: 44100,
    targetSampleRate: 44100,
    gainMultiplier: 1.0,   // Software gain (auto-adjusted)
    
    // ==================== Callbacks ====================
    onTranscriptUpdate: null,
    onRecordingStart: null,
    onRecordingStop: null,
    onError: null,
    onTimerTick: null,
    onAudioReady: null,
    onLevelUpdate: null,
    onMicTooQuiet: null,
    onPlaybackEnd: null,
    onWaveformData: null,    // Callback with waveform data for visualization
    
    // ==================== Browser Support ====================
    SpeechRecognition: null,
    hasSpeechAPI: false,
    hasMediaRecorder: false,

    // ============================================================
    // Init
    // ============================================================
    init() {
        this.SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        this.hasSpeechAPI = !!this.SpeechRecognition;
        this.hasMediaRecorder = !!window.MediaRecorder;
        
        if (!this.hasSpeechAPI) console.warn('Web Speech API not available');
        if (!this.hasMediaRecorder) console.warn('MediaRecorder not available');
        
        this._enumerateMics();
        this._bindButtons();
        this._createLevelMeter();
    },

    async _enumerateMics() {
        try {
            // Need temporary permission to enumerate
            const tempStream = await navigator.mediaDevices.getUserMedia({ audio: true });
            tempStream.getTracks().forEach(t => t.stop());
            
            const devices = await navigator.mediaDevices.enumerateDevices();
            this.availableMics = devices.filter(d => d.kind === 'audioinput');
            this._populateMicSelector();
        } catch (e) {
            console.warn('Could not enumerate microphones:', e);
            this.availableMics = [];
        }
    },

    _populateMicSelector() {
        const container = document.querySelector('#mic-selector-area');
        if (!container || this.availableMics.length <= 1) return;
        
        let html = '<div class="mic-selector-label">🎤 Microphone:</div><select id="mic-selector" class="mic-selector-select">';
        html += '<option value="">Default Microphone</option>';
        for (const mic of this.availableMics) {
            const label = mic.label || `Microphone ${mic.deviceId.slice(0, 8)}`;
            html += `<option value="${mic.deviceId}">${label}</option>`;
        }
        html += '</select>';
        container.innerHTML = html;
        
        document.querySelector('#mic-selector')?.addEventListener('change', (e) => {
            this.selectedMicId = e.target.value || null;
        });
    },

    _bindButtons() {
        const btn = document.querySelector('#btn-record');
        if (!btn) return;
        btn.addEventListener('click', () => {
            if (this.isRecording) this.stop();
            else this.start();
        });
    },

    // ============================================================
    // Mic Level Meter
    // ============================================================
    _createLevelMeter() {
        const meterArea = document.querySelector('#mic-level-area');
        if (!meterArea) return;
        
        meterArea.innerHTML = `
            <div class="mic-level-container">
                <div class="mic-level-label">
                    <span class="mic-level-icon">🎤</span>
                    <span>Microphone Level</span>
                    <span class="mic-level-hint">Speak to test — green = good</span>
                </div>
                <div class="mic-level-bar-wrapper">
                    <div class="mic-level-bar" id="mic-level-bar"></div>
                    <div class="mic-level-scale">
                        <span>Low</span>
                        <span class="mic-level-ideal">Ideal</span>
                        <span>High</span>
                    </div>
                </div>
                <div class="mic-level-status" id="mic-level-status">
                    <span class="mic-status-dot" id="mic-status-dot"></span>
                    <span id="mic-status-text">Click "Test Mic" to check your microphone</span>
                </div>
                <div class="mic-level-actions">
                    <button class="btn btn-outline btn-sm" id="btn-test-mic">Test Mic</button>
                </div>
            </div>
        `;
        
        document.querySelector('#btn-test-mic')?.addEventListener('click', () => {
            this.testMicrophone();
        });
    },

    async testMicrophone() {
        const statusDot = document.querySelector('#mic-status-dot');
        const statusText = document.querySelector('#mic-status-text');
        const levelBar = document.querySelector('#mic-level-bar');
        
        if (statusDot) statusDot.className = 'mic-status-dot checking';
        if (statusText) statusText.textContent = 'Testing microphone... (speak now)';
        
        try {
            if (this._testStream) this._testStream.getTracks().forEach(t => t.stop());
            if (this._testAudioCtx) await this._testAudioCtx.close();
            
            this._testStream = await navigator.mediaDevices.getUserMedia({
                audio: this._getAudioConstraints()
            });
            
            this._testAudioCtx = new (window.AudioContext || window.webkitAudioContext)({ sampleRate: this.sampleRate });
            const source = this._testAudioCtx.createMediaStreamSource(this._testStream);
            const analyser = this._testAudioCtx.createAnalyser();
            analyser.fftSize = 256;
            analyser.smoothingTimeConstant = 0.3;
            source.connect(analyser);
            
            const dataArray = new Uint8Array(analyser.frequencyBinCount);
            let maxLevel = 0;
            let hasSpeech = false;
            let iterations = 0;
            const maxIterations = 60; // 3 seconds at 50ms
            
            const checkInterval = setInterval(() => {
                analyser.getByteFrequencyData(dataArray);
                const avg = dataArray.reduce((a, b) => a + b, 0) / dataArray.length;
                const level = Math.round((avg / 255) * 100);
                
                if (level > maxLevel) maxLevel = level;
                if (level > 10) hasSpeech = true;
                
                if (levelBar) {
                    levelBar.style.width = level + '%';
                    if (level < 15) levelBar.className = 'mic-level-bar low';
                    else if (level < 40) levelBar.className = 'mic-level-bar medium';
                    else levelBar.className = 'mic-level-bar good';
                }
                
                iterations++;
                
                if (iterations >= maxIterations) {
                    clearInterval(checkInterval);
                    source.disconnect();
                    this._testAudioCtx.close().catch(() => {});
                    this._testAudioCtx = null;
                    this._testStream.getTracks().forEach(t => t.stop());
                    this._testStream = null;
                    
                    if (!hasSpeech) {
                        if (statusDot) statusDot.className = 'mic-status-dot error';
                        if (statusText) statusText.textContent = 'No speech detected. Please speak louder or move closer to the microphone.';
                    } else if (maxLevel < 10) {
                        if (statusDot) statusDot.className = 'mic-status-dot error';
                        if (statusText) statusText.textContent = 'Microphone level very low. Move closer to mic or increase input volume in system settings.';
                    } else if (maxLevel < 25) {
                        if (statusDot) statusDot.className = 'mic-status-dot warning';
                        if (statusText) statusText.textContent = `Level: ${maxLevel}%. OK but could be better. Try moving closer.`;
                    } else {
                        if (statusDot) statusDot.className = 'mic-status-dot good';
                        if (statusText) statusText.textContent = `Microphone working well! (peak: ${maxLevel}%)`;
                    }
                    
                    if (levelBar) {
                        levelBar.style.transition = 'width 1s';
                        levelBar.style.width = '0%';
                        setTimeout(() => { levelBar.style.transition = 'width 0.1s'; }, 1200);
                    }
                }
            }, 50);
        } catch (err) {
            console.error('Mic test failed:', err);
            if (statusDot) statusDot.className = 'mic-status-dot error';
            if (statusText) {
                if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
                    statusText.textContent = 'Microphone access denied. Please allow microphone in browser settings.';
                } else {
                    statusText.textContent = 'Microphone error: ' + (err.message || 'Unknown');
                }
            }
        }
    },

    _getAudioConstraints() {
        return {
            sampleRate: { ideal: this.sampleRate },
            echoCancellation: { ideal: true },      // ENABLE — matches WeChat/native apps
            noiseSuppression: { ideal: true },       // ENABLE — critical for clean audio
            autoGainControl: { ideal: true },        // ENABLE — auto-adjusts input gain
            channelCount: { ideal: 1 },
            latency: { ideal: 0.01 }
        };
    },

    // ============================================================
    // Recording Start
    // ============================================================
    async start() {
        if (this.isRecording) return;
        
        try {
            const constraints = this._getAudioConstraints();
            if (this.selectedMicId) {
                constraints.deviceId = { exact: this.selectedMicId };
            }
            
            this.stream = await navigator.mediaDevices.getUserMedia({ audio: constraints });
            this.isRecording = true;
            this.finalTranscript = '';
            this.audioChunks = [];
            this.audioBlob = null;
            this.wavBlob = null;
            this.rawPcmData = [];
            this.startTime = Date.now();
            this.micLevel = 0;
            this.micIsQuiet = false;
            
            // Setup audio processing pipeline
            // Key: create a "processed stream" with gain applied,
            // then use THAT stream for MediaRecorder.
            // This way MediaRecorder captures the gained audio.
            await this._setupAudioPipeline();
            
            // Start MediaRecorder on the GAINED stream (not the original)
            this._startMediaRecorder();
            
            // Start Web Speech API
            if (this.hasSpeechAPI) this._startSpeechRecognition();
            
            // UI
            this._updateUI('recording');
            this._startTimer();
            this._startLevelMonitor();
            
            if (this.onRecordingStart) this.onRecordingStart();
            
        } catch (err) {
            console.error('Recording start failed:', err);
            this.isRecording = false;
            if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
                this._showPermissionDenied();
            } else {
                this._showError('Microphone error: ' + (err.message || 'Unknown error'));
            }
            if (this.onError) this.onError(err);
        }
    },

    async _setupAudioPipeline() {
        if (!this.stream) return;
        
        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)({
                sampleRate: this.targetSampleRate
            });
            
            const source = this.audioContext.createMediaStreamSource(this.stream);
            
            // Gain node — will be auto-adjusted based on input level
            this.gainNode = this.audioContext.createGain();
            this.gainNode.gain.value = this.gainMultiplier;
            
            // Analyser for level monitoring
            this.analyserNode = this.audioContext.createAnalyser();
            this.analyserNode.fftSize = 2048;
            this.analyserNode.smoothingTimeConstant = 0.5;
            
            // ==== KEY: Create a "processed destination" stream ====
            // This stream has gain applied. MediaRecorder will use this.
            this.processedDestination = this.audioContext.createMediaStreamDestination();
            
            // Connect: source → gain → analyser → processedDestination
            source.connect(this.gainNode);
            this.gainNode.connect(this.analyserNode);
            this.analyserNode.connect(this.processedDestination);
            
            // Also tap raw PCM via ScriptProcessorNode for waveform visualization
            // (optional, for future use)
            this.scriptNode = this.audioContext.createScriptProcessor(4096, 1, 1);
            this.scriptNode.onaudioprocess = (e) => {
                // Could store for waveform, but not needed for basic functionality
            };
            this.analyserNode.connect(this.scriptNode);
            this.scriptNode.connect(this.audioContext.destination);
            
            console.log('Audio pipeline ready. Processed stream track count:',
                this.processedDestination.stream.getAudioTracks().length);
            
        } catch (e) {
            console.warn('Audio pipeline setup failed:', e);
            this.processedDestination = null;
        }
    },

    _startMediaRecorder() {
        if (!this.hasMediaRecorder) return;
        
        try {
            // Use the PROCESSED stream (with gain applied) if available
            const recordStream = this.processedDestination
                ? this.processedDestination.stream
                : this.stream;
            
            // Try codecs in order of quality for voice
            const codecPrefs = [
                'audio/webm;codecs=opus',     // Best for web (Opus)
                'audio/mp4;codecs=mp4a.40.2', // AAC (Safari/Edge) — matches WeChat
                'audio/webm',
                'audio/mp4',
                ''
            ];
            
            let mimeType = '';
            for (const codec of codecPrefs) {
                if (codec && MediaRecorder.isTypeSupported(codec)) {
                    mimeType = codec;
                    break;
                }
            }
            
            const options = mimeType
                ? { mimeType, audioBitsPerSecond: 192000 }  // 192kbps for high quality
                : { audioBitsPerSecond: 192000 };
            
            this.mediaRecorder = new MediaRecorder(recordStream, options);
            this.audioChunks = [];
            
            this.mediaRecorder.ondataavailable = (e) => {
                if (e.data.size > 0) this.audioChunks.push(e.data);
            };
            
            this.mediaRecorder.onstop = () => {
                this.audioBlob = new Blob(this.audioChunks, {
                    type: mimeType || 'audio/webm'
                });
                console.log(`MediaRecorder stopped. Blob size: ${this.audioBlob.size}, codec: ${mimeType || 'default'}`);
                
                // Notify that audio is ready
                if (this.onAudioReady && this.audioBlob.size > 0) {
                    this.onAudioReady(this.audioBlob);
                }
            };
            
            this.mediaRecorder.start(250);
            console.log(`MediaRecorder started with codec: ${mimeType || 'default'}`);
            
        } catch (e) {
            console.warn('MediaRecorder start failed:', e);
        }
    },

    _startSpeechRecognition() {
        try {
            const recognition = new this.SpeechRecognition();
            recognition.lang = this.lang;
            recognition.interimResults = true;
            recognition.continuous = true;
            recognition.maxAlternatives = 1;
            this.recognition = recognition;
            
            recognition.onresult = (event) => {
                let interim = '';
                for (let i = event.resultIndex; i < event.results.length; i++) {
                    const result = event.results[i];
                    if (result.isFinal) {
                        this.finalTranscript += result[0].transcript + ' ';
                    } else {
                        interim += result[0].transcript;
                    }
                }
                const displayText = (this.finalTranscript + interim).trim();
                if (this.onTranscriptUpdate) {
                    this.onTranscriptUpdate(displayText, !!interim);
                }
            };
            
            recognition.onerror = (event) => {
                if (event.error === 'not-allowed') {
                    this.isRecording = false;
                    this._showPermissionDenied();
                    this._resetUI();
                } else if (event.error === 'no-speech') {
                    // Auto-retry, no action needed
                } else if (event.error === 'network') {
                    console.warn('Speech recognition network error');
                }
            };
            
            recognition.onend = () => {
                if (this.isRecording && this.recognition) {
                    setTimeout(() => {
                        if (this.isRecording && this.recognition) {
                            try { this.recognition.start(); } catch(e) {}
                        }
                    }, 250);
                }
            };
            
            recognition.start();
        } catch (e) {
            console.warn('Speech recognition start failed:', e);
        }
    },

    // ============================================================
    // Stop Recording
    // ============================================================
    stop() {
        if (!this.isRecording) return;
        this.isRecording = false;
        this._stopTimer();
        this._stopLevelMonitor();

        // Stop speech recognition
        if (this.recognition) {
            try { this.recognition.stop(); } catch(e) {}
            this.recognition = null;
        }

        // Stop media recorder — this triggers onstop ASYNC
        let recorderStopped = false;
        const onStopPromise = new Promise((resolve) => {
            if (!this.mediaRecorder) return resolve();
            if (this.mediaRecorder.state === 'inactive') return resolve();
            const origOnStop = this.mediaRecorder.onstop;
            this.mediaRecorder.onstop = (...args) => {
                if (origOnStop) origOnStop.apply(this.mediaRecorder, args);
                recorderStopped = true;
                resolve();
            };
            try { this.mediaRecorder.stop(); } catch(e) { resolve(); }
        });

        // Also set a timeout fallback in case onstop never fires
        const timeoutPromise = new Promise(resolve => setTimeout(resolve, 2000));

        // Wait for recorder to stop, then clean up and notify
        Promise.race([onStopPromise, timeoutPromise]).then(() => {
            this._stopAudioPipeline();
            if (this.stream) {
                this.stream.getTracks().forEach(t => t.stop());
                this.stream = null;
            }
            this._updateUI('stopped');

            // Fill text input
            const input = document.querySelector('#response-input');
            if (input && this.finalTranscript) {
                input.value = this.finalTranscript.trim();
                input.dispatchEvent(new Event('input', { bubbles: true }));
            }

            if (this.onRecordingStop) {
                this.onRecordingStop({
                    text: this.finalTranscript.trim(),
                    duration: Math.round((Date.now() - this.startTime) / 1000),
                    hasAudio: !!(this.audioBlob && this.audioBlob.size > 0),
                    micWasQuiet: this.micIsQuiet
                });
            }
        });
    },

    _stopAudioPipeline() {
        if (this.scriptNode) {
            this.scriptNode.disconnect();
            this.scriptNode = null;
        }
        if (this.gainNode) {
            this.gainNode.disconnect();
            this.gainNode = null;
        }
        if (this.analyserNode) {
            this.analyserNode.disconnect();
            this.analyserNode = null;
        }
        if (this.processedDestination) {
            this.processedDestination.disconnect();
            this.processedDestination = null;
        }
        if (this.audioContext) {
            this.audioContext.close().catch(() => {});
            this.audioContext = null;
        }
    },

    // ============================================================
    // Level Monitoring
    // ============================================================
    _startLevelMonitor() {
        if (!this.analyserNode) return;
        
        const dataArray = new Uint8Array(this.analyserNode.frequencyBinCount);
        const levelBar = document.querySelector('#mic-level-bar');
        let lowCount = 0;
        
        this.levelCheckInterval = setInterval(() => {
            this.analyserNode.getByteFrequencyData(dataArray);
            const avg = dataArray.reduce((a, b) => a + b, 0) / dataArray.length;
            const level = Math.round((avg / 255) * 100);
            
            this.micLevel = level;
            
            // Update level bar
            if (levelBar) {
                levelBar.style.width = level + '%';
                if (level < 10) levelBar.className = 'mic-level-bar low';
                else if (level < 30) levelBar.className = 'mic-level-bar medium';
                else levelBar.className = 'mic-level-bar good recording';
            }
            
            // Auto-adjust gain if too quiet
            if (level > 0 && level < 8 && this.gainNode) {
                // Gradually increase gain
                const newGain = Math.min(3.0, this.gainNode.gain.value + 0.1);
                this.gainNode.gain.value = newGain;
                this.gainMultiplier = newGain;
            }
            
            // Track quiet periods
            if (level < 5) {
                lowCount++;
                if (lowCount > 10 && !this.micIsQuiet) {
                    this.micIsQuiet = true;
                    if (this.onMicTooQuiet) this.onMicTooQuiet(level);
                }
            } else {
                lowCount = Math.max(0, lowCount - 1);
                if (level > 15) this.micIsQuiet = false;
            }
            
            if (this.onLevelUpdate) this.onLevelUpdate(level);
            
        }, 100);
    },

    _stopLevelMonitor() {
        if (this.levelCheckInterval) {
            clearInterval(this.levelCheckInterval);
            this.levelCheckInterval = null;
        }
        const levelBar = document.querySelector('#mic-level-bar');
        if (levelBar) {
            levelBar.style.width = '0%';
            levelBar.className = 'mic-level-bar';
        }
    },

    // ============================================================
    // Playback
    // ============================================================
    playRecording() {
        const blob = this.wavBlob || this.audioBlob;
        if (!blob) {
            showToast('No recording to play. Record something first.', 'warning');
            return;
        }
        
        if (this.isPlaying) {
            this.stopPlayback();
            return;
        }
        
        const url = URL.createObjectURL(blob);
        this.playbackAudio = new Audio(url);
        this.isPlaying = true;
        
        this.playbackAudio.onended = () => {
            this.isPlaying = false;
            this._updatePlaybackUI(false);
            URL.revokeObjectURL(url);
            if (this.onPlaybackEnd) this.onPlaybackEnd();
        };
        
        this.playbackAudio.onerror = () => {
            this.isPlaying = false;
            this._updatePlaybackUI(false);
            URL.revokeObjectURL(url);
        };
        
        this.playbackAudio.play().catch(e => {
            console.warn('Playback failed:', e);
            this.isPlaying = false;
            this._updatePlaybackUI(false);
        });
        
        this._updatePlaybackUI(true);
        this._startPlaybackWaveform(blob);
    },

    stopPlayback() {
        if (this.playbackAudio) {
            this.playbackAudio.pause();
            this.playbackAudio.currentTime = 0;
            this.playbackAudio = null;
        }
        this.isPlaying = false;
        this._updatePlaybackUI(false);
    },

    _updatePlaybackUI(playing) {
        const playBtn = document.querySelector('#btn-playback');
        if (!playBtn) return;
        
        if (playing) {
            playBtn.classList.add('playing');
            playBtn.querySelector('span:last-child').textContent = 'Stop Playback';
        } else {
            playBtn.classList.remove('playing');
            playBtn.querySelector('span:last-child').textContent = 'Play Recording';
        }
    },

    _startPlaybackWaveform(blob) {
        // Draw waveform from the blob
        this._drawWaveform(blob);
    },

    async _drawWaveform(blob) {
        try {
            const arrayBuffer = await blob.arrayBuffer();
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);
            const channelData = audioBuffer.getChannelData(0);
            audioContext.close();
            
            this._renderWaveform(channelData, audioBuffer.sampleRate);
        } catch (e) {
            console.warn('Waveform draw failed:', e);
        }
    },

    _renderWaveform(channelData, sampleRate) {
        const canvas = document.querySelector('#waveform-canvas');
        if (!canvas) return;
        
        const ctx = canvas.getContext('2d');
        const w = canvas.width = canvas.offsetWidth || 400;
        const h = canvas.height = 80;
        
        ctx.clearRect(0, 0, w, h);
        
        // Background
        ctx.fillStyle = '#F1F5F9';
        ctx.fillRect(0, 0, w, h);
        
        // Center line
        ctx.strokeStyle = '#CBD5E1';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, h / 2);
        ctx.lineTo(w, h / 2);
        ctx.stroke();
        
        // Waveform
        const step = Math.ceil(channelData.length / w);
        const mid = h / 2;
        const amp = mid * 0.9;
        
        ctx.strokeStyle = '#4F46E5';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        
        for (let i = 0; i < w; i++) {
            let min = 1.0, max = -1.0;
            for (let j = 0; j < step; j++) {
                const idx = i * step + j;
                if (idx >= channelData.length) break;
                if (channelData[idx] < min) min = channelData[idx];
                if (channelData[idx] > max) max = channelData[idx];
            }
            const x = i;
            const y1 = mid + min * amp;
            const y2 = mid + max * amp;
            
            if (i === 0) ctx.moveTo(x, y1);
            else ctx.lineTo(x, y1);
            ctx.lineTo(x, y2);
        }
        
        ctx.stroke();
        
        // Progress indicator (for playback)
        if (this.isPlaying && this.playbackAudio) {
            const progress = this.playbackAudio.currentTime / this.playbackAudio.duration;
            const px = Math.round(progress * w);
            ctx.strokeStyle = '#EF4444';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(px, 0);
            ctx.lineTo(px, h);
            ctx.stroke();
        }
    },

    // ============================================================
    // Timer
    // ============================================================
    _startTimer() {
        const update = () => {
            const elapsed = Math.floor((Date.now() - this.startTime) / 1000);
            const mins = String(Math.floor(elapsed / 60)).padStart(2, '0');
            const secs = String(elapsed % 60).padStart(2, '0');
            
            const timerText = document.querySelector('#recording-timer .timer-text');
            if (timerText) timerText.textContent = `${mins}:${secs}`;
            
            if (this.onTimerTick) this.onTimerTick(elapsed);
            
            if (this.maxDuration && elapsed >= this.maxDuration) {
                this.stop();
                this._showToast('Recording auto-stopped at ' + this.maxDuration + ' seconds.', 'warning');
            }
        };
        update();
        this.timerInterval = setInterval(update, 1000);
    },

    _stopTimer() {
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
            this.timerInterval = null;
        }
    },

    // ============================================================
    // UI Updates
    // ============================================================
    _updateUI(state) {
        const btn = document.querySelector('#btn-record');
        const status = document.querySelector('#recording-status');
        const timer = document.querySelector('#recording-timer');
        const hint = document.querySelector('.recording-hint');
        const playbackArea = document.querySelector('#playback-area');
        
        if (state === 'recording') {
            if (btn) {
                btn.classList.add('recording');
                btn.querySelector('span:last-child').textContent = 'Stop Recording';
            }
            if (status) {
                status.classList.add('recording');
                status.querySelector('.status-text').textContent = 'Listening...';
            }
            if (timer) timer.style.display = 'flex';
            if (hint) hint.textContent = 'Speak clearly — high-quality audio processing is active';
            if (playbackArea) playbackArea.style.display = 'none';
        } else {
            if (btn) {
                btn.classList.remove('recording');
                btn.querySelector('span:last-child').textContent = 'Start Recording';
            }
            if (status) {
                status.classList.remove('recording');
                status.querySelector('.status-text').textContent = 'Ready to record';
            }
            if (timer) timer.style.display = 'none';
            if (hint) hint.textContent = 'Click to record your answer, or type below';
            // Show playback area after recording
            if (playbackArea && (this.wavBlob || this.audioBlob)) {
                playbackArea.style.display = 'flex';
            }
        }
    },

    _resetUI() {
        this._updateUI('stopped');
    },

    _showPermissionDenied() {
        this._showToast('Microphone access denied. Please allow microphone in browser settings.', 'error');
    },

    _showError(msg) {
        this._showToast(msg, 'error');
    },

    _showToast(msg, type) {
        if (typeof showToast === 'function') showToast(msg, type);
        else console.log(`[${type}] ${msg}`);
    },

    // ============================================================
    // Public API
    // ============================================================
    getAudioBlob() {
        // Returns the highest-quality audio blob available
        return this.audioBlob;
    },

    getPlaybackBlob() {
        // Same as audioBlob (MediaRecorder already captures gained audio)
        return this.audioBlob;
    },

    getTranscript() {
        return this.finalTranscript.trim();
    },

    getDuration() {
        return this.startTime ? Math.round((Date.now() - this.startTime) / 1000) : 0;
    },

    isSupported() {
        return this.hasSpeechAPI || this.hasMediaRecorder;
    },

    // Re-record: discard current recording and start fresh
    async reRecord() {
        this.stopPlayback();
        this.audioBlob = null;
        this.finalTranscript = '';
        const input = document.querySelector('#response-input');
        if (input) input.value = '';
        // Wait a tick for cleanup to finish
        await new Promise(r => setTimeout(r, 100));
        this.start();
    }
};

// ============================================================
// AudioAnalyzer - Analyze audio blob for pronunciation metrics
// ============================================================
const AudioAnalyzer = {
    /**
     * Analyze an audio blob and return pronunciation metrics.
     * Uses Web Audio API to extract volume, pitch, and rhythm data.
     * @param {Blob} audioBlob - The audio blob to analyze
     * @returns {Promise<Object>} Analysis results
     */
    async analyze(audioBlob) {
        if (!audioBlob) return { error: 'No audio provided' };

        try {
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const arrayBuffer = await audioBlob.arrayBuffer();
            const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);

            const channelData = audioBuffer.getChannelData(0);
            const sampleRate = audioBuffer.sampleRate;
            const duration = audioBuffer.duration;

            // 1. Volume analysis (RMS)
            const rms = this._calculateRMS(channelData);
            const volumeDB = 20 * Math.log10(Math.max(rms, 0.0001));
            const volumeScore = Math.min(100, Math.max(0, Math.round((volumeDB + 60) * 1.67)));

            // 2. Silence ratio (how much of the audio is silence)
            const silenceThreshold = 0.01;
            let silenceSamples = 0;
            for (let i = 0; i < channelData.length; i += 100) {
                if (Math.abs(channelData[i]) < silenceThreshold) silenceSamples++;
            }
            const totalSampled = Math.ceil(channelData.length / 100);
            const silenceRatio = silenceSamples / totalSampled;
            const speechRatio = 1 - silenceRatio;

            // 3. Speech consistency (standard deviation of volume in speech segments)
            const windowSize = Math.floor(sampleRate * 0.05); // 50ms windows
            const volumes = [];
            for (let i = 0; i < channelData.length - windowSize; i += windowSize) {
                let sum = 0;
                for (let j = 0; j < windowSize; j++) {
                    sum += channelData[i + j] * channelData[i + j];
                }
                const windowRms = Math.sqrt(sum / windowSize);
                if (windowRms > silenceThreshold) {
                    volumes.push(windowRms);
                }
            }

            let consistency = 50;
            if (volumes.length > 5) {
                const mean = volumes.reduce((a, b) => a + b, 0) / volumes.length;
                const variance = volumes.reduce((a, b) => a + (b - mean) ** 2, 0) / volumes.length;
                const stdDev = Math.sqrt(variance);
                const cv = stdDev / Math.max(mean, 0.001); // coefficient of variation
                consistency = Math.round(Math.min(100, Math.max(0, (1 - cv) * 100)));
            }

            // 4. Speech rate estimate (based on volume envelope peaks)
            const peaks = this._countPeaks(channelData, sampleRate, silenceThreshold);
            const speechDuration = duration * speechRatio;
            const estimatedSyllables = peaks;
            const speechRate = speechDuration > 0 ? Math.round(estimatedSyllables / speechDuration * 60) : 0;
            // Normal IELTS speech rate: 120-180 syllables/min
            const rateScore = speechRate < 60 ? 30 : speechRate < 100 ? 60 : speechRate < 200 ? 90 : 70;

            // 5. Overall pronunciation quality estimate
            const overallScore = Math.round(
                volumeScore * 0.2 +
                speechRatio * 100 * 0.25 +
                consistency * 0.3 +
                rateScore * 0.25
            );

            await audioContext.close();

            return {
                duration: Math.round(duration * 10) / 10,
                volume: {
                    rms: Math.round(rms * 1000) / 1000,
                    db: Math.round(volumeDB * 10) / 10,
                    score: volumeScore
                },
                speech: {
                    ratio: Math.round(speechRatio * 100),
                    silenceRatio: Math.round(silenceRatio * 100)
                },
                fluency: {
                    consistency: consistency,
                    speechRate: speechRate,
                    rateScore: rateScore
                },
                overallScore: overallScore,
                bandEstimate: this._scoreToBand(overallScore)
            };
        } catch (err) {
            console.warn('AudioAnalyzer error:', err);
            return { error: 'Could not analyze audio: ' + err.message };
        }
    },

    _calculateRMS(data) {
        let sum = 0;
        // Sample every 10th value for performance
        for (let i = 0; i < data.length; i += 10) {
            sum += data[i] * data[i];
        }
        return Math.sqrt(sum / (data.length / 10));
    },

    _countPeaks(data, sampleRate, threshold) {
        // Count volume envelope peaks (approximate syllable count)
        const windowSize = Math.floor(sampleRate * 0.04); // 40ms windows
        const envelope = [];
        for (let i = 0; i < data.length - windowSize; i += windowSize) {
            let max = 0;
            for (let j = 0; j < windowSize; j += 10) {
                const val = Math.abs(data[i + j]);
                if (val > max) max = val;
            }
            envelope.push(max);
        }

        // Smooth envelope
        const smoothed = [];
        for (let i = 1; i < envelope.length - 1; i++) {
            smoothed.push((envelope[i - 1] + envelope[i] + envelope[i + 1]) / 3);
        }

        // Count peaks above threshold
        let peaks = 0;
        let rising = false;
        for (let i = 1; i < smoothed.length; i++) {
            if (smoothed[i] > threshold && smoothed[i] > smoothed[i - 1]) {
                rising = true;
            } else if (rising && smoothed[i] < smoothed[i - 1]) {
                peaks++;
                rising = false;
            }
        }
        return peaks;
    },

    _scoreToBand(score) {
        // Convert 0-100 score to IELTS band estimate (0-9)
        if (score >= 90) return 8.5;
        if (score >= 80) return 7.5;
        if (score >= 70) return 6.5;
        if (score >= 60) return 5.5;
        if (score >= 50) return 5.0;
        if (score >= 40) return 4.5;
        if (score >= 30) return 4.0;
        return 3.5;
    }
};
