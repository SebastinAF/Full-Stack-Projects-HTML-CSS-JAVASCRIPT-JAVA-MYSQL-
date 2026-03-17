
/* =============================
   GOLD CURSOR HIGHLIGHTER
   ============================= */
(function initCursor() {
    const glow  = document.createElement('div');
    const ring  = document.createElement('div');
    const dot   = document.createElement('div');
    glow.className = 'cursor-glow';
    ring.className = 'cursor-ring';
    dot.className  = 'cursor-dot';
    document.body.appendChild(glow);
    document.body.appendChild(ring);
    document.body.appendChild(dot);

    let mouseX = -999, mouseY = -999;
    let ringX  = -999, ringY  = -999;
    let glowX  = -999, glowY  = -999;
    let trailTimer = null;

    // Smooth ring + glow follow with lerp
    function lerp(a, b, t) { return a + (b - a) * t; }

    function animateCursor() {
        // Ring follows with slight lag
        ringX = lerp(ringX, mouseX, 0.18);
        ringY = lerp(ringY, mouseY, 0.18);
        ring.style.left = ringX + 'px';
        ring.style.top  = ringY + 'px';

        // Glow follows even slower
        glowX = lerp(glowX, mouseX, 0.07);
        glowY = lerp(glowY, mouseY, 0.07);
        glow.style.left = glowX + 'px';
        glow.style.top  = glowY + 'px';

        requestAnimationFrame(animateCursor);
    }
    animateCursor();

    // Dot snaps instantly
    document.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
        dot.style.left = mouseX + 'px';
        dot.style.top  = mouseY + 'px';
        spawnTrail(mouseX, mouseY);
    });

    // Hover detection on interactive elements
    const hoverTargets = 'button, input, a, label, .stepper, .copy-btn, .generate-btn';
    document.addEventListener('mouseover', (e) => {
        if (e.target.closest(hoverTargets)) {
            document.body.classList.add('cursor-hover');
        }
    });
    document.addEventListener('mouseout', (e) => {
        if (e.target.closest(hoverTargets)) {
            document.body.classList.remove('cursor-hover');
        }
    });

    // Click burst
    document.addEventListener('mousedown', () => {
        dot.style.transform = 'translate(-50%, -50%) scale(0.5)';
        burstParticles(mouseX, mouseY);
    });
    document.addEventListener('mouseup', () => {
        dot.style.transform = 'translate(-50%, -50%) scale(1)';
    });

    // Trail sparkles
    let lastTrailX = 0, lastTrailY = 0;
    function spawnTrail(x, y) {
        const dist = Math.hypot(x - lastTrailX, y - lastTrailY);
        if (dist < 18) return;
        lastTrailX = x; lastTrailY = y;

        const t = document.createElement('div');
        t.className = 'cursor-trail';
        const size = Math.random() * 5 + 3;
        t.style.cssText = `
            left: ${x + (Math.random() - 0.5) * 14}px;
            top:  ${y + (Math.random() - 0.5) * 14}px;
            width: ${size}px;
            height: ${size}px;
            opacity: ${Math.random() * 0.5 + 0.3};
        `;
        document.body.appendChild(t);
        setTimeout(() => t.remove(), 620);
    }

    // Click burst effect
    function burstParticles(x, y) {
        const count = 10;
        for (let i = 0; i < count; i++) {
            const b = document.createElement('div');
            b.className = 'cursor-trail';
            const angle  = (i / count) * Math.PI * 2;
            const radius = Math.random() * 28 + 12;
            const tx = x + Math.cos(angle) * radius;
            const ty = y + Math.sin(angle) * radius;
            const size = Math.random() * 4 + 2;
            b.style.cssText = `
                left: ${x}px; top: ${y}px;
                width: ${size}px; height: ${size}px;
                transition: left 0.4s ease, top 0.4s ease;
            `;
            document.body.appendChild(b);
            requestAnimationFrame(() => {
                b.style.left = tx + 'px';
                b.style.top  = ty + 'px';
            });
            setTimeout(() => b.remove(), 650);
        }
    }
})();

/* =============================
   PARTICLE BACKGROUND
   ============================= */
(function spawnParticles() {
    const container = document.getElementById('particles');
    const count = 28;
    for (let i = 0; i < count; i++) {
        const p = document.createElement('div');
        p.className = 'particle';
        p.style.left     = Math.random() * 100 + 'vw';
        p.style.width    = (Math.random() * 2 + 1) + 'px';
        p.style.height   = p.style.width;
        p.style.animationDuration  = (Math.random() * 12 + 8) + 's';
        p.style.animationDelay     = (Math.random() * 10) + 's';
        p.style.opacity  = Math.random() * 0.5;
        container.appendChild(p);
    }
})();

/* =============================
   LENGTH STEPPER
   ============================= */
function changeLength(delta) {
    const input = document.getElementById('length');
    let val = parseInt(input.value) + delta;
    val = Math.max(4, Math.min(32, val));
    input.value = val;
}

/* =============================
   GENERATE PASSWORD
   ============================= */
function generatePassword() {
    const length = document.getElementById('length').value;
    const btn    = document.querySelector('.generate-btn');

    // Button loading state
    btn.disabled = true;
    btn.querySelector('.btn-text').textContent = 'Generating...';

    fetch('/passwordgenerator/generatePassword?length=' + length)
        .then(response => response.text())
        .then(data => {
            const field = document.getElementById('password');
            field.value = '';

            // Typewriter reveal effect
            let i = 0;
            const timer = setInterval(() => {
                field.value += data[i];
                i++;
                if (i >= data.length) clearInterval(timer);
            }, 35);
        })
        .catch(error => {
            console.error('Error:', error);
            document.getElementById('password').value = 'Error generating password';
        })
        .finally(() => {
            btn.disabled = false;
            btn.querySelector('.btn-text').textContent = 'Generate Password';
        });
}

/* =============================
   COPY PASSWORD
   ============================= */
function copyPassword() {
    const field = document.getElementById('password');
    if (!field.value || field.value === 'Error generating password') return;

    field.select();
    field.setSelectionRange(0, 99999);
    navigator.clipboard.writeText(field.value).then(() => {
        showToast();
    }).catch(() => {
        // Fallback for older browsers
        document.execCommand('copy');
        showToast();
    });
}

function showToast() {
    const toast = document.getElementById('copyToast');
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 2500);
}