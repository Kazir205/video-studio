"""Comprehensive Video Worlds, 61 Slide Design Specifications, Mode A Pop-Ups & AI Matchmaker Directory."""

from __future__ import annotations

import copy
import re
from typing import Any

# Full architectural taxonomy of all 61 Remotion slide effects grouped by explanatory cognitive role
ALL_61_SLIDE_SPECS: list[dict[str, Any]] = [
    # Hooks & Attention Openers
    {"id": "snap_zoom", "role": "hook", "name": "Snap Zoom Impact", "layout": "Overshoot zoom hero stat + bold hook card", "fields": ["title", "number", "unit", "items"], "when": "0-3s shock stat or opening paradox"},
    {"id": "countdown_burst", "role": "hook", "name": "Countdown Beat Burst", "layout": "Expanding radial pulse rings + 3-2-1 stat pop", "fields": ["title", "number", "subtitle"], "when": "Rapid urgent opener or countdown hook"},
    {"id": "glitch_reveal", "role": "hook", "name": "Chromatic Glitch Reveal", "layout": "RGB chromatic slice snap alert", "fields": ["title", "number"], "when": "Warning, mistake callout, or breaking disruption"},
    {"id": "kinetic_typography", "role": "hook", "name": "Kinetic Typography Flood", "layout": "Borderless multi-line display + sweep bar + outline type", "fields": ["title", "textLines", "subtitle"], "when": "High-energy verbal punch or core shift"},
    {"id": "magazine_cover", "role": "hook", "name": "Magazine Issue Cover", "layout": "Oversized publication masthead + watermark numeral", "fields": ["title", "number", "items"], "when": "Chapter title or flagship documentary intro"},
    {"id": "headline_stack", "role": "statement", "name": "Staggered Headline Stack", "layout": "Multi-row bold editorial headline stack", "fields": ["title", "textLines"], "when": "Crisp declarative premise"},
    {"id": "frame_escape", "role": "statement", "name": "3D Frame Escape", "layout": "Focal metric breaking frame boundaries with 3D lift", "fields": ["title", "number", "items"], "when": "Rule-breaking insight or boundary shatter"},
    {"id": "frame_break", "role": "statement", "name": "Frame Break Energy", "layout": "Metric strip rupturing across card border", "fields": ["title", "number", "items"], "when": "Scale breakthrough or explosive metric"},

    # Mechanics, Diagrams & Conceptual Flow
    {"id": "anatomy_diagram", "role": "diagram", "name": "Anatomy & Callout Diagram", "layout": "Central node/image with 4 radiating SVG leader lines & callout boxes", "fields": ["title", "number", "unit", "items", "icon", "mediaSrc"], "when": "Explaining how a system, machine, policy, or architecture works"},
    {"id": "concept_equation", "role": "diagram", "name": "Visual Concept Equation", "layout": "[Input A] + [Catalyst B] = [Outcome C] spring formula cards", "fields": ["title", "number", "items", "icon"], "when": "Combining two factors to explain a cause-and-effect outcome"},
    {"id": "was_bezier_flow", "role": "diagram", "name": "Multi-Color Bezier Workflow", "layout": "3 circular icon medallions threaded by animated multi-color Bezier ribbon", "fields": ["title", "items", "icon"], "when": "Showing 3-stage automated pipelines or input-process-output flow"},
    {"id": "timeline_spine", "role": "timeline", "name": "Glowing Timeline Spine", "layout": "Vertical energized progress spine illuminating chronological milestones", "fields": ["title", "items"], "when": "Sequential evolution, history, or multi-step roadmap"},
    {"id": "step_carousel_3d", "role": "timeline", "name": "3D Step Progression Carousel", "layout": "Three sequential depth cards spotlighting Step 1 -> Step 2 -> Step 3", "fields": ["title", "items"], "when": "Actionable 3-step tutorial or phased rollout"},
    {"id": "map_global_network", "role": "diagram", "name": "Global Dot-Matrix Map Network", "layout": "Stylized SVG world grid with pulsing geo hubs & animated flight/data arcs", "fields": ["title", "number", "items", "icon"], "when": "Cross-border flows, global adoption, geography, or distributed infrastructure"},
    {"id": "orbit", "role": "ecosystem", "name": "3D Satellite Orbit", "layout": "Elliptical dashed orbit rings + circulating pills around core metric", "fields": ["title", "number", "subtitle", "items"], "when": "Ecosystem surrounding a central hub or product"},
    {"id": "was_pastel_orbit", "role": "ecosystem", "name": "Pastel Orbital Convergence", "layout": "Color-coded signal badges converging along Bezier arcs into center ring", "fields": ["title", "number", "items", "icon"], "when": "Consolidating scattered inputs into one platform"},
    {"id": "was_fintech_orbit", "role": "ecosystem", "name": "Neon Sphere Financial Orbit", "layout": "Luminous neon sphere tethered to currency glyphs & bold KPI pills", "fields": ["title", "number", "unit", "items", "icon"], "when": "Capital velocity, finance, savings, or treasury mechanics"},
    {"id": "was_liquid_ai_core", "role": "diagram", "name": "Sinusoidal Liquid AI Core", "layout": "Central matte neural sphere wrapped in oscillating waveform threads", "fields": ["title", "number", "unit", "items", "icon"], "when": "AI engine, neural model core, or real-time computation"},
    {"id": "was_orbital_ribbons", "role": "ecosystem", "name": "3D Studio Orbital Ribbons", "layout": "Curved multi-color ribbons framing focal card or image", "fields": ["title", "number", "items", "icon", "mediaSrc"], "when": "Clean storytelling bridge between concept and product proof"},
    {"id": "was_kinetic_spline", "role": "statement", "name": "Kinetic Bezier Spline Typography", "layout": "Oversized typography riding glowing SVG Bezier rails", "fields": ["title", "number", "textLines", "icon"], "when": "Dynamic visual transition or punchy thesis statement"},

    # Data, Charts, Benchmarks & Rankings
    {"id": "benchmark_bars", "role": "data", "name": "Animated Benchmark Bar Race", "layout": "Horizontal comparative progress bars plotting real chartData & chartLabels", "fields": ["title", "number", "unit", "chartData", "chartLabels", "sourceNote", "icon"], "when": "Comparing speeds, costs, scores, or before/after performance"},
    {"id": "growth_curve", "role": "data", "name": "Exponential Growth Spline", "layout": "Animated continuous curve + milestone dots + counting hero metric", "fields": ["title", "number", "unit", "items", "chartData", "chartLabels"], "when": "Compounding growth, adoption surge, or trend over time"},
    {"id": "was_bento_analytics", "role": "data", "name": "Contrast Bento Analytics Grid", "layout": "Light spline chart tile paired with dark circular KPI donut tile", "fields": ["title", "number", "chartData", "chartLabels", "items"], "when": "SaaS KPIs, retention metrics, or live telemetry"},
    {"id": "was_radar_crm", "role": "data", "name": "3D Tilted Radar & 3 KPI Donuts", "layout": "Perspective dark deck with concentric radar target + 3 circular gauges", "fields": ["title", "chartData", "chartLabels", "items", "icon"], "when": "Multi-dimensional scorecards (3 parallel percentages)"},
    {"id": "kpi_trio", "role": "data", "name": "Three-Pillar KPI Bento", "layout": "Three side-by-side animated numeric tiles reading chartData & delta bars", "fields": ["title", "chartData", "chartLabels", "items"], "when": "Summarizing 3 quantified metrics side by side"},
    {"id": "radial_gauge", "role": "data", "name": "Precision Radial Gauge", "layout": "Sweep SVG speedometer ring synced to chartData / number", "fields": ["title", "number", "subtitle", "chartData", "items"], "when": "Single accuracy score, pass rate, or completion metric"},
    {"id": "pyramid_funnel", "role": "data", "name": "Tapered Conversion Funnel", "layout": "Stacked narrowing bars driven by chartData values", "fields": ["title", "items", "chartData", "chartLabels"], "when": "Filtering populations, funnel drop-off, or priority hierarchy"},
    {"id": "rank_ladder", "role": "data", "name": "Top-N Ranked Leaderboard", "layout": "Ascending podium list with #1 glowing crown highlight & scores", "fields": ["title", "number", "items", "chartData", "icon"], "when": "Ranking top tools, countries, rules, or breakthroughs"},
    {"id": "matrix_grid", "role": "data", "name": "2x2 Interactive Control Matrix", "layout": "Four-quadrant matrix illuminating active quadrant nodes", "fields": ["title", "items"], "when": "Trade-off quadrants or 4 parallel pillars"},
    {"id": "ref_code_benchmark", "role": "data", "name": "White Terminal + Crimson Benchmark Dial", "layout": "macOS white code card beside speedometer ring & latency bar comparison", "fields": ["title", "number", "unit", "textLines", "chartData", "chartLabels", "items", "icon"], "when": "Engineering speedups, latency proof, technical benchmarks"},
    {"id": "ref_countdown_constellation", "role": "data", "name": "10-to-1 Constellation & Curve", "layout": "Top 10..1 progress pills + glowing curve + high-contrast headline stack", "fields": ["title", "number", "unit", "chartData", "items", "sourceNote", "icon"], "when": "Top 10 countdowns, exponential research timelines"},

    # Comparison, Debate & Myth Busting
    {"id": "myth_vs_fact", "role": "comparison", "name": "Myth vs Reality Contrast", "layout": "Crossed-out red Myth panel beside illuminated verified Fact panel", "fields": ["title", "number", "items", "sourceNote", "icon"], "when": "Debunking misconceptions or fixing bad habits"},
    {"id": "split_versus", "role": "comparison", "name": "Asymmetric Split Versus (VS)", "layout": "Dual-pane Old vs New comparison split by spinning VS badge", "fields": ["title", "items"], "when": "Comparing Option A vs Option B or Old Way vs New Way"},
    {"id": "before_after_slider", "role": "comparison", "name": "Universal Before / After Transformation", "layout": "Full card wiped by vertical glowing beam comparing BEFORE vs AFTER", "fields": ["title", "number", "items"], "when": "Clear before-to-after improvement on any topic"},
    {"id": "pros_cons_scale", "role": "comparison", "name": "Animated Fulcrum Trade-Off Scale", "layout": "Tilted SVG balance beam weighing Cost/Risk against Value/Upside", "fields": ["title", "items", "chartData", "icon"], "when": "Decision weighing, ROI evaluation, pros vs cons"},
    {"id": "dialogue_debate", "role": "dialogue", "name": "Two-Speaker Q&A Debate", "layout": "Left Question chat bubble paired with Right Expert Answer card", "fields": ["title", "items", "icon"], "when": "Socratic objection handling or audience question answering"},

    # Evidence, UI Mockups, Editorial & Documents
    {"id": "news_clipping", "role": "evidence", "name": "News Clipping & Highlighter Sweep", "layout": "Publication masthead cutout + animated highlighter marker + photo inset", "fields": ["title", "subtitle", "textLines", "sourceNote", "mediaSrc", "icon"], "when": "Citing news headlines, research papers, or official announcements"},
    {"id": "document_contract", "role": "evidence", "name": "Official Brief & Vector Stamp", "layout": "Numbered dossier clauses with slamming rubber-stamp badge", "fields": ["title", "number", "unit", "items", "icon"], "when": "Rules, laws, requirements, visa/policy terms, verified criteria"},
    {"id": "checklist_pop", "role": "proof", "name": "Verified Checklist Pop", "layout": "Sequential glowing check rows with SVG tick pops", "fields": ["title", "items"], "when": "Requirements list, step validation, or recap takeaways"},
    {"id": "quote_spotlight", "role": "quote", "name": "Editorial Quote Spotlight", "layout": "Giant typographic pull-quote with vertical accent bar", "fields": ["title", "subtitle", "textLines"], "when": "Memorable rule, core takeaway, or cited quote"},
    {"id": "highlight_zoom", "role": "quote", "name": "Active Line Highlight Zoom", "layout": "Magnifies focal statement while dimming sibling lines", "fields": ["title", "items", "textLines"], "when": "Calling out one critical sentence among surrounding noise"},
    {"id": "browser_window", "role": "ui", "name": "Interactive Web Browser Portal", "layout": "Desktop window with animated load bar & CTA content", "fields": ["title", "subtitle", "items"], "when": "Showing web platforms, portals, or online applications"},
    {"id": "was_saas_switcher", "role": "ui", "name": "macOS Pastel SaaS View Switcher", "layout": "Floating SaaS tabs + status pills + animated pointer cursor + photo card", "fields": ["title", "number", "items", "icon", "mediaSrc"], "when": "Multi-view software workspaces and automation demos"},
    {"id": "code_terminal", "role": "code", "name": "Live Typed Code Terminal", "layout": "macOS dark CLI/IDE terminal typing commands with blinking block cursor", "fields": ["title", "textLines"], "when": "Developer tools, commands, configs, or AI agent traces"},
    {"id": "studio_reveal", "role": "code", "name": "Raw Spec -> Studio UI Reveal", "layout": "Wireframe spec sweeping diagonally into polished product card", "fields": ["title", "textLines", "items"], "when": "Behind-the-scenes architecture or code-to-product transformation"},
    {"id": "phone_mockup", "role": "ui", "name": "Tilted Glass Phone Mockup", "layout": "Floating smartphone UI framing mediaSrc or mobile action CTA", "fields": ["title", "subtitle", "number", "items", "mediaSrc"], "when": "Mobile apps, social reels, or Follow/Subscribe CTA"},
    {"id": "notification_waterfall", "role": "ui", "name": "Cascading Notification Alerts", "layout": "Staggered push alert cards sliding in with micro-tilt", "fields": ["title", "items"], "when": "Live events, triggers, reminders, or social proof"},
    {"id": "was_glass_receipt", "role": "summary", "name": "Frosted Glass Breakdown Receipt", "layout": "Full backdrop media under translucent blur checklist & pill badge", "fields": ["title", "number", "items", "sourceNote", "icon", "mediaSrc"], "when": "Cost breakdown, summary card, or transparent proof"},

    # Cinema, Transitions, Audio & World-Native Stories
    {"id": "broll_overlay", "role": "media", "name": "Floating Context B-Roll Tile", "layout": "Primary card paired with diagonal sliding photo/stat context tiles", "fields": ["title", "items", "mediaSrc"], "when": "Visual storytelling backed by real scene photos/screenshots"},
    {"id": "zoom_transition", "role": "media", "name": "Portal Zoom Media Frame", "layout": "Zoom portal pulling viewer cleanly into visual frame", "fields": ["title", "mediaSrc"], "when": "Scene transition showcase or atmospheric image reveal"},
    {"id": "zoom_through", "role": "cinematic", "name": "Aperture Zoom-Through Reveal", "layout": "Camera dives through viewfinder ring into nested revelation", "fields": ["title", "textLines"], "when": "Zooming inside a hidden cause or root secret"},
    {"id": "dolly_zoom", "role": "cinematic", "name": "Optical Dolly Zoom Focus", "layout": "Locked subject card while depth backdrop warps behind", "fields": ["title", "number", "subtitle"], "when": "Dramatic realization or perspective shift"},
    {"id": "background_swap", "role": "cinematic", "name": "Stage Blueprint -> Glow Swap", "layout": "Wireframe background wiping horizontally into studio glow", "fields": ["title", "textLines"], "when": "Contrast between theory and live reality"},
    {"id": "liquid_glass", "role": "cinematic", "name": "Specular Liquid Glass Card", "layout": "Frosted surface swept by diagonal light sheen", "fields": ["title", "textLines", "items"], "when": "Clean modern feature spotlight"},
    {"id": "paper_cutout", "role": "cinematic", "name": "Architectural Paper Cutout", "layout": "Multi-plane tactile matte layers with depth shadows", "fields": ["title", "items", "mediaSrc"], "when": "Clean geometric explainer cards"},
    {"id": "card_fan", "role": "examples", "name": "3D Fanned Card Deck", "layout": "Three angled perspective cards fanning out for 3 examples", "fields": ["title", "items"], "when": "Three concrete case studies or fast examples"},
    {"id": "audio_spectrum", "role": "audio", "name": "Voice-Reactive Equalizer Card", "layout": "24-bar animated waveform equalizer responding cleanly around headline", "fields": ["title", "subtitle"], "when": "Voice/podcast highlights or audio storytelling"},
    {"id": "chat_takeover", "role": "cta", "name": "Interactive Community Chat Takeover", "layout": "Message bubbles + typing dots engaging viewers to comment", "fields": ["title", "items"], "when": "Audience poll question or closing discussion prompt"},

    # World-Signature Character & Reel Engines
    {"id": "fb_cartoon_explainer", "role": "story_cartoon", "name": "3D Cartoon Character & Dynamic Diagram", "layout": "Animated mentor/youth SVG characters + yellow highlight schematic", "fields": ["title", "subtitle", "number", "unit", "badge", "items", "chartData", "chartLabels", "icon"], "when": "Warm story hooks, kid/science analogies, mentor explanations"},
    {"id": "fb_before_after_grade", "role": "story_reel", "name": "Cinematic Graded Showcase Plate", "layout": "Split BEFORE/AFTER LUT showcase + giant italic serif hook + CTA", "fields": ["title", "number", "unit", "badge", "items", "icon"], "when": "Creator showcases, visual transformations, punchy reel promos"},
    {"id": "fb_waveform_promo", "role": "story_wave", "name": "Ambient Dark Waveform Statement", "layout": "Glowing pulsing violet waveform halo + bold minimal headline claim", "fields": ["title", "subtitle", "number", "items", "icon"], "when": "Focused thesis claims, voice/audio spotlights, minimalist storytelling"},

    # Extended 24 Unique Infographic, Narrative & Interactive Slide Layouts (Total: 85)
    {"id": "quadrant_matrix", "role": "compare", "name": "2x2 Quadrant Scatter Plot", "layout": "Cartesian X/Y matrix spotlighting upper-right leader dot", "fields": ["title", "number", "items", "chartLabels", "icon"], "when": "Positioning a method or tool across speed vs impact"},
    {"id": "layer_stack", "role": "anatomy", "name": "Cascading Layer Stack", "layout": "Isometric vertical stack of 4 tiered architecture bars", "fields": ["title", "number", "items", "icon"], "when": "Explaining layered architecture, funnel foundation to output"},
    {"id": "code_diff", "role": "tech", "name": "Red-vs-Green Code & Workflow Diff", "layout": "Live terminal diff showing '-' old approach removed and '+' upgrade added", "fields": ["title", "number", "items"], "when": "Showing concrete optimization or before/after rule patch"},
    {"id": "feature_scorecard", "role": "compare", "name": "Capability Scorecard Table", "layout": "Two-column Legacy (X) vs New Approach (check) matrix", "fields": ["title", "number", "items", "chartLabels"], "when": "Side-by-side feature breakdown comparing 2 workflows"},
    {"id": "flow_decision_tree", "role": "process", "name": "Branching Decision Tree", "layout": "Question node splitting across YES/OPTIMAL vs NO/COST paths", "fields": ["title", "items"], "when": "Explaining conditional logic, choices, or strategic forks"},
    {"id": "metric_sparkline", "role": "data", "name": "Hero Metric & Continuous Sparkline", "layout": "Oversized headline stat paired with smooth animated spline curve", "fields": ["title", "number", "unit", "chartData", "icon"], "when": "Highlighting cumulative trajectory or growth acceleration"},
    {"id": "poll_bars", "role": "data", "name": "Audience Survey Poll Bars", "layout": "Percentage-filled voting distribution bars across choices", "fields": ["title", "items", "chartData", "chartLabels", "icon"], "when": "Survey metrics, user preference splits, top reasons"},
    {"id": "receipt_itemizer", "role": "cost", "name": "Dashed Ledger Receipt Breakdown", "layout": "Itemized cost/value breakdown rows summing to bold net outcome", "fields": ["title", "number", "items"], "when": "Pricing transparency, hidden fees, or zero-cost breakdowns"},
    {"id": "chapter_banner", "role": "story", "name": "Widescreen Chapter Act Card", "layout": "Editorial act banner with giant translucent chapter numeral", "fields": ["title", "number", "unit", "items"], "when": "Pivoting to a major act or section in 2-5 min explainers"},
    {"id": "sticky_note_wall", "role": "takeaway", "name": "Tilted Key-Takeaway Post-It Wall", "layout": "Three angled vibrant ideation cards popping with priority tags", "fields": ["title", "items"], "when": "Brainstorming takeaways or concise rule summaries"},
    {"id": "accordion_steps", "role": "steps", "name": "Dynamic Active-Row Accordion", "layout": "Four sequential process steps lighting up actively in turn", "fields": ["title", "items"], "when": "Step-by-step live walkthroughs and guided instructions"},
    {"id": "whiteboard_sketch", "role": "explain", "name": "Highlighter Sweep Whiteboard", "layout": "Dashed sketch board with sweeping highlighter accent bar & arrows", "fields": ["title", "items"], "when": "Intuitive teaching explanations and visual intuition"},
    {"id": "podcast_episode_card", "role": "audio", "name": "Audio Waveform Episode Card", "layout": "Voice studio player card with live multi-bar playhead equalizer", "fields": ["title", "number", "icon"], "when": "Quotes, spoken insights, and audio/podcast segments"},
    {"id": "ticker_tape", "role": "finance", "name": "Live Market Ticker & Index Cards", "layout": "Green delta trend pill alongside indexed financial/ROI tiles", "fields": ["title", "number", "items", "chartLabels"], "when": "Financial impact, margins, markets, and economic shifts"},
    {"id": "magnifying_lens", "role": "reveal", "name": "Sweeping Magnifier Deep-Dive", "layout": "Animated circular lens spotlighting a hidden root cause", "fields": ["title", "number", "items"], "when": "Uncovering an overlooked flaw or core technical mechanism"},
    {"id": "dual_phone_chat", "role": "debate", "name": "Two-Sided Mobile Message Thread", "layout": "Left question bubbles paired with highlighted right reply cards", "fields": ["title", "items"], "when": "Relatable Q&A, skepticism vs proof dialogues"},
    {"id": "big_stat_trend", "role": "hook", "name": "Oversized Single Stat & Progress Bar", "layout": "Giant spotlight stat with glowing trajectory progress meter", "fields": ["title", "number", "unit", "chartData"], "when": "Delivering an unforgettable anchor number"},
    {"id": "heatmap_calendar", "role": "timeline", "name": "Compounding Consistency Heatmap", "layout": "48-cell activity heatmap lighting sequentially to show scale", "fields": ["title", "number"], "when": "Daily compounding, uptime, habit tracking, or velocity"},
    {"id": "donut_breakdown", "role": "data", "name": "Segmented Ring Donut Breakdown", "layout": "Multi-segment animated SVG donut ring + labeled share legend", "fields": ["title", "number", "chartData", "chartLabels", "items"], "when": "Budget allocation, composition splits, or market shares"},
    {"id": "newspaper_column", "role": "evidence", "name": "Two-Column Broadsheet Extract", "layout": "Classic publication columns contrasting headline report & pull quote", "fields": ["title", "items", "sourceNote"], "when": "Citing reports, public announcements, or news studies"},
    {"id": "orbital_solar_system", "role": "system", "name": "Spinning Orbital Hub & Satellites", "layout": "Central glowing node circled smoothly by capability satellites", "fields": ["title", "number", "items"], "when": "Connecting one core engine to 4+ ecosystems/features"},
    {"id": "social_post_card", "role": "evidence", "name": "Verified Creator Social Feed Post", "layout": "Verified account badge + punchy insight quote card", "fields": ["title", "items"], "when": "Highlighting creator lessons or public reaction takeaways"},
    {"id": "browser_split_compare", "role": "compare", "name": "Dual Browser Window Upgrade", "layout": "Side-by-side miniature windows contrasting Old UI vs Automated", "fields": ["title", "items"], "when": "Product evolution or interface redesign walkthroughs"},
    {"id": "countdown_flip_clock", "role": "hook", "name": "Split-Flap Mechanical Flip Counter", "layout": "Digital split-flap flip tile ticking rapidly into spotlight point", "fields": ["title", "number", "unit"], "when": "Countdowns, urgent turning points, or numbered lessons"},
    {"id": "ai_3d_neural_brain", "role": "diagram", "name": "WebGL 3D Neural Tensor Sphere", "layout": "Live Three.js 3D rotating synaptic mesh + AI telemetry HUD", "fields": ["title", "subtitle", "number", "unit", "items", "icon"], "when": "Explaining neural networks, LLMs, attention heads, or AI internals"},
    {"id": "ai_architecture_flow", "role": "diagram", "name": "Evolving Bezier Agent Pipeline", "layout": "Self-drawing Remotion curved connectors + traveling photon & numbered nodes", "fields": ["title", "subtitle", "number", "items", "icon"], "when": "Multi-step AI agent architectures, RAG flows, and token routing"},
    {"id": "ai_screen_zoom_spot", "role": "ui", "name": "2.5D OS Screen-Zoom Spotlight", "layout": "Smooth viewport camera zoom-in + vignette + pointer click ripple over UI/screenshot", "fields": ["title", "subtitle", "number", "items", "mediaSrc", "icon"], "when": "Software walkthroughs, zooming onto a key setting or UI action"},
    {"id": "ai_gpu_stack_3d", "role": "diagram", "name": "WebGL 3D Exploded Compute Stack", "layout": "Rotating 3D layered silicon blades & tensor packets beside stack breakdown cards", "fields": ["title", "subtitle", "number", "unit", "items", "icon"], "when": "Hardware/GPU infrastructure, local compute, or system stack layers"},
    {"id": "ai_terminal_trace", "role": "code", "name": "Live Agent Reasoning & Throughput Trace", "layout": "Sequential agent CLI log ([PLAN]/[TOOL]/[DONE]) + self-drawing tok/s sparkline", "fields": ["title", "subtitle", "number", "textLines", "items"], "when": "AI agent execution, tool calling, code benchmarks, or debugging"},
    {"id": "game_clip_reaction", "role": "hook", "name": "Funny Game Clip Reaction & Zoom Punch", "layout": "Gameplay viewport HUD with HP/score meters, mid-clip zoom punch, meme stamp & SFX tag", "fields": ["title", "subtitle", "number", "unit", "items", "memeEmoji", "reactionTag", "sfxCue", "scoreLabel", "hpPercent"], "when": "Funny fails, clutch moments, boss physics surprises & comedic freeze-frame reactions"},
    {"id": "game_clip_breakdown", "role": "explain", "name": "Game Clip Mechanic & XP Progress Breakdown", "layout": "XP/clutch progress bar paired with step-by-step gameplay physics explanation & verdict stamp", "fields": ["title", "subtitle", "number", "unit", "items", "chartData", "memeEmoji", "reactionTag", "sfxCue"], "when": "Explaining why a funny bug/clutch worked and wrapping up with a scoreboard CTA"},
    {"id": "sys_cdn_topology", "role": "diagram", "name": "Global Origin vs Nearest Edge PoP Topology", "layout": "Animated network map showing global users routing either directly to overloaded origin or to nearest CDN edge server", "fields": ["title", "subtitle", "number", "unit", "items", "sourceNote", "icon"], "when": "Explaining website latency, physical server distance, CDN Anycast routing & origin offloading"},
    {"id": "sys_cache_flow", "role": "process", "name": "Edge Cache Hit vs Cache Miss Request Flow", "layout": "Side-by-side sequence diagram with Cache-Control HTTP header showing miss->origin->store vs instant local edge hit", "fields": ["title", "subtitle", "number", "items", "sourceNote", "icon"], "when": "Explaining HTTP caching headers (Cache-Control s-maxage), cache hits, cache misses & origin shield"},
]

POPUP_STYLES_CATALOG: list[dict[str, str]] = [
    {"id": "stat_chip", "desc": "Corner KPI metric pill (e.g. '445X FASTER', '$0 API COST')"},
    {"id": "proof_badge", "desc": "Verification / evidence pill anchored mid-beat ('VERIFIED SOURCE')"},
    {"id": "warning_tag", "desc": "Red-accented caution alert badge ('COMMON TRAP', 'AVOID THIS')"},
    {"id": "source_pin", "desc": "Citation tag naming source paper, report, or benchmark"},
    {"id": "cursor_hint", "desc": "Actionable interaction or key-term callout chip"},
    {"id": "insight_bubble", "desc": "Quick aside annotation highlighting 'WHY IT MATTERS'"},
]


# Distinct World Definitions for ALL 18 Curated Themes
# Each world specifies unique chrome, pop-up style, best-fit topics, and an ordered 16-to-20 slide progression.
WORLD_PROFILES: dict[str, dict[str, Any]] = {
    "ai_3d_tech_explainer": {
        "world_id": "ai_3d_tech_explainer",
        "world_chrome": "neon_cyber",
        "visual_identity": "WebGL GLSL obsidian aurora canvas (#040711) & Three.js 3D spatial grids with cyan/violet neural constellations, evolving @remotion/paths workflows, and 2.5D UI zoom spotlights.",
        "best_for_topics": ["AI & LLM explainers", "agent architectures", "software engineering", "GPU/infrastructure breakdowns", "tech product launches"],
        "avoid_topics": ["soft watercolor storytelling"],
        "popup_design_style": "Cyber-cyan HUD corner chips & glowing benchmark badges.",
        "recommended_slide_count_1_2m": "12-20 high-tech 3D AI explainer slides",
        "slide_sequence": [
            "ai_3d_neural_brain", "ai_architecture_flow", "ai_screen_zoom_spot", "ai_gpu_stack_3d", "ai_terminal_trace",
            "was_liquid_ai_core", "code_diff", "benchmark_bars", "layer_stack", "quadrant_matrix",
            "orbital_solar_system", "ref_code_benchmark", "checklist_pop", "chat_takeover",
        ],
    },
    "funny_game_clip_explainer": {
        "world_id": "funny_game_clip_explainer",
        "world_chrome": "arcade_hud",
        "visual_identity": "High-contrast arcade obsidian arena (#070913) accented with meme gold (#FACC15) & chaos coral (#FF3B6B), live HP/XP HUDs, zoom punch-ins, reaction freeze stamps & bold kinetic captions.",
        "best_for_topics": ["funny gaming fails & accidental clutches", "short game physics / hitbox explainers", "esports meme breakdowns & patch reactions", "TikTok / Reels / Shorts creator gaming commentary"],
        "avoid_topics": ["formal enterprise compliance reports"],
        "popup_design_style": "Bold gold/coral arcade achievement & fail badges ('WAIT WHAT?!', 'S-TIER CHAOS', '1 HP LUCK') snapping on beat.",
        "recommended_slide_count_1_2m": "10-16 fast-paced gaming hook-fail-breakdown slides",
        "slide_sequence": [
            "snap_zoom", "split_versus", "game_clip_reaction", "game_clip_breakdown", "rank_ladder",
            "glitch_reveal", "countdown_burst", "myth_vs_fact", "benchmark_bars", "checklist_pop",
            "big_stat_trend", "quote_spotlight", "phone_mockup",
        ],
    },
    "sysdesign_cdn_explainer": {
        "world_id": "sysdesign_cdn_explainer",
        "world_chrome": "system_blueprint",
        "visual_identity": "Deep cloud-engineering blueprint stage (#060B16) with sky-cyan routing lines (#38BDF8), cache-hit emerald highlights (#22C55E), animated network topologies & HTTP sequence flows.",
        "best_for_topics": ["CDN, edge servers, caching & web latency", "system design & distributed architecture interviews", "backend scalability, load balancing & origin shielding", "web performance optimization & HTTP headers"],
        "avoid_topics": ["playful cartoon kids stories"],
        "popup_design_style": "Engineering blueprint chips ('HIGH RTT', 'EDGE CACHE HIT', 'ORIGIN SHIELDED') grounded in official web specs.",
        "recommended_slide_count_1_2m": "12-18 clear architecture & request-flow slides",
        "slide_sequence": [
            "snap_zoom", "sys_cdn_topology", "orbital_solar_system", "sys_cache_flow", "before_after_slider",
            "checklist_pop", "flow_decision_tree", "split_versus", "anatomy_diagram", "concept_equation",
            "ai_architecture_flow", "code_terminal", "browser_split_compare",
        ],
    },
    "was_infinity_saas": {
        "world_id": "was_infinity_saas",
        "world_chrome": "pastel_macos",
        "visual_identity": "Daylight pastel lavender-sky canvas (#F4F5FF) with rounded white macOS window cards, soft purple/cyan ambient halos, animated pointer cursors, and status pills (Done / Doing / Live).",
        "best_for_topics": ["SaaS product explainers", "workflow automation tools", "project management apps", "no-code / AI productivity tools", "B2B onboarding walkthroughs"],
        "avoid_topics": ["grim crime documentaries", "raw terminal compiler deep-dives"],
        "popup_design_style": "Soft white/pastel pill chips with Status dots ('LIVE SYNC', 'DONE', '3X SPEED') popping smoothly into upper-right & lower-left corners.",
        "recommended_slide_count_1_2m": "16-24 non-repeating SaaS & analytical slides",
        "slide_sequence": [
            "was_saas_switcher", "browser_split_compare", "before_after_slider", "concept_equation", "anatomy_diagram",
            "feature_scorecard", "step_carousel_3d", "was_bento_analytics", "benchmark_bars", "quadrant_matrix",
            "layer_stack", "accordion_steps", "was_bezier_flow", "pros_cons_scale", "myth_vs_fact",
            "notification_waterfall", "dialogue_debate", "was_pastel_orbit", "receipt_itemizer", "checklist_pop",
            "was_glass_receipt", "card_fan", "phone_mockup", "chat_takeover",
        ],
    },
    "was_flike_ai_flow": {
        "world_id": "was_flike_ai_flow",
        "world_chrome": "pastel_macos",
        "visual_identity": "Soft periwinkle stage (#E6ECFA) anchored by royal-blue pill badges, circular icon medallions, and animated multi-color Bezier pipeline ribbons.",
        "best_for_topics": ["AI multi-agent pipelines", "data ingestion -> transform -> publish flows", "automation sequences", "marketing/sales funnel architectures"],
        "avoid_topics": ["retro film color grading", "editorial historical investigations"],
        "popup_design_style": "Royal-blue & emerald pipeline telemetry tags ('STAGE LINKED', 'AUTO DRAFTED') gliding cleanly beside flow diagrams.",
        "recommended_slide_count_1_2m": "16-22 workflow & system slides",
        "slide_sequence": [
            "was_bezier_flow", "flow_decision_tree", "layer_stack", "concept_equation", "was_saas_switcher",
            "anatomy_diagram", "step_carousel_3d", "accordion_steps", "benchmark_bars", "matrix_grid",
            "orbital_solar_system", "was_pastel_orbit", "myth_vs_fact", "timeline_spine", "growth_curve",
            "notification_waterfall", "pros_cons_scale", "checklist_pop", "document_contract", "was_glass_receipt",
            "phone_mockup", "chat_takeover",
        ],
    },
    "was_emerald_core": {
        "world_id": "was_emerald_core",
        "world_chrome": "neon_cyber",
        "visual_identity": "Deep obsidian-emerald stage (#08100B) with glowing mint sinusoidal neural waves, matte dark spherical core nodes, and luminous neon glass cards.",
        "best_for_topics": ["how AI / LLM engines think under the hood", "cybersecurity & encryption systems", "high-throughput backend engines", "deep-tech product launches"],
        "avoid_topics": ["casual cartoon science stories", "warm print lifestyle essays"],
        "popup_design_style": "Glowing mint phosphor edge tags ('99.4% ACCURACY', 'ZERO LEAK', 'LOW LATENCY') with crisp neon borders.",
        "recommended_slide_count_1_2m": "16-24 futuristic AI core & benchmark slides",
        "slide_sequence": [
            "was_liquid_ai_core", "orbital_solar_system", "snap_zoom", "anatomy_diagram", "layer_stack",
            "concept_equation", "code_diff", "benchmark_bars", "was_kinetic_spline", "code_terminal",
            "map_global_network", "myth_vs_fact", "radial_gauge", "metric_sparkline", "timeline_spine",
            "was_radar_crm", "studio_reveal", "matrix_grid", "checklist_pop", "quote_spotlight",
            "chat_takeover", "phone_mockup",
        ],
    },
    "was_editorial_2d": {
        "world_id": "was_editorial_2d",
        "world_chrome": "pastel_macos",
        "visual_identity": "Crisp white editorial bokeh canvas (#F7F9FC) framed by curved 3D cobalt/coral studio ribbons and high-clarity typography.",
        "best_for_topics": ["clean brand storytelling", "product philosophy explainers", "education & creator economy", "case study breakdowns"],
        "avoid_topics": ["dark cyberpunk hacker aesthetics"],
        "popup_design_style": "Crisp white gallery cards & gold/cobalt key-point callouts floating cleanly in wide negative space.",
        "recommended_slide_count_1_2m": "16-22 clean editorial storytelling slides",
        "slide_sequence": [
            "was_orbital_ribbons", "magazine_cover", "chapter_banner", "before_after_slider", "concept_equation",
            "news_clipping", "newspaper_column", "growth_curve", "metric_sparkline", "dialogue_debate",
            "anatomy_diagram", "step_carousel_3d", "pros_cons_scale", "was_kinetic_spline", "sticky_note_wall",
            "card_fan", "rank_ladder", "quote_spotlight", "social_post_card", "checklist_pop",
            "was_glass_receipt", "chat_takeover", "phone_mockup",
        ],
    },
    "was_kinetic_dark_spline": {
        "world_id": "was_kinetic_dark_spline",
        "world_chrome": "neon_cyber",
        "visual_identity": "Carbon-dark canvas (#0C0F0D) driven by neon mint Bézier splines, kinetic outlined/filled typography, and sharp motion transitions.",
        "best_for_topics": ["bold manifestos", "high-energy tech explainers", "fast startup pitches", "AI industry shifts"],
        "avoid_topics": ["slow soft documentary meditations"],
        "popup_design_style": "High-contrast neon mint/cyan kinetic stamp badges snapping along beat cuts.",
        "recommended_slide_count_1_2m": "16-24 high-energy kinetic slides",
        "slide_sequence": [
            "was_kinetic_spline", "big_stat_trend", "countdown_burst", "countdown_flip_clock", "kinetic_typography",
            "myth_vs_fact", "concept_equation", "benchmark_bars", "frame_escape", "was_liquid_ai_core",
            "orbital_solar_system", "before_after_slider", "anatomy_diagram", "matrix_grid", "split_versus",
            "glitch_reveal", "code_diff", "rank_ladder", "checklist_pop", "quote_spotlight",
            "audio_spectrum", "phone_mockup",
        ],
    },
    "was_radar_crm_3d": {
        "world_id": "was_radar_crm_3d",
        "world_chrome": "midnight_constellation",
        "visual_identity": "Midnight blue radar rings (#070B19) zooming into 3D-tilted CRM perspective decks, triple donut gauges, and glowing electric-blue telemetry tags.",
        "best_for_topics": ["sales / CRM / funnel attribution", "growth hacking & lead intelligence", "analytics software", "SaaS ROI breakdowns"],
        "avoid_topics": ["Pixar kids science", "warm vintage essays"],
        "popup_design_style": "Electric cobalt HUD scan tags ('SIGNAL LOCKED', '94% RETENTION') with pulsing sonar rings.",
        "recommended_slide_count_1_2m": "16-22 radar telemetry & KPI slides",
        "slide_sequence": [
            "was_radar_crm", "quadrant_matrix", "snap_zoom", "pyramid_funnel", "benchmark_bars",
            "metric_sparkline", "map_global_network", "was_bento_analytics", "anatomy_diagram", "before_after_slider",
            "heatmap_calendar", "step_carousel_3d", "pros_cons_scale", "matrix_grid", "feature_scorecard",
            "notification_waterfall", "document_contract", "rank_ladder", "checklist_pop", "browser_window",
            "chat_takeover", "phone_mockup",
        ],
    },
    "was_viable_lavender": {
        "world_id": "was_viable_lavender",
        "world_chrome": "pastel_macos",
        "visual_identity": "Lavender-blush ambient backdrop (#F2EFFA) where vibrant satellite signals converge along dotted orbital rings into structured insights.",
        "best_for_topics": ["customer feedback / voice-of-customer AI", "community / research synthesis", "multi-source aggregation tools", "educational topic clustering"],
        "avoid_topics": ["dark hardware overclocking benchmarks"],
        "popup_design_style": "Warm coral & violet pill tags summarizing clustered themes ('TOP REQUEST', 'URGENT SIGNAL').",
        "recommended_slide_count_1_2m": "16-22 signal synthesis & cluster slides",
        "slide_sequence": [
            "was_pastel_orbit", "orbital_solar_system", "poll_bars", "dialogue_debate", "was_bezier_flow",
            "concept_equation", "pyramid_funnel", "benchmark_bars", "sticky_note_wall", "notification_waterfall",
            "anatomy_diagram", "myth_vs_fact", "timeline_spine", "kpi_trio", "donut_breakdown",
            "rank_ladder", "highlight_zoom", "checklist_pop", "was_glass_receipt", "quote_spotlight",
            "chat_takeover", "phone_mockup",
        ],
    },
    "was_fintech_lime_orbit": {
        "world_id": "was_fintech_lime_orbit",
        "world_chrome": "neon_cyber",
        "visual_identity": "Deep forest-teal wealth stage (#0C1814) centered on a radiant neon-lime orbital core, currency rings, and bold uppercase capital typography.",
        "best_for_topics": ["fintech, banking, payments & FX", "personal finance & investing math", "unit economics, margins & startup pricing", "scholarships / study-abroad budgeting"],
        "avoid_topics": ["cartoon kitchen science"],
        "popup_design_style": "Bold neon-lime margin pills ('0% HIDDEN FEE', '+18.4% ROI', 'AUDIT PASS') snapping cleanly.",
        "recommended_slide_count_1_2m": "16-24 finance, math & comparison slides",
        "slide_sequence": [
            "was_fintech_orbit", "ticker_tape", "receipt_itemizer", "snap_zoom", "concept_equation",
            "pros_cons_scale", "donut_breakdown", "benchmark_bars", "myth_vs_fact", "document_contract",
            "growth_curve", "metric_sparkline", "big_stat_trend", "map_global_network", "was_bento_analytics",
            "radial_gauge", "before_after_slider", "timeline_spine", "rank_ladder", "checklist_pop",
            "was_glass_receipt", "quote_spotlight", "phone_mockup",
        ],
    },
    "was_upsend_bento": {
        "world_id": "was_upsend_bento",
        "world_chrome": "bento_contrast",
        "visual_identity": "Neutral grid backdrop (#EAECEF) juxtaposing crisp white chart tiles against jet-black high-contrast KPI cards with coral accent stripes.",
        "best_for_topics": ["business intelligence & SaaS analytics", "market research & industry stats", "data-driven business case studies", "quarter-over-quarter growth reports"],
        "avoid_topics": ["fiction / dramatic mystery stories"],
        "popup_design_style": "Crisp high-contrast left-bordered Swiss tiles ('Q4 PEAK', 'VERIFIED DATA') with monospace labels.",
        "recommended_slide_count_1_2m": "16-24 analytics & research slides",
        "slide_sequence": [
            "was_bento_analytics", "donut_breakdown", "quadrant_matrix", "kpi_trio", "benchmark_bars",
            "growth_curve", "metric_sparkline", "poll_bars", "myth_vs_fact", "was_radar_crm",
            "matrix_grid", "feature_scorecard", "pros_cons_scale", "anatomy_diagram", "news_clipping",
            "pyramid_funnel", "rank_ladder", "timeline_spine", "radial_gauge", "checklist_pop",
            "document_contract", "quote_spotlight", "chat_takeover",
        ],
    },
    "was_blessedroot_glass": {
        "world_id": "was_blessedroot_glass",
        "world_chrome": "dark_waveform",
        "visual_identity": "Deep blurred photography / indigo backdrop (#141923) layered underneath frosted translucent glass breakdown sheets and bright coral pill tags.",
        "best_for_topics": ["transparent fee/pricing breakdowns", "documentary product reviews", "verified claims & fact-checks", "real-world proof & glass receipts"],
        "avoid_topics": ["flat 2D comic sketches"],
        "popup_design_style": "Frosted glassmorphism badge overlays with checkmarks & cited source tags.",
        "recommended_slide_count_1_2m": "16-22 transparent glass proof slides",
        "slide_sequence": [
            "was_glass_receipt", "receipt_itemizer", "news_clipping", "document_contract", "was_orbital_ribbons",
            "broll_overlay", "magnifying_lens", "myth_vs_fact", "benchmark_bars", "pros_cons_scale",
            "anatomy_diagram", "liquid_glass", "step_carousel_3d", "accordion_steps", "timeline_spine",
            "highlight_zoom", "checklist_pop", "quote_spotlight", "social_post_card", "card_fan",
            "chat_takeover", "phone_mockup",
        ],
    },
    "ai_news_english_v1": {
        "world_id": "ai_news_english_v1",
        "world_chrome": "swiss_brutalist",
        "visual_identity": "High-retention vertical Reels/Shorts switcher combining brutalist impact hooks, bright data cards, live news clippings, code proofs & rapid camera beats.",
        "best_for_topics": ["AI news & weekly tech briefings (English)", "fast viral shorts & reels breakdowns", "startup launches & trend reports"],
        "avoid_topics": ["slow meditative 10-minute ambient essays"],
        "popup_design_style": "Punchy brutalist amber/orange stamp alerts ('FACT 01', 'BREAKING', 'REPORTED') popping quickly in vertical safe zones.",
        "recommended_slide_count_1_2m": "18-28 high-tempo news & insight slides",
        "slide_sequence": [
            "countdown_burst", "countdown_flip_clock", "news_clipping", "social_post_card", "split_versus",
            "benchmark_bars", "big_stat_trend", "growth_curve", "anatomy_diagram", "myth_vs_fact",
            "code_terminal", "map_global_network", "kpi_trio", "poll_bars", "notification_waterfall",
            "pros_cons_scale", "kinetic_typography", "timeline_spine", "rank_ladder", "quote_spotlight",
            "checklist_pop", "chat_takeover", "phone_mockup",
        ],
    },
    "ai_news_bangla_v1": {
        "world_id": "ai_news_bangla_v1",
        "world_chrome": "bento_contrast",
        "visual_identity": "Bangladeshi Bangla (Hind Siliguri) 9:16 Reels style pairing crisp dark hooks, bright Bento metrics, news clippings, analogies, and bn-BD-PradeepNeural pacing.",
        "best_for_topics": ["Bangla AI & tech news reels", "Bangladeshi creator educational explainers", "career, tech, & freelancing tips in natural Dhaka Bangla"],
        "avoid_topics": ["English-only developer CLI documentation"],
        "popup_design_style": "Bangla-legible amber/orange rounded callout pills ('গুরুত্বপূর্ণ তথ্য', 'বাস্তব প্রমাণ', '১০০% ফ্রি') positioned cleanly above subtitles.",
        "recommended_slide_count_1_2m": "16-24 crisp Bangladeshi Bangla slides",
        "slide_sequence": [
            "snap_zoom", "big_stat_trend", "news_clipping", "newspaper_column", "myth_vs_fact",
            "growth_curve", "anatomy_diagram", "concept_equation", "before_after_slider", "benchmark_bars",
            "timeline_spine", "step_carousel_3d", "accordion_steps", "pros_cons_scale", "dialogue_debate",
            "dual_phone_chat", "matrix_grid", "document_contract", "poll_bars", "checklist_pop",
            "quote_spotlight", "chat_takeover", "phone_mockup",
        ],
    },
    "dev_terminal_16x9": {
        "world_id": "dev_terminal_16x9",
        "world_chrome": "terminal_hud",
        "visual_identity": "Widescreen emerald matrix terminal canvas (#050C09) with sharp green phosphor wireframes, typed CLI output, system anatomy diagrams & benchmark tables.",
        "best_for_topics": ["coding tutorials & developer workflows", "CLI / Docker / Git / agent architecture walkthroughs", "system design & debugging postmortems"],
        "avoid_topics": ["lifestyle vlogs", "kids cartoon science"],
        "popup_design_style": "Monospace green HUD brackets ('[PASS 0.2ms]', '[BUILD OK]', '[ZERO DRIFT]') snapping rigidly.",
        "recommended_slide_count_1_2m": "16-24 developer & systems architecture slides",
        "slide_sequence": [
            "code_terminal", "code_diff", "studio_reveal", "layer_stack", "anatomy_diagram",
            "benchmark_bars", "concept_equation", "flow_decision_tree", "before_after_slider", "browser_split_compare",
            "matrix_grid", "heatmap_calendar", "timeline_spine", "myth_vs_fact", "radial_gauge",
            "was_liquid_ai_core", "document_contract", "pros_cons_scale", "accordion_steps", "checklist_pop",
            "highlight_zoom", "browser_window", "chat_takeover",
        ],
    },
    "ref_aiseeking_blood": {
        "world_id": "ref_aiseeking_blood",
        "world_chrome": "editorial_paper",
        "visual_identity": "Warm porcelain paper canvas (#FDF7F7) with crimson top ink rules, offset block shadows, white macOS terminal benchmarks, news evidence clippings & speedup dials.",
        "best_for_topics": ["programming language / benchmark deep dives", "technical architecture & performance analysis", "research paper & technical whitepaper breakdowns", "high-contrast white-paper style explainers"],
        "avoid_topics": ["neon gaming montages", "cartoon kids explainers"],
        "popup_design_style": "Crisp porcelain cards with crimson left rules & monospace latency/citation tags ('445X FASTER', 'PAPER PROOF').",
        "recommended_slide_count_1_2m": "16-24 technical paper & benchmark slides",
        "slide_sequence": [
            "ref_code_benchmark", "code_diff", "news_clipping", "newspaper_column", "code_terminal",
            "anatomy_diagram", "layer_stack", "benchmark_bars", "quadrant_matrix", "feature_scorecard",
            "myth_vs_fact", "concept_equation", "studio_reveal", "split_versus", "magnifying_lens",
            "timeline_spine", "document_contract", "matrix_grid", "metric_sparkline", "pros_cons_scale",
            "radial_gauge", "quote_spotlight", "highlight_zoom", "checklist_pop",
        ],
    },
    "ref_nextshore_countdown": {
        "world_id": "ref_nextshore_countdown",
        "world_chrome": "midnight_constellation",
        "visual_identity": "Deep midnight indigo grid (#060916) featuring top numbered 10..1 constellation strips, luminous rose-to-gold exponential curves, global maps & paper-cutout news evidence.",
        "best_for_topics": ["Top 10 countdowns & ranked breakthroughs", "long-form 2-10m AI/future documentaries", "historical tech/world geopolitics stories", "ranked mystery or discovery series"],
        "avoid_topics": ["light pastel SaaS UI tutorials"],
        "popup_design_style": "Glowing midnight indigo HUD pills with rose/cyan borders ('MILESTONE VERIFIED', 'EXPONENTIAL SHIFT').",
        "recommended_slide_count_1_2m": "18-30 documentary countdown & curve slides",
        "slide_sequence": [
            "countdown_burst", "countdown_flip_clock", "ref_countdown_constellation", "chapter_banner", "map_global_network",
            "news_clipping", "newspaper_column", "growth_curve", "metric_sparkline", "rank_ladder",
            "anatomy_diagram", "timeline_spine", "heatmap_calendar", "benchmark_bars", "myth_vs_fact",
            "concept_equation", "dolly_zoom", "big_stat_trend", "donut_breakdown", "pyramid_funnel",
            "quote_spotlight", "document_contract", "checklist_pop", "chat_takeover",
        ],
    },
    "fb_ek_kothay_bn": {
        "world_id": "fb_ek_kothay_bn",
        "world_chrome": "pixar_cartoon",
        "visual_identity": "Pixar-inspired deep sky-blue animated stage (#0F2454 -> #1E40AF) with recurring bearded Mentor & curious Youth 3D vector characters, yellow schematic panels (#FACC15), and huge outlined Bangla captions.",
        "best_for_topics": ["everyday science & 'how does X actually work?' explainers", "Bangladeshi Bangla curious story videos", "myth-busting physics, health, money, or everyday tech", "engaging student/general audience explainers"],
        "avoid_topics": ["raw enterprise B2B software dashboards", "heavy terminal CLI coding demos"],
        "popup_design_style": "Playful cobalt-and-gold comic reaction stickers ('দারুণ প্রশ্ন!', 'আসল রহস্য', 'হলুদ ডায়াগ্রাম') popping beside characters.",
        "recommended_slide_count_1_2m": "16-24 curious science & character-driven story slides",
        "slide_sequence": [
            "fb_cartoon_explainer", "whiteboard_sketch", "dialogue_debate", "dual_phone_chat", "myth_vs_fact",
            "anatomy_diagram", "concept_equation", "magnifying_lens", "before_after_slider", "sticky_note_wall",
            "step_carousel_3d", "accordion_steps", "pros_cons_scale", "benchmark_bars", "poll_bars",
            "timeline_spine", "news_clipping", "growth_curve", "rank_ladder", "chapter_banner",
            "document_contract", "checklist_pop", "quote_spotlight", "phone_mockup",
        ],
    },
    "fb_creator_before_after": {
        "world_id": "fb_creator_before_after",
        "world_chrome": "cinematic_reel",
        "visual_identity": "Moody cinematic teal-and-orange reel canvas (#04080B) combining flat-vs-graded Before/After wipes, oversized italic Serif hooks, punch-in transformations & client offer CTAs.",
        "best_for_topics": ["video editing / photography / design before-after reels", "freelancer / agency service showcases", "high-retention transformation stories & offers", "creator portfolio breakdowns"],
        "avoid_topics": ["academic spreadsheet research tables"],
        "popup_design_style": "Cinema orange-and-teal LUT badges ('RAW -> GRADED', '60 FPS FLOW', 'DM FOR WORK') popping with punch kinetic motion.",
        "recommended_slide_count_1_2m": "15-22 high-contrast creator & transformation slides",
        "slide_sequence": [
            "fb_before_after_grade", "before_after_slider", "browser_split_compare", "glitch_reveal", "snap_zoom",
            "big_stat_trend", "kinetic_typography", "benchmark_bars", "myth_vs_fact", "step_carousel_3d",
            "card_fan", "anatomy_diagram", "dolly_zoom", "pros_cons_scale", "chapter_banner",
            "radial_gauge", "social_post_card", "checklist_pop", "quote_spotlight", "phone_mockup",
            "chat_takeover",
        ],
    },
    "fb_apiary_voice_promo": {
        "world_id": "fb_apiary_voice_promo",
        "world_chrome": "dark_waveform",
        "visual_identity": "Minimalist dark-teal starfield canvas (#04080C) centered on luminous violet audio waveforms (#A855F7), generous breathing space, sparse high-impact Bangla/English thesis claims & frosted proof cards.",
        "best_for_topics": ["voice AI, podcasts & audio product launches", "SaaS problem -> solution -> benefit promos", "calm authoritative product pitches", "Bengali/English minimalist founder announcements"],
        "avoid_topics": ["cluttered dense multi-table financial sheets"],
        "popup_design_style": "Translucent amethyst & mint glass pills ('STUDIO GRADE', 'ZERO FEES', 'CONSENT LOCKED') gently floating.",
        "recommended_slide_count_1_2m": "16-20 spacious problem-to-proof minimalist slides",
        "slide_sequence": [
            "fb_waveform_promo", "podcast_episode_card", "audio_spectrum", "chapter_banner", "myth_vs_fact",
            "before_after_slider", "concept_equation", "anatomy_diagram", "benchmark_bars", "was_glass_receipt",
            "receipt_itemizer", "step_carousel_3d", "pros_cons_scale", "dialogue_debate", "dual_phone_chat",
            "timeline_spine", "document_contract", "checklist_pop", "quote_spotlight", "phone_mockup",
            "chat_takeover",
        ],
    },
}

DEFAULT_WORLD_SEQUENCE: list[str] = [
    "snap_zoom", "myth_vs_fact", "anatomy_diagram", "concept_equation",
    "before_after_slider", "benchmark_bars", "growth_curve", "news_clipping",
    "step_carousel_3d", "pros_cons_scale", "timeline_spine", "dialogue_debate",
    "map_global_network", "document_contract", "rank_ladder", "checklist_pop",
    "quote_spotlight", "chat_takeover", "phone_mockup",
]


def _attach_signature_slides(wp: dict[str, Any]) -> dict[str, Any]:
    """Attach structured `signature_slides_and_designs` entries matching `ALL_61_SLIDE_SPECS`."""
    eff_lookup = {s["id"]: s for s in ALL_61_SLIDE_SPECS}
    sig_list = []
    for eff_id in wp.get("slide_sequence") or DEFAULT_WORLD_SEQUENCE:
        spec = eff_lookup.get(eff_id)
        if spec:
            sig_list.append(
                {
                    "effect_id": spec["id"],
                    "role": spec["role"],
                    "design_name": spec["name"],
                    "visual_description": spec["layout"],
                    "when_to_use": spec["when"],
                    "required_data_fields": spec["fields"],
                }
            )
    wp["signature_slides_and_designs"] = sig_list
    return wp


def get_world_profile(theme_id: str = "", stage_id: str = "") -> dict[str, Any]:
    """Return world metadata & curated 16-20 slide suite matching either theme_id or stage_id."""
    tid = (theme_id or "").strip()
    if tid in WORLD_PROFILES:
        return _attach_signature_slides(copy.deepcopy(WORLD_PROFILES[tid]))

    sid = (stage_id or "").strip()
    stage_to_world = {
        "was_pastel_saas": "was_infinity_saas",
        "was_periwinkle_flow": "was_flike_ai_flow",
        "was_emerald_liquid": "was_emerald_core",
        "was_editorial_bokeh": "was_editorial_2d",
        "was_orbital_studio": "was_editorial_2d",
        "was_kinetic_spline": "was_kinetic_dark_spline",
        "was_midnight_radar": "was_radar_crm_3d",
        "was_indigo_space": "was_radar_crm_3d",
        "was_lavender_orbit": "was_viable_lavender",
        "was_fintech_lime": "was_fintech_lime_orbit",
        "was_bento_analytics": "was_upsend_bento",
        "was_glass_photo": "was_blessedroot_glass",
        "ref_crimson_paper": "ref_aiseeking_blood",
        "ref_midnight_countdown": "ref_nextshore_countdown",
        "fb_cartoon_sky": "fb_ek_kothay_bn",
        "fb_cinematic_teal_orange": "fb_creator_before_after",
        "fb_dark_waveform": "fb_apiary_voice_promo",
        "ai_cyber_obsidian": "was_emerald_core",
        "spatial_glass_prism": "was_emerald_core",
        "arcade_chaos_grid": "funny_game_clip_explainer",
        "cloud_blueprint_grid": "sysdesign_cdn_explainer",
        "terminal_matrix": "dev_terminal_16x9",
        "editorial_magazine": "ref_aiseeking_blood",
        "clean_minimal_light": "was_upsend_bento",
        "swiss_kinetic": "ai_news_english_v1",
        "neon_synth_pulse": "was_kinetic_dark_spline",
        "split_dual_stage": "ai_news_bangla_v1",
        "full_bleed_cinematic": "fb_creator_before_after",
    }
    mapped = stage_to_world.get(sid)
    if mapped and mapped in WORLD_PROFILES:
        return _attach_signature_slides(copy.deepcopy(WORLD_PROFILES[mapped]))

    return _attach_signature_slides(
        {
            "world_id": "dokkholab_default",
            "world_chrome": "neon_cyber",
            "visual_identity": "DokkhoLab dark studio grid with orange energy highlights, multi-layout diagrams, charts & glass callouts.",
            "best_for_topics": ["general explainers", "educational YouTube videos", "tech & AI reels"],
            "avoid_topics": [],
            "popup_design_style": "Vibrant orange/amber stat & insight badges appearing cleanly at beat transitions.",
            "recommended_slide_count_1_2m": "16-24 non-repeating slides",
            "slide_sequence": list(DEFAULT_WORLD_SEQUENCE),
        }
    )


def build_scene_popup(
    idx: int,
    *,
    text: str,
    subtext: str = "",
    badge: str = "",
    icon: str = "zap",
    style_kind: str = "stat_chip",
    delay_sec: float = 0.55,
) -> dict[str, Any]:
    positions = ["upper-right", "lower-left", "upper-left", "lower-right"]
    return {
        "id": f"popup_{idx}_{delay_sec:.1f}",
        "text": text[:36],
        "subtext": subtext[:42] if subtext else "",
        "icon": icon,
        "badge": badge[:18],
        "position": positions[idx % len(positions)],
        "styleKind": style_kind,
        "delaySec": delay_sec,
        "durationSec": 4.2,
    }


def smart_pick_effect_for_text(
    text: str,
    idx: int,
    total: int,
    world_pool: list[str],
    last_effect: str = "",
) -> str:
    """Pick a content-appropriate effect from the world's non-repeating slide repertoire."""
    pool = [e for e in world_pool if e] or list(DEFAULT_WORLD_SEQUENCE)
    low = (text or "").lower()

    candidates: list[str] = []
    if idx == 0:
        candidates = [pool[0], "snap_zoom", "countdown_burst", "glitch_reveal"]
    elif idx == total - 1:
        candidates = ["phone_mockup", "chat_takeover", pool[-1]]
    elif any(k in low for k in ("myth", "wrong", "misconception", "mistake", "ভুল", "গুজব", "আসলে")):
        candidates = ["myth_vs_fact", "before_after_slider", "split_versus"]
    elif any(k in low for k in ("how ", "work", "mechanism", "anatomy", "part", "inside", "engine", "কীভাবে", "ভেতরে", "কাজ করে")):
        candidates = ["anatomy_diagram", "was_bezier_flow", "concept_equation"]
    elif any(k in low for k in ("formula", "plus", "combine", "equation", "times", "সমন্বয়", "মিলে")):
        candidates = ["concept_equation", "matrix_grid"]
    elif any(k in low for k in ("compare", "benchmark", "vs", "faster", "speed", " latency", "ms", "বনাম", "তুলনা", "দ্রুত")):
        candidates = ["benchmark_bars", "ref_code_benchmark", "before_after_slider", "split_versus"]
    elif any(k in low for k in ("cost", "risk", "benefit", "worth", "trade", "pros", "cons", "খরচ", "লাভ", "সুবিধা", "ঝুঁকি")):
        candidates = ["pros_cons_scale", "was_glass_receipt", "document_contract"]
    elif any(k in low for k in ("top ", "rank", "number ", "best", "সেরা", "প্রথম", "শীর্ষ")):
        candidates = ["rank_ladder", "ref_countdown_constellation", "pyramid_funnel"]
    elif any(k in low for k in ("global", "world", "country", "region", "network", "বিশ্ব", "দেশ", "সারাবিশ্ব")):
        candidates = ["map_global_network", "orbit"]
    elif any(k in low for k in ("report", "study", "paper", "news", "headline", "গবেষণা", "রিপোর্ট", "খবর")):
        candidates = ["news_clipping", "quote_spotlight", "highlight_zoom"]
    elif any(k in low for k in ("?", "why ", "ask", "question", "debate", "কেন", "প্রশ্ন")):
        candidates = ["dialogue_debate", "chat_takeover"]
    elif any(k in low for k in ("step", "phase", "first", "second", "timeline", "year", "history", "ধাপ", "ইতিহাস", "সময়")):
        candidates = ["step_carousel_3d", "timeline_spine", "checklist_pop"]
    elif any(k in low for k in ("%", "growth", "scale", "million", "billion", "কোটি", "লাখ", "পার্সেন্ট")):
        candidates = ["growth_curve", "was_bento_analytics", "kpi_trio", "radial_gauge"]
    elif any(k in low for k in ("code", "cli", "script", "python", "terminal", "api", "কোড", "সার্ভার")):
        candidates = ["code_terminal", "studio_reveal", "browser_window"]

    for c in candidates:
        if c in pool and c != last_effect:
            return c
    # Otherwise rotate smoothly through the world's full slide suite, never repeating last_effect
    picked = pool[idx % len(pool)]
    if picked == last_effect and len(pool) > 1:
        picked = pool[(idx + 1) % len(pool)]
    return picked


def build_data_and_popup_for_beat(
    *,
    effect: str,
    beat_idx: int,
    total_beats: int,
    topic_label: str,
    lang: str,
    seed_text: str = "",
    seed_data: dict[str, Any] | None = None,
    world_chrome: str = "neon_cyber",
) -> tuple[str, str, str, dict[str, Any], list[dict[str, Any]]]:
    """Generate distinct cognitive copy, tailored effect data & world pop-ups for explanatory beats 0..N-1."""
    if seed_text and seed_data is not None:
        d = copy.deepcopy(seed_data)
        icons_pool = ["sparkles", "zap", "cpu", "trending-up", "shield-check", "layers", "target", "globe-2", "award", "scale", "newspaper", "rocket"]
        if not d.get("icon"):
            d["icon"] = icons_pool[beat_idx % len(icons_pool)]
        # Populate smart chart arrays if effect is chart-capable and data lacks chartData
        if effect in ("benchmark_bars", "growth_curve", "was_bento_analytics", "was_radar_crm", "kpi_trio", "radial_gauge", "pyramid_funnel", "rank_ladder", "ref_code_benchmark", "ref_countdown_constellation") and not d.get("chartData"):
            varied_series = [
                ([18, 42, 76, 138], ["Phase 1", "Phase 2", "Phase 3", "Peak"]),
                ([25, 68, 94], ["Baseline", "Optimized", "Target"]),
                ([12, 34, 65, 92, 145], ["Y1", "Y2", "Y3", "Y4", "Now"]),
            ]
            vals, lbls = varied_series[beat_idx % len(varied_series)]
            d["chartData"] = vals
            d["chartLabels"] = lbls
        popups: list[dict[str, Any]] = []
        if beat_idx % 2 == 0 or beat_idx == 0:
            popups.append(
                build_scene_popup(
                    beat_idx,
                    text=str(d.get("number") or ("মূল তথ্য" if lang == "bangla" else f"BEAT {beat_idx + 1:02d}")),
                    subtext=str(d.get("unit") or (d.get("title") or "")[:28]),
                    badge="LIVE" if world_chrome == "pastel_macos" else ("FACT" if lang == "english" else "নোট"),
                    icon=str(d.get("icon") or "zap"),
                    style_kind="stat_chip" if beat_idx % 4 == 0 else "insight_bubble",
                    delay_sec=0.55,
                )
            )
        return seed_text, "hook" if beat_idx == 0 else "normal", ("INTRO" if beat_idx == 0 else f"POINT {beat_idx:02d}"), d, popups

    # Cognitive angle archetypes so expanded beats NEVER repeat the same sentence/chart template!
    bn_angles: list[dict[str, Any]] = [
        {
            "role": "HOOK", "energy": "hook", "icon": "zap",
            "text": f"একটা বিষয় কখনো ভেবেছেন—{topic_label} নিয়ে সবাই এত কথা বলে, কিন্তু আসল মেকানিজমটা কীভাবে কাজ করে?",
            "title": f"{topic_label}: আসল সত্য", "number": "01", "unit": "DEEP DIVE",
            "items": ["প্রথম নজরে জটিল মনে হয়", "পেছনে কাজ করে সহজ সিস্টেম", "আজ পুরো চিত্র পরিষ্কার হবে"],
            "popup": ("মূল প্রশ্ন", "শুরুতেই আসল রহস্য", "HOOK"),
        },
        {
            "role": "MYTH BUST", "energy": "normal", "icon": "alert-triangle",
            "text": f"{topic_label} সম্পর্কে প্রচলিত ভুল ধারণাটা হলো এটা কেবল ভাগ্যের ব্যাপার, অথচ আসল শক্তি হলো সঠিক স্ট্রাকচার।",
            "title": "প্রচলিত ভুল বনাম বাস্তবতা", "number": "MYTH #1",
            "items": ["পুরোনো ভুল ধারণা: শুধু সময় নষ্ট", f"বাস্তব সত্য: {topic_label}-এ সিস্টেমই আসল গেম-চেঞ্জার", "পরীক্ষিত বাস্তব উদাহরণ"],
            "chartData": [15, 88], "chartLabels": ["ভুল পথ", "সঠিক নিয়ম"],
            "popup": ("সতর্কতা", "ভুল ধারণা এড়িয়ে চলুন", "MYTH BUST"),
        },
        {
            "role": "MECHANISM", "energy": "normal", "icon": "cpu",
            "text": f"ভেতরে তাকালে দেখবেন, {topic_label}-এর চারটি মূল অংশ একসাথে সিঙ্ক হয়ে পুরো ফলাফল তৈরি করে।",
            "title": f"{topic_label}-এর ভেতরের গঠন", "number": "4 LAYERS", "unit": "SYSTEM",
            "items": ["ট্রিগার ও ইনপুট সংগ্রহ", "কেন্দ্রীয় প্রসেসিং ধাপ", "কোয়ালিটি যাচাই গেট", "চূড়ান্ত আউটপুট ডেলিভারি"],
            "chartData": [25, 50, 75, 100], "chartLabels": ["ইনপুট", "প্রসেস", "চেক", "ফলাফল"],
            "popup": ("৪টি ধাপ", "একসাথে সংযুক্ত", "ANATOMY"),
        },
        {
            "role": "EQUATION", "energy": "normal", "icon": "sparkles",
            "text": f"সহজ সূত্রে বললে: সঠিক পরিকল্পনা আর স্মার্ট এক্সিকিউশন এক হলেই {topic_label}-এ ১০ গুণ গতি পাওয়া যায়।",
            "title": "সফলতার মূল সমীকরণ", "number": "10X",
            "items": ["স্পষ্ট লক্ষ্য", "ধারাবাহিক প্রক্রিয়া", "অসাধারণ ফলাফল"],
            "popup": ("১০X সূত্র", "সহজ সমীকরণ", "FORMULA"),
        },
        {
            "role": "BENCHMARK", "energy": "normal", "icon": "bar-chart-3",
            "text": f"বাস্তব ডেটা তুলনায় দেখা গেছে, আধুনিক পদ্ধতিতে {topic_label} প্রয়োগ করলে সময় বাঁচে প্রায় ৭৫ পার্সেন্ট!",
            "title": "পুরোনো বনাম আধুনিক তুলনা", "number": "75%", "unit": "TIME SAVED",
            "items": ["ম্যানুয়াল পদ্ধতি", "হাইব্রিড মডেল", "সম্পূর্ণ স্মার্ট ফ্লো"],
            "chartData": [24, 58, 94], "chartLabels": ["ম্যানুয়াল", "হাইব্রিড", "স্মার্ট"],
            "popup": ("৭৫% সাশ্রয়", "ডেটা-ভিত্তিক প্রমাণ", "BENCHMARK"),
        },
        {
            "role": "TRADE-OFF", "energy": "normal", "icon": "scale",
            "text": f"একদিকে আছে শুরুর দিকের বাড়তি পরিশ্রম, কিন্তু অন্য পাল্লায় {topic_label} দীর্ঘমেয়াদে আপনাকে বিশাল সুবিধা দেবে।",
            "title": "খরচ বনাম দীর্ঘমেয়াদি লাভ", "number": "3.4X ROI",
            "items": ["শুরুর দিকের শেখা ও সময় বিনিয়োগ", "দীর্ঘমেয়াদে দ্রুত ও নিখুঁত ফলাফল"],
            "chartData": [28, 92], "chartLabels": ["শুরুর শ্রম", "দীর্ঘমেয়াদি লাভ"],
            "popup": ("হাই ROI", "দীর্ঘমেয়াদি লাভ", "BALANCE"),
        },
        {
            "role": "EVOLUTION", "energy": "normal", "icon": "clock",
            "text": f"গত কয়েক বছরে {topic_label}-এর ধরন পুরোপুরি বদলে গেছে—পুরোনো ম্যানুয়াল যুগ থেকে এখন এসেছে স্বয়ংক্রিয় যুগ।",
            "title": "সময়ের সাথে পরিবর্তন", "number": "3 ERAS",
            "items": ["ধাপ ১: ম্যানুয়াল শুরু", "ধাপ ২: ডিজিটাল রূপান্তর", "ধাপ ৩: এআই-চালিত গতি"],
            "chartData": [18, 46, 89], "chartLabels": ["আগে", "রূপান্তর", "এখন"],
            "popup": ("রূপান্তর", "সময়ের গতিপথ", "TIMELINE"),
        },
        {
            "role": "EVIDENCE", "energy": "lesson", "icon": "newspaper",
            "text": f"সাম্প্রতিক গবেষণাতেও দেখা যাচ্ছে, যাঁরা {topic_label} আগে থেকে আয়ত্ত করছেন তাঁরাই সবচেয়ে এগিয়ে থাকছেন।",
            "title": "গবেষণা ও বাস্তব প্রমাণ", "number": "VERIFIED",
            "items": [f"{topic_label}-এ ধারাবাহিক চর্চাকারীরা এগিয়ে", "বিশ্বজুড়ে দ্রুত বাড়ছে ব্যবহার"],
            "popup": ("যাচাইকৃত", "গবেষণা তথ্য", "EVIDENCE"),
        },
        {
            "role": "DEBATE", "energy": "question", "icon": "message-circle",
            "text": f"অনেকেরই প্রশ্ন—নতুন অবস্থায় কি এটা শেখা কঠিন? একদমই না, ছোট ছোট ধাপে শুরু করলেই সহজ হয়ে যায়!",
            "title": "দর্শকের সাধারণ প্রশ্ন", "number": "Q & A",
            "items": ["শুরু করতে কি অনেক অভিজ্ঞতা লাগে?", "একদমই না — পরিষ্কার ফ্রেমওয়ার্ক দিয়েই ১ম দিন থেকে শুরু সম্ভব!"],
            "popup": ("আপনার প্রশ্ন", "সহজ উত্তর", "Q&A"),
        },
        {
            "role": "GLOBAL", "energy": "normal", "icon": "globe-2",
            "text": f"শুধু এক জায়গায় নয়, বাংলাদেশ থেকে শুরু করে ইউরোপ-আমেরিকা—সবখানেই এখন {topic_label}-এর চাহিদা তুঙ্গে।",
            "title": "গ্লোবাল চাহিদা ও নেটওয়ার্ক", "number": "GLOBAL",
            "items": ["ঢাকা ও দক্ষিণ এশিয়া", "ইউরোপ ও ইউকে", "নর্থ আমেরিকা"],
            "popup": ("বিশ্বজুড়ে", "ক্রসবর্ডার সুযোগ", "NETWORK"),
        },
        {
            "role": "CHECKLIST", "energy": "lesson", "icon": "check-square",
            "text": f"{topic_label} নিখুঁত করতে চাইলে আজ থেকেই এই তিনটি সহজ শর্ত মেনে কাজ শুরু করুন।",
            "title": "অবশ্যই করণীয় চেকলিস্ট", "number": "3 RULES",
            "items": ["১. স্পষ্ট ডেটা বা স্ক্রিপ্ট সাজান", "২. প্রতিটি দৃশ্যে ভিন্ন ভিজ্যুয়াল দিন", "৩. ফাইনাল রেন্ডার যাচাই করে প্রকাশ করুন"],
            "popup": ("৩ নিয়ম", "আজই প্রয়োগ করুন", "CHECKLIST"),
        },
    ]

    en_angles: list[dict[str, Any]] = [
        {
            "role": "HOOK", "energy": "hook", "icon": "zap",
            "text": f"Most people talk about {topic_label}, yet almost nobody sees the hidden engine driving it underneath.",
            "title": f"{topic_label}: What Changes Everything", "number": "01", "unit": "DEEP BREAKDOWN",
            "items": ["Surface view hides real leverage", "3 core mechanics power the shift", "Let's unpack it step by step"],
            "popup": ("THE HOOK", "Hidden mechanics inside", "OPEN"),
        },
        {
            "role": "MYTH BUST", "energy": "normal", "icon": "alert-triangle",
            "text": f"First misconception: success with {topic_label} isn't brute force—it's designing repeatable feedback loops.",
            "title": "Popular Myth vs Engineering Reality", "number": "MYTH #1",
            "items": ["Myth: More hours automatically beat better systems", f"Reality: Structured {topic_label} compounds effortlessly", "Verified across real teams"],
            "chartData": [18, 91], "chartLabels": ["Brute Force", "System Loop"],
            "popup": ("AVOID TRAP", "Common mistake spotted", "MYTH BUST"),
        },
        {
            "role": "MECHANISM", "energy": "normal", "icon": "cpu",
            "text": f"Zooming inside {topic_label}, four distinct layers lock together from raw signal capture to verified output.",
            "title": f"Inside {topic_label} Architecture", "number": "4 NODES", "unit": "PIPELINE",
            "items": ["Signal Intake", "Pattern Engine", "Verification Gate", "Live Output"],
            "chartData": [25, 50, 75, 100], "chartLabels": ["Intake", "Engine", "Gate", "Output"],
            "popup": ("4 NODES", "Connected real-time flow", "ANATOMY"),
        },
        {
            "role": "EQUATION", "energy": "normal", "icon": "sparkles",
            "text": f"Notice the core equation: focused constraints plus automated visual execution unlock tenfold throughput.",
            "title": "The Compounding Formula", "number": "10X SPEED",
            "items": ["Sharp Framing", "Automated Workflow", "Compounding Output"],
            "popup": ("FORMULA", "Input + Catalyst = 10X", "EQUATION"),
        },
        {
            "role": "BENCHMARK", "energy": "normal", "icon": "bar-chart-3",
            "text": f"Side-by-side benchmarks show structured {topic_label} workflows cut turnaround time by over seventy percent.",
            "title": "Speed & Retention Benchmark", "number": "+72%", "unit": "EFFICIENCY LIFT",
            "items": ["Legacy Manual", "Partial Assist", f"Full {topic_label}"],
            "chartData": [22, 54, 93], "chartLabels": ["Manual", "Hybrid", "Modern"],
            "popup": ("+72% LIFT", "Measured speed delta", "BENCHMARK"),
        },
        {
            "role": "TRADE-OFF", "energy": "normal", "icon": "scale",
            "text": f"Upfront setup feels heavier on day one, yet the compounding reliability heavily outweighs ad-hoc shortcuts.",
            "title": "Upfront Effort vs Compounding Payoff", "number": "3.8X ROI",
            "items": ["Initial setup & disciplined calibration", "Compounding clarity, speed & fewer errors"],
            "chartData": [26, 94], "chartLabels": ["Day 1 Cost", "Long-Term Value"],
            "popup": ("HIGH ROI", "Compounds after week 1", "TRADE-OFF"),
        },
        {
            "role": "EVOLUTION", "energy": "normal", "icon": "clock",
            "text": f"Look at how rapidly {topic_label} evolved—shifting from fragile static templates into adaptive visual engines.",
            "title": "Three Waves of Evolution", "number": "WAVE 03",
            "items": ["Wave 1: Manual assembly", "Wave 2: Rigid cloud forms", "Wave 3: Adaptive intelligent systems"],
            "chartData": [14, 48, 96], "chartLabels": ["Wave 1", "Wave 2", "Wave 3"],
            "popup": ("WAVE 03", "Why old tools feel dated", "TIMELINE"),
        },
        {
            "role": "EVIDENCE", "energy": "lesson", "icon": "newspaper",
            "text": f"Recent field reports confirm the biggest winners are teams pairing clear human storytelling with structured data.",
            "title": "Field Evidence & Proof", "number": "CONFIRMED",
            "items": [f"Visual clarity doubles comprehension around {topic_label}", "Proof-first scenes lift retention sharply"],
            "popup": ("VERIFIED", "Evidence-backed claim", "SOURCE"),
        },
        {
            "role": "DEBATE", "energy": "question", "icon": "message-circle",
            "text": f"Wait—does {topic_label} require huge budgets to start? Not when every building block is modular and reusable.",
            "title": "Common Viewer Question", "number": "Q & A",
            "items": ["Wait—isn't this too complex for small teams?", "Actually no: modular recipes let one creator ship studio quality!"],
            "popup": ("READER Q&A", "Practical reality check", "QUESTION"),
        },
        {
            "role": "GLOBAL", "energy": "normal", "icon": "globe-2",
            "text": f"Adoption across studios, educators, and software teams worldwide shows this visual shift is becoming standard.",
            "title": "Global Adoption Footprint", "number": "WORLDWIDE",
            "items": ["Creator Hubs", "SaaS Product Teams", "Global Educators"],
            "popup": ("GLOBAL SHIFT", "Borderless standard", "NETWORK"),
        },
        {
            "role": "CHECKLIST", "energy": "lesson", "icon": "check-square",
            "text": f"Lock in these three repeatable rules every time you turn {topic_label} into an explanatory story.",
            "title": "Non-Negotiable Execution Rules", "number": "3 RULES",
            "items": ["Open with curiosity + concrete contrast", "Switch diagram/chart layouts every single beat", "Verify visuals, pacing & steady voice"],
            "popup": ("3 RULES", "Apply immediately", "CHECKLIST"),
        },
    ]

    pool_angles = bn_angles if lang == "bangla" else en_angles
    if beat_idx == total_beats - 1:
        if lang == "bangla":
            txt = f"{topic_label} নিয়ে আরও গভীর বিশ্লেষণ ও রেডি টেমপ্লেট পেতে চ্যানেলটি ফলো করে রাখুন এবং কমেন্টে মতামত জানান!"
            data = {"title": "ফলো করে পাশে থাকুন", "number": "FOLLOW", "items": ["প্রতি সপ্তাহে নতুন গাইড", "কমেন্টে আপনার টপিক লিখুন", "ভিডিওটি শেয়ার করুন"], "icon": "rocket"}
            popups = [build_scene_popup(beat_idx, text="ফলো করুন", subtext="নতুন এপিসোড মিস করবেন না", badge="CTA", icon="rocket", style_kind="insight_bubble", delay_sec=0.45)]
        else:
            txt = f"Follow for more deep visual breakdowns on {topic_label}, and drop the next topic you want unpacked below!"
            data = {"title": "FOLLOW FOR NEXT BREAKDOWN", "number": "SUBSCRIBE", "items": ["Weekly deep visual stories", "Drop your topic in comments", "Share with your team"], "icon": "rocket"}
            popups = [build_scene_popup(beat_idx, text="FOLLOW NOW", subtext="Drop your next topic below", badge="CTA", icon="rocket", style_kind="insight_bubble", delay_sec=0.45)]
        return txt, "cta", "CTA · FOLLOW", data, popups

    if beat_idx == total_beats - 2 and total_beats >= 4:
        if lang == "bangla":
            txt = f"সব কথার মূল সারমর্ম: {topic_label} শুধু তথ্য নয়, সঠিক ফ্লো ও স্পষ্ট ভিজ্যুয়ালে সাজালেই মানুষ মনে রাখে।"
            data = {"title": "মূল সারমর্ম", "number": "100% CLARITY", "items": ["সঠিক কাঠামো", "ভিন্ন ভিন্ন ডায়াগ্রাম", "স্পষ্ট প্রমাণ ও উপসংহার"], "icon": "award", "chartData": [35, 68, 100], "chartLabels": ["হুক", "যুক্তি", "ইমপ্যাক্ট"]}
            popups = [build_scene_popup(beat_idx, text="মূল শিক্ষা", subtext="ক্লিয়ার ফ্রেমওয়ার্ক", badge="TAKEAWAY", icon="award", style_kind="proof_badge", delay_sec=0.5)]
        else:
            txt = f"Core takeaway: clarity around {topic_label} comes from pairing honest mechanics with distinct visual storytelling."
            data = {"title": "CORE TAKEAWAY", "number": "100% CLARITY", "items": ["Clear thesis hook", "Varied visual mechanics", "Actionable proof"], "icon": "award", "chartData": [35, 68, 100], "chartLabels": ["Hook", "Proof", "Impact"]}
            popups = [build_scene_popup(beat_idx, text="KEY LESSON", subtext="Visuals drive retention", badge="TAKEAWAY", icon="award", style_kind="proof_badge", delay_sec=0.5)]
        return txt, "lesson", "KEY TAKEAWAY", data, popups

    angle = pool_angles[beat_idx % len(pool_angles)]
    data = {
        "title": angle["title"],
        "number": angle.get("number", f"{beat_idx + 1:02d}"),
        "unit": angle.get("unit", ""),
        "items": list(angle["items"]),
        "textLines": list(angle["items"]),
        "icon": angle["icon"],
    }
    if angle.get("chartData"):
        data["chartData"] = list(angle["chartData"])
        data["chartLabels"] = list(angle["chartLabels"])

    # Assign effect-appropriate diagram metadata if Cartoon Explainer is picked
    if effect == "fb_cartoon_explainer":
        data["badge"] = "diagram" if beat_idx % 3 == 2 else ("hook" if beat_idx == 0 else "explain")
        if not data.get("chartLabels"):
            data["chartLabels"] = ["INPUT", "PROCESS", "RESULT"]
            data["chartData"] = [25, 60, 100]

    # Attach non-repetitive corner popups on alternating scenes
    popups = []
    if beat_idx % 2 == 0 and angle.get("popup"):
        p_txt, p_sub, p_badge = angle["popup"]
        popups.append(
            build_scene_popup(
                beat_idx,
                text=p_txt,
                subtext=p_sub,
                badge=p_badge,
                icon=angle["icon"],
                style_kind="warning_tag" if angle["role"] == "MYTH BUST" else "stat_chip",
                delay_sec=0.55,
            )
        )

    return angle["text"], angle["energy"], f"{angle['role']} · {beat_idx + 1:02d}", data, popups


def build_world_showcase_scenes(
    theme_id: str,
    *,
    topic_label: str,
    stage_id: str,
    lang: str = "english",
    style: dict[str, Any] | None = None,
    fps: int = 30,
) -> list[dict[str, Any]]:
    """Generate a rich 16-scene showcase where EVERY slide in the world uses a distinct layout + world pop-ups."""
    wp = get_world_profile(theme_id, stage_id)
    seq: list[str] = wp["slide_sequence"]
    chrome = wp["world_chrome"]
    scene_count = min(22, max(18, len(seq)))
    selected_effects: list[str] = []
    for i in range(scene_count):
        eff = seq[i % len(seq)]
        if selected_effects and eff == selected_effects[-1] and len(seq) > 1:
            eff = seq[(i + 1) % len(seq)]
        selected_effects.append(eff)

    trans_pool = ["cross_zoom", "slide_up", "slide_left", "iris_wipe", "flip_3d", "whip_pan", "zoom_in", "smooth_dissolve"]
    rig_pool = ["punch_beat", "push_in", "handheld_drift", "orbit_tilt", "pull_out", "slow_push", "parallax"]
    layout_pool = ["center", "split_left", "center", "split_right", "top_focus", "floating_duo"]
    anim_pool = ["spring_pop", "slide_stagger", "card_fan_deal", "zoom_tunnel", "kinetic_snap", "levitate_float"]

    scenes: list[dict[str, Any]] = []
    cursor = 0.0
    beat_dur = 4.2
    for i, eff in enumerate(selected_effects):
        txt, energy, micro, data, popups = build_data_and_popup_for_beat(
            effect=eff,
            beat_idx=i,
            total_beats=scene_count,
            topic_label=topic_label,
            lang=lang,
            world_chrome=chrome,
        )
        s0 = round(cursor, 2)
        s1 = round(cursor + beat_dur, 2)
        cursor = s1
        scenes.append(
            {
                "id": f"scene_{i + 1}",
                "start": s0,
                "end": s1,
                "effect": eff,
                "stageStyle": stage_id,
                "worldChrome": chrome,
                "layoutVariant": layout_pool[i % len(layout_pool)],
                "animationPreset": anim_pool[i % len(anim_pool)],
                "transition": trans_pool[i % len(trans_pool)],
                "cameraRig": rig_pool[i % len(rig_pool)],
                "voiceEnergy": energy,
                "microLabel": micro,
                "counterLabel": f"{i + 1:02d} / {scene_count:02d}",
                "text": txt,
                "sentences": [txt],
                "data": data,
                "popups": popups,
            }
        )
    return scenes


def build_worlds_directory_json(
    *,
    themes: list[dict[str, Any]],
    effects: list[dict[str, Any]],
    stages: list[dict[str, Any]],
    icons: list[str],
    music_presets: list[dict[str, Any]],
    voices: list[dict[str, Any]],
    topic: str = "",
    language: str = "auto",
    fmt: str = "auto",
) -> dict[str, Any]:
    """Build the comprehensive JSON directory describing every video world, its chrome, pop-ups, and 15-30 slide repertoire."""
    eff_lookup = {s["id"]: s for s in ALL_61_SLIDE_SPECS}

    worlds_out: list[dict[str, Any]] = []
    for th in themes:
        tid = str(th.get("id") or "")
        bp = th.get("blueprint_json") or {}
        st_id = str(bp.get("stageStyle") or (bp.get("style") or {}).get("stage_id") or "")
        wp = get_world_profile(tid, st_id)
        slide_details = []
        for eff_id in wp.get("slide_sequence") or DEFAULT_WORLD_SEQUENCE:
            spec = eff_lookup.get(eff_id)
            if spec:
                slide_details.append(
                    {
                        "effect_id": spec["id"],
                        "role": spec["role"],
                        "design_name": spec["name"],
                        "visual_description": spec["layout"],
                        "when_to_use": spec["when"],
                        "required_data_fields": spec["fields"],
                    }
                )
        worlds_out.append(
            {
                "theme_id": tid,
                "name": th.get("name"),
                "category": th.get("category"),
                "source_channel": th.get("source_channel"),
                "default_format": bp.get("format", "16:9"),
                "default_language": bp.get("language", "english"),
                "world_chrome": wp["world_chrome"],
                "visual_identity": wp["visual_identity"],
                "best_for_topics": wp["best_for_topics"],
                "avoid_topics": wp.get("avoid_topics") or [],
                "popup_design_style": wp["popup_design_style"],
                "recommended_slide_count_1_2m": wp["recommended_slide_count_1_2m"],
                "colors": (th.get("extracted_rules") or {}).get("colors"),
                "music_preset": bp.get("music_preset", "orbital_hans"),
                "available_slide_designs": slide_details,
            }
        )

    return {
        "schema": "dokkholab_worlds_directory_v2",
        "topic_or_script": (topic or "").strip() or "[ENTER YOUR TOPIC OR SCRIPT HERE]",
        "requested_format": fmt or "auto (pick best of 16:9, 9:16, 4:5, 1:1)",
        "requested_language": language or "auto",
        "storyboard_requirements": {
            "recommended_scenes_for_1_2_min": "15 to 30 unique scenes",
            "strict_variety_rule": "Never repeat the same `effect` two scenes in a row. Rotate hooks, diagrams (`anatomy_diagram`, `concept_equation`), comparisons (`myth_vs_fact`, `pros_cons_scale`, `before_after_slider`), data charts (`benchmark_bars`, `growth_curve`, `kpi_trio`, `rank_ladder`), evidence (`news_clipping`, `document_contract`), and dialogue (`dialogue_debate`).",
            "popup_rule": "Add 1 to 2 `popups[]` callouts on alternating key beats (`position`: upper-left|upper-right|lower-left|lower-right, `styleKind`: stat_chip|proof_badge|warning_tag|source_pin|cursor_hint|insight_bubble).",
            "bangla_language_rule": "When writing Bangla, use pure conversational Bangladeshi Bangla (আপনি/আপনার, পার্সেন্ট, সহজ স্বাভাবিক ঢাকা বাংলার উচ্চারণ) and select `bn-BD-PradeepNeural` or `bn-BD-NabanitaNeural`.",
        },
        "video_worlds": worlds_out,
        "all_slide_designs_catalog": ALL_61_SLIDE_SPECS,
        "popup_styles": POPUP_STYLES_CATALOG,
        "available_stages": [s["id"] for s in stages],
        "available_icons": icons,
        "available_music_presets": [{"id": m["id"], "label": m["label"]} for m in music_presets],
        "available_voices": [{"id": v["id"], "label": v["label"]} for v in voices],
        "expected_output_schema": {
            "schema": "dokkholab_llm_v2",
            "target_theme_id": "EXACT theme_id from video_worlds[]",
            "runner_up_themes": ["second_best_theme_id", "third_best_theme_id"],
            "match_reason": "Clear 2-3 sentence explanation of why this world & its slide designs fit the topic best",
            "title": "Video Title",
            "brandTag": "DOKKHOLAB STUDIO",
            "language": "english or bangla",
            "format": "16:9 | 9:16 | 4:5 | 1:1",
            "voice": "Pick ONE consistent voice ID for the whole video",
            "music_preset": "Pick ONE id from available_music_presets",
            "scenes": [
                {
                    "id": "scene_1",
                    "effect": "Pick diverse non-repeating effect_id from target world available_slide_designs",
                    "microLabel": "01 · HOOK",
                    "voiceEnergy": "hook",
                    "text": "Spoken narration line for this scene.",
                    "data": {
                        "title": "Visual Slide Headline",
                        "number": "10X",
                        "items": ["Distinct Visual Point 1", "Point 2", "Point 3"],
                        "chartData": [25, 65, 95],
                        "chartLabels": ["Before", "Mid", "After"],
                        "icon": "zap",
                        "imageQuery": "optional 3-6 word English visual photo search phrase",
                    },
                    "popups": [
                        {
                            "id": "pu_1",
                            "text": "KEY STAT",
                            "subtext": "Short sub-callout",
                            "badge": "LIVE",
                            "icon": "zap",
                            "position": "upper-right",
                            "styleKind": "stat_chip",
                            "delaySec": 0.5,
                        }
                    ],
                }
            ],
        },
    }
