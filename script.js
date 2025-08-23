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
            container.style.setProperty('--hue', `${hue}deg`);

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
            const y = e.clientY - rect.top;

            container.style.setProperty('--x', `${x}px`);
            container.style.setProperty('--y', `${y}px`);

            const hue = (x / rect.width) * 360;
            container.style.setProperty('--hue', `${hue}deg`);
        });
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