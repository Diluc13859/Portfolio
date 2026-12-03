ARNOLD MONTAÑEZ — COMPUTER SCIENCE PORTFOLIO
============================================

SIMPLE LOCAL SERVER (the command you requested)
------------------------------------------------
1. Install Python if it is not already installed.
2. Open the arnold-portfolio-2026 folder in File Explorer.
3. Click the address bar, type cmd, and press Enter.
4. In the Command Prompt window, run:

       python -m http.server 8000

5. Open this address in your browser:

       http://localhost:8000

6. Keep the Command Prompt window open while using the portfolio.
7. Press Ctrl+C in that window to stop the server.

Do not double-click index.html. Use http://localhost:8000 so the browser can
load the project files and check whether each expected file exists.

EXACT FOLDER STRUCTURE
----------------------
arnold-portfolio-2026/
|
|-- index.html
|-- styles.css
|-- app.js
|-- viewer.js
|
|-- image/
|   `-- grad.jpg                  <-- YOUR PROFILE PHOTO
|
|-- projects/
|   |-- popsy.html
|   |-- excavator.html
|   `-- shop/
|       `-- index.html
|
|-- video/
|   |-- testing_1.mp4
|   `-- testing_2.mp4
|
|-- STL files/
|   |-- 1st_design_p1.stl
|   |-- arnold_ring.stl
|   |-- bear_v2.stl
|   |-- leftarm.stl
|   |-- machinegun.stl
|   |-- sword_v1.stl
|   |-- sword_v2.stl
|   `-- sword_v3.stl
|
`-- links/
    `-- links.json              <-- Wokwi / external links list

FILES TO PROVIDE
----------------
PROFILE PHOTO:
  image/grad.jpg

HTML PROJECTS:
  projects/popsy.html
  projects/shop/index.html
  projects/excavator.html

VIDEOS:
  video/testing_1.mp4
  video/testing_2.mp4

STL MODELS:
  STL files/1st_design_p1.stl
  STL files/arnold_ring.stl
  STL files/bear_v2.stl
  STL files/leftarm.stl
  STL files/machinegun.stl
  STL files/sword_v1.stl
  STL files/sword_v2.stl
  STL files/sword_v3.stl

HOW FILE LOADING WORKS
----------------------
The portfolio checks these exact paths automatically. No Choose Files or
Choose Folder buttons are used. A project preview or 3D model becomes active
when the expected file is present. Missing items show AWAITING FILE instead
of a broken preview.

The shop project is expected at projects/shop/index.html. Keep its CSS, JS,
images, and other resources within projects/shop/ and preserve its relative
folder structure. The same applies to the other HTML projects.

EXTERNAL LINKS
--------------
The Wokwi cards are loaded from links/links.json. You can add, remove, or rename links there without editing the page.

VIDEOS
------
The two videos use native browser controls (play, pause, seek, volume). The
layout checks video dimensions after metadata loads and adjusts for portrait
or landscape orientation. MP4/H.264 is recommended for broad compatibility.

STL VIEWER
----------
The 3D viewer uses Three.js and STLLoader from jsDelivr CDN. An internet
connection and WebGL-capable browser are required for the 3D viewer. Drag to
rotate, mouse wheel to zoom, and right-click drag to pan.

PROJECT PREVIEWS
----------------
Use Live Preview to open a project inside the portfolio. Open file opens the
HTML directly in another tab. Supporting project assets must be included in
the correct relative paths. Projects requiring server-side code, external
services, or APIs may need their own backend to work fully.

GITHUB NOTE
-----------
This portfolio also works as a static GitHub Pages site if all required files
are committed to the repository. Files stored only on your PC are visible only
when you run the local server on your PC; a public GitHub website cannot read
files from your local hard drive.

PROFILE DETAILS INCLUDED
------------------------
Arnold Montañez
Dasmariñas, Cavite, Philippines
arnoldm439@gmail.com
09755982826
https://www.linkedin.com/in/arnold-monta%C3%B1ez-3943a6244/
BS Computer Science Graduate, 2025
Focus: Embedded Systems Development, C/C++, firmware, electronics prototyping,
debugging, and quality/reliability.
