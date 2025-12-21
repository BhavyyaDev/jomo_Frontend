
# TealPoster Studio - Project Documentation

## 1. Project Overview
**TealPoster Studio** is a high-fidelity React application designed for generating professional posters. It features a masonry gallery for selecting templates and a complex modal system for configuring generation options (Aspect Ratio, Strategy, Quality). The UI heavily relies on a "Teal/Dark" aesthetic with fluid animations and responsive behavior.

---

## 2. Core Entry Points & Configuration

### `App.tsx` (Main Controller)
*   **Role:** The root component and state container.
*   **Functionality:**
    *   Manages the Global State: `templates` (data), `selectedTemplate` (modal open/close), `designStyle` (switching between Creative, Minimalist, etc.).
    *   **Routing Logic:** Decides which Modal component to render based on the `designStyle` state.
    *   **Layout:** Renders the `Header` (Navigation), `Gallery` (Main Grid), and `Footer`.

### `types.ts`
*   **Role:** Type Definitions.
*   **Content:** Interfaces for `Template`, `PosterType`, `AspectRatio`, `ModalProps`. Defines the shape of data passed between components.

### `constants.ts`
*   **Role:** Static Data.
*   **Content:** `SAMPLE_TEMPLATES` (Mock data for gallery), `ASPECT_RATIOS`, `QUALITY_OPTIONS`, and helper text.

---

## 3. The "Creative Studio" Architecture (Primary Design)
This is the most complex and active part of the application, used when the "Creative" style is selected.

### `components/designs/CreativeStudioModal.tsx`
*   **Role:** The Orchestrator for the Creative Design flow.
*   **Key Responsibilities:**
    *   **Responsive Logic:** Renders `CreativeMobileView` for phones and a split-screen layout for Desktop.
    *   **State Machine:** Manages the workflow states: `config` (Step 1) -> `queue` (Step 2) -> `processing` (Step 3) -> `result`.
    *   **Simulation:** Mock API calls for generating and enhancing images.
*   **Contains:** 
    *   `CreativeMobileView` (Internal Component): The mobile-specific UI layout.
    *   `ErrorToast` (Internal Component): Notification system.

### `components/designs/creative/CreativeConfigPanel.tsx`
*   **Role:** The Form / Settings Panel.
*   **Location:** Inside the Drawer (Mobile) or Right Panel (Desktop).
*   **Features:**
    *   **Strategy Vibe:** Selection for 'Wishing', 'Awareness', 'CTA'.
    *   **Aspect Ratio:** Grid selection for 1:1, 9:16, etc.
    *   **Rendering Core:** Quality selection (0.5x, 1x, 2x) with time estimates.
    *   **Render Button:** Triggers the generation process.

### `components/designs/creative/ProcessingStatusPanel.tsx`
*   **Role:** The Loading & Result Screen.
*   **Features:**
    *   **Fluid Animation:** Uses `BackgroundGradientAnimation` to show the "AI Thinking" state.
    *   **Progress Bar:** Shows generation steps (e.g., "Analyzing Geometry").
    *   **Result View:** Displays the generated images.
    *   **Immersive Mode:** Full-screen image viewer.
    *   **Enhance Logic:** Handles the "Enhance" button animation and logic.

---

## 4. Visualizers & Concepts (Queue Animations)
These components are used to display "Queue" states—animations shown while the user waits for their "turn" to generate.

### `components/concepts/DeckQueueModal.tsx`
*   **Role:** A 3D card stack animation.
*   **Usage:** Used as an overlay in `CreativeStudioModal` when `viewState === 'queue'`.
*   **Logic:** Cycles through cards with different z-indexes to simulate shuffling.

### Other Concept Modals
*   `StreamQueueModal.tsx`: Horizontal scrolling marquee of templates.
*   `AscentQueueModal.tsx`: Floating lanterns animation.
*   `IgniteQueueModal.tsx`: Burning fuse animation.
*   `GatheringSparksModal.tsx`: Particle attraction animation.
*   `HolographicTicketModal.tsx`: 3D rotating ticket.
*   `VIPLoungeModal.tsx`: Glowing access card.

---

## 5. Other Design Styles (Legacy/Alternative Views)
These are alternative modal layouts swappable via the top navigation bar in `App.tsx`.

*   **`components/designs/MinimalistModal.tsx`:** A cleaner, wireframe-style layout.
*   **`components/designs/ModernModal.tsx`:** A split-screen layout with large typography (precursor to CreativeStudio).
*   **`components/designs/AdaptiveStudioModal.tsx`:** An earlier version of the responsive logic (wraps `MobileStudioModal` or uses desktop layout).
*   **`components/designs/MobileStudioModal.tsx`:** Dedicated mobile-only layout logic.

---

## 6. Shared Components

### `components/Gallery.tsx`
*   **Role:** The main landing page grid.
*   **Features:** Masonry layout (via CSS columns), Infinite Scroll detection, and Hover effects on cards.

### `components/shared/ModalOverlay.tsx`
*   **Role:** The wrapper for all modals.
*   **Features:** Handles the black backdrop, backdrop blur, and locking the body scroll when a modal is open.

### `components/ui/background-gradient-animation.tsx`
*   **Role:** The fluid blob background.
*   **Usage:** Used inside `ProcessingStatusPanel` to create the teal/purple moving gradient effect.

---

## 7. Styles & Utilities

### `index.html` (Tailwind Config)
*   Contains the `tailwind.config` script defining the specific color palette:
    *   `primary`: Deep Teal/Black (#1a2423)
    *   `accent`: Electric Cyan (#00dfd8)
    *   `font-family`: Plus Jakarta Sans

### `lib/utils.ts`
*   Contains `cn` (ClassValue), a helper for merging Tailwind classes conditionally.

