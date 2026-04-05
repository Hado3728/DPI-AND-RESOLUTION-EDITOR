document.addEventListener('DOMContentLoaded', () => {
    const dropZone = document.getElementById('drop-zone');
    const fileInput = document.getElementById('file-input');
    const editorUI = document.getElementById('editor-ui');
    const canvas = document.getElementById('main-canvas');
    const ctx = canvas.getContext('2d');

    const widthInput = document.getElementById('width-input');
    const heightInput = document.getElementById('height-input');
    const dpiInput = document.getElementById('dpi-input');
    const aspectToggle = document.getElementById('aspect-lock');
    const presetBtns = document.querySelectorAll('.preset-btn');
    
    const origResText = document.getElementById('orig-res');
    const origDpiText = document.getElementById('orig-dpi');
    const downloadBtn = document.getElementById('download-btn');
    const resetBtn = document.getElementById('reset-btn');

    let currentImage = null;
    let originalDPI = 72;
    let aspectRatio = 1;
    let isAspectLocked = true;
    let currentFileType = 'image/jpeg';

    // ---- Initialization ----

    dropZone.addEventListener('click', () => fileInput.click());
    
    fileInput.addEventListener('change', (e) => {
        if (e.target.files.length) handleFile(e.target.files[0]);
    });

    dropZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropZone.classList.add('drag-over');
    });

    dropZone.addEventListener('dragleave', () => {
        dropZone.classList.remove('drag-over');
    });

    dropZone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropZone.classList.remove('drag-over');
        if (e.dataTransfer.files.length) handleFile(e.dataTransfer.files[0]);
    });

    aspectToggle.addEventListener('click', () => {
        isAspectLocked = !isAspectLocked;
        aspectToggle.classList.toggle('active', isAspectLocked);
    });

    presetBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            dpiInput.value = btn.dataset.value;
            presetBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
        });
    });

    widthInput.addEventListener('input', () => {
        if (isAspectLocked && aspectRatio) {
            heightInput.value = Math.round(widthInput.value / aspectRatio);
        }
        updatePreview();
    });

    heightInput.addEventListener('input', () => {
        if (isAspectLocked && aspectRatio) {
            widthInput.value = Math.round(heightInput.value * aspectRatio);
        }
        updatePreview();
    });

    dpiInput.addEventListener('input', () => {
        presetBtns.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.value === dpiInput.value);
        });
    });

    resetBtn.addEventListener('click', () => {
        if (currentImage) {
            widthInput.value = currentImage.width;
            heightInput.value = currentImage.height;
            dpiInput.value = originalDPI;
            updatePreview();
        }
    });

    downloadBtn.addEventListener('click', downloadModifiedImage);

    // ---- Core Functions ----

    async function handleFile(file) {
        if (!file.type.startsWith('image/')) {
            alert('Please upload an image file.');
            return;
        }

        currentFileType = file.type;
        const reader = new FileReader();
        
        reader.onload = async (e) => {
            const img = new Image();
            img.onload = async () => {
                currentImage = img;
                aspectRatio = img.width / img.height;
                
                // Read DPI
                const arrayBuffer = await file.arrayBuffer();
                originalDPI = readDPI(arrayBuffer, file.type) || 72;
                
                // Update UI
                origResText.textContent = `${img.width} x ${img.height} px`;
                origDpiText.textContent = `${originalDPI} DPI`;
                
                widthInput.value = img.width;
                heightInput.value = img.height;
                dpiInput.value = originalDPI;
                
                dropZone.classList.add('hidden');
                editorUI.classList.remove('hidden');
                aspectToggle.classList.add('active');
                
                updatePreview();
            };
            img.src = e.target.result;
        };
        reader.readAsDataURL(file);
    }

    function updatePreview() {
        if (!currentImage) return;
        
        const w = parseInt(widthInput.value) || 1;
        const h = parseInt(heightInput.value) || 1;
        
        canvas.width = w;
        canvas.height = h;
        ctx.clearRect(0, 0, w, h);
        ctx.drawImage(currentImage, 0, 0, w, h);
    }

    // ---- Metadata Extraction ----

    function readDPI(buffer, type) {
        const view = new DataView(buffer);
        
        if (type === 'image/jpeg' || type === 'image/jpg') {
            // Check for JFIF segment
            for (let i = 0; i < view.byteLength - 2; i++) {
                if (view.getUint16(i) === 0xFFE0) {
                    const length = view.getUint16(i + 2);
                    const identifier = String.fromCharCode(view.getUint8(i + 4), view.getUint8(i + 5), view.getUint8(i + 6), view.getUint8(i + 7));
                    if (identifier === "JFIF") {
                        const units = view.getUint8(i + 13); // 1 = dots per inch, 2 = dots per cm
                        let xDensity = view.getUint16(i + 14);
                        if (units === 2) xDensity = Math.round(xDensity * 2.54);
                        return xDensity > 0 ? xDensity : 72;
                    }
                }
            }
        } else if (type === 'image/png') {
            // Check for pHYs chunk
            for (let i = 8; i < view.byteLength - 8; i++) {
                if (view.getUint32(i + 4) === 0x70485973) { // "pHYs"
                    const xPixelsPerMeter = view.getUint32(i + 8);
                    return Math.round(xPixelsPerMeter * 0.0254);
                }
            }
        }
        return 72; // Default fallback
    }

    // ---- Export Logic ----

    async function downloadModifiedImage() {
        const dpi = parseInt(dpiInput.value) || 72;
        const w = parseInt(widthInput.value) || 1;
        const h = parseInt(heightInput.value) || 1;

        // Use high quality export
        const blob = await new Promise(resolve => canvas.toBlob(resolve, currentFileType, 0.95));
        const arrayBuffer = await blob.arrayBuffer();
        
        let modifiedBuffer;
        if (currentFileType === 'image/jpeg' || currentFileType === 'image/jpg') {
            modifiedBuffer = injectJpegDPI(arrayBuffer, dpi);
        } else if (currentFileType === 'image/png') {
            modifiedBuffer = injectPngDPI(arrayBuffer, dpi);
        } else {
            modifiedBuffer = arrayBuffer; // No DPI support for others yet
        }

        const finalBlob = new Blob([modifiedBuffer], { type: currentFileType });
        const url = URL.createObjectURL(finalBlob);
        
        const link = document.createElement('a');
        link.href = url;
        link.download = `edited_${Date.now()}_${w}x${h}_${dpi}dpi.${currentFileType.split('/')[1]}`;
        link.click();
        
        setTimeout(() => URL.revokeObjectURL(url), 100);
    }

    function injectJpegDPI(buffer, dpi) {
        const view = new DataView(buffer);
        const uint8 = new Uint8Array(buffer);
        
        // Find JFIF APP0 (usually at offset 2)
        if (view.getUint16(0) === 0xFFD8) {
            for (let i = 0; i < view.byteLength - 2; i++) {
                if (view.getUint16(i) === 0xFFE0) {
                    const identifier = String.fromCharCode(view.getUint8(i + 4), view.getUint8(i + 5), view.getUint8(i + 6), view.getUint8(i + 7));
                    if (identifier === "JFIF") {
                        uint8[i + 13] = 1; // Units: 1 (inches)
                        view.setUint16(i + 14, dpi); // X Density
                        view.setUint16(i + 16, dpi); // Y Density
                        return buffer;
                    }
                }
            }
        }
        
        // If no JFIF exists, we'd ideally inject one, but most canvas exports include it.
        return buffer;
    }

    function injectPngDPI(buffer, dpi) {
        const view = new DataView(buffer);
        const pixelsPerMeter = Math.round(dpi / 0.0254);
        
        // PNG structure: 8 bytes sig, then chunks [length(4), type(4), data(len), crc(4)]
        let offset = 8;
        let physOffset = -1;

        while (offset < view.byteLength) {
            const length = view.getUint32(offset);
            const type = view.getUint32(offset + 4);
            
            if (type === 0x70485973) { // pHYs
                physOffset = offset;
                break;
            }
            if (type === 0x49444154) break; // IDAT starts, stop searching
            offset += 12 + length;
        }

        if (physOffset !== -1) {
            // Modify existing pHYs
            view.setUint32(physOffset + 8, pixelsPerMeter);
            view.setUint32(physOffset + 12, pixelsPerMeter);
            view.setUint8(physOffset + 16, 1); // Unit: meters
            
            // Recalculate CRC for existing chunk
            const typeAndData = new Uint8Array(buffer.slice(physOffset + 4, physOffset + 17));
            const newCrc = crc32(typeAndData);
            view.setUint32(physOffset + 17, newCrc);
            return buffer;
        } else {
            // Inject new pHYs before IDAT
            // This requires splicing the array.
            const physChunk = new Uint8Array(21);
            const physView = new DataView(physChunk.buffer);
            physView.setUint32(0, 9); // Length
            physView.setUint32(4, 0x70485973); // pHYs
            physView.setUint32(8, pixelsPerMeter);
            physView.setUint32(12, pixelsPerMeter);
            physView.setUint8(16, 1);
            
            // CRC calculation (simplified CRC placeholder, ideally use a small helper or logic)
            // For now, let's keep it simple. If we change metadata, CRC MUST be correct or image is invalid.
            // I'll implement a basic CRC32 for PNG.
            const crc = crc32(physChunk.subarray(4, 17));
            physView.setUint32(17, crc);
            
            // Find insertion point (before IDAT)
            let insertAt = 8;
            while (insertAt < view.byteLength) {
                const type = view.getUint32(insertAt + 4);
                if (type === 0x49444154) break;
                insertAt += 12 + view.getUint32(insertAt);
            }
            
            const newBuffer = new Uint8Array(buffer.byteLength + 21);
            newBuffer.set(new Uint8Array(buffer.slice(0, insertAt)), 0);
            newBuffer.set(physChunk, insertAt);
            newBuffer.set(new Uint8Array(buffer.slice(insertAt)), insertAt + 21);
            return newBuffer.buffer;
        }
        
        return buffer;
    }

    // CRC32 implementation for PNG chunks
    function crc32(data) {
        let crc = -1;
        const table = window.crcTable || (window.crcTable = (() => {
            const table = new Int32Array(256);
            for (let i = 0; i < 256; i++) {
                let c = i;
                for (let j = 0; j < 8; j++) {
                    c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
                }
                table[i] = c;
            }
            return table;
        })());
        
        for (let i = 0; i < data.length; i++) {
            crc = (crc >>> 8) ^ table[(crc ^ data[i]) & 0xFF];
        }
        return (crc ^ -1) >>> 0;
    }
});
