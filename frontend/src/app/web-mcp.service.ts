import { DestroyRef, Injectable, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { MovieService } from './movie.service';

/** Minimal shape of an MCP tool result returned to an in-browser agent. */
export interface WebMcpToolResult {
  content: Array<{ type: 'text'; text: string }>;
  isError?: boolean;
}

/** A JSON-Schema-typed tool exposed through `navigator.modelContext`. */
export interface WebMcpTool {
  name: string;
  description: string;
  inputSchema: Record<string, unknown>;
  execute: (args: Record<string, unknown>) => Promise<WebMcpToolResult>;
}

/** WebMCP browser API (W3C Web Machine Learning Community Group draft). */
export interface ModelContextApi {
  registerTool?: (tool: WebMcpTool) => void;
  unregisterTool?: (name: string) => void;
  provideContext?: (context: { tools: WebMcpTool[] }) => void;
}

declare global {
  interface Navigator {
    readonly modelContext?: ModelContextApi;
  }
}

const NAVIGABLE_ROUTES = ['/', '/catalog', '/login', '/register'] as const;
const MOVIE_ID_PATTERN = /^[a-zA-Z0-9_-]{1,64}$/;
const MAX_QUERY_LENGTH = 120;

function textResult(text: string): WebMcpToolResult {
  return { content: [{ type: 'text', text }] };
}

function errorResult(text: string): WebMcpToolResult {
  return { isError: true, content: [{ type: 'text', text }] };
}

function readString(args: Record<string, unknown>, key: string): string | null {
  const value = args[key];
  return typeof value === 'string' ? value : null;
}

/**
 * Exposes StreamFlow catalog operations to in-browser AI agents via WebMCP.
 *
 * Security invariants:
 * - Never runs during SSR (`isPlatformBrowser`) or in browsers without
 *   `navigator.modelContext` — the app degrades cleanly.
 * - Protected tools are registered only while the user has an authenticated
 *   session and are unregistered on sign-out.
 * - Every argument is re-validated at execution time (agents do not have to
 *   honour the JSON Schema) using the same allowlists as the Go backend.
 * - Tool output never contains the bearer token or raw storage values.
 */
@Injectable({ providedIn: 'root' })
export class WebMcpService {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly movieService = inject(MovieService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly registered = new Map<string, WebMcpTool>();
  private destroyHookRegistered = false;

  /**
   * Synchronises registered tools with the current authentication state.
   * Safe to call repeatedly (e.g. on every auth state emission).
   */
  initCatalogTools(isAuthenticated: boolean): void {
    const api = this.modelContext();
    if (!api) {
      return;
    }

    if (!this.destroyHookRegistered) {
      this.destroyHookRegistered = true;
      this.destroyRef.onDestroy(() => this.clearAll());
    }

    this.register(api, this.navigateTool());

    if (isAuthenticated) {
      this.register(api, this.searchTool());
      this.register(api, this.movieDetailsTool());
      this.register(api, this.openPlayerTool());
    } else {
      this.unregister(api, 'search_movies');
      this.unregister(api, 'get_movie_details');
      this.unregister(api, 'open_movie_player');
    }
  }

  /** Removes every tool this service registered with the browser. */
  clearAll(): void {
    const api = this.modelContext();
    if (!api) {
      this.registered.clear();
      return;
    }
    for (const name of [...this.registered.keys()]) {
      this.unregister(api, name);
    }
  }

  private modelContext(): ModelContextApi | null {
    if (!isPlatformBrowser(this.platformId) || typeof navigator === 'undefined') {
      return null;
    }
    if (!('modelContext' in navigator)) {
      return null;
    }
    const api = navigator.modelContext;
    if (!api || (typeof api.registerTool !== 'function' && typeof api.provideContext !== 'function')) {
      return null;
    }
    return api;
  }

  private register(api: ModelContextApi, tool: WebMcpTool): void {
    if (typeof api.registerTool === 'function') {
      if (this.registered.has(tool.name)) {
        api.unregisterTool?.(tool.name);
      }
      api.registerTool(tool);
    } else if (typeof api.provideContext === 'function') {
      const tools = [...this.registered.values()].filter((t) => t.name !== tool.name);
      api.provideContext({ tools: [...tools, tool] });
    } else {
      return;
    }
    this.registered.set(tool.name, tool);
  }

  private unregister(api: ModelContextApi, name: string): void {
    if (!this.registered.has(name)) {
      return;
    }
    if (typeof api.unregisterTool === 'function') {
      api.unregisterTool(name);
    } else if (typeof api.provideContext === 'function') {
      api.provideContext({ tools: [...this.registered.values()].filter((t) => t.name !== name) });
    }
    this.registered.delete(name);
  }

  private navigateTool(): WebMcpTool {
    return {
      name: 'navigate_platform',
      description: 'Navigate to a public StreamFlow route: /, /catalog, /login, or /register.',
      inputSchema: {
        type: 'object',
        properties: {
          route: { type: 'string', enum: [...NAVIGABLE_ROUTES] },
        },
        required: ['route'],
        additionalProperties: false,
      },
      execute: async (args) => {
        const route = readString(args, 'route');
        if (route === null || !(NAVIGABLE_ROUTES as readonly string[]).includes(route)) {
          return errorResult(`Unsupported route. Allowed routes: ${NAVIGABLE_ROUTES.join(', ')}.`);
        }
        const navigated = await this.router.navigateByUrl(route);
        return textResult(`Navigated to ${route}${navigated ? '' : ' (navigation was redirected)'}.`);
      },
    };
  }

  private searchTool(): WebMcpTool {
    return {
      name: 'search_movies',
      description: 'Search the authenticated StreamFlow media catalog by movie title or genre.',
      inputSchema: {
        type: 'object',
        properties: {
          query: {
            type: 'string',
            minLength: 1,
            maxLength: MAX_QUERY_LENGTH,
            description: 'Search keyword for movie title or genre.',
          },
        },
        required: ['query'],
        additionalProperties: false,
      },
      execute: async (args) => {
        const raw = readString(args, 'query');
        const query = (raw ?? '').trim().slice(0, MAX_QUERY_LENGTH);
        if (!query) {
          return errorResult('A non-empty search query is required.');
        }
        try {
          const results = await firstValueFrom(this.movieService.searchMovies(query));
          return textResult(JSON.stringify(results ?? []));
        } catch {
          return errorResult('Catalog search failed. Ask the user to confirm their session and try again.');
        }
      },
    };
  }

  private movieDetailsTool(): WebMcpTool {
    return {
      name: 'get_movie_details',
      description: 'Retrieve details for one StreamFlow catalog movie by validated movie ID.',
      inputSchema: {
        type: 'object',
        properties: {
          movieId: {
            type: 'string',
            pattern: '^[a-zA-Z0-9_-]{1,64}$',
            description: 'Validated catalog movie ID.',
          },
        },
        required: ['movieId'],
        additionalProperties: false,
      },
      execute: async (args) => {
        const movieId = readString(args, 'movieId');
        if (movieId === null || !MOVIE_ID_PATTERN.test(movieId)) {
          return errorResult('Invalid movieId. Use 1-64 characters from [a-zA-Z0-9_-].');
        }
        try {
          const movie = await firstValueFrom(this.movieService.getMovie(movieId));
          return textResult(JSON.stringify(movie));
        } catch {
          return errorResult(`Movie "${movieId}" could not be loaded. It may not exist or the session may have expired.`);
        }
      },
    };
  }

  private openPlayerTool(): WebMcpTool {
    return {
      name: 'open_movie_player',
      description: 'Open the StreamFlow video player for a validated movie ID.',
      inputSchema: {
        type: 'object',
        properties: {
          movieId: {
            type: 'string',
            pattern: '^[a-zA-Z0-9_-]{1,64}$',
            description: 'Validated catalog movie ID.',
          },
        },
        required: ['movieId'],
        additionalProperties: false,
      },
      execute: async (args) => {
        const movieId = readString(args, 'movieId');
        if (movieId === null || !MOVIE_ID_PATTERN.test(movieId)) {
          return errorResult('Invalid movieId. Use 1-64 characters from [a-zA-Z0-9_-].');
        }
        const navigated = await this.router.navigate(['/video'], { queryParams: { id: movieId } });
        return textResult(`Opened player for movie ${movieId}${navigated ? '' : ' (navigation pending)'}.`);
      },
    };
  }
}
