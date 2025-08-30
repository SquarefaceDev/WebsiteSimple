document.addEventListener('DOMContentLoaded', () => {
    const container = document.querySelector('main');
    const form = document.querySelector('#signup-form');
    const messageEl = document.querySelector('#form-message');

    // 1. Interactive Image Logic
    const isMobile = 'ontouchstart' in window || navigator.maxTouchPoints > 0;

    if (isMobile) {
        // --- Mobile Logic: Smooth, continuous animation ---

        const rect = container.getBoundingClientRect();

        // Initialize state: position, velocity, and color
        let x = Math.random() * rect.width;
        let y = Math.random() * rect.height;
        let vx = (Math.random() - 0.5) * 3; // Horizontal speed & direction
        let vy = (Math.random() - 0.5) * 3; // Vertical speed & direction
        let hue = Math.random() * 360;

        function animate() {
            // 1. Update position based on velocity
            x += vx;
            y += vy;
            hue = (hue + 0.25) % 360; // Slowly cycle through colors

            // 2. Check for boundaries and "bounce"
            if (x <= 0 || x >= rect.width) {
                vx *= -1; // Reverse horizontal direction
            }
            if (y <= 0 || y >= rect.height) {
                vy *= -1; // Reverse vertical direction
            }

            if (Math.random() < 0.15) {
                vx += (Math.random() - 0.5) * 0.75;
                vy += (Math.random() - 0.5) * 0.75;

                // Clamp the velocity to prevent it from getting too fast.
                const maxSpeed = 2;
                vx = Math.max(-maxSpeed, Math.min(maxSpeed, vx));
                vy = Math.max(-maxSpeed, Math.min(maxSpeed, vy));
            }

            // 3. Apply the new values to the CSS variables
            container.style.setProperty('--x', `${x}px`);
            container.style.setProperty('--y', `${y}px`);
            setLEDColors(x);

            // 4. Request the next animation frame to create a smooth loop
            requestAnimationFrame(animate);
        }

        // Start the animation loop
        animate();

    } else {
        // --- Desktop Logic: Use the mouse position ---

        container.addEventListener('mousemove', (e) => {
            const rect = container.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top - 100;

            container.style.setProperty('--x', `${x}px`);
            container.style.setProperty('--y', `${y}px`);

            setLEDColors(x);
        });
    }

    function setLEDColors(x) {
        const normX = (x / container.clientWidth) * 2 - 1;

        if (Math.abs(normX) < 0.05) {
            // Set all LEDs green
            container.style.setProperty('--hue-1', '#00ff00');
            container.style.setProperty('--hue-2', '#00ff00');
            container.style.setProperty('--hue-3', '#00ff00');
            return;
        }

        const isLeft = normX < 0;

        let led1Color = '#000000';
        let led3Color = '#000000';
        if (isLeft) {
            led1Color = getLedHue(x, false);
        } else {
            led3Color = getLedHue(x, false);
        }
        const led2Color = getLedHue(x, true);

        container.style.setProperty('--hue-1', led1Color);
        container.style.setProperty('--hue-2', led2Color);
        container.style.setProperty('--hue-3', led3Color);
    }

    function hexToRgb(hex) {
        const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
        return result ? {
            r: parseInt(result[1], 16),
            g: parseInt(result[2], 16),
            b: parseInt(result[3], 16)
        } : null;
    }

    function rgbToHex(r, g, b) {
        const toHex = c => ('0' + Math.round(c).toString(16)).slice(-2);
        return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
    }

    function easeOutCubic(t) {
        return 1 - Math.pow(1 - t, 3);
    }

    function getEasedColor(value, min, max) {
        const colors = ['#0055ff', '#fb00ff', '#fe0102'];
        const clampedValue = Math.max(min, Math.min(value, max));
        const percent = (clampedValue - min) / (max - min) || 0;
        const colorIndex = percent * (colors.length - 1);
        const lowerIndex = Math.floor(colorIndex);
        const upperIndex = Math.ceil(colorIndex);

        if (lowerIndex === upperIndex) return colors[lowerIndex];

        const interpolationFactor = colorIndex - lowerIndex;
        const easedFactor = easeOutCubic(interpolationFactor);

        const lowerColor = hexToRgb(colors[lowerIndex]);
        const upperColor = hexToRgb(colors[upperIndex]);

        const r = lowerColor.r + (upperColor.r - lowerColor.r) * easedFactor;
        const g = lowerColor.g + (upperColor.g - lowerColor.g) * easedFactor;
        const b = lowerColor.b + (upperColor.b - lowerColor.b) * easedFactor;

        return rgbToHex(r, g, b);
    }

    function getLedHue(x, discrete) {
        const offsetX = x - (container.clientWidth / 2);
        const normalizedX = (offsetX / container.clientWidth) * 2;
        const absNormalizedX = Math.abs(normalizedX);

        if (!discrete) {
            // Continuous color for side LEDs based on normalized value (0 to 1)
            return getEasedColor(absNormalizedX, 0, 1);
        }

        const numSteps = 8; 
        const stepIndex = Math.floor(absNormalizedX * numSteps);
        const discretizedNormalizedX = stepIndex / numSteps;
        return getEasedColor(discretizedNormalizedX, 0, 1);
    }

    // 2. Form Submission Logic (This part is unchanged)
    form.addEventListener('submit', async (e) => {
        e.preventDefault(); 
        
        const formData = new FormData(form);
        const data = Object.fromEntries(formData.entries());

        const urlParams = new URLSearchParams(window.location.search);
        data.referral_code = urlParams.get('ref') || "";

        messageEl.textContent = 'Subscribing...';
        messageEl.classList.remove('error');

        try {
            const response = await fetch('/api/subscribe', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(data),
            });

            if (!response.ok) {
                throw new Error('Something went wrong. Please try again.');
            }

            const result = await response.json();
            messageEl.textContent = "Success! Thanks for subscribing. 👍";
            form.reset();

        } catch (error) {
            messageEl.textContent = error.message;
            messageEl.classList.add('error');
        }
    });
});