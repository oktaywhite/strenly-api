export function getOpenApiSpec(baseUrl: string) {
  return {
    openapi: '3.1.0',
    info: {
      title: 'Strenly Exercise API',
      version: '1.0.0',
      description:
        'Production REST API for fitness applications, interactive anatomical muscle maps, and workout trackers. Global edge delivery with bilingual EN/TR data, 0–100 muscle activation scores, tap-to-play WebP animations, and offline delta sync.',
    },
    servers: [{ url: baseUrl }],
    paths: {
      '/api/v1/health': {
        get: {
          tags: ['System'],
          summary: 'Service Status',
          description: 'Checks API operational status and global edge availability.',
          responses: {
            '200': { description: 'API is operational' },
            '503': { description: 'Service temporarily degraded' },
          },
        },
      },
      '/api/v1/meta': {
        get: {
          tags: ['System'],
          summary: 'Catalog Version',
          description: 'Returns the active catalog version, last update timestamp, and resource totals for client-side cache validation.',
          responses: {
            '200': { description: 'Catalog version and totals' },
          },
        },
      },
      '/api/v1/exercises': {
        get: {
          tags: ['Exercises'],
          summary: 'List & Filter Exercises',
          description: 'Search and filter across the complete exercise catalog by language, anatomical sub-muscle, activation threshold, equipment, difficulty, and workout tracking type.',
          parameters: [
            { name: 'lang', in: 'query', schema: { type: 'string', enum: ['en', 'tr', 'all'], default: 'en' }, description: 'Response language (en, tr, or all for bilingual payloads)' },
            { name: 'q', in: 'query', schema: { type: 'string' }, description: 'Search by exercise name, slug, or alias (e.g. bench, squat, lateral)' },
            { name: 'muscle', in: 'query', schema: { type: 'string' }, description: 'Target anatomical sub-muscle ID (e.g. lateral_deltoid, upper_chest)' },
            { name: 'muscle_group', in: 'query', schema: { type: 'string', enum: ['chest', 'shoulders', 'back', 'arms', 'legs', 'core'] }, description: 'Parent muscle group' },
            { name: 'equipment', in: 'query', schema: { type: 'string', enum: ['barbell', 'dumbbell', 'cable', 'machine', 'bodyweight', 'ez_bar', 'kettlebell', 'band', 'pullup_bar', 'parallel_bars', 'medicine_ball', 'exercise_ball', 'foam_roller', 'other'] }, description: 'Equipment identifier' },
            { name: 'level', in: 'query', schema: { type: 'string', enum: ['beginner', 'intermediate', 'expert'] }, description: 'Difficulty level' },
            { name: 'tracking_type', in: 'query', schema: { type: 'string', enum: ['weight_reps', 'bodyweight_reps', 'assisted_bodyweight', 'duration', 'distance_duration'] }, description: 'Recommended workout logging format' },
            { name: 'min_activation', in: 'query', schema: { type: 'integer', minimum: 1, maximum: 100 }, description: 'Minimum muscle activation score (1–100)' },
            { name: 'has_visual', in: 'query', schema: { type: 'string', enum: ['true', 'false'] }, description: 'Filter exercises that include instructional visual animations' },
            { name: 'popular', in: 'query', schema: { type: 'string', enum: ['true', 'false'] }, description: 'Filter foundational high-demand exercises' },
            { name: 'page', in: 'query', schema: { type: 'integer', default: 1 }, description: 'Page number (1-indexed)' },
            { name: 'limit', in: 'query', schema: { type: 'integer', default: 20 }, description: 'Items per page (max 100)' },
          ],
          responses: {
            '200': { description: 'Paginated list of matching exercises' },
            '400': { description: 'Invalid query parameters' },
          },
        },
      },
      '/api/v1/exercises/{id}': {
        get: {
          tags: ['Exercises'],
          summary: 'Get Exercise Detail',
          description: 'Returns step-by-step instructions, coaching cues, common mistakes, 0–100 muscle activation breakdown, biomechanical metrics, and WebP / Animated WebP media URLs.',
          parameters: [
            { name: 'id', in: 'path', required: true, schema: { type: 'string', default: 'barbell-bench-press' }, description: 'Exercise slug identifier' },
            { name: 'lang', in: 'query', schema: { type: 'string', enum: ['en', 'tr', 'all'], default: 'en' }, description: 'Response language' },
          ],
          responses: {
            '200': { description: 'Complete exercise object' },
            '404': { description: 'Exercise not found' },
          },
        },
      },
      '/api/v1/exercises/{id}/alternatives': {
        get: {
          tags: ['Exercises'],
          summary: 'Get Exercise Alternatives',
          description: 'Returns up to 6 high-activation alternative exercises targeting the same primary muscle when gym equipment is occupied or unavailable.',
          parameters: [
            { name: 'id', in: 'path', required: true, schema: { type: 'string', default: 'barbell-bench-press' }, description: 'Reference exercise slug' },
            { name: 'lang', in: 'query', schema: { type: 'string', enum: ['en', 'tr', 'all'], default: 'en' }, description: 'Response language' },
          ],
          responses: {
            '200': { description: 'Ranked alternative exercises with shared muscle match reason' },
            '404': { description: 'Exercise not found' },
          },
        },
      },
      '/api/v1/exercises/sync': {
        get: {
          tags: ['Exercises'],
          summary: 'Offline Delta Sync',
          description: 'Returns only exercises updated after the provided ISO-8601 timestamp so Mobile & Web PWA clients can stay offline-first with minimal bandwidth.',
          parameters: [
            { name: 'since', in: 'query', schema: { type: 'string' }, description: 'ISO-8601 timestamp (omit for initial full sync)' },
            { name: 'lang', in: 'query', schema: { type: 'string', enum: ['en', 'tr', 'all'], default: 'all' }, description: 'Response language' },
          ],
          responses: {
            '200': { description: 'Delta exercise payload' },
            '400': { description: 'Invalid ISO-8601 datetime format' },
          },
        },
      },
      '/api/v1/muscles': {
        get: {
          tags: ['Anatomy Map'],
          summary: 'List Anatomical Sub-Muscles',
          description: 'Returns all 24 anatomical sub-muscles with scientific names, front/back anatomy view, SVG region IDs, weekly volume guides, and exercise counts.',
          parameters: [
            { name: 'lang', in: 'query', schema: { type: 'string', enum: ['en', 'tr', 'all'], default: 'en' }, description: 'Response language' },
            { name: 'view', in: 'query', schema: { type: 'string', enum: ['front', 'back'] }, description: 'Filter by front or back interactive body view' },
            { name: 'group', in: 'query', schema: { type: 'string', enum: ['chest', 'shoulders', 'back', 'arms', 'legs', 'core'] }, description: 'Parent muscle group' },
          ],
          responses: {
            '200': { description: 'Anatomical sub-muscle catalog' },
          },
        },
      },
      '/api/v1/muscles/{id}': {
        get: {
          tags: ['Anatomy Map'],
          summary: 'Get Muscle & Ranked Exercises',
          description: 'Powers tapping any muscle on the interactive human body map: returns muscle anatomy, weekly set & recovery guidelines, and all exercises ranked by activation_score DESC.',
          parameters: [
            { name: 'id', in: 'path', required: true, schema: { type: 'string', default: 'lateral_deltoid' }, description: 'Anatomical sub-muscle ID' },
            { name: 'lang', in: 'query', schema: { type: 'string', enum: ['en', 'tr', 'all'], default: 'en' }, description: 'Response language' },
            { name: 'role', in: 'query', schema: { type: 'string', enum: ['primary', 'secondary', 'stabilizer'] }, description: 'Filter exercises by muscle role' },
          ],
          responses: {
            '200': { description: 'Muscle anatomy and activation-ranked exercises' },
            '404': { description: 'Muscle not found' },
          },
        },
      },
      '/api/v1/filters': {
        get: {
          tags: ['Metadata'],
          summary: 'List Filter Facets',
          description: 'Returns localized equipments, muscle groups, difficulty levels, tracking types, and categories with live exercise counts.',
          parameters: [
            { name: 'lang', in: 'query', schema: { type: 'string', enum: ['en', 'tr', 'all'], default: 'en' }, description: 'Response language' },
          ],
          responses: {
            '200': { description: 'Dynamic filter facets' },
          },
        },
      },
    },
  };
}

export function renderScalarDocsHtml(specUrl: string): string {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Strenly API Reference</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&family=Space+Grotesk:wght@600;700&display=swap" rel="stylesheet" />
  <style>
    :root {
      --bg-canvas: #090B0F;
      --bg-sidebar: #0D1016;
      --bg-surface: #12161F;
      --bg-elevated: #171D29;
      --bg-code: #07090D;
      --border-subtle: rgba(255, 255, 255, 0.07);
      --border-default: rgba(255, 255, 255, 0.12);
      --border-strong: rgba(182, 255, 46, 0.45);
      --text-primary: #F3F6FA;
      --text-secondary: #9BA7B8;
      --text-muted: #68758A;
      --accent: #B6FF2E;
      --accent-hover: #C6FF5C;
      --accent-soft: rgba(182, 255, 46, 0.12);
      --accent-border: rgba(182, 255, 46, 0.30);
      --on-accent: #090B0F;
      --info: #60A5FA;
      --info-soft: rgba(96, 165, 250, 0.14);
      --danger: #F87171;
      --danger-soft: rgba(248, 113, 113, 0.14);
      --amber: #FBBF24;
      --violet: #C084FC;
      --font-display: 'Space Grotesk', -apple-system, BlinkMacSystemFont, sans-serif;
      --font-sans: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      --font-mono: 'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace;
      --radius-sm: 6px;
      --radius-md: 10px;
      --radius-lg: 14px;
      --topbar-h: 56px;
    }

    * {
      box-sizing: border-box;
      scrollbar-width: thin;
      scrollbar-color: rgba(155, 167, 184, 0.22) transparent;
    }
    *::-webkit-scrollbar { width: 8px; height: 8px; }
    *::-webkit-scrollbar-track { background: transparent; }
    *::-webkit-scrollbar-thumb {
      background: rgba(155, 167, 184, 0.20);
      border-radius: 999px;
      border: 2px solid transparent;
      background-clip: content-box;
    }
    *::-webkit-scrollbar-thumb:hover {
      background: rgba(182, 255, 46, 0.45);
      border: 2px solid transparent;
      background-clip: content-box;
    }
    *::-webkit-scrollbar-corner { background: transparent; }
    html, body {
      margin: 0; padding: 0;
      background: var(--bg-canvas);
      color: var(--text-primary);
      font-family: var(--font-sans);
      font-size: 14px;
      line-height: 1.55;
      -webkit-font-smoothing: antialiased;
      overflow-x: hidden;
    }

    button, input, select { font-family: inherit; }
    a { color: var(--accent); text-decoration: none; }
    a:hover { text-decoration: underline; }

    /* Focus visibility */
    :focus-visible {
      outline: 2px solid var(--accent);
      outline-offset: 2px;
    }

    /* Topbar */
    .topbar {
      position: sticky; top: 0; z-index: 40;
      height: var(--topbar-h);
      display: flex; align-items: center; justify-content: space-between; gap: 12px;
      padding: 0 16px;
      background: rgba(9, 11, 15, 0.88);
      backdrop-filter: blur(12px);
      border-bottom: 1px solid var(--border-subtle);
    }
    @media (min-width: 1024px) { .topbar { padding: 0 24px; } }

    .topbar-left { display: flex; align-items: center; gap: 10px; min-width: 0; }
    .menu-toggle {
      width: 40px; height: 40px; border-radius: var(--radius-sm);
      border: 1px solid var(--border-subtle); background: var(--bg-surface);
      color: var(--text-primary); display: grid; place-items: center; cursor: pointer;
    }
    @media (min-width: 1024px) { .menu-toggle { display: none; } }

    .brand { display: flex; align-items: center; gap: 10px; }
    .brand-icon {
      width: 28px; height: 28px; border-radius: 8px;
      background: var(--accent); color: var(--on-accent);
      display: grid; place-items: center; flex-shrink: 0;
    }
    .brand-title {
      font-family: var(--font-display); font-weight: 700; font-size: 15px;
      letter-spacing: -0.01em; white-space: nowrap;
    }
    .version-pill {
      font-family: var(--font-mono); font-size: 11px; font-weight: 600;
      padding: 2px 7px; border-radius: 999px;
      background: var(--accent-soft); color: var(--accent);
      border: 1px solid var(--accent-border);
    }

    .topbar-right { display: flex; align-items: center; gap: 8px; }
    .stat-pill {
      display: none; align-items: center; gap: 8px;
      padding: 5px 11px; border-radius: 999px;
      background: var(--bg-surface); border: 1px solid var(--border-subtle);
      color: var(--text-secondary); font-family: var(--font-mono);
      font-size: 11.5px; font-variant-numeric: tabular-nums;
    }
    @media (min-width: 768px) { .stat-pill { display: inline-flex; } }
    .dot-live {
      width: 7px; height: 7px; border-radius: 50%; background: var(--accent);
      box-shadow: 0 0 8px rgba(182, 255, 46, 0.7);
    }
    .spec-link {
      display: inline-flex; align-items: center; gap: 6px;
      min-height: 36px; padding: 0 12px; border-radius: var(--radius-sm);
      background: var(--bg-surface); border: 1px solid var(--border-subtle);
      color: var(--text-primary); font-size: 12px; font-weight: 500;
      transition: border-color 150ms ease, background 150ms ease;
    }
    .spec-link:hover {
      border-color: var(--border-default); background: var(--bg-elevated); text-decoration: none;
    }

    /* 3-Column Scalar-style Shell */
    .shell {
      display: grid;
      grid-template-columns: 1fr;
      min-height: calc(100vh - var(--topbar-h));
    }
    @media (min-width: 1024px) {
      .shell { grid-template-columns: 268px minmax(0, 1fr); }
    }

    /* Sidebar */
    .sidebar-backdrop {
      display: none; position: fixed; inset: var(--topbar-h) 0 0 0; z-index: 34;
      background: rgba(0, 0, 0, 0.65); backdrop-filter: blur(2px);
    }
    .sidebar-backdrop.open { display: block; }
    @media (min-width: 1024px) { .sidebar-backdrop.open { display: none; } }

    .sidebar {
      position: fixed; top: var(--topbar-h); left: 0; bottom: 0; width: 280px; z-index: 35;
      background: var(--bg-sidebar); border-right: 1px solid var(--border-subtle);
      display: flex; flex-direction: column;
      transform: translateX(-100%); transition: transform 180ms ease;
    }
    .sidebar.open { transform: translateX(0); }
    @media (min-width: 1024px) {
      .sidebar {
        position: sticky; top: var(--topbar-h); height: calc(100vh - var(--topbar-h));
        width: auto; transform: none; z-index: 10;
      }
    }

    .sidebar-search {
      padding: 12px; border-bottom: 1px solid var(--border-subtle);
      position: relative;
    }
    .search-wrap { position: relative; display: flex; align-items: center; }
    .search-icon {
      position: absolute; left: 10px; color: var(--text-muted); pointer-events: none;
      display: flex;
    }
    .search-input {
      width: 100%; height: 38px; padding: 0 46px 0 32px;
      border-radius: var(--radius-sm); border: 1px solid var(--border-subtle);
      background: var(--bg-canvas); color: var(--text-primary);
      font-size: 13px; transition: border-color 150ms ease;
    }
    .search-input:focus { border-color: var(--border-strong); outline: none; }
    .kbd-hint {
      position: absolute; right: 8px; padding: 1px 5px; border-radius: 4px;
      border: 1px solid var(--border-subtle); background: var(--bg-surface);
      color: var(--text-muted); font-family: var(--font-mono); font-size: 10px;
      pointer-events: none;
    }

    .sidebar-nav { flex: 1; overflow-y: auto; padding: 10px 8px 24px; }
    .nav-group-label {
      font-size: 11px; font-weight: 600; text-transform: uppercase;
      letter-spacing: 0.08em; color: var(--text-muted);
      padding: 14px 10px 6px;
    }
    .nav-item {
      width: 100%; min-height: 38px; padding: 7px 10px; margin-bottom: 2px;
      border-radius: var(--radius-sm); border: 1px solid transparent;
      background: transparent; color: var(--text-secondary);
      display: flex; align-items: center; justify-content: space-between; gap: 8px;
      text-align: left; cursor: pointer; font-size: 13px; font-weight: 500;
      transition: background 120ms ease, color 120ms ease, border-color 120ms ease;
    }
    .nav-item:hover { background: rgba(255, 255, 255, 0.04); color: var(--text-primary); }
    .nav-item.active {
      background: var(--bg-surface); color: var(--text-primary);
      border-color: var(--border-subtle);
      box-shadow: inset 2px 0 0 var(--accent);
    }
    .nav-item-label { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

    .method-pill {
      font-family: var(--font-mono); font-size: 10px; font-weight: 700;
      letter-spacing: 0.04em; padding: 2px 6px; border-radius: 4px;
      text-transform: uppercase; flex-shrink: 0;
    }
    .m-get { background: var(--accent-soft); color: var(--accent); }
    .m-post { background: var(--info-soft); color: var(--info); }
    .m-delete { background: var(--danger-soft); color: var(--danger); }

    /* Content Split: Docs (Center) + Interactive Code/Runner (Right) */
    .workspace {
      display: grid;
      grid-template-columns: 1fr;
      align-items: start;
    }
    @media (min-width: 1240px) {
      .workspace { grid-template-columns: minmax(0, 1fr) 460px; }
    }
    @media (min-width: 1480px) {
      .workspace { grid-template-columns: minmax(0, 1fr) 520px; }
    }

    .doc-pane {
      padding: 24px 18px 56px;
      max-width: 780px; width: 100%;
    }
    @media (min-width: 768px) { .doc-pane { padding: 32px 32px 72px; } }
    @media (min-width: 1240px) { .doc-pane { padding: 36px 40px 80px; } }

    .code-pane {
      padding: 0 18px 48px;
      display: flex; flex-direction: column; gap: 16px;
    }
    @media (min-width: 768px) { .code-pane { padding: 0 32px 56px; } }
    @media (min-width: 1240px) {
      .code-pane {
        position: sticky; top: var(--topbar-h);
        height: calc(100vh - var(--topbar-h));
        overflow-y: auto;
        padding: 28px 24px 36px 20px;
        border-left: 1px solid var(--border-subtle);
        background: rgba(13, 16, 22, 0.45);
      }
    }

    /* Typography & Endpoint Header */
    .breadcrumb {
      font-size: 12px; font-weight: 500; color: var(--text-muted);
      display: flex; align-items: center; gap: 6px; margin-bottom: 10px;
    }
    .doc-h1 {
      font-family: var(--font-display); font-size: 28px; font-weight: 700;
      letter-spacing: -0.02em; margin: 0 0 10px; line-height: 1.2;
    }
    .doc-lead {
      margin: 0 0 20px; color: var(--text-secondary); font-size: 14.5px; line-height: 1.65;
    }

    .endpoint-bar {
      display: flex; align-items: center; gap: 10px;
      padding: 10px 12px; border-radius: var(--radius-md);
      background: var(--bg-surface); border: 1px solid var(--border-subtle);
      margin-bottom: 28px;
    }
    .endpoint-path {
      font-family: var(--font-mono); font-size: 13px; color: var(--text-primary);
      overflow-x: auto; white-space: nowrap; flex: 1;
    }
    .endpoint-path .param-seg { color: var(--accent); font-weight: 600; }

    .section-heading {
      font-family: var(--font-display); font-size: 13px; font-weight: 700;
      text-transform: uppercase; letter-spacing: 0.08em; color: var(--text-muted);
      margin: 28px 0 12px; padding-bottom: 8px;
      border-bottom: 1px solid var(--border-subtle);
      display: flex; align-items: center; justify-content: space-between;
    }

    /* Editorial Parameter List */
    .param-list { display: flex; flex-direction: column; }
    .param-row {
      padding: 14px 0; border-bottom: 1px solid var(--border-subtle);
      display: grid; grid-template-columns: 1fr; gap: 10px;
    }
    @media (min-width: 640px) {
      .param-row { grid-template-columns: minmax(0, 1fr) 210px; align-items: start; gap: 16px; }
    }
    .param-meta { display: flex; align-items: center; gap: 7px; flex-wrap: wrap; margin-bottom: 4px; }
    .param-name { font-family: var(--font-mono); font-size: 13px; font-weight: 600; color: var(--text-primary); }
    .param-type { font-family: var(--font-mono); font-size: 11px; color: var(--text-muted); }
    .param-in {
      font-family: var(--font-mono); font-size: 10px; padding: 1px 6px; border-radius: 4px;
      background: var(--bg-elevated); color: var(--text-secondary); border: 1px solid var(--border-subtle);
    }
    .param-req {
      font-family: var(--font-mono); font-size: 10px; font-weight: 600;
      padding: 1px 6px; border-radius: 4px;
      background: var(--danger-soft); color: var(--danger);
    }
    .param-desc { margin: 0; font-size: 13px; color: var(--text-secondary); }
    .param-control {
      width: 100%; height: 40px; padding: 0 10px; border-radius: var(--radius-sm);
      border: 1px solid var(--border-default); background: var(--bg-code);
      color: var(--text-primary); font-family: var(--font-mono); font-size: 12.5px;
      transition: border-color 150ms ease;
    }
    .param-control:focus { border-color: var(--accent); outline: none; }

    /* Response Status Table */
    .resp-row {
      display: flex; align-items: center; gap: 12px; padding: 10px 0;
      border-bottom: 1px solid var(--border-subtle); font-size: 13px;
    }
    .status-code {
      font-family: var(--font-mono); font-size: 12px; font-weight: 600;
      padding: 2px 8px; border-radius: 999px; font-variant-numeric: tabular-nums;
    }
    .sc-2xx { background: var(--accent-soft); color: var(--accent); }
    .sc-4xx { background: var(--danger-soft); color: var(--danger); }

    /* Code & Runner Cards */
    .panel {
      background: var(--bg-surface);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-lg);
      overflow: hidden;
    }
    .panel-head {
      display: flex; align-items: center; justify-content: space-between; gap: 8px;
      padding: 10px 14px;
      background: var(--bg-elevated);
      border-bottom: 1px solid var(--border-subtle);
    }
    .panel-title {
      font-size: 12px; font-weight: 600; color: var(--text-secondary);
      display: flex; align-items: center; gap: 8px;
    }
    .tabs { display: flex; align-items: center; gap: 4px; flex-wrap: wrap; }
    .tab-btn {
      height: 28px; padding: 0 9px; border-radius: 6px; border: 1px solid transparent;
      background: transparent; color: var(--text-muted);
      font-family: var(--font-mono); font-size: 11.5px; font-weight: 500;
      cursor: pointer; transition: all 120ms ease;
    }
    .tab-btn:hover { color: var(--text-primary); }
    .tab-btn.active {
      background: var(--bg-code); color: var(--text-primary);
      border-color: var(--border-default);
    }

    .icon-btn {
      height: 30px; padding: 0 10px; border-radius: 6px;
      border: 1px solid var(--border-subtle); background: var(--bg-surface);
      color: var(--text-secondary); font-size: 11.5px; font-weight: 500;
      display: inline-flex; align-items: center; gap: 5px; cursor: pointer;
      transition: all 120ms ease;
    }
    .icon-btn:hover { color: var(--text-primary); border-color: var(--border-default); }

    .code-body {
      margin: 0; padding: 14px 16px;
      background: var(--bg-code);
      font-family: var(--font-mono); font-size: 12.5px; line-height: 1.6;
      overflow-x: auto; color: #E2E8F0;
    }
    .response-scroll { max-height: 440px; overflow-y: auto; }

    .panel-footer {
      display: flex; align-items: center; justify-content: space-between; gap: 10px;
      padding: 10px 14px; background: var(--bg-surface);
      border-top: 1px solid var(--border-subtle);
    }
    .server-url {
      font-family: var(--font-mono); font-size: 11.5px; color: var(--text-muted);
      overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
    }

    .btn-run {
      min-height: 38px; padding: 0 16px; border-radius: 8px; border: 0;
      background: var(--accent); color: var(--on-accent);
      font-weight: 700; font-size: 12.5px; letter-spacing: 0.01em;
      display: inline-flex; align-items: center; gap: 7px; cursor: pointer;
      flex-shrink: 0; transition: background 120ms ease, transform 80ms ease;
    }
    .btn-run:hover { background: var(--accent-hover); }
    .btn-run:active { transform: translateY(1px); }
    .btn-run:disabled { opacity: 0.6; cursor: wait; }

    .meta-badges {
      display: flex; align-items: center; gap: 6px; flex-wrap: wrap;
      font-family: var(--font-mono); font-size: 11px; font-variant-numeric: tabular-nums;
    }
    .chip {
      padding: 2px 7px; border-radius: 999px;
      background: var(--bg-code); border: 1px solid var(--border-subtle);
      color: var(--text-secondary);
    }

    /* Overview Grid */
    .stats-grid {
      display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px;
      margin: 20px 0 28px;
    }
    @media (min-width: 640px) { .stats-grid { grid-template-columns: repeat(4, 1fr); } }
    .stat-card {
      padding: 16px; border-radius: var(--radius-md);
      background: var(--bg-surface); border: 1px solid var(--border-subtle);
    }
    .stat-value {
      font-family: var(--font-display); font-size: 24px; font-weight: 700;
      font-variant-numeric: tabular-nums; color: var(--text-primary);
    }
    .stat-value.accent { color: var(--accent); }
    .stat-label { font-size: 12px; color: var(--text-muted); margin-top: 2px; }

    .feature-grid {
      display: grid; grid-template-columns: 1fr; gap: 12px; margin-top: 14px;
    }
    @media (min-width: 640px) { .feature-grid { grid-template-columns: repeat(2, 1fr); } }
    .feature-card {
      padding: 16px; border-radius: var(--radius-md);
      background: var(--bg-surface); border: 1px solid var(--border-subtle);
    }
    .feature-card h3 { margin: 0 0 6px; font-size: 14px; font-weight: 600; color: var(--text-primary); }
    .feature-card p { margin: 0; font-size: 13px; color: var(--text-secondary); }

    /* JSON Syntax Highlighting */
    .j-key { color: #93C5FD; }
    .j-str { color: #B6FF2E; }
    .j-num { color: var(--amber); }
    .j-bool { color: var(--violet); }
    .j-null { color: var(--text-muted); }
  </style>
</head>
<body>
  <header class="topbar">
    <div class="topbar-left">
      <button class="menu-toggle" id="btn-menu" aria-label="Toggle navigation">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
      </button>
      <div class="brand">
        <span class="brand-icon" aria-hidden="true">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
        </span>
        <span class="brand-title">Strenly API</span>
        <span class="version-pill">v1.0</span>
      </div>
    </div>
    <div class="topbar-right">
      <span class="stat-pill" id="topbar-stats"><span class="dot-live"></span><span>Loading catalog...</span></span>
      <a class="spec-link" href="${specUrl}" target="_blank" rel="noreferrer">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
        <span>OpenAPI 3.1</span>
      </a>
    </div>
  </header>

  <div class="sidebar-backdrop" id="backdrop"></div>

  <div class="shell">
    <aside class="sidebar" id="sidebar">
      <div class="sidebar-search">
        <div class="search-wrap">
          <span class="search-icon" aria-hidden="true">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          </span>
          <input class="search-input" id="ep-search" type="search" placeholder="Search endpoints..." aria-label="Search endpoints" />
          <span class="kbd-hint">Ctrl K</span>
        </div>
      </div>
      <nav class="sidebar-nav" id="ep-list" aria-label="API Endpoints"></nav>
    </aside>

    <div class="workspace" id="workspace">
      <main class="doc-pane" id="doc-pane"></main>
      <aside class="code-pane" id="code-pane"></aside>
    </div>
  </div>

  <script>
    const SPEC_URL = ${JSON.stringify(specUrl)};
    let specData = null;
    let metaData = null;
    let sampleExercise = null;
    let endpoints = [];
    let activeId = 'overview';
    let activeCodeLang = 'curl';
    let lastRawResponse = '';

    const ICONS = {
      copy: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
      check: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
      play: '<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"/></svg>',
    };

    function esc(str) {
      return String(str).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    }

    function highlightJson(objOrStr) {
      const json = typeof objOrStr === 'string' ? objOrStr : JSON.stringify(objOrStr, null, 2);
      return esc(json).replace(
        /(&quot;(?:\\\\u[a-fA-F0-9]{4}|\\\\[^u]|[^\\\\&]|&(?!quot;))*&quot;(\\s*:)?|\\b(true|false|null)\\b|-?\\d+(?:\\.\\d*)?(?:[eE][+\\-]?\\d+)?)/g,
        (match) => {
          let cls = 'j-num';
          if (match.startsWith('&quot;')) {
            cls = match.endsWith(':') ? 'j-key' : 'j-str';
          } else if (/true|false/.test(match)) {
            cls = 'j-bool';
          } else if (match === 'null') {
            cls = 'j-null';
          }
          return '<span class="' + cls + '">' + match + '</span>';
        }
      );
    }

    function formatPathHtml(path) {
      return esc(path).replace(/\\{([^}]+)\\}/g, '<span class="param-seg">{$1}</span>');
    }

    function formatBytes(bytes) {
      if (bytes < 1024) return bytes + ' B';
      return (bytes / 1024).toFixed(1) + ' KB';
    }

    function copyWithFeedback(btn, text) {
      navigator.clipboard?.writeText(text);
      const prev = btn.innerHTML;
      btn.innerHTML = ICONS.check + '<span>Copied</span>';
      setTimeout(() => { btn.innerHTML = prev; }, 1400);
    }

    function closeMobileMenu() {
      document.getElementById('sidebar').classList.remove('open');
      document.getElementById('backdrop').classList.remove('open');
    }

    function renderSidebar(filterText = '') {
      const container = document.getElementById('ep-list');
      const q = filterText.trim().toLowerCase();
      let html = '';

      if (!q || 'overview introduction getting started'.includes(q)) {
        html += '<div class="nav-group-label">Getting Started</div>';
        html += '<button class="nav-item ' + (activeId === 'overview' ? 'active' : '') + '" data-id="overview">'
          + '<span class="nav-item-label">Overview & Base URL</span>'
          + '</button>';
      }

      const grouped = new Map();
      for (const ep of endpoints) {
        if (q && !ep.path.toLowerCase().includes(q) && !ep.summary.toLowerCase().includes(q) && !ep.tag.toLowerCase().includes(q)) {
          continue;
        }
        const list = grouped.get(ep.tag) || [];
        list.push(ep);
        grouped.set(ep.tag, list);
      }

      for (const [tag, items] of grouped.entries()) {
        html += '<div class="nav-group-label">' + esc(tag) + '</div>';
        for (const ep of items) {
          html += '<button class="nav-item ' + (activeId === ep.uid ? 'active' : '') + '" data-id="' + esc(ep.uid) + '">'
            + '<span class="nav-item-label">' + esc(ep.summary) + '</span>'
            + '<span class="method-pill m-' + ep.method + '">' + ep.method + '</span>'
            + '</button>';
        }
      }

      container.innerHTML = html || '<div class="nav-group-label">No matching endpoints</div>';
      container.querySelectorAll('.nav-item').forEach((btn) => {
        btn.addEventListener('click', () => {
          activeId = btn.getAttribute('data-id');
          renderSidebar(document.getElementById('ep-search').value);
          renderActiveView();
          closeMobileMenu();
        });
      });
    }

    function buildUrl(ep) {
      let path = ep.path;
      const query = new URLSearchParams();
      for (const p of ep.parameters) {
        const el = document.getElementById('param-' + p.name);
        const val = el ? el.value.trim() : (p.schema?.default !== undefined ? String(p.schema.default) : '');
        if (p.in === 'path') {
          path = path.replace('{' + p.name + '}', encodeURIComponent(val || p.schema?.default || 'barbell-bench-press'));
        } else if (val !== '') {
          query.set(p.name, val);
        }
      }
      const qs = query.toString();
      return window.location.origin + path + (qs ? '?' + qs : '');
    }

    function buildSnippet(url, lang) {
      if (lang === 'curl') {
        return 'curl --request GET \\\\\\n  --url "' + url + '" \\\\\\n  --header "Accept: application/json"';
      }
      if (lang === 'js') {
        return 'const response = await fetch("' + url + '");\\nconst { data, meta } = await response.json();\\nconsole.log(data, meta);';
      }
      if (lang === 'ts') {
        return 'interface ApiResponse<T> { data: T; meta?: Record<string, unknown>; }\\n\\nconst res = await fetch("' + url + '");\\nconst payload = (await res.json()) as ApiResponse<unknown>;';
      }
      return 'final uri = Uri.parse("' + url + '");\\nfinal res = await http.get(uri);\\nfinal body = jsonDecode(res.body);';
    }

    function renderOverview() {
      const docPane = document.getElementById('doc-pane');
      const codePane = document.getElementById('code-pane');
      const m = metaData || { total_exercises: '—', total_muscles: '—', total_equipments: '—', verified_visuals: '—', catalog_version: '1.0.0' };
      const base = window.location.origin;

      docPane.innerHTML =
        '<div class="breadcrumb">Getting Started / Overview</div>'
        + '<h1 class="doc-h1">Strenly Exercise API</h1>'
        + '<p class="doc-lead">High-performance Exercise &amp; Anatomical Muscle Map REST API engineered for mobile fitness apps, workout trackers, and web platforms. Built with global edge caching, bilingual EN/TR localization, 0–100 muscle activation scoring, and offline delta sync.</p>'
        + '<div class="stats-grid">'
        + '<div class="stat-card"><div class="stat-value accent">' + esc(m.total_exercises) + '</div><div class="stat-label">Exercises</div></div>'
        + '<div class="stat-card"><div class="stat-value">' + esc(m.total_muscles) + '</div><div class="stat-label">Sub-Muscles</div></div>'
        + '<div class="stat-card"><div class="stat-value">' + esc(m.total_equipments) + '</div><div class="stat-label">Equipments</div></div>'
        + '<div class="stat-card"><div class="stat-value">EN / TR</div><div class="stat-label">Languages</div></div>'
        + '</div>'
        + '<div class="section-heading">Base URL</div>'
        + '<div class="endpoint-bar">'
        + '<span class="method-pill m-get">BASE</span>'
        + '<span class="endpoint-path">' + esc(base) + '</span>'
        + '<button class="icon-btn" id="copy-base">' + ICONS.copy + '<span>Copy</span></button>'
        + '</div>'
        + '<div class="section-heading">Core Capabilities</div>'
        + '<div class="feature-grid">'
        + '<div class="feature-card"><h3>Interactive Muscle Map</h3><p>Query <code>/api/v1/muscles/{id}</code> when a user taps any anatomical region to retrieve exercises ranked by 0–100 activation score.</p></div>'
        + '<div class="feature-card"><h3>Offline-First Delta Sync</h3><p>Poll <code>/api/v1/meta</code> for catalog version changes and pull only updated records via <code>/api/v1/exercises/sync?since=</code>.</p></div>'
        + '<div class="feature-card"><h3>Bilingual EN + TR</h3><p>Pass <code>?lang=en</code>, <code>?lang=tr</code>, or <code>?lang=all</code> on any endpoint for localized names, cues, and coaching notes.</p></div>'
        + '<div class="feature-card"><h3>Smart Alternatives</h3><p>Call <code>/api/v1/exercises/{id}/alternatives</code> to suggest high-stimulus swaps when gym equipment is occupied.</p></div>'
        + '</div>';

      document.getElementById('copy-base').addEventListener('click', (e) => {
        copyWithFeedback(e.currentTarget, base);
      });

      const quickUrl = base + '/api/v1/exercises/barbell-bench-press?lang=en';
      codePane.innerHTML =
        '<div class="panel">'
        + '<div class="panel-head"><span class="panel-title">Quick Start Request</span><button class="icon-btn" id="copy-quick">' + ICONS.copy + '<span>Copy</span></button></div>'
        + '<pre class="code-body">' + esc(buildSnippet(quickUrl, 'curl')) + '</pre>'
        + '<div class="panel-footer"><span class="server-url">GET /api/v1/exercises/barbell-bench-press</span><button class="btn-run" id="btn-try-first">' + ICONS.play + '<span>Explore Endpoints</span></button></div>'
        + '</div>'
        + '<div class="panel">'
        + '<div class="panel-head"><span class="panel-title">Example Response</span><span class="status-code sc-2xx">200 OK</span></div>'
        + '<pre class="code-body response-scroll">' + highlightJson(sampleExercise || { data: { id: 'barbell-bench-press' } }) + '</pre>'
        + '</div>';

      document.getElementById('copy-quick').addEventListener('click', (e) => {
        copyWithFeedback(e.currentTarget, buildSnippet(quickUrl, 'curl'));
      });
      document.getElementById('btn-try-first').addEventListener('click', () => {
        if (endpoints[2]) {
          activeId = endpoints[2].uid;
          renderSidebar(document.getElementById('ep-search').value);
          renderActiveView();
        }
      });
    }

    async function executeRequest(ep) {
      const url = buildUrl(ep);
      const runBtn = document.getElementById('btn-run');
      const statusSlot = document.getElementById('resp-badges');
      const bodySlot = document.getElementById('resp-body');

      runBtn.disabled = true;
      statusSlot.innerHTML = '<span class="chip">Running...</span>';
      const t0 = performance.now();

      try {
        const res = await fetch(url);
        const ms = Math.round(performance.now() - t0);
        const raw = await res.text();
        lastRawResponse = raw;
        const size = formatBytes(new Blob([raw]).size);

        let htmlOut = esc(raw);
        try {
          const parsed = JSON.parse(raw);
          lastRawResponse = JSON.stringify(parsed, null, 2);
          htmlOut = highlightJson(parsed);
        } catch {}

        statusSlot.innerHTML =
          '<span class="status-code ' + (res.ok ? 'sc-2xx' : 'sc-4xx') + '">' + res.status + ' ' + esc(res.statusText) + '</span>'
          + '<span class="chip">' + ms + ' ms</span>'
          + '<span class="chip">' + size + '</span>';
        bodySlot.innerHTML = htmlOut;
      } catch (err) {
        statusSlot.innerHTML = '<span class="status-code sc-4xx">Network Error</span>';
        bodySlot.textContent = String(err);
      } finally {
        runBtn.disabled = false;
      }
    }

    function updateCodePreview(ep) {
      const url = buildUrl(ep);
      const snippetEl = document.getElementById('client-snippet');
      const urlLabel = document.getElementById('footer-url');
      if (snippetEl) snippetEl.textContent = buildSnippet(url, activeCodeLang);
      if (urlLabel) urlLabel.textContent = url.replace(window.location.origin, '');
    }

    function renderEndpoint(ep) {
      const docPane = document.getElementById('doc-pane');
      const codePane = document.getElementById('code-pane');

      let paramsHtml = '';
      if (ep.parameters.length > 0) {
        paramsHtml += '<div class="section-heading"><span>Parameters</span><span style="font-weight:500;text-transform:none;letter-spacing:0;font-size:12px;">Interactive inputs update the request live</span></div>';
        paramsHtml += '<div class="param-list">';
        for (const p of ep.parameters) {
          const defVal = p.schema?.default !== undefined ? String(p.schema.default) : '';
          const enums = p.schema?.enum;
          let control = '';
          if (Array.isArray(enums)) {
            control = '<select class="param-control" id="param-' + esc(p.name) + '">';
            if (!p.required && !defVal) control += '<option value="">Any</option>';
            for (const opt of enums) {
              control += '<option value="' + esc(opt) + '"' + (String(opt) === defVal ? ' selected' : '') + '>' + esc(opt) + '</option>';
            }
            control += '</select>';
          } else {
            control = '<input class="param-control" id="param-' + esc(p.name) + '" type="text" value="' + esc(defVal) + '" placeholder="' + esc(p.schema?.type || 'string') + '" />';
          }
          paramsHtml += '<div class="param-row">'
            + '<div>'
            + '<div class="param-meta">'
            + '<span class="param-name">' + esc(p.name) + '</span>'
            + '<span class="param-type">' + esc(p.schema?.type || 'string') + '</span>'
            + '<span class="param-in">' + esc(p.in) + '</span>'
            + (p.required ? '<span class="param-req">required</span>' : '')
            + '</div>'
            + '<p class="param-desc">' + esc(p.description || '') + '</p>'
            + '</div>'
            + '<div>' + control + '</div>'
            + '</div>';
        }
        paramsHtml += '</div>';
      }

      let responsesHtml = '<div class="section-heading">Responses</div>';
      for (const [code, info] of Object.entries(ep.responses || {})) {
        const cls = code.startsWith('2') ? 'sc-2xx' : 'sc-4xx';
        responsesHtml += '<div class="resp-row"><span class="status-code ' + cls + '">' + esc(code) + '</span><span style="color:var(--text-secondary)">' + esc(info.description || '') + '</span></div>';
      }

      docPane.innerHTML =
        '<div class="breadcrumb">' + esc(ep.tag) + ' / ' + esc(ep.summary) + '</div>'
        + '<h1 class="doc-h1">' + esc(ep.summary) + '</h1>'
        + '<p class="doc-lead">' + esc(ep.description || '') + '</p>'
        + '<div class="endpoint-bar">'
        + '<span class="method-pill m-' + ep.method + '">' + ep.method + '</span>'
        + '<span class="endpoint-path">' + formatPathHtml(ep.path) + '</span>'
        + '<button class="icon-btn" id="btn-copy-path">' + ICONS.copy + '<span>Copy</span></button>'
        + '</div>'
        + paramsHtml
        + responsesHtml;

      document.getElementById('btn-copy-path').addEventListener('click', (e) => {
        copyWithFeedback(e.currentTarget, buildUrl(ep));
      });

      codePane.innerHTML =
        '<div class="panel">'
        + '<div class="panel-head">'
        + '<div class="tabs">'
        + '<button class="tab-btn ' + (activeCodeLang === 'curl' ? 'active' : '') + '" data-lang="curl">cURL</button>'
        + '<button class="tab-btn ' + (activeCodeLang === 'js' ? 'active' : '') + '" data-lang="js">JavaScript</button>'
        + '<button class="tab-btn ' + (activeCodeLang === 'ts' ? 'active' : '') + '" data-lang="ts">TypeScript</button>'
        + '<button class="tab-btn ' + (activeCodeLang === 'dart' ? 'active' : '') + '" data-lang="dart">Dart</button>'
        + '</div>'
        + '<button class="icon-btn" id="btn-copy-code">' + ICONS.copy + '<span>Copy</span></button>'
        + '</div>'
        + '<pre class="code-body" id="client-snippet"></pre>'
        + '<div class="panel-footer">'
        + '<span class="server-url" id="footer-url"></span>'
        + '<button class="btn-run" id="btn-run">' + ICONS.play + '<span>Test Request</span></button>'
        + '</div>'
        + '</div>'
        + '<div class="panel">'
        + '<div class="panel-head">'
        + '<div class="meta-badges" id="resp-badges"><span class="panel-title">Live Response</span></div>'
        + '<button class="icon-btn" id="btn-copy-resp">' + ICONS.copy + '<span>Copy JSON</span></button>'
        + '</div>'
        + '<pre class="code-body response-scroll" id="resp-body"></pre>'
        + '</div>';

      updateCodePreview(ep);

      ep.parameters.forEach((p) => {
        const el = document.getElementById('param-' + p.name);
        if (el) {
          el.addEventListener('input', () => updateCodePreview(ep));
          el.addEventListener('change', () => updateCodePreview(ep));
        }
      });

      codePane.querySelectorAll('.tab-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          activeCodeLang = btn.getAttribute('data-lang');
          codePane.querySelectorAll('.tab-btn').forEach((b) => b.classList.toggle('active', b === btn));
          updateCodePreview(ep);
        });
      });

      document.getElementById('btn-copy-code').addEventListener('click', (e) => {
        copyWithFeedback(e.currentTarget, document.getElementById('client-snippet').textContent || '');
      });
      document.getElementById('btn-copy-resp').addEventListener('click', (e) => {
        copyWithFeedback(e.currentTarget, lastRawResponse);
      });
      document.getElementById('btn-run').addEventListener('click', () => executeRequest(ep));

      executeRequest(ep);
    }

    function renderActiveView() {
      if (activeId === 'overview') {
        renderOverview();
        return;
      }
      const ep = endpoints.find((e) => e.uid === activeId);
      if (ep) renderEndpoint(ep);
    }

    async function init() {
      const [specRes, metaRes, sampleRes] = await Promise.all([
        fetch(SPEC_URL),
        fetch('/api/v1/meta').catch(() => null),
        fetch('/api/v1/exercises/barbell-bench-press?lang=en').catch(() => null),
      ]);
      specData = await specRes.json();
      if (sampleRes && sampleRes.ok) {
        sampleExercise = await sampleRes.json();
      }
      if (metaRes && metaRes.ok) {
        const mj = await metaRes.json();
        metaData = mj.data;
        document.getElementById('topbar-stats').innerHTML =
          '<span class="dot-live"></span><span>'
          + metaData.total_exercises + ' exercises · '
          + metaData.total_muscles + ' sub-muscles · EN / TR</span>';
      }

      endpoints = [];
      for (const [path, methods] of Object.entries(specData.paths || {})) {
        for (const [method, op] of Object.entries(methods)) {
          endpoints.push({
            uid: method.toLowerCase() + ':' + path,
            path,
            method: method.toLowerCase(),
            tag: (op.tags && op.tags[0]) || 'General',
            summary: op.summary || path,
            description: op.description || '',
            parameters: op.parameters || [],
            responses: op.responses || {},
          });
        }
      }

      document.getElementById('ep-search').addEventListener('input', (e) => renderSidebar(e.target.value));
      document.getElementById('btn-menu').addEventListener('click', () => {
        document.getElementById('sidebar').classList.toggle('open');
        document.getElementById('backdrop').classList.toggle('open');
      });
      document.getElementById('backdrop').addEventListener('click', closeMobileMenu);
      document.addEventListener('keydown', (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
          e.preventDefault();
          document.getElementById('ep-search').focus();
        }
        if (e.key === 'Escape') closeMobileMenu();
      });

      renderSidebar();
      renderActiveView();
    }

    init();
  </script>
</body>
</html>`;
}
