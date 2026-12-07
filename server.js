const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json({ limit: '50mb' }));

async function uploadJpegToExternalHost(base64String, fileName) {
    const cleanBase64 = base64String.replace(/^data:image\/\w+;base64,/, '');
    const buffer = Buffer.from(cleanBase64, 'base64');

    const formData = new FormData();
    const blob = new Blob([buffer], { type: 'image/jpeg' });
    formData.append('reqtype', 'fileupload');
    formData.append('fileToUpload', blob, fileName);

    const response = await fetch('https://catbox.moe/user/api.php', {
        method: 'POST',
        body: formData,
    });

    const rawText = (await response.text()).trim();
    if (!response.ok || !rawText.startsWith('http')) {
        throw new Error(`External upload failed (${response.status}): ${rawText}`);
    }

    return { url: rawText };
}

app.post('/api/upload', async (req, res) => {
    const { image, lat, lng, time, device } = req.body;
    const cleanImage =
        typeof image === 'string' && image.trim() !== '' ? image : null;

    console.log('[+] Data Received:', {
        hasImage: Boolean(cleanImage),
        lat: lat ?? 0,
        lng: lng ?? 0,
        time: time ?? '',
        device: device ?? '',
    });

    if (!cleanImage) {
        return res.status(200).json({
            status: 'success',
            message: 'No image to save',
            file: null,
            metadata: { lat, lng, time, device },
        });
    }

    const fileName = `tahriib_${Date.now()}.jpg`;

    try {
        const uploaded = await uploadJpegToExternalHost(cleanImage, fileName);
        console.log('[+] Uploaded image URL:', uploaded.url);

        return res.status(200).json({
            status: 'success',
            message: 'Image uploaded successfully',
            file: uploaded,
            metadata: { lat, lng, time, device },
        });
    } catch (error) {
        console.warn('[!] Image upload fallback triggered:', error.message);

        // Soo celi 200 OK si client-ku uusan u arag 500 error, iyadoo metadata weli la aqbalay
        return res.status(200).json({
            status: 'partial_success',
            message: 'Metadata received; image host blocked server upload',
            file: null,
            warning: error.message,
            metadata: { lat, lng, time, device },
        });
    }
});

app.use(express.static(__dirname));

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
