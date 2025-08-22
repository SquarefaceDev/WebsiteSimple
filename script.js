document.addEventListener('DOMContentLoaded', () => {
    const container = document.querySelector('main');
    const form = document.querySelector('#signup-form');
    const messageEl = document.querySelector('#form-message');

    // 1. Interactive Image Logic
    container.addEventListener('mousemove', (e) => {
        const rect = container.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        // Update CSS variables for spotlight position
        container.style.setProperty('--x', `${x}px`);
        container.style.setProperty('--y', `${y}px`);

        // Control the "sequence" of lights by mapping the horizontal mouse
        // position to a 0-360 degree hue rotation.
        const hue = (x / rect.width) * 360;
        container.style.setProperty('--hue', `${hue}deg`);
    });

    // Add this listener for mobile devices
    window.addEventListener('deviceorientation', (e) => {
        const rect = container.getBoundingClientRect();

        // gamma is the side-to-side tilt (-90 to 90)
        // beta is the front-to-back tilt (-180 to 180)
        const { beta, gamma } = e;

        // Normalize the tilt values to a 0-1 range
        const xTilt = (gamma + 90) / 180;
        const yTilt = (beta + 90) / 180; // Adjust range as needed

        // Map the tilt range to the container's dimensions
        const x = rect.width * xTilt;
        const y = rect.height * yTilt;
        const hue = xTilt * 360;

        container.style.setProperty('--x', `${x}px`);
        container.style.setProperty('--y', `${y}px`);
        container.style.setProperty('--hue', `${hue}deg`);
    });

    // 2. Form Submission Logic
    form.addEventListener('submit', async (e) => {
        e.preventDefault(); // Stop the browser from refreshing
        
        const formData = new FormData(form);
        const data = Object.fromEntries(formData.entries());

        // Parse the referral code "ref" from the URL if there is one:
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