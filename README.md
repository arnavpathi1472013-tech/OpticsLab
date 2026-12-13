<div align="center">

  <img src="logo.png" alt="OpticalLab Logo" width="480" />

  <h1>OpticalLab — Interactive Ray Diagram Simulator</h1>

  <p>

    <strong>Explore the physics of light in real time.</strong><br/>

    A clean, interactive geometric optics simulator for spherical mirrors, plane mirrors, and thin lenses built with HTML5 Canvas and vanilla JavaScript.

  </p>



  <!-- Topic & Category Badges -->

  <p>

    <img src="https://img.shields.io/badge/SCIENCE-38bdf8?style=for-the-badge&logo=atom&logoColor=white" alt="Science" />

    <img src="https://img.shields.io/badge/PHYSICS-34d399?style=for-the-badge" alt="Physics" />

    <img src="https://img.shields.io/badge/OPTICS-818cf8?style=for-the-badge" alt="Optics" />

    <img src="https://img.shields.io/badge/PRACTICAL-fb7185?style=for-the-badge" alt="Practical" />

    <img src="https://img.shields.io/badge/SIMULATOR-a78bfa?style=for-the-badge" alt="Simulator" />

  </p>



  <!-- Tech Stack Badges -->

  <p>

    <img src="https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white" alt="HTML5" />

    <img src="https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white" alt="CSS3" />

    <img src="https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black" alt="JavaScript" />

    <img src="https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />

  </p>

</div>



---



## ✨ Key Features



- **🔭 All 5 Core Optical Elements:** Switch seamlessly between **Concave Mirror**, **Convex Mirror**, **Plane Mirror**, **Convex Lens**, and **Concave Lens**.

- **🎯 6 Textbook Preset Positions:** One-click presets for every standard ray diagram case (*At Infinity $\infty$*, *Beyond $C/2F$*, *At $C/2F$*, *Between $C$ & $F$*, *At $F$*, and *Between $F$ & $P/O$*).

- **🌀 Dynamic Curvature & Aperture:** Adjusting the **Focal Length ($|f|$)** or **Aperture Size** physically reshapes the mirror arc or lens thickness on the canvas in real time.

- **🖐️ Direct Canvas Manipulation:** Click or touch-drag the blue object arrow directly on the canvas to slide its position ($u$) or drag its tip to resize its height ($h_o$).

- **📐 Complete Cardinal Labellings:** Crisp, color-coded markers for **Pole ($P$)**, **Optical Center ($O$)**, **Principal Focus ($F, F_1, F_2$)**, **Center of Curvature ($C, 2F_1, 2F_2$)**, and the **Principal Axis**.

- **🌈 Color-Coded Directional Rays:**

  - 🟡 **Amber:** Incident rays from the object

  - 🟢 **Emerald:** Real reflected / refracted rays

  - 🔴 **Rose (Dashed):** Virtual ray extensions behind mirrors or lenses

  - Includes a **3rd Ray** toggle to inspect the Focus / Center of Curvature ray.

- **📊 Live New Cartesian Sign Convention Readout:** Instant calculation of $u$, $v$, $f$, Radius of Curvature ($R$), image height ($h_i$), linear magnification ($m$), and image nature (*Real/Virtual*, *Inverted/Erect*, *Magnified/Diminished*).



---



## 🧮 Underlying Physics & Sign Convention



OpticalLab strictly follows the **New Cartesian Sign Convention** (light travels from left to right; origin at $P$ or $O$; object placed on the left with $u < 0$):



| Optical Element | Governing Formula | Magnification ($m$) | Focal Length ($f$) |

| :--- | :---: | :---: | :---: |

| **Spherical Mirrors** | $\frac{1}{f} = \frac{1}{v} + \frac{1}{u}$ | $m = -\frac{v}{u} = \frac{h_i}{h_o}$ | Concave: $f < 0$ \| Convex: $f > 0$ |

| **Thin Lenses** | $\frac{1}{f} = \frac{1}{v} - \frac{1}{u}$ | $m = \frac{v}{u} = \frac{h_i}{h_o}$ | Convex: $f > 0$ \| Concave: $f < 0$ |

| **Plane Mirror** | $v = -u$ | $m = +1$ | $f = \infty$ |



---



## 📁 Project Structure



The codebase is modularized into clean, lightweight files with zero build-step dependencies:



```text

OpticalLab/

├── index.html      # Main UI layout, controls panel, and canvas container

├── styles.css      # Custom range sliders, scrollbars, and touch-action styles

├── optics.js       # Shared state, 6 preset definitions, and Cartesian physics math

├── renderer.js     # High-DPI HTML5 Canvas engine for devices, labels, and ray tracing

├── main.js         # Event listeners, sliders, zoom controls, and mouse/touch dragging

├── logo.png        # Official OpticalLab emblem

└── README.md       # Project documentation

```



---



## 🚀 Getting Started & Deployment



### Run Locally

No package manager or bundler required! Just clone the repository and open `index.html` in any modern browser:



```bash

git clone https://github.com/YOUR_USERNAME/OpticalLab.git

cd OpticalLab

# Open index.html directly in your browser or use VS Code Live Server

```



### Deploy on GitHub Pages

1. Push all project files to your GitHub repository.

2. Go to **Settings → Pages**.

3. Under **Build and deployment**, select **Deploy from a branch**, choose `main` (or `master`) and `/ (root)`, then click **Save**.

4. Your live simulator will be online in seconds!



---



<div align="center">

  <sub>Built for students, educators, and physics enthusiasts.</sub>

</div>
