import fs from 'fs';
import path from 'path';

const WORKSPACE_DIR = process.cwd();
const DIST_DIR = path.join(WORKSPACE_DIR, 'dist');

function cleanJSContent(content) {
  // Strip import statements
  let cleaned = content.replace(/import\s+[\s\S]*?from\s+['"].*?['"];?/g, '');
  
  // Replace exports -> plain variable declarations
  cleaned = cleaned.replace(/export\s+function\s+/g, 'function ');
  cleaned = cleaned.replace(/export\s+async\s+function\s+/g, 'async function ');
  cleaned = cleaned.replace(/export\s+const\s+/g, 'const ');
  cleaned = cleaned.replace(/export\s+let\s+/g, 'let ');
  cleaned = cleaned.replace(/export\s+var\s+/g, 'var ');
  
  return cleaned;
}

function compile() {
  console.log('Compiling standalone CV...');

  // 1. Create dist directory
  if (!fs.existsSync(DIST_DIR)) {
    fs.mkdirSync(DIST_DIR);
  }

  // Copy photo to dist directory
  const photoSource = path.join(WORKSPACE_DIR, 'Me.png');
  const photoDest = path.join(DIST_DIR, 'Me.png');
  if (fs.existsSync(photoSource)) {
    fs.copyFileSync(photoSource, photoDest);
    console.log('Copied Me.png to dist/');
  }

  // 2. Read and parse cv_data.json
  const dataPath = path.join(WORKSPACE_DIR, 'cv_data.json');
  const cvData = JSON.parse(fs.readFileSync(dataPath, 'utf8'));

  // 3. Read CSS files
  const cssFiles = [
    'src/styles/base.css',
    'src/styles/theme-navy-timeline.css',
    'src/styles/theme-modern-minimalist.css',
    'src/styles/theme-classic-editorial.css'
  ];
  let compiledCSS = '';
  for (const file of cssFiles) {
    compiledCSS += `\n/* --- ${file} --- */\n`;
    compiledCSS += fs.readFileSync(path.join(WORKSPACE_DIR, file), 'utf8');
  }

  // 4. Read and clean JS files in dependency order
  const jsFiles = [
    'src/components/icons.js',
    'src/components/PersonalInfo.js',
    'src/components/Skills.js',
    'src/components/Languages.js',
    'src/components/Hobbies.js',
    'src/components/Timeline.js',
    'src/components/TextBlock.js',
    'src/components/TagCloud.js',
    'src/components/Certificates.js',
    'src/components/References.js',
    'src/components/TwoColumnList.js',
    'src/components/Editor.js',
    'src/main.js'
  ];
  let compiledJS = `\n// Inlined CV Data\nwindow.cvData = ${JSON.stringify(cvData, null, 2)};\n`;
  for (const file of jsFiles) {
    compiledJS += `\n// --- ${file} ---\n`;
    const rawJS = fs.readFileSync(path.join(WORKSPACE_DIR, file), 'utf8');
    compiledJS += cleanJSContent(rawJS);
  }

  // 5. Read index.html template
  const templatePath = path.join(WORKSPACE_DIR, 'index.html');
  let html = fs.readFileSync(templatePath, 'utf8');

  // Remove individual stylesheet links
  html = html.replace(/<link\s+rel="stylesheet"\s+href=".*?">/g, '');
  
  // Inject inlined CSS in head
  const cssStyleTag = `<style>\n${compiledCSS}\n</style>`;
  html = html.replace('</head>', `${cssStyleTag}\n</head>`);

  // Remove type=module script tag
  html = html.replace(/<script\s+type="module"\s+src=".*?"><\/script>/g, '');

  // Inject inlined JS before body closing tag
  const jsScriptTag = `<script>\n(function() {\n${compiledJS}\n})();\n</script>`;
  html = html.replace('</body>', `${jsScriptTag}\n</body>`);

  // 6. Write to dist/CV_compiled.html
  const outputPath = path.join(DIST_DIR, 'CV_compiled.html');
  fs.writeFileSync(outputPath, html, 'utf8');
  console.log(`Standalone CV compiled successfully to: ${outputPath}`);
}

compile();
