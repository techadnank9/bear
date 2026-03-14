# Luxury Landing Design

**Objective:** Refresh the homepage so it feels like a premium hotel brand instead of a generic startup landing page, while fixing the weak navbar treatment and unreadable search field text.

## Visual Direction

The page should feel like a luxury travel booking experience:

- Full-height hero that fills the viewport on desktop
- Warm ivory, champagne, and dark ink palette with restrained gold accents
- Stronger typography and more deliberate spacing
- Search panel as the visual centerpiece
- Refined glassy navbar with premium button styling

## Layout

- Keep the homepage structure centered around the hero and search form
- Expand the hero to occupy the available viewport below the navbar
- Let the search panel anchor the hero instead of floating awkwardly between sections
- Keep supporting feature content below, but restyle it to match the luxury tone

## Navbar

- Replace the generic white sticky bar with a translucent cream/champagne strip
- Tighten spacing and improve logo treatment
- Use darker text and more premium hover states
- Keep auth actions intact

## Search Experience

- Convert the form into a richer booking panel with deeper contrast and more intentional shadows
- Ensure typed values in location/date/select inputs use a dark text color
- Improve placeholder color so fields remain readable before and after entry
- Preserve current functionality and routing behavior

## Styling Strategy

- Add reusable color variables in global styles
- Prefer gradients, subtle highlights, and warm shadows over flat surfaces
- Keep mobile behavior clean and readable without inventing a separate layout

## Verification

- Homepage should render without layout/runtime regressions
- Hero should visually fill the screen on load
- Navbar should look integrated with the premium theme
- Typing in location and date fields should show dark, readable text
