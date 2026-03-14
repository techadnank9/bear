# Luxury Landing Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Turn the homepage into a full-page luxury hotel landing experience and fix the navbar and search field readability issues.

**Architecture:** Keep the existing homepage/search flow and upgrade the visual system in place. Centralize the new palette in global CSS, restyle the navbar and hero/search components, and verify locally with the running Next.js app.

**Tech Stack:** Next.js App Router, React, Tailwind CSS v4, Stack Auth

---

### Task 1: Establish the luxury visual tokens

**Files:**
- Modify: `/Users/adnan/Documents/negotia/src/app/globals.css`

**Step 1: Add the palette and surface variables**

- Define warm background, ink text, gold accent, and surface colors in `:root`
- Remove the dark-mode override that conflicts with the requested fixed luxury look

**Step 2: Apply the base page styling**

- Update `body` to use the new background, text, and font defaults
- Add any minimal utility styling needed for input placeholder/selection polish

**Step 3: Verify visually**

Run: local Next dev server
Expected: the page background and default text colors reflect the new theme

### Task 2: Restyle the navbar for the premium hero

**Files:**
- Modify: `/Users/adnan/Documents/negotia/src/components/Navbar.tsx`

**Step 1: Update the nav shell**

- Replace the plain white sticky bar with a translucent warm panel and richer spacing

**Step 2: Update the brand and actions**

- Improve the wordmark and button styling while preserving auth actions

**Step 3: Verify**

Run: local Next dev server
Expected: navbar feels integrated with the hero and remains usable on desktop/mobile

### Task 3: Rebuild the homepage hero as a full landing section

**Files:**
- Modify: `/Users/adnan/Documents/negotia/src/app/page.tsx`

**Step 1: Restructure the hero**

- Expand the hero to fill the viewport below the navbar
- Add richer copy hierarchy and supporting luxury framing

**Step 2: Restyle the lower value props**

- Keep the three value points, but make them visually consistent with the premium theme

**Step 3: Verify**

Run: local Next dev server
Expected: the homepage reads like a full landing page instead of a short centered block

### Task 4: Fix the search form readability and premium styling

**Files:**
- Modify: `/Users/adnan/Documents/negotia/src/components/SearchForm.tsx`

**Step 1: Restyle the search card**

- Upgrade the form shell, labels, and button treatment

**Step 2: Fix input text contrast**

- Explicitly set typed text color, placeholder color, and date/select styling so entries never appear white

**Step 3: Verify**

Run: local Next dev server
Expected: typed location/date/select values are dark and readable while preserving existing behavior

### Task 5: Final verification

**Files:**
- Verify only

**Step 1: Load the homepage**

Run: open the local app and confirm the page renders successfully
Expected: hero fills the screen, navbar matches the theme, search form is readable

**Step 2: Check interaction**

- Type into location and date fields
- Confirm value contrast remains strong

**Step 3: Check repo state**

Run: `git status --short`
Expected: only intended files are modified
