const prompts = [
    "Thank you for calling A W BANK. To begin your call and be transferred to a representative, I need you to say I Approve To Recording so we can monitor this call.",
    "Welcome to A W Bank. I am CAYDEN, A W Bank's AI Voice Assistant. I can do many things such as fetch account information. What can I help you with?",
    "I am going to transfer you to a representative",
    "A moment please while I fetch the information",
    "I am CAYDEN, A W Bank's Voice Assistant, How Can I Help You Today",
    "Your Wait Time Is 5 Minutes",
    "Your Wait Time Is 1 Minute",
    "Thank You For Calling A W Bank",
    "A W BANK Account Number",
    "What Is Your Name",
    "Please Leave A Message",
    "Phone Number",
    "Please Repeat",
    "Connecting You To A Live Translator",
    "Please State Your Language",
    "Have A Good Night",
    "Have A Great Day",
    "Transferring You To A Representative",
    "Please State Your Appointment Number",
    "Do You Have An Appointment",
    "Double Checking: You Want To Contact Atharv Wani",
    "Connecting You To Atharv Wani",
    "Transferring",
    "Hello. Thank You For Calling A W BANK. Please Mention Who You Would Like To Contact."
];

// DOM Elements
const promptsGrid = document.getElementById('prompts-grid');
const voiceSelect = document.getElementById('voice-select');
const statusIndicator = document.getElementById('status-indicator');
const statusText = statusIndicator.querySelector('.status-text');
const avatarContainer = document.getElementById('bot-avatar');
const speakCustomBtn = document.getElementById('speak-custom-btn');
const customText = document.getElementById('custom-text');
const balanceInput = document.getElementById('balance-input');
const speakBalanceBtn = document.querySelector('[data-type="balance"]');
const pitchSlider = document.getElementById('voice-pitch');
const rateSlider = document.getElementById('voice-rate');
const pitchVal = document.getElementById('pitch-val');
const rateVal = document.getElementById('rate-val');

if (pitchSlider) {
    pitchSlider.addEventListener('input', () => pitchVal.textContent = pitchSlider.value);
}
if (rateSlider) {
    rateSlider.addEventListener('input', () => rateVal.textContent = rateSlider.value);
}

// Speech Synthesis Setup
const synth = window.speechSynthesis;
let voices = [];

function populateVoiceList() {
    voices = synth.getVoices();
    voiceSelect.innerHTML = '';
    
    // Filter for male voices (or good default English voices)
    // There is no standard "male/female" tag, so we guess by name or provide all English.
    const engVoices = voices.filter(v => v.lang.startsWith('en'));
    
    if (engVoices.length === 0) {
        voiceSelect.innerHTML = '<option value="">No English voices found</option>';
        return;
    }
    
    engVoices.forEach((voice, i) => {
        const option = document.createElement('option');
        option.textContent = `${voice.name} (${voice.lang})`;
        
        // Mark suggested male voices if found (Microsoft David, Google UK English Male, etc)
        if (voice.name.includes('David') || voice.name.includes('Male') || voice.name.includes('Guy')) {
            option.textContent += ' [Recommended]';
            // Set as default selected
            option.selected = true;
        }

        option.setAttribute('data-lang', voice.lang);
        option.setAttribute('data-name', voice.name);
        voiceSelect.appendChild(option);
    });
}

// Populate voices when they are loaded (async on some browsers)
populateVoiceList();
if (speechSynthesis.onvoiceschanged !== undefined) {
    speechSynthesis.onvoiceschanged = populateVoiceList;
}

// Generate Predefined Prompt Buttons
prompts.forEach((prompt, index) => {
    const btn = document.createElement('button');
    btn.className = 'prompt-btn';
    btn.innerHTML = `
        <span>${prompt}</span>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
    `;
    btn.addEventListener('click', () => speak(prompt));
    promptsGrid.appendChild(btn);
});

// Speak Function
function speak(text) {
    if (synth.speaking) {
        console.error('SpeechSynthesis.speaking');
        synth.cancel(); // Cancel current speech if any
    }
    
    if (text !== '') {
        const utterThis = new SpeechSynthesisUtterance(text);
        
        // Set selected voice
        const selectedOption = voiceSelect.selectedOptions[0]?.getAttribute('data-name');
        if (selectedOption) {
            for (let i = 0; i < voices.length; i++) {
                if (voices[i].name === selectedOption) {
                    utterThis.voice = voices[i];
                    break;
                }
            }
        }
        
        // Use pitch and rate from sliders
        utterThis.pitch = pitchSlider ? parseFloat(pitchSlider.value) : 0.5; 
        utterThis.rate = rateSlider ? parseFloat(rateSlider.value) : 1.1; 
        
        utterThis.onstart = () => {
            statusIndicator.classList.remove('idle');
            statusIndicator.classList.add('speaking');
            statusText.textContent = 'Speaking...';
            avatarContainer.classList.add('speaking');
        };
        
        utterThis.onend = () => {
            statusIndicator.classList.add('idle');
            statusIndicator.classList.remove('speaking');
            statusText.textContent = 'Ready to speak';
            avatarContainer.classList.remove('speaking');
        };
        
        utterThis.onerror = (event) => {
            console.error('SpeechSynthesisUtterance.onerror', event);
            statusIndicator.classList.add('idle');
            statusIndicator.classList.remove('speaking');
            statusText.textContent = 'Error speaking';
            avatarContainer.classList.remove('speaking');
        };
        
        synth.speak(utterThis);
    }
}

// Event Listeners for Dynamic & Custom
speakCustomBtn.addEventListener('click', () => {
    const text = customText.value.trim();
    if (text) {
        speak(text);
    } else {
        speak("Please enter a custom message for me to read.");
    }
});

speakBalanceBtn.addEventListener('click', () => {
    const balance = balanceInput.value.trim();
    if (balance) {
        speak(`Your account balance is ${balance} dollars`);
    } else {
        speak("Please enter an account balance first.");
    }
});
