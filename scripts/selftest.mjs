// SELF-TEST — proves the scoring logic is correct, with zero model calls.
//
// For every check it asserts: a known-GOOD answer passes the validator, and a
// known-BAD answer fails it. If the validator and the known answer ever disagree,
// the scoring is wrong — and this prints exactly which check. Run: `npm run selftest`.
import { SUITE } from "../server/suite.mjs";
import { DEMO_RESPONSES } from "../server/agents.mjs";

let assertions = 0;
let failures = 0;
const fail = (msg) => {
  failures++;
  console.log(`  ✗ ${msg}`);
};

for (const check of SUITE) {
  const fx = DEMO_RESPONSES[check.id];
  if (!fx) {
    fail(`${check.id}: no fixture`);
    continue;
  }
  assertions += 2;
  if (check.validate(fx.good) !== true) fail(`${check.id}: GOOD answer should pass but failed`);
  if (check.validate(fx.bad) !== false) fail(`${check.id}: BAD answer should fail but passed`);
}

console.log(`\n${SUITE.length} checks · ${assertions} assertions · ${failures} failure(s)`);
if (failures === 0) console.log("✅ every validator agrees with its known-answer fixtures — scoring logic is sound.");
process.exit(failures ? 1 : 0);
