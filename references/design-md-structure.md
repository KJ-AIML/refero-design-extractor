# Refero DESIGN.md Structure

Use this as a quick checklist when reviewing extracted Refero style Markdown.

## Required Sections

- Title: `# <Brand> — Style Reference`
- One-line style thesis in a blockquote.
- Theme and short design narrative.
- `Tokens — Colors`: table with name, value, token, and role.
- `Tokens — Typography`: font family, substitutes, weights, sizes, line heights, tracking, type scale.
- `Tokens — Spacing & Shapes`: base unit, spacing scale, radii, shadows, layout metrics.
- `Components`: named UI components with role and implementation guidance.
- `Do's and Don'ts`: explicit constraints to preserve taste.
- `Surfaces`: hierarchy of backgrounds/cards/dividers.
- `Imagery`: visual asset guidance.
- `Layout`: composition, page rhythm, navigation/footer rules.
- `Agent Prompt Guide`: quick reference and component prompts.
- Optional but common: gradient system, motion philosophy, similar brands, CSS custom properties.

## How To Use The Output

Treat `design.md` as a design contract. Values can be translated into Tailwind tokens, CSS variables, or framework theme config. Constraints in the do/don't section should override generic design instincts.
