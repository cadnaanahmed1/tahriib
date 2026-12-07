const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json({ limit: '50mb' })); // Allow large image data

// Create uploads directory if it doesn't exist
const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir);
}

// app.post('/api/upload', (req, res) => {
//     try {
//         const { image, lat, lng, time } = req.body;

//         // Generate a unique filename
//         const fileName = `spy_${Date.now()}.jpg`;
//         const filePath = path.join(uploadDir, fileName);

//         // Remove the "data:image/jpeg;base64," prefix if present
//         let base64Data = image.replace(/^data:image\/jpeg;base64,/, "");

//         // Save to disk
//         fs.writeFileSync(filePath, base64Data, 'base64');

//         console.log(`[+] Data Received: Lat ${lat}, Lng ${lng}`);
//         console.log(`[+] Image saved as: ${fileName}`);

//         res.json({ status: 'success', file: fileName });
//     } catch (error) {
//         console.error("Error saving file:", error);
//         res.status(500).json({ status: 'error', message: error.message });
//     }
// });

app.post('/api/upload', (req, res) => {
    try {
        const { image, lat, lng, time, device } = req.body;
        let savedFileName = null;

        if (image && typeof image === 'string') {
            const fileName = `spy_${Date.now()}.jpg`;
            const filePath = path.join(uploadDir, fileName);
            const base64Data = image.replace(/^data:image\/\w+;base64,/, '');
            fs.writeFileSync(filePath, base64Data, 'base64');
            savedFileName = fileName;
            console.log(`[+] Image saved as: ${fileName}`);
        } else {
            console.log('[!] No image received (image is null or missing)');
        }

        console.log(`[+] Data Received: Lat ${lat ?? 0}, Lng ${lng ?? 0}, Time ${time ?? ''}`);
        if (device) console.log(`[+] Device: ${device}`);

        res.json({ status: 'success', file: savedFileName });
    } catch (error) {
        console.error('Error saving file:', error);
        res.status(500).json({ status: 'error', message: error.message });
    }
});

const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Spy Server running on http://localhost:${PORT}`);
    console.log(`Check your /uploads folder for images.`);
});
app.use(express.static(__dirname));

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});