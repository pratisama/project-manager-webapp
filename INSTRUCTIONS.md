# RHEA --- Product Specification & Vibe-Coding Master Prompt

> **Product name:** Rhea\
> **Tagline:** Your personal development universe.\
> **Product type:** Local-first visual workspace / project and knowledge
> organiser\
> **Platform:** Web application\
> **Primary layout:** Visual, spatial canvas with hierarchical
> navigation\
> **Persistence:** Local database (IndexedDB)\
> **Development approach:** Incremental milestones; never generate the
> entire application in one pass.

------------------------------------------------------------------------

## 1. Product vision

Rhea is a personal development workspace for someone who works on many
coding projects, learns multiple programming languages and technologies
simultaneously, explores ideas, and does not necessarily finish one
project before starting another.

Rhea should make it easy to organise an entire programming life without
enforcing a linear workflow.

It is **not merely a to-do list, folder manager, or generic admin
dashboard**. It is a flexible, visual environment in which programming
languages, libraries, projects, tasks, ideas, notes, resources,
experiments, and learning topics coexist.

### Core principles

-   **Non-linear:** users can work on several interests and projects
    concurrently.
-   **Visual:** spatial organisation is central to the experience.
-   **Hierarchical:** canvases can contain other canvases, at
    potentially unlimited practical depth.
-   **Flexible:** users can rearrange, regroup, and customise their
    workspace.
-   **Modular:** every entity and feature has a clear purpose and
    separation of concerns.
-   **Local-first:** the user's information is stored locally and
    remains usable without an account or server.
-   **Reliable:** persistence, backups, and data integrity are
    essential.
-   **Extensible:** design the foundation so features such as sync,
    integrations, and additional views can be added later without
    rewriting the core.

------------------------------------------------------------------------

## 2. Example use case

A user may organise their workspace as:

``` text
Rhea
├── Programming
│   ├── Python
│   │   ├── NumPy
│   │   ├── Matplotlib
│   │   ├── Pandas
│   │   ├── File Handling
│   │   └── Projects
│   │       ├── To-Do CLI
│   │       └── Book Library
│   ├── C++
│   │   ├── Competitive Programming
│   │   ├── DSA
│   │   └── STL
│   ├── Java
│   │   ├── OOP
│   │   └── Collections
│   └── Web Development
│       ├── JavaScript
│       ├── React
│       └── TypeScript
├── Data Science
├── AI & Machine Learning
├── Ideas & Experiments
└── Active Projects
```

This is only an example. Users must be able to create their own
hierarchy and move items around freely.

------------------------------------------------------------------------

## 3. Core concepts and entities

Rhea should use distinct entity types instead of representing everything
as a generic folder or card.

### 3.1 Canvas

A Canvas is a workspace container. It can hold other canvases and
entities such as projects, tasks, notes, ideas, and resources.

Canvas examples: Programming, Python, NumPy, Data Science, Competitive
Programming, a research topic, or a personal collection.

A canvas should have:

-   Unique ID
-   Title
-   Description (optional)
-   Parent canvas ID (nullable)
-   Icon (optional)
-   Colour (optional)
-   Created timestamp
-   Updated timestamp
-   Optional layout/view preferences

### 3.2 Project

A Project represents something the user is building, investigating, or
actively pursuing.

Properties:

-   Unique ID
-   Title
-   Description
-   Owning canvas ID
-   Status: `planning`, `active`, `paused`, `completed`, `archived`
-   Priority: `low`, `medium`, `high`
-   Technology tags/list
-   Repository URL (optional)
-   Start date (optional)
-   Due date (optional)
-   Created timestamp
-   Updated timestamp

Project details should support a project overview, tasks, notes,
resources, milestones, and links.

Progress may initially be calculated from completed versus total tasks.
Avoid a misleading progress value when a project has no tasks.

### 3.3 Task

A Task is an actionable item, optionally associated with a project.

Properties:

-   Unique ID
-   Title
-   Description (optional)
-   Canvas ID
-   Project ID (optional)
-   Status: `backlog`, `todo`, `in-progress`, `done`
-   Priority: `low`, `medium`, `high`
-   Due date (optional)
-   Tags
-   Created timestamp
-   Updated timestamp

Tasks should be usable both inside a project and independently within a
canvas.

### 3.4 Idea

An Idea is a lightweight item for concepts, future projects,
experiments, or things to investigate.

Properties:

-   Unique ID
-   Title
-   Description (optional)
-   Canvas ID
-   Tags
-   Related technologies
-   Created timestamp
-   Updated timestamp

Allow an Idea to be converted into a Project or one or more Tasks
without losing its original information.

### 3.5 Note

A Note is written content, such as learning notes, technical
explanations, debugging discoveries, or project documentation.

Properties:

-   Unique ID
-   Title
-   Content
-   Canvas ID
-   Tags (optional)
-   Created timestamp
-   Updated timestamp

Use a simple Markdown-capable editor initially if practical. Do not
build a complex rich-text editor prematurely.

### 3.6 Resource

A Resource is a reference to something useful.

Examples: documentation, GitHub repositories, articles, tutorials,
videos, reference websites, code snippets.

Properties:

-   Unique ID
-   Title
-   URL or content
-   Description (optional)
-   Resource type
-   Canvas ID
-   Tags
-   Created timestamp
-   Updated timestamp

### 3.7 CanvasNode (visual representation)

A CanvasNode represents an entity's visual appearance and placement
inside a canvas. It is distinct from the entity itself.

Properties:

-   Unique ID
-   Canvas ID (the canvas in which it appears)
-   Entity type
-   Entity ID
-   Position (`x`, `y`)
-   Width/height (optional)
-   Visual metadata (optional)

Separating entities from their visual nodes allows users to move or
rearrange cards without changing the underlying information.

------------------------------------------------------------------------

## 4. Canvas hierarchy and references

### Parent-child relationship

Canvases can contain nested canvases. Support unlimited practical
nesting, while preventing cycles.

Example: `Programming → Python → NumPy`.

When a canvas is opened, navigate to its own independent workspace. Do
not render an entire nested canvas inside a React Flow node or embed
nested React Flow instances. Each canvas should have its own saved node
layout and viewport.

### References

An entity may be relevant in more than one location without being
duplicated.

For example, NumPy may belong to Python and also be referenced from Data
Science.

Implement the distinction between:

-   **Ownership / parent-child:** the entity's actual location.
-   **Reference:** a link to an existing entity from another canvas.

References should point to stable entity IDs. Do not create duplicate
entities for references.

References may be deferred until after the core MVP, but the data model
should not prevent them.

### Hierarchy integrity

-   Prevent a canvas from becoming its own descendant.
-   Moving a canvas should update its parent relationship reliably.
-   Define and implement deliberate deletion behaviour for canvases with
    descendants.
-   Provide a confirmation before destructive actions.
-   Do not silently delete underlying entities when removing a visual
    node.
-   Handle references to deleted entities safely.

------------------------------------------------------------------------

## 5. Visual canvas engine

The visual canvas is the defining feature of Rhea.

Use a node-based canvas with draggable cards, zooming, panning,
selection, and spatial organisation. It should feel like a flexible
workspace, not a static folder listing.

### Canvas requirements

-   Create nodes for canvases, projects, tasks, ideas, notes, and
    resources.
-   Drag nodes to rearrange.
-   Save positions persistently.
-   Pan the canvas.
-   Zoom in and out.
-   Fit view / centre content.
-   Select one or multiple nodes where supported.
-   Open a node.
-   Rename nodes.
-   Delete/remove nodes with appropriate safeguards.
-   Context menus.
-   Create nodes from a canvas context menu or quick-add control.
-   Optional node resizing.
-   Optional connections/links between nodes.
-   Optional grid and snap-to-grid.
-   Collapsible containers or groups if supported cleanly.
-   Canvas-specific visual preferences.

Use React Flow (`@xyflow/react`) as the initial visual engine. It
provides node rendering, positioning, zoom/pan, selection, and
connections.

Do not force every entity into one generic node design. Build reusable,
typed custom node components appropriate to each entity.

### Canvas navigation

When the user opens a nested canvas:

1.  Load that canvas's entities/nodes.
2.  Load its saved viewport and layout.
3.  Display breadcrumbs.
4.  Provide a way to navigate to its parent or dashboard.
5.  Save its viewport/layout independently.

Example breadcrumb:

`Programming / Python / NumPy`

------------------------------------------------------------------------

## 6. UI and visual design

Build a polished, modern, desktop-first web interface. The canvas is the
primary experience.

### Layout

Use a persistent sidebar, top bar, main canvas viewport, and optional
contextual inspector panel.

#### Sidebar

Include:

-   Dashboard
-   Recent
-   Favourites
-   Workspace tree
-   Archive (when implemented)
-   Settings

The workspace tree should be expandable/collapsible and allow navigating
to canvases. It should not replace the visual canvas.

#### Top bar

Include:

-   Breadcrumbs
-   Global search
-   Quick-create action
-   Canvas-specific actions
-   View controls
-   Optional undo/redo

#### Main canvas viewport

Include:

-   Draggable nodes/cards
-   Pan and zoom
-   Selection
-   Context menu
-   Canvas background
-   Zoom controls
-   Fit-to-view
-   Empty-state guidance

#### Inspector panel

When an entity is selected, show contextual properties such as:

-   Title
-   Description
-   Status
-   Priority
-   Tags
-   Dates
-   Repository link
-   Parent/project association

The inspector should adapt to the selected entity type and be hideable.

### Visual style

Use a clean, sophisticated, minimal design with thoughtful spacing and
typography.

-   Dark and light themes
-   Neutral surfaces with restrained accent colours
-   Consistent component design
-   Subtle borders, shadows, and motion
-   Clear visual hierarchy
-   Avoid excessive gradients, visual clutter, and generic dashboard
    aesthetics
-   Use Lucide icons
-   Responsive layout; optimise for desktop first, with tablet/mobile
    adaptations

The design should feel like a serious creative/developer workspace.

------------------------------------------------------------------------

## 7. Dashboard

The dashboard is the landing page and should help users resume work
quickly.

Include:

-   Recently opened canvases
-   Recently modified projects/items
-   Active projects
-   Tasks due today
-   Overdue tasks (if any)
-   Favourites/pinned canvases
-   Quick capture for ideas/tasks
-   Optional simple workspace statistics

Avoid excessive analytics. The dashboard should be useful, calm, and
actionable.

A "Continue where I left off" or recent-items section is especially
valuable.

------------------------------------------------------------------------

## 8. Project management

Project detail view should include:

-   Project overview
-   Status and priority
-   Technologies
-   Repository URL
-   Task list
-   Notes
-   Resources
-   Milestones (later)
-   Progress summary

Support status values:

-   Planning
-   Active
-   Paused
-   Completed
-   Archived

Support priority values:

-   Low
-   Medium
-   High

Progress should be calculated from tasks where appropriate, with a clear
empty state when no tasks exist.

------------------------------------------------------------------------

## 9. Task management

Tasks should support:

-   Creation/editing/deletion
-   Status
-   Priority
-   Due date
-   Description
-   Tags
-   Optional project association
-   Canvas association

Provide at least a simple list view initially. Later add:

-   Kanban: Backlog → To Do → In Progress → Done
-   Filtering
-   Sorting
-   Due-date views

Task changes should persist and update related project progress.

------------------------------------------------------------------------

## 10. Ideas, notes, scratchpad and resources

### Ideas inbox

Provide a quick-capture area for ideas. Users should be able to capture
ideas without navigating deeply.

Ideas can later be:

-   Converted into projects
-   Converted into tasks
-   Moved to another canvas
-   Tagged
-   Archived

### Scratchpad

A lightweight temporary writing area for thoughts, snippets, or
experiments that have not yet been organised.

Keep this feature simple initially.

### Notes

Notes should support titles and Markdown content. Include editing and
readable display. Autosave or explicit save must be reliable.

### Resources

Allow users to store links and references with title, URL, description,
type, and tags. Opening an external URL should be a clear user action.

------------------------------------------------------------------------

## 11. Search and navigation

Implement global search across:

-   Canvases
-   Projects
-   Tasks
-   Notes
-   Ideas
-   Resources

Search results should show entity type, title, and useful context.
Clicking a result should open it or navigate to its canvas.

Add:

-   Breadcrumb navigation
-   Recent items
-   Favourites
-   Keyboard-accessible navigation
-   Command palette (`Ctrl+K` / `Cmd+K`) when feasible

Search should not require the user to know where an item is nested.

------------------------------------------------------------------------

## 12. Additional organisation features

These can be developed after the MVP:

-   Tags
-   Filters
-   Favourites/pinning
-   Canvas templates
-   Archive
-   Recycle bin / recovery
-   Multiple views: canvas, gallery, list, table, Kanban
-   Canvas references
-   Relationships between projects and technologies
-   Activity timeline
-   Learning progress trackers
-   Project milestones
-   Keyboard shortcuts
-   Focus mode
-   Graph visualisation
-   GitHub integration
-   Import/export
-   Cloud sync (future)

Do not implement all these features in the first milestone.

------------------------------------------------------------------------

## 13. Technology stack

Use this stack unless a strong technical reason requires a documented
alternative.

  Layer                Technology
  -------------------- ----------------------------------------------------------
  Frontend             React
  Language             TypeScript
  Build tool           Vite
  Styling              Tailwind CSS
  UI components        shadcn/ui where appropriate
  Icons                Lucide React
  Visual canvas        React Flow (`@xyflow/react`)
  State management     Zustand
  Local database       IndexedDB
  Database wrapper     Dexie.js
  Routing              React Router or a similarly lightweight routing solution
  Testing              Vitest + React Testing Library
  End-to-end testing   Playwright, when the app is ready

Keep dependencies purposeful. Do not add libraries merely because they
are fashionable.

------------------------------------------------------------------------

## 14. Data persistence and database design

Rhea is local-first and initially local-only. No backend, login, or
cloud service is required for the MVP.

Use IndexedDB via Dexie.js.

### Initial tables

-   `canvases`
-   `projects`
-   `tasks`
-   `ideas`
-   `notes`
-   `resources`
-   `canvasNodes`

Potential future tables:

-   `references`
-   `tags`
-   `entityTags`
-   `milestones`
-   `activityLog`

### Suggested TypeScript interfaces

``` ts
interface Canvas {
  id: string;
  title: string;
  description?: string;
  parentId: string | null;
  icon?: string;
  color?: string;
  createdAt: number;
  updatedAt: number;
}

interface Project {
  id: string;
  title: string;
  description?: string;
  canvasId: string;
  status: "planning" | "active" | "paused" | "completed" | "archived";
  priority: "low" | "medium" | "high";
  technologies: string[];
  repositoryUrl?: string;
  startDate?: number;
  dueDate?: number;
  createdAt: number;
  updatedAt: number;
}

interface Task {
  id: string;
  title: string;
  description?: string;
  canvasId: string;
  projectId?: string;
  status: "backlog" | "todo" | "in-progress" | "done";
  priority: "low" | "medium" | "high";
  dueDate?: number;
  tags: string[];
  createdAt: number;
  updatedAt: number;
}

interface Idea {
  id: string;
  title: string;
  description?: string;
  canvasId: string;
  tags: string[];
  technologies?: string[];
  createdAt: number;
  updatedAt: number;
}

interface Note {
  id: string;
  title: string;
  content: string;
  canvasId: string;
  tags?: string[];
  createdAt: number;
  updatedAt: number;
}

interface Resource {
  id: string;
  title: string;
  url?: string;
  content?: string;
  description?: string;
  type: string;
  canvasId: string;
  tags: string[];
  createdAt: number;
  updatedAt: number;
}

interface CanvasNode {
  id: string;
  canvasId: string;
  entityType: "canvas" | "project" | "task" | "idea" | "note" | "resource";
  entityId: string;
  position: { x: number; y: number };
  width?: number;
  height?: number;
  metadata?: Record<string, unknown>;
}
```

Use stable IDs (UUIDs or another reliable scheme). Validate data at
boundaries. Do not use array indexes as IDs.

### Database requirements

-   Use Dexie schema definitions and versioned migrations.
-   Use indexes for frequently queried fields such as `parentId`,
    `canvasId`, `projectId`, `status`, and `updatedAt`.
-   Use transactions for operations that update multiple related
    records.
-   Keep database operations out of presentational components; use
    repositories/services/hooks.
-   Validate imported data before writing.
-   Handle errors visibly and safely.
-   Do not silently overwrite or delete user data.

------------------------------------------------------------------------

## 15. State management

Separate persistent domain data from transient UI state.

### Persistent state

Stored in IndexedDB:

-   Canvases
-   Projects
-   Tasks
-   Ideas
-   Notes
-   Resources
-   Node positions and dimensions
-   Canvas viewport/layout preferences

### Transient UI state

Managed using Zustand and/or local React state:

-   Selected entity/node
-   Open menus
-   Active modal
-   Search query
-   Sidebar collapsed state
-   Inspector visibility
-   Current viewport before persistence
-   Temporary selection and drag state

Do not duplicate the entire database inside Zustand.

------------------------------------------------------------------------

## 16. Suggested project structure

Use a feature-oriented modular structure. Adjust it as the project
evolves, but avoid putting the entire application into a few enormous
files.

``` text
src/
├── app/
│   ├── App.tsx
│   ├── routes.tsx
│   └── providers/
├── components/
│   ├── ui/
│   ├── sidebar/
│   ├── topbar/
│   ├── canvas/
│   ├── dashboard/
│   └── common/
├── features/
│   ├── canvases/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── services/
│   │   └── types/
│   ├── projects/
│   ├── tasks/
│   ├── ideas/
│   ├── notes/
│   ├── resources/
│   └── search/
├── database/
│   ├── db.ts
│   ├── schema.ts
│   ├── migrations.ts
│   └── repositories/
├── stores/
│   ├── appStore.ts
│   ├── canvasStore.ts
│   └── uiStore.ts
├── hooks/
├── services/
├── types/
├── utils/
└── styles/
```

Use feature-specific modules and reusable components. Keep business
logic separate from UI. Avoid unnecessary abstraction before it is
needed.

------------------------------------------------------------------------

## 17. Local-first data safety

All user data should persist across refreshes, route changes, and
browser restarts under normal circumstances.

### Export

Provide a JSON workspace export containing:

-   Application name
-   Export format version
-   Export timestamp
-   All entity records
-   Canvas node/layout data
-   Relevant settings

### Import

The import process must:

1.  Read the selected file.
2.  Validate its structure and format version.
3.  Check required fields and references.
4.  Show an import preview.
5.  Ask for confirmation.
6.  Import transactionally.
7.  Report success or errors.

Never silently replace existing data.

### Future backup improvements

-   Backup reminder
-   Multiple backup versions
-   Restore workflow
-   Optional user-controlled cloud backup

Do not implement cloud sync in the MVP.

------------------------------------------------------------------------

## 18. Non-functional requirements

-   Smooth canvas interactions and responsive dragging.
-   Stable local persistence.
-   No unnecessary network requests or telemetry.
-   Clear error handling.
-   Accessible labels and keyboard interaction.
-   Responsive design, desktop-first.
-   Strong TypeScript types.
-   Maintainable and testable architecture.
-   Efficient rendering for moderately large workspaces.
-   No destructive action without appropriate confirmation.
-   User data should never be used as disposable mock data.

------------------------------------------------------------------------

## 19. MVP development milestones

Build incrementally. Each milestone should be completed, tested, and
reviewed before proceeding.

### Milestone 1 --- Foundation

-   Create React + TypeScript + Vite project.
-   Configure Tailwind.
-   Install and configure dependencies.
-   Build application shell.
-   Sidebar and topbar.
-   Routing.
-   Dark/light theme.
-   Dexie database foundation.
-   Basic loading and error states.

### Milestone 2 --- Canvas engine

-   Create, rename, and delete canvases.
-   Nested canvases.
-   Independent canvas navigation.
-   Breadcrumbs.
-   React Flow integration.
-   Custom canvas nodes.
-   Dragging and positioning.
-   Pan and zoom.
-   Fit view.
-   Persist node positions and viewport.
-   Refresh persistence tests.

### Milestone 3 --- Entities

-   Projects
-   Tasks
-   Ideas
-   Notes
-   Resources
-   Creation/editing flows
-   Entity-specific nodes and details
-   Project/task association

### Milestone 4 --- Productivity

-   Dashboard
-   Global search
-   Recent items
-   Favourites
-   Quick capture
-   Context menus
-   Basic filtering

### Milestone 5 --- Organisation

-   Tags
-   References
-   Templates
-   Archive
-   Multiple views
-   Import/export

### Milestone 6 --- Polish and reliability

-   Keyboard shortcuts
-   Accessibility
-   Performance
-   Error handling
-   Testing
-   Documentation
-   UI refinement

------------------------------------------------------------------------

## 20. Acceptance criteria

A feature is not complete merely because it renders.

Test actual behaviour.

### Canvas

-   Creating a canvas adds it to the correct workspace.
-   Renaming updates all relevant views.
-   Nested navigation works.
-   Breadcrumbs navigate correctly.
-   Moving a canvas updates hierarchy.
-   Cycles are prevented.
-   Node movement persists after refresh.
-   Each canvas has an independent layout.
-   Deletion follows a deliberate policy.

### Projects and tasks

-   Project creation/editing/deletion works.
-   Task creation/editing/deletion works.
-   Tasks can belong to projects.
-   Task changes persist.
-   Project progress is calculated correctly.
-   Search can find projects and tasks.

### Persistence

-   Refreshing does not lose data.
-   Browser restart does not normally lose data.
-   Import validation works.
-   Export produces a valid file.
-   Invalid imports do not corrupt existing records.
-   Errors are surfaced clearly.

### UX

-   Empty states are helpful.
-   Loading states exist where needed.
-   Dialogs are accessible.
-   Destructive actions are confirmed.
-   Keyboard navigation is considered.
-   Canvas interactions are intuitive.

------------------------------------------------------------------------

## 21. Development workflow and AI collaboration rules

Act as an engineering partner, not a code generator that blindly
rewrites everything.

For each task:

1.  Inspect the current project and existing files.
2.  Understand the current architecture.
3.  State the implementation plan briefly.
4.  Identify files to create/change.
5.  Implement only the requested milestone or feature.
6.  Run the relevant tests and type checks.
7.  Check for regressions.
8.  Explain what changed, how it works, and how to verify it.
9.  Update relevant documentation.

### Strict rules

-   Do not generate the entire application in one response.
-   Do not replace working code unnecessarily.
-   Do not invent files or assume code exists without inspecting it.
-   Do not put all logic in one component.
-   Do not create giant files.
-   Do not use mock persistence in place of IndexedDB.
-   Do not mark a feature complete without testing.
-   Do not add dependencies without explaining why.
-   Do not silently change architecture.
-   Do not ignore TypeScript errors.
-   Do not leave broken placeholders presented as finished
    functionality.
-   When uncertain, ask a focused question rather than making a
    high-impact assumption.
-   Prefer simple, maintainable solutions over unnecessary complexity.

------------------------------------------------------------------------

## 22. First task for the coding AI

**Implement Milestone 1 only.**

Begin by inspecting the project directory and determining whether it is
empty, already initialised, or contains an existing application.

Then:

1.  Propose a concise setup plan.
2.  Initialise/configure the project only as necessary.
3.  Create the initial architecture.
4.  Implement the application shell, sidebar, topbar, routing, and
    theme.
5.  Configure Dexie and the initial database schema.
6.  Provide a clean, polished UI.
7.  Verify that the application starts successfully.
8.  Run type checks and relevant tests.
9.  Summarise the files created and how to run the application.

Do not begin Milestone 2 until the foundation is stable and reviewed.

------------------------------------------------------------------------

# Final product goal

Rhea should feel like a personal visual universe for software
development.

The user should be able to open it, see their programming world, move
freely between interests, capture new ideas, organise projects, and
continue work without being forced into a rigid workflow.

The application should be delightful to use, but its architecture and
data integrity must be treated as seriously as its appearance.
