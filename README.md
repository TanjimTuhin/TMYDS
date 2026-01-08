# TMYDS (Tell Me Your Deepest Secrets)

![TMYDS Preview](assets/preview.png)

## 🌌 Project Overview
**TMYDS** is an immersive, interactive 3D galaxy exploration experience built to allow users to share messages ("secrets") with the cosmos. Set in a procedurally generated universe, users can navigate through star clusters, view constellations, and discover hidden celestial bodies like our Solar System.

The project combines advanced 3D rendering with a meditative user interface to create a unique digital space for reflection and connection.

## ✨ Key Features
*   **Interactive 3D Galaxy:** A massive, procedurally generated starfield powered by Three.js and React Three Fiber.
*   **Procedural Content:** Every star is unique, with varying sizes, colors, and positions.
*   **Deep Zoom Exploration:** Seamless transition from galactic scale down to individual star systems.
*   **Solar System Discovery:** A hidden, detailed Solar System (Sun and planets) located at specific coordinates, visible upon close inspection.
*   **Dynamic Camera Controls:** Smooth pan, zoom, and rotation controls for effortless navigation.
*   **Visual Effects:** 
    - Custom shaders for star rendering.
    - Animated comets traversing the void.
    - Rotating asteroid belts.
    - Glowing galaxy core.
*   **Responsive UI:** Elegant overlay interface for searching, filtering, and interacting with stars.

## 🛠 Tech Stack
*   **Core:** React 18, TypeScript
*   **3D Engine:** Three.js, @react-three/fiber, @react-three/drei
*   **Styling:** Tailwind CSS
*   **Animations:** Framer Motion
*   **Build Tool:** Vite

## 🚀 Getting Started

### Prerequisites
*   Node.js (v16+)
*   npm or yarn

### Installation
```bash
# Clone the repository
git clone https://github.com/TanjimTuhin/TMYDS.git

# Navigate to project directory
cd TMYDS

# Install dependencies
npm install
```

### Running Locally
```bash
npm run dev
```
Open `http://localhost:5173` to view it in the browser.

## 🗺 Application Workflow

```mermaid
graph TD
    A[User Opens App] --> B{Loading Screen}
    B -- Assets Loaded --> C[Main 3D Scene]
    
    subgraph "Galaxy Interaction"
        C --> D[Explore/Pan/Zoom]
        C --> E[Search Star/Planet]
        C --> F[Click Star]
        
        E -- "Search 'Earth'" --> G[Camera Fly-to Solar System]
        F --> H[Open Info Panel]
    end
    
    subgraph "Rendering System"
        C --> I[Render Stars (Points)]
        C --> J[Render Comets/Effects]
        C --> K[Render Solar System (Proximity Check)]
        
        K -- "Zoom < 80" --> L[Show Planets & Orbits]
    end
```

## 📸 Functionality
*   **Navigation:** Use mouse wheel to zoom, left click to rotate, right click to pan.
*   **Search:** Use the top bar to find specific celestial bodies (e.g., "Solar", "Earth").
*   **Filters:** Toggle visibility of comets and asteroids using the filter dropdown.

## 🤝 Contributing
Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License
This project is open source.
