# Programming task guidelines

## Scope
Apply to every programming task, lesson explanation, starter program, hint, example and assessment. Write learner-facing content in natural Ukrainian. Preserve mission and level IDs, order, game rules, design and public contracts unless the owner approves a separate change.

## Required content
- State the learning objective and concrete learner action: «Напиши програму», «Створи змінну», «Виправ помилку».
- Make the task self-contained. Include all required facts, quantities, units, rules, input order, data types and valid ranges. Story dialogue may motivate the task but must not be the only source of required data.
- State the expected result: exact output format, number of lines, rounding, drawing geometry, window behavior or game goal.
- State all assessed restrictions, including required language constructs, multiple fields and boundary cases. Do not invent mandatory restrictions. Use disjoint ranges with clear equality boundaries.
- For numerical console tasks, give at least one valid input/output example that agrees with the checker. Distinguish separate lines from space-separated values. For tasks without input, show the expected output. For graphical and game tasks, describe observable success.
- Use progressive hints: conceptual clue, strategy, partial example or syntax. Do not reveal a full solution in the first hint. Explain common errors and the next action.
- Explain concepts before requiring them. Use «змінна», «присвоїти значення», «рядок», «логічне значення», «викликати функцію». Metaphors may introduce concepts but must not replace technical names.
- Distinguish Python `while` (repeat while the condition is true) from Scratch-style «повторити до» (repeat while the stopping condition is false). Preserve command names and distinguish absolute directions from relative turns.

## Assessment and review
Compare each prompt, starter, reference solution, mandatory constructs, trials, feedback and hints. Accept valid solutions and reject violations of stated observable requirements. Verify drawing geometry and relative placement when required, not only colors or counts. Add negative regression tests for previously accepted invalid solutions and positive tests for reference solutions, alternative valid solutions and boundary values. Do not weaken a task to fit an incomplete checker.

Capture failing regression cases before changing assessment logic. Run typecheck, tests and library build using repository scripts. Record actual results and untested cases. Keep generated artifacts in sync according to the release process. Do not publish or merge without approval.

Record larger changes requiring new features, mission redesign, progression or public schema changes separately for owner review.
