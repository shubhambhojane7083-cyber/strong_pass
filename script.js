document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const passwordOutput = document.getElementById('password-output');
    const copyBtn = document.getElementById('copy-btn');
    const copyTooltip = document.getElementById('copy-tooltip');
    const strengthBar = document.getElementById('strength-bar');
    const strengthText = document.getElementById('strength-text');
    const lengthSlider = document.getElementById('length-slider');
    const lengthVal = document.getElementById('length-val');
    const uppercaseCheck = document.getElementById('uppercase');
    const lowercaseCheck = document.getElementById('lowercase');
    const numbersCheck = document.getElementById('numbers');
    const symbolsCheck = document.getElementById('symbols');
    const generateBtn = document.getElementById('generate-btn');
    const historyList = document.getElementById('history-list');
    const themeToggle = document.getElementById('theme-toggle');
    const mainCard = document.getElementById('main-card');
    const matrixCanvas = document.getElementById('matrix-canvas');

    // Constants
    const CHAR_SETS = {
        uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
        lowercase: 'abcdefghijklmnopqrstuvwxyz',
        numbers: '0123456789',
        symbols: '!@#$%^&*()_+~`|}{[]:;?><,./-='
    };

    // State
    let history = JSON.parse(localStorage.getItem('pw_history')) || [];

    // Initialize
    updateHistoryUI();
    generatePassword();

    // Event Listeners
    lengthSlider.addEventListener('input', (e) => {
        lengthVal.textContent = e.target.value;
    });

    generateBtn.addEventListener('click', () => {
        generatePassword();
        animateGenerate();
    });

    copyBtn.addEventListener('click', copyToClipboard);

    themeToggle.addEventListener('click', () => {
        const isMatrix = document.body.getAttribute('data-theme') === 'matrix';
        document.body.setAttribute('data-theme', isMatrix ? 'default' : 'matrix');
    });

    // 3D Tilt Effect
    mainCard.addEventListener('mousemove', (e) => {
        const rect = mainCard.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        const rotateX = (y - centerY) / 20;
        const rotateY = (centerX - x) / 20;

        mainCard.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
    });

    mainCard.addEventListener('mouseleave', () => {
        mainCard.style.transform = `perspective(1000px) rotateX(0deg) rotateY(0deg)`;
    });

    // Password Logic
    function generatePassword() {
        const length = parseInt(lengthSlider.value);
        let charPool = '';
        if (uppercaseCheck.checked) charPool += CHAR_SETS.uppercase;
        if (lowercaseCheck.checked) charPool += CHAR_SETS.lowercase;
        if (numbersCheck.checked) charPool += CHAR_SETS.numbers;
        if (symbolsCheck.checked) charPool += CHAR_SETS.symbols;

        if (charPool === '') {
            passwordOutput.textContent = 'SELECT OPTIONS';
            return;
        }

        let password = '';
        const array = new Uint32Array(length);
        window.crypto.getRandomValues(array);

        for (let i = 0; i < length; i++) {
            password += charPool[array[i] % charPool.length];
        }

        passwordOutput.textContent = password;
        updateStrength(password);
        addToHistory(password);
    }

    function updateStrength(password) {
        let strength = 0;
        if (password.length > 12) strength += 1;
        if (/[A-Z]/.test(password)) strength += 1;
        if (/[0-9]/.test(password)) strength += 1;
        if (/[^A-Za-z0-9]/.test(password)) strength += 1;

        const colors = ['#ff4d4d', '#ffa64d', '#ffff4d', '#39ff14'];
        const labels = ['Weak', 'Moderate', 'Strong', 'Ultra Secure'];
        
        const index = Math.min(strength, 3);
        strengthBar.style.setProperty('--accent', colors[index]);
        // Trigger reflow for animation
        strengthBar.style.width = `${(index + 1) * 25}%`;
        strengthText.textContent = `Strength: ${labels[index]}`;
        strengthText.style.color = colors[index];
    }

    function copyToClipboard() {
        const password = passwordOutput.textContent;
        if (password === 'SELECT OPTIONS') return;

        navigator.clipboard.writeText(password).then(() => {
            copyBtn.classList.add('active');
            setTimeout(() => copyBtn.classList.remove('active'), 2000);
        });
    }

    function addToHistory(password) {
        history.unshift({
            val: password,
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        });
        history = history.slice(0, 10);
        localStorage.setItem('pw_history', JSON.stringify(history));
        updateHistoryUI();
    }

    function updateHistoryUI() {
        historyList.innerHTML = history.map(item => `
            <li>
                <span class="hist-val">${item.val.substring(0, 15)}${item.val.length > 15 ? '...' : ''}</span>
                <span class="hist-time">${item.time}</span>
            </li>
        `).join('');
    }

    function animateGenerate() {
        passwordOutput.style.opacity = '0';
        setTimeout(() => {
            passwordOutput.style.opacity = '1';
        }, 50);
    }

    // Matrix Rain Effect
    const ctx = matrixCanvas.getContext('2d');
    let width = matrixCanvas.width = window.innerWidth;
    let height = matrixCanvas.height = window.innerHeight;
    const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789$+-*/=%"\'#&_(),.;:?!\\|{}<>[]^~';
    const fontSize = 16;
    const columns = width / fontSize;
    const drops = [];

    for (let i = 0; i < columns; i++) {
        drops[i] = 1;
    }

    function drawMatrix() {
        ctx.fillStyle = 'rgba(10, 10, 11, 0.05)';
        ctx.fillRect(0, 0, width, height);

        const isMatrixTheme = document.body.getAttribute('data-theme') === 'matrix';
        ctx.fillStyle = isMatrixTheme ? '#0F0' : '#00f3ff';
        ctx.font = fontSize + 'px monospace';

        for (let i = 0; i < drops.length; i++) {
            const text = characters.charAt(Math.floor(Math.random() * characters.length));
            ctx.fillText(text, i * fontSize, drops[i] * fontSize);

            if (drops[i] * fontSize > height && Math.random() > 0.975) {
                drops[i] = 0;
            }
            drops[i]++;
        }
    }

    setInterval(drawMatrix, 50);

    window.addEventListener('resize', () => {
        width = matrixCanvas.width = window.innerWidth;
        height = matrixCanvas.height = window.innerHeight;
    });
});
