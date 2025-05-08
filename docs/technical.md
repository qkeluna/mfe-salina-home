# MFE Salina Home UI - Technical Documentation

## Development Environment

### Requirements

- Node.js v18+
- Yarn package manager (preferred over npm)
- Modern web browser with support for ES6+ features
- Docker (for containerized deployment)

### Local Setup

1. Clone the repository
2. Run `yarn install` to install dependencies
3. Create a `.env.local` file based on `.env.example` if needed
4. Run `yarn dev` to start the development server

### Build & Deployment

- Development: `yarn dev`
- Production build: `yarn build`
- Preview production build: `yarn preview`
- Linting: `yarn lint`
- Testing: `yarn test`
- Docker build: `docker build -f Dockerfile.{env} -t mfe-salina-home:{tag} .`

## Technology Stack

### Frontend Framework

- **React 18**: Core UI library
- **TypeScript**: Type-safe JavaScript
- **Vite**: Fast build tooling and development server

### UI Components & Styling

- **Tailwind CSS**: Utility-first CSS framework
- **Radix UI**: Accessible component primitives
- **shadcn/ui**: Component collection built on Radix UI
- **Styled Components**: CSS-in-JS styling solution
- **Framer Motion**: Animation library
- **Twin.macro**: Tailwind-in-JS styling solution

### State Management

- **Zustand**: Lightweight state management
- **React Query**: Server state management and caching

### Routing & Navigation

- **React Router DOM**: Client-side routing
- **History API**: Browser history management

### API Communication

- **Axios**: HTTP client for API requests
- **React-use-websocket**: WebSocket communication
- **Socket.io-client**: Real-time bidirectional event-based communication

### Storage

- **IndexedDB** (via idb-keyval and localforage): Client-side storage
- **Browser Local Storage**: Simple key-value storage for small data items

### Authentication

- **JWT**: Authentication token handling
- **OAuth2**: Integration with Google authentication

### UI Enhancement

- **React-dropzone**: File upload handling
- **React-player**: Media playback
- **Lottie-react**: Animation rendering
- **React-markdown**: Markdown rendering
- **React-joyride**: User onboarding tours

### Development Tools

- **ESLint**: Code quality and style enforcement
- **Prettier**: Code formatting
- **Vitest**: Unit testing
- **Patch-package**: Dependency patching

## Technical Architecture

### Key Design Patterns

1. **Micro Frontend Architecture**

   - Self-contained deployable unit
   - Integration with parent application through defined contracts
   - Isolated state management
   - Standardized communication patterns

2. **Component-Based Architecture**

   - Reusable UI components
   - Composition over inheritance
   - Clear separation of concerns
   - Component categorization (UI, custom, layout)

3. **Service Layer Pattern**

   - API service abstraction
   - Centralized request handlers
   - Error handling standardization
   - Data transformation and normalization

4. **Store Pattern (Zustand)**

   - Centralized state management
   - Action creators for state mutations
   - Selector pattern for accessing state
   - Domain-specific store segmentation

5. **Feature-Based Organization**
   - Features grouped by domain functionality
   - Encapsulated feature modules
   - Shared utilities and components
   - Clear feature boundaries

### File Structure

```
src/
├── assets/           # Static assets and icons
├── components/       # UI components
│   ├── customs/      # Application-specific components
│   └── ui/           # Generic UI components
├── config/           # Configuration constants
├── dataServices/     # API service layers
├── hooks/            # Custom React hooks
├── layouts/          # Page layout components
├── lib/              # Utilities and helpers
│   ├── helpers/      # Helper functions
│   ├── lang/         # Internationalization
│   ├── typings/      # TypeScript interfaces
│   └── utils/        # Utility functions
├── pages/            # Page components
│   ├── auths/        # Authentication pages
│   └── mainpages/    # Main application pages
├── providers/        # Context providers
├── routes/           # Routing configuration
├── routings/         # Route definitions
├── schema/           # Type definitions and validations
├── shared/           # Shared components
├── styles/           # Global styles
└── zustand/          # State management stores
    ├── actions/      # Store actions
    └── stores/       # Store definitions
```

## Technical Decisions

### Micro Frontend Approach

The decision to implement Salina Home UI as a micro frontend was made to:

- Enable independent development and deployment cycles
- Allow technology stack isolation and evolution
- Support team autonomy and parallel development
- Facilitate incremental updates and feature releases
- Improve maintainability through smaller, focused codebases

### State Management with Zustand

Zustand was chosen for state management because:

- It provides a simpler API compared to Redux
- It reduces boilerplate code while maintaining structure
- It offers excellent TypeScript integration
- It provides performance optimizations out of the box
- It has a small footprint and minimal dependencies

### Tailwind CSS with Twin.macro

The combination of Tailwind CSS and Twin.macro was selected to:

- Accelerate UI development through utility classes
- Enable style composition and reuse
- Maintain component styling co-location
- Provide styling consistency
- Support dark/light theme implementation

### Component Library Strategy

The project uses a combination of shadcn/ui, Radix UI, and custom components to:

- Leverage existing accessible component primitives
- Ensure consistent styling and behavior
- Reduce development time for common UI patterns
- Maintain flexibility for custom UI needs

### JWT Authentication

JWT-based authentication was implemented to:

- Support stateless authentication
- Enable cross-domain and cross-MFE authentication
- Provide standardized token handling
- Support role-based access control
- Facilitate secure communication with backend services

## Technical Constraints

### Browser Compatibility

- Requires modern browsers that support:
  - ES6+ JavaScript features
  - CSS Grid and Flexbox
  - Web Storage API
  - Fetch API
  - WebSockets
  - Modern DOM APIs

### Performance Considerations

- Bundle size management for initial load performance
- Code splitting for route-based lazy loading
- Performance impact of real-time communication
- Rendering optimization for complex UI components
- State management efficiency

### Cross-MFE Integration

- Communication standardization between MFEs
- Shared styling and design system adherence
- Authentication and state sharing
- Navigation and routing coordination
- Versioning and compatibility management

### Security Limitations

- Same-origin policy implications for MFE integration
- CORS configuration requirements
- JWT token storage and security
- XSS and CSRF protection measures
- Secure handling of sensitive user data

## Error Handling Strategy

1. **Input Validation**

   - Client-side validation before submission
   - Field-level error messaging
   - Form-level validation states
   - Zod schema validation

2. **API Error Handling**

   - Standardized error response format
   - HTTP status code interpretation
   - User-friendly error messages
   - Automatic retry mechanisms
   - Fallback UI states

3. **UI Error States**

   - Empty states for missing data
   - Loading states for pending operations
   - Error boundaries for component failures
   - Graceful degradation for feature unavailability

4. **Error Reporting**
   - Centralized error logging
   - Error context enrichment
   - User feedback collection
   - Error analytics and tracking
   - Integration with monitoring tools

## Testing Strategy

1. **Unit Testing**

   - Component testing with React Testing Library
   - Hook testing
   - Utility function testing
   - Store logic testing

2. **Integration Testing**

   - Feature workflow testing
   - Store integration testing
   - API service testing
   - Cross-component interaction testing

3. **End-to-End Testing**

   - Critical user flows
   - Cross-browser testing
   - Responsive design testing
   - Authentication and authorization testing

4. **Accessibility Testing**
   - WCAG compliance validation
   - Keyboard navigation testing
   - Screen reader compatibility
   - Color contrast and readability testing

## Future Technical Considerations

1. **Server-Side Rendering**

   - Implement SSR for improved initial load performance
   - SEO benefits for public-facing pages
   - Hybrid rendering approaches

2. **Advanced Authentication**

   - Multi-factor authentication
   - Enhanced SSO integration
   - Passwordless authentication options
   - Fine-grained permission controls

3. **Performance Optimization**

   - Bundle analysis and optimization
   - Image and asset optimization
   - Code splitting refinement
   - Virtual list implementation for large data sets

4. **Offline Capabilities**

   - Service worker implementation
   - Offline data synchronization
   - Progressive Web App features
   - Background processing

5. **Analytics and Monitoring**
   - User behavior tracking
   - Performance monitoring
   - Error tracking and reporting
   - Feature usage analytics
   - A/B testing infrastructure
