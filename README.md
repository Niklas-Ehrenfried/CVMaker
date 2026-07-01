# Interactive CV Creator & Editor

A premium, dynamic web application designed to build, customize, and export professional CVs/resumes. The editor allows full real-time control over layout structure, visual styling, page scaling, and modular component configuration.

Once ready, the entire application, styling, and data can be compiled into a **single, standalone HTML file** for offline distribution and ATS-friendly printing.

📄 **Example Output**:
- [Example_Lebenslauf.pdf](Example_Lebenslauf.pdf) — A sample PDF exported using this tool.

---

## 🌟 Features

### 1. Dynamic Customization & Styling
- **Custom Accent Colors**: Adjust the theme accent globally (`--cv-accent`) via a native color picker. Changes are instantly reflected across timeline lines, rating dots/bars, and headers.
- **Rich Presets / Themes**: Toggle between three curated design systems:
  - **Navy Timeline (Original)**: A professional dual-column structure with timeline elements.
  - **Modern Minimalist**: A sleek, contemporary layout with sidebars and a clean header.
  - **Classic Editorial**: An executive, high-contrast serif layout that is highly readable.

### 2. Modular Section Types
Add, edit, reorder, or delete sections as needed. Supports:
- **Personal Info**: Standard contacts (address, email, phone, social links) with a searchable icon picker.
- **Timeline**: Work history, education, and achievements.
- **Skills & Languages**: Custom star, dot, or progress-bar rating visuals.
- **Certificates & References**: Credentials and professional contact lists.
- **Tag-Cloud**: Colored keyword chips for tech stacks and frameworks.
- **Two-Column List**: Clean key-value lists for compact details.
- **Text Block**: Free-text fields for personal summaries.

### 3. Advanced UX & Drag-and-Drop
- **Group Reordering**: Reorder sections instantly using the drag handles (`⠿`).
- **Item Reordering**: Sort entries inside any section (e.g., individual skills or timeline items) using item drag handles.
- **Visibility Toggle (👁/🙈)**: Temporarily hide sections from the preview without losing their data.
- **Inline Title Renaming (✏)**: Edit section headers directly on the card title.

### 4. Layout Scale & Print Controls
- **Scale Control**: Individually adjust the font scale of each section to optimize space.
- **Zoom-to-Fit Page**: One-click automatic calculation that scales all sections proportionally so the CV fits exactly onto a single A4 page.
- **Perfect PDF Prints**: Media queries optimized for A4 portrait printing, ensuring full-bleed grid boxes and zero-margin page framing.

---

## 🛠 Tech Stack

- **Core**: Vanilla HTML5, CSS3 Custom Properties (Variables), JavaScript (ES Modules)
- **Tooling**: Vite (Dev Server), Node.js (Build/Compilation Script)

---

## 🚀 Getting Started

### Prerequisites
- Node.js (v18+)
- npm

### Installation
Clone the repository, navigate to the folder, and install the dependencies:
```bash
npm install
```

### Run Locally (Development)
Launch the development server with hot-reloading:
```bash
npm run dev
```
Open `http://localhost:5173` in your browser.

### Build / Compile Standalone HTML
Pack the entire application (JS, CSS, assets, and base JSON data) into a single standalone HTML file:
```bash
npm run build
```
The compiled, self-contained CV editor is exported to:
`dist/CV_compiled.html`

This file can be opened directly in any browser without a web server, making it fully portable.

---

## 📂 Project Structure

```
├── build.js              # Node compilation script (combines JS, CSS, and HTML template)
├── cv_data.json          # Default developer mockup data
├── index.html            # Main HTML template
├── package.json          # Dependency and script manager
├── src/
│   ├── main.js           # App entrypoint and page height calculators
│   ├── components/       # UI renderer scripts for each CV component type
│   │   ├── Editor.js     # Form editor layout, drag-drop sorting, and bindings
│   │   ├── Timeline.js
│   │   ├── Skills.js
│   │   └── ...
│   └── styles/           # CSS design systems and custom property variables
│       ├── base.css      # Core editor, layout, and print media rules
│       ├── theme-navy-timeline.css
│       └── ...
```

---

## 📄 License
This project is open-source and free to customize.
