# B.C. plate review, December 2026

Every B.C. plate was measured against its reference photograph with the scripts in `scripts/plate-review`
(see the README there for the method). Lettering moved to the alphabet that fits the photograph, positions
were set from it, and missing plates were added.

`font-comparison-scope.json` lists every audited sample whose lettering differs from revision `f7233f8`.
Its reasons are worked out from the difference between the two audits by `scripts/plate-review/audit-scope.py`.
They say what changed. They do not mean each sample was approved by eye, and lines that still sit off their
photograph remain listed by `scripts/plate-review/corrections.py`.

Rebuild after any change to the lettering:

    node scripts/audit-bc-font-evidence.mjs
    python3 scripts/plate-review/audit-scope.py f7233f88c761e986e9e79c6ecaef8b2b029b4680
    node scripts/compare-bc-font-evidence.mjs
