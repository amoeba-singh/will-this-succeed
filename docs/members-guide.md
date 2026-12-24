# Adding real batchmates

Until `src/data/members.json` has entries, the roof shows 32 placeholders ("Member 01" to "Member 32").

1. Collect details with a form. Ask for a separate yes/no for each of: show my **name**, show my **photo**, show my **quote and favourite memory**. No answer means no.
2. Export the answers as CSV with these columns (any order, header row required):
   `id, name, nickname, desk, rotation, oneLiner, favouriteMemory, award, photo, consentName, consentPhoto, consentQuote`
   - `id` is unique (for example `p1`). `desk` is the pod (for example `Pod A`).
   - `photo` is a file name under `public/members/`.
   - Consent columns accept yes, y, true, 1.
3. Run `npm run members:import -- path/to/members.csv`. Read every warning: it lists text and photos dropped for missing consent, and names that will show as "Private".
4. Run `npm run dev`, open the roof and spot-check: a person who said no to their name must show as "Private" and must not be findable in search.
5. Commit `src/data/members.json`. Photos go in `public/members/`.

Awards: put the award title in the `award` column. It appears only for people who agreed to the quote consent.
The roof has 32 plaque slots (8 pods of 4). More than 32 members need a bigger roof layout.
