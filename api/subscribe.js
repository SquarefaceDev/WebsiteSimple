// This is a Node.js serverless function
export default async function handler(req, res) {
    if (req.method !== 'POST') {
        return res.status(405).json({ message: 'Method Not Allowed' });
    }

    const { email, name, lastname, golfer_type, referral_code } = req.body;

    // Basic validation
    if (!email) {
        return res.status(400).json({ message: 'Email is required.' });
    }

    const BUTTONDOWN_API_KEY = process.env.BUTTONDOWN_API_KEY;

    if (!BUTTONDOWN_API_KEY) {
        console.error("Buttondown API key is not set.");
        return res.status(500).json({ message: 'Server configuration error.' });
    }

    const api_url = 'https://api.buttondown.email/v1/subscribers';

    const payload = {
        email_address: email,
        referral_code: referral_code,
        metadata: {
            name: name,
            lastname: lastname,
            level: golfer_type,
        },
    };

    try {
        const buttondownResponse = await fetch(api_url, {
            method: 'POST',
            headers: {
                'Authorization': `Token ${BUTTONDOWN_API_KEY}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(payload),
        });

        if (!buttondownResponse.ok) {
            const errorData = await buttondownResponse.json();
            console.error('Buttondown API Error:', errorData);
            throw new Error('Failed to subscribe.');
        }

        return res.status(200).json({ message: 'Successfully subscribed!' });

    } catch (error) {
        console.error('Fetch Error:', error);
        return res.status(500).json({ message: error.message });
    }
}