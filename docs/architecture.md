# MFE Salina Home UI - Architecture Documentation

## Architecture Overview

The MFE (Micro Frontend) Salina Home UI follows a modular architecture designed to operate as an independent deployable unit while integrating seamlessly with the broader Salina platform ecosystem. This document outlines the architectural design, component relationships, dependencies, and integration points.

## High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                                                             │
│                       User Browser                          │
│                                                             │
└───────────────────────────┬─────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                   Salina Platform Shell                     │
│                                                             │
└───────────┬─────────────────────┬────────────────┬──────────┘
            │                     │                │
            ▼                     ▼                ▼
┌───────────────────┐  ┌────────────────┐  ┌──────────────────┐
│                   │  │                │  │                  │
│  MFE Salina Home  │  │ MFE Transcoder │  │ Other MFE Modules│
│        UI         │  │                │  │                  │
│                   │  │                │  │                  │
└─────────┬─────────┘  └────────┬───────┘  └──────────────────┘
          │                     │
          ▼                     ▼
┌─────────────────────────────────────────────────────────────┐
│                                                             │
│                   Backend Services & APIs                   │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

## Architectural Patterns

### 1. Micro Frontend Architecture

The Salina Home UI implements a micro frontend architectural pattern, allowing:

- Independent development and deployment
- Technology stack isolation
- Team autonomy
- Incremental upgrades
- Module-specific scaling

### 2. Component-Based Architecture

The UI is structured around reusable components following these principles:

- Encapsulation of UI logic and presentation
- Hierarchical component composition
- Clear interface contracts between components
- Stateful and stateless component separation

### 3. Flux/Unidirectional Data Flow (via Zustand)

The application implements a unidirectional data flow using Zustand:

- Centralized state management
- Predictable state updates
- Clear action patterns
- Optimized renders and updates

### 4. Service-Oriented Architecture (SOA)

Backend interactions follow a service-oriented approach:

- Service abstraction layers for API communication
- Clear service boundaries and responsibilities
- Standardized request/response handling
- Error handling consistency

## Core Components

### 1. Layout Components

- `MainpageLayout`: Primary layout wrapper
- Navigation components (Sidebar, Header, Footer)
- Responsive layout containers

### 2. Page Components

- `Home`: Main dashboard/landing page
- Authentication-related pages
- Feature-specific pages (Account settings, etc.)
- Modal and dialog containers

### 3. Feature Components

- `HomeCard`: Action cards for main features
- `UploadCard`: File upload components
- `Modal` and dialog components
- Searchbar components
- Typography components

### 4. Service Components

- API service abstractions
- Authentication services
- File upload/handling services
- WebSocket communication handlers

## State Management

### Zustand Store Architecture

The application uses Zustand for state management, organized into domain-specific stores:

- `authStore`: Authentication state and user profile
- `mainStore`: Global UI state and modal configuration
- `fileStore`: File handling and processing state
- `chatRoomStore`: Chat interaction states
- `agentStore`: AI agent interactions and configurations
- `shareStore`: Content sharing functionality
- `uploadStore`: Upload process management
- `logStore`: Logging and analytics state

Each store follows the pattern of:

- State definitions
- Action creators
- Selectors
- Middleware integration (where needed)

## Module Dependencies

### External Dependencies

The application relies on the following key external dependencies:

- **React 18**: Core UI framework
- **React Router DOM**: Navigation and routing
- **Zustand**: State management
- **Axios**: HTTP client for API calls
- **Radix UI / shadcn/ui**: UI component library
- **Tailwind CSS**: Utility-first CSS framework
- **React Query**: Data fetching and caching
- **Styled Components**: Component styling
- **LocalForage/idb-keyval**: Client-side storage
- **React-use-websocket**: WebSocket communication
- **Luxon**: DateTime handling

### Internal Dependencies

Internal module dependencies include:

- **Transcoder Module**: For video processing integration
- **Agents Module**: For AI agent interactions
- **Document Module**: For document processing and conversation
- **Authentication Module**: For user authentication and authorization

## Communication Patterns

### 1. Parent-Child Communication

- Prop passing for downward data flow
- Callback functions for upward event communication
- Context providers for cross-cutting concerns

### 2. API Communication

- RESTful API interactions
- JWT-based authentication
- Standardized request/response formats
- Error handling patterns

### 3. Cross-MFE Communication

- Window postMessage API for cross-MFE communication
- URL parameter passing for context sharing
- Shared authentication tokens
- Event-based communication

### 4. Real-time Communication

- WebSocket connections for real-time updates
- Event-driven architecture for notifications
- Polling strategies for non-critical updates

## Integration Points

### 1. Salina Platform Shell Integration

- Consistent header/footer integration
- Shared authentication context
- Standardized navigation patterns
- Design system alignment

### 2. MFE Transcoder Integration

- Deep linking to transcoder functionality
- Shared file context
- Authentication token passing
- Result handling and navigation

### 3. Authentication Integration

- Shared authentication tokens
- SSO implementation
- Session management
- Permission and role handling

## Deployment Architecture

### Deployment Strategy

The MFE Salina Home UI follows a containerized deployment approach:

- Docker-based containerization
- Environment-specific configuration (staging, production)
- NGINX for static asset serving
- Build-time optimization for performance

### Infrastructure Requirements

- Node.js runtime for development
- Container orchestration for deployment
- CDN integration for asset delivery
- Monitoring and logging infrastructure

## Security Considerations

- JWT-based authentication
- XSS protection measures
- CSRF prevention
- Content security policies
- Secure communication channels (HTTPS)
- Input validation and sanitization

## Performance Considerations

- Code splitting and lazy loading
- Asset optimization (minification, compression)
- Caching strategies
- Rendering optimization
- Network request batching
- Progressive enhancement

## Future Architecture Considerations

1. **Module Federation**: Implementing Webpack module federation for more granular micro-frontend composition
2. **Server-Side Rendering**: Adding SSR capabilities for improved initial load performance
3. **GraphQL Integration**: Moving toward a GraphQL API layer for more efficient data fetching
4. **Micro-Services Backend**: Aligning with a more granular backend service architecture
5. **Offline Capabilities**: Implementing service workers for offline functionality
6. **Analytics Integration**: More robust analytics and telemetry architecture
