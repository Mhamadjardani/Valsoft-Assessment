## Prompt Documentation

This project uses a small prompt pipeline to turn raw customer messages into structured triage output. Each prompt is focused on one job so the system stays easier to reason about, validate, and debug.

### Classification Prompt

This prompt is structured to keep the classification step narrow and consistent. I defined the role, fixed the allowed labels, and added simple priority rules so the model stays inside the schema and returns predictable JSON.
The tradeoff is that the categories are intentionally rigid, which helps reliability but can flatten edge cases or mixed-intent messages.
With more time, I would add a few-shot examples and clearer instructions for ambiguous cases that sit between billing, bugs, and incidents.

### Enrichment Prompt

This prompt focuses only on the fields the pipeline actually needs, which keeps the output small and easy to validate. I explicitly described what counts as an identifier and how urgency should be selected so extraction stays consistent across different message styles.
The tradeoff is that this simplicity can miss softer context or unusual entity types.
With more time, I would add examples using messy real-world messages and split identifiers into more specific categories instead of one general array.

### Summary Prompt

This prompt is designed to preserve the upstream triage data while only asking the model to generate the final human-readable summary. That structure reduces drift and keeps the final record aligned with the earlier classification and enrichment steps.
The tradeoff is that the model has very little freedom to correct weak upstream values if they are wrong.
With more time, I would test stronger wording around preserving fields exactly and add clearer handling for low-confidence or escalated cases in the summary text.
