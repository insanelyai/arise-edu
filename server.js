app.post("/generate-voice", async (req, res) => {
    const { userId, text, role } = req.body;

    try {
        // 1. Get AI response from Gemini
        const result = await model.generateContent(text);
        const aiResponse = result.response.text();

        // 2. Convert AI response to speech using ElevenLabs
        const voiceResponse = await axios.post(
            `https://api.elevenlabs.io/v1/text-to-speech/${VOICE_ID}`,
            { text: aiResponse },
            {
                headers: {
                    "xi-api-key": ELEVEN_LABS_API_KEY,
                    "Content-Type": "application/json",
                },
                responseType: "arraybuffer",
            }
        );

        // 3. Send both audio and text response
        res.json({
            success: true,
            text: aiResponse,
            audio: Buffer.from(voiceResponse.data).toString('base64')
        });

    } catch (error) {
        console.error("Error:", error);
        res.status(500).json({
            success: false,
            error: "Error generating response"
        });
    }
}); 