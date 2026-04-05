# DPI & Resolution Editor | Premium Image Manipulation Tool

A professional-grade, web-based image manipulation utility designed for high-precision DPI (Dots Per Inch) reading and resolution editing. This tool provides a seamless, client-side experience for photographers, designers, and print professionals to adjust image metadata and dimensions with ease.

## Key Features

- **Real-Time DPI Metadata Reading**: Instantly extract and view the current DPI (Dots Per Inch) from any uploaded image.
- **Precision Resolution Scaling**: Modify image width and height in pixels with an optional **Aspect Ratio Lock** to maintain visual consistency.
- **Professional DPI Presets**: Quickly switch between industry-standard DPI profiles:
  - **72 DPI**: Standard web calibration.
  - **96 DPI**: High-resolution screen display.
  - **300 DPI**: Professional printing standard.
  - **600 DPI**: Ultra-high-fidelity archival printing.
- **Non-Destructive Preview**: Visualize changes in real-time on a high-fidelity canvas before exporting.
- **Client-Side Processing**: Your images never leave your device. All processing happens locally in your browser for maximum privacy and performance.
- **Drag & Drop Interface**: Hassle-free image uploading with a modern, responsive drop zone.

## Getting Started

### Prerequisites

No special software or servers are required. This is a static web application that runs in any modern browser.

### Installation

1. Clone this repository:
   ```bash
   git clone https://github.com/Hado3728/DPI-AND-RESOLUTION-EDITOR.git
   ```
2. Navigate to the project directory:
   ```bash
   cd DPI-AND-RESOLUTION-EDITOR
   ```
3. Open `index.html` in your favorite browser (Chrome, Firefox, Safari, or Edge).

## Usage Guide

1. **Upload**: Drag and drop your image into the designated area or click to select from your device.
2. **Review**: Check the "Original Resolution" and "Original DPI" stats displayed in the preview card.
3. **Edit**: 
   - Set a new **Width** or **Height**. The aspect ratio will stay locked if the link icon is active.
   - Enter a custom **DPI** or use one of the preset buttons for quick adjustments.
4. **Export**: Click the "Download Image" button to save your modified file instantly.

## Technical Details

- **Built with**: Pure Vanilla JavaScript, HTML5, and CSS3.
- **Graphics Engine**: HTML5 Canvas API for high-performance image rendering and manipulation.
- **Styling**: Modern CSS with custom properties, glassmorphism effects, and responsive layout foundations.
- **Architecture**: Modular, event-driven design for smooth and interactive performance.

## License

This project is open-source. See the LICENSE file for details (if applicable).

---
*Created for professional-grade imaging and precision metadata editing.*
