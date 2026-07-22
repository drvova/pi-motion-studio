---
name: motion-studio
description: |
  Generate CSS spring animations, bounce easing curves, cubic-bezier visualizations,
  and search Motion code examples. Use when the user needs animation easing functions,
  spring physics, or Motion library code patterns.
argument-hint: "<tool-name> [args]"
---

# Motion Studio MCP Tools

You have access to 5 Motion Studio tools via the `motion-studio` MCP server.

## Tools

### generate-css-spring
Generate a CSS spring animation using linear() easing.
- `bounce` (0-1, default 0.2): bounce amount
- `duration` (seconds, default 0.4): perceptual duration
- Returns: `"<duration>ms linear(...)"` string for CSS `transition`

### generate-css-bounce-easing
Generate a CSS bounce easing using linear().
- `duration` (seconds, default 1): animation duration
- Returns: `"linear(...)"` easing string

### visualise-spring
Generate a PNG visualization of a spring animation.
- `type`: "time" or "physics"
- Time-based: `duration`, `bounce`, `isVisualDuration`
- Physics-based: `stiffness`, `damping`, `mass`
- `width`, `height`: image dimensions
- Returns: base64 PNG image

### visualise-cubic-bezier
Generate a PNG visualization of a cubic-bezier curve.
- `x1`, `y1`, `x2`, `y2`: control points (0-1)
- `width`, `height`: image dimensions
- Returns: base64 PNG image

### search-motion-codex
Search Motion code examples by platform and term.
- `platform`: "js", "react", or "vue"
- `searchTerm`: component or animation type
- Returns: up to 5 fuzzy-matched examples with resource links

## Usage

Call these tools directly. No authentication required.
For CSS transitions, use the output from `generate-css-spring` or `generate-css-bounce-easing` as the easing value.
