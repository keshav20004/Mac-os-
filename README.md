# Keshav Bajpai - MacOS Interactive Portfolio OS

Welcome to my professional portfolio, reimagined as a fully functional, 3D-enhanced operating system inspired by MacOS. Built with cutting-edge web technologies, this project showcases my work as an **AI Engineer** building AI agents, RAG systems and MCP servers.

---

## 🖥️ The OS Experience

This isn't just a website; it's a browser-based environment featuring:
- **Boot & Login Sequence**: A realistic system startup experience.
- **Window Management**: A custom-built state management system using **Zustand** that allows dragging, resizing, minimizing, maximizing, and stacking multiple windows.
- **Living 3D Wallpaper**: A retro coupe driving an endless lakeside road at dusk, with wet-road reflections, soft shadows, light shafts, motion blur and a colour grade. Everything is generated in code (`components/wallpaper/`). It adjusts its resolution to the computer, rests when covered, and falls back to a flat version without WebGL.
- **Responsive**: Phones (upright or sideways), tablets, laptops and ultrawide screens.
- **3D Skill Universe**: An interactive Three.js cloud of expertise that responds to user navigation.
- **Functional Dock & Finder**: Navigate through professional assets just like a real desktop.
- **Terminal Integration**: A command-line interface for the "power users" to explore my bio and projects.

---

## 🛠️ Tech Stack

### Frontend Architecture
- **React 19**: Modern UI component architecture.
- **Zustand**: Lightweight, high-performance state management for windowing logic.
- **Framer Motion**: Smooth, spring-based animations and transitions.
- **Tailwind CSS**: Utility-first styling for the sleek MacOS aesthetic.

### 3D & Graphics
- **Three.js & React Three Fiber**: Powering the immersive 3D Skill Cloud.
- **React Three Drei**: Specialized helpers for 3D interactions.

---

## 📂 Project Structure

- `components/`: Modular UI components (MenuBar, Dock, Window system).
- `components/apps/`: Individual applications like `ExperienceApp`, `ProjectsApp`, and `TerminalApp`.
- `store/`: Zustand hooks for global system state.
- `constants.tsx`: Centralized source of truth for portfolio data. Edit this to update every app, including the Resume and Terminal.
- `public/Keshav_Bajpai_Resume.pdf`: The downloadable resume. Replace it when the resume changes.
- `types.ts`: TypeScript definitions for system-wide type safety.

---

## 🌟 Key Applications

- **📁 Finder**: Browse through my files and project categories.
- **🧠 Skill Universe**: A 3D orbital view of my technical stack.
- **💼 Career Journey**: A vertical timeline of my professional milestones.
- **📝 Resume**: A printable-style high-fidelity resume viewer.
- **💻 Terminal**: Explore my "file system" via standard CLI commands.

---

## 🚀 Run Locally

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # output in dist/
```

---

## 🤝 Connect With Me

- **Email**: [ikeshav62@gmail.com](mailto:ikeshav62@gmail.com)
- **LinkedIn**: [Keshav Bajpai](https://www.linkedin.com/in/keshav-bajpai-3409322b6/)
- **GitHub**: [@keshav20004](https://github.com/keshav20004)

---

*Designed and engineered with ❤️ by Keshav Bajpai.*
